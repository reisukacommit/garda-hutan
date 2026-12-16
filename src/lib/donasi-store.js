import fs from "node:fs";
import path from "node:path";
import { getFirestoreDb } from "./firebase-admin.js";

const DEFAULT_DONATIONS_PATH = path.resolve(
  process.cwd(),
  ".data",
  "donations.json"
);

const DONATIONS_COLLECTION = "donations";

export const VALID_DONATION_STATUSES = new Set([
  "PENDING",
  "SUCCESS",
  "FAILED",
  "EXPIRED",
]);

export const LEADERBOARD_CACHE_TTL_MS = 30_000;
const WIB_OFFSET_MS = 7 * 3600 * 1000;

const leaderboardCache = new Map();

export function invalidateLeaderboardCache() {
  leaderboardCache.clear();
}

export function getCurrentDokuEnv() {
  const raw = (process.env.DOKU_ENV || "sandbox").trim().toLowerCase();
  return raw === "production" ? "production" : "sandbox";
}

function getWibYearMonth(ms) {
  return new Date(ms + WIB_OFFSET_MS).toISOString().slice(0, 7);
}

function buildDonationRecord({
  invoice,
  amount,
  displayName = "",
  isAnonymous = false,
  env = "sandbox",
  province = "AUTO",
  hotspotCountSnapshot = null,
  allocation = "bibit",
  dokuRequestId = null,
  createdAt = new Date().toISOString(),
}) {
  return {
    invoice,
    type: "bibit",
    amount,
    status: "PENDING",
    displayName,
    isAnonymous: Boolean(isAnonymous),
    env: env === "production" ? "production" : "sandbox",
    province: typeof province === "string" && province ? province : "AUTO",
    hotspotCountSnapshot:
      typeof hotspotCountSnapshot === "number" &&
      Number.isFinite(hotspotCountSnapshot)
        ? hotspotCountSnapshot
        : null,
    allocation: allocation === "konsumsi" ? "konsumsi" : "bibit",
    createdAt,
    paidAt: null,
    dokuRequestId,
  };
}

/**
 * Store donasi berbasis Firestore (koleksi "donations") dengan transaction
 * agar transisi status PENDING -> final bersifat atomik dan idempoten.
 */
export function createFirestoreDonationStore(getDbFn = getFirestoreDb) {
  function requireDb() {
    const db = typeof getDbFn === "function" ? getDbFn() : getDbFn;
    if (!db) {
      throw new Error("Firestore belum dikonfigurasi");
    }
    return db;
  }

  return {
    async createDonation(data) {
      const db = requireDb();
      const record = buildDonationRecord(data);
      await db.collection(DONATIONS_COLLECTION).doc(record.invoice).set(record);
      return record;
    },

    async getDonationByInvoice(invoice) {
      if (!invoice) return null;
      const db = requireDb();
      const snap = await db.collection(DONATIONS_COLLECTION).doc(invoice).get();
      return snap.exists ? snap.data() : null;
    },

    async listDonations() {
      const db = requireDb();
      const snap = await db
        .collection(DONATIONS_COLLECTION)
        .orderBy("createdAt", "desc")
        .get();
      return snap.docs.map((doc) => doc.data());
    },

    async updateDonationStatus(
      invoice,
      nextStatus,
      { paidAt = null, dokuRequestId = undefined } = {}
    ) {
      if (!invoice || !VALID_DONATION_STATUSES.has(nextStatus)) {
        return null;
      }
      const db = requireDb();
      const ref = db.collection(DONATIONS_COLLECTION).doc(invoice);

      const txResult = await db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists) {
          return { updated: null, becameSuccess: false };
        }

        const current = snap.data();
        if (current.status !== "PENDING") {
          if (dokuRequestId !== undefined && current.dokuRequestId == null) {
            tx.update(ref, { dokuRequestId });
            return {
              updated: { ...current, dokuRequestId },
              becameSuccess: false,
            };
          }
          return { updated: current, becameSuccess: false };
        }

        const updated = {
          ...current,
          status: nextStatus,
          paidAt:
            nextStatus === "SUCCESS"
              ? paidAt || new Date().toISOString()
              : current.paidAt ?? null,
          dokuRequestId:
            dokuRequestId !== undefined
              ? dokuRequestId
              : current.dokuRequestId ?? null,
        };
        tx.set(ref, updated);
        return { updated, becameSuccess: nextStatus === "SUCCESS" };
      });

      if (txResult.becameSuccess) {
        invalidateLeaderboardCache();
      }
      return txResult.updated;
    },
  };
}

/**
 * Store donasi berbasis file JSON lokal (fallback / pengujian offline).
 */
export function createFileDonationStore(filePath = DEFAULT_DONATIONS_PATH) {
  function readAll() {
    try {
      if (!fs.existsSync(filePath)) return [];
      const raw = fs.readFileSync(filePath, "utf8");
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeAll(items) {
    const dir = path.dirname(filePath);
    fs.mkdirSync(dir, { recursive: true });
    const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(items, null, 2), "utf8");
    fs.renameSync(tmpPath, filePath);
  }

  return {
    async createDonation(data) {
      const items = readAll();
      const record = buildDonationRecord(data);
      items.unshift(record);
      writeAll(items);
      return record;
    },

    async getDonationByInvoice(invoice) {
      if (!invoice) return null;
      const items = readAll();
      return items.find((item) => item.invoice === invoice) || null;
    },

    async listDonations() {
      return readAll();
    },

    async updateDonationStatus(
      invoice,
      nextStatus,
      { paidAt = null, dokuRequestId = undefined } = {}
    ) {
      if (!invoice || !VALID_DONATION_STATUSES.has(nextStatus)) {
        return null;
      }
      const items = readAll();
      const idx = items.findIndex((item) => item.invoice === invoice);
      if (idx === -1) return null;

      const current = items[idx];
      if (current.status !== "PENDING") {
        if (dokuRequestId !== undefined && current.dokuRequestId == null) {
          items[idx] = { ...current, dokuRequestId };
          writeAll(items);
          return items[idx];
        }
        return current;
      }

      const updated = {
        ...current,
        status: nextStatus,
        paidAt:
          nextStatus === "SUCCESS"
            ? paidAt || new Date().toISOString()
            : current.paidAt,
        dokuRequestId:
          dokuRequestId !== undefined ? dokuRequestId : current.dokuRequestId,
      };
      items[idx] = updated;
      writeAll(items);

      if (nextStatus === "SUCCESS") {
        invalidateLeaderboardCache();
      }

      return updated;
    },
  };
}

const firestoreStore = createFirestoreDonationStore();
const fileStore = createFileDonationStore();

function getActiveStore() {
  return getFirestoreDb() ? firestoreStore : fileStore;
}

export const createDonation = (data) => getActiveStore().createDonation(data);
export const getDonationByInvoice = (invoice) =>
  getActiveStore().getDonationByInvoice(invoice);
export const listDonations = () => getActiveStore().listDonations();
export const updateDonationStatus = (invoice, nextStatus, opts) =>
  getActiveStore().updateDonationStatus(invoice, nextStatus, opts);

/**
 * Mengagregasi leaderboard donasi SUCCESS (maks 10 teratas) dengan cache 30 detik.
 */
export async function getLeaderboard({
  period = "all",
  env = getCurrentDokuEnv(),
  nowMs = Date.now(),
  store = null,
  useCache = true,
} = {}) {
  const activeStore = store || getActiveStore();
  const normalizedPeriod = period === "month" ? "month" : "all";
  const cacheKey = `${env}:${normalizedPeriod}`;

  if (useCache) {
    const cached = leaderboardCache.get(cacheKey);
    if (cached && nowMs - cached.cachedAt < LEADERBOARD_CACHE_TTL_MS) {
      return cached.data;
    }
  }

  const allDonations = await activeStore.listDonations();
  const currentWibMonth = getWibYearMonth(nowMs);
  const grouped = new Map();
  let totalDonasi = 0;

  for (const d of allDonations) {
    if (!d || d.status !== "SUCCESS") continue;
    const recordEnv = d.env === "production" ? "production" : "sandbox";
    if (recordEnv !== env) continue;

    if (normalizedPeriod === "month") {
      const refIso = d.paidAt || d.createdAt;
      const refMs = Date.parse(refIso);
      if (Number.isNaN(refMs) || getWibYearMonth(refMs) !== currentWibMonth) {
        continue;
      }
    }

    const amount = Number(d.amount) || 0;
    if (amount <= 0) continue;

    totalDonasi += amount;

    const cleanName =
      typeof d.displayName === "string"
        ? d.displayName.trim().replace(/\s+/g, " ")
        : "";
    const isAnon = Boolean(d.isAnonymous) || !cleanName;
    const groupKey = isAnon ? "__ANONIM__" : `name:${cleanName.toLowerCase()}`;
    const label = isAnon ? "Anonim" : cleanName;

    const existing = grouped.get(groupKey);
    if (existing) {
      existing.total += amount;
      existing.count += 1;
    } else {
      grouped.set(groupKey, { name: label, total: amount, count: 1 });
    }
  }

  const sorted = Array.from(grouped.values()).sort(
    (a, b) =>
      b.total - a.total ||
      b.count - a.count ||
      a.name.localeCompare(b.name, "id")
  );

  const items = sorted.slice(0, 10).map((entry, idx) => ({
    rank: idx + 1,
    name: entry.name,
    total: entry.total,
    count: entry.count,
  }));

  const result = {
    period: normalizedPeriod,
    totalDonasi,
    items,
  };

  if (useCache) {
    leaderboardCache.set(cacheKey, { cachedAt: nowMs, data: result });
  }

  return result;
}
