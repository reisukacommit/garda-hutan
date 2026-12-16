import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { getFirestoreDb } from "./firebase-admin.js";

const DEFAULT_ALLOCATIONS_PATH = path.resolve(
  process.cwd(),
  ".data",
  "allocations.json"
);

const ALLOCATIONS_COLLECTION = "allocations";

export const AUTO_PROVINCE_LABEL = "Otomatis (Prioritas)";

/**
 * Verifikasi kunci admin dibanding env ADMIN_KEY dengan perbandingan waktu konstan
 * (hash kedua sisi terlebih dahulu agar panjang buffer selalu sama).
 */
export function verifyAdminKey(candidate) {
  const expected = (process.env.ADMIN_KEY || "").trim();
  if (!expected || typeof candidate !== "string" || !candidate.trim()) {
    return false;
  }
  const a = crypto.createHash("sha256").update(expected).digest();
  const b = crypto.createHash("sha256").update(candidate.trim()).digest();
  return crypto.timingSafeEqual(a, b);
}

function normalizeProvinceName(raw) {
  if (typeof raw !== "string") return "";
  return raw.replace(/\s+/g, " ").trim();
}

function normalizeAllocationType(raw) {
  return raw === "konsumsi" ? "konsumsi" : "bibit";
}

function allocationDocId(province, allocation) {
  const base = province.toLowerCase();
  return allocation === "konsumsi" ? `${base}__konsumsi` : base;
}

/**
 * Agregasi donasi untuk panel admin: total per status, jumlah sukses,
 * dan total donasi per provinsi dipisahkan menurut jenis (bibit | konsumsi).
 */
export function aggregateDonationStats(donations, { env = "sandbox" } = {}) {
  const list = Array.isArray(donations) ? donations : [];
  const totalsByStatus = { PENDING: 0, SUCCESS: 0, FAILED: 0, EXPIRED: 0 };
  let totalSuccessAmount = 0;
  const groupMap = new Map();
  const uniqueProvinces = new Set();

  for (const d of list) {
    if (!d) continue;
    const status = totalsByStatus[d.status] != null ? d.status : null;
    if (status) totalsByStatus[status] += 1;

    if (d.status !== "SUCCESS") continue;
    const recordEnv = d.env === "production" ? "production" : "sandbox";
    if (recordEnv !== env) continue;

    const amount = Number(d.amount) || 0;
    if (amount <= 0) continue;

    totalSuccessAmount += amount;

    const rawProvince =
      typeof d.province === "string" && d.province.trim() && d.province !== "AUTO"
        ? normalizeProvinceName(d.province)
        : "";
    const provinceName = rawProvince || AUTO_PROVINCE_LABEL;
    const allocType = normalizeAllocationType(d.allocation);
    uniqueProvinces.add(provinceName);

    const groupKey = `${provinceName}::${allocType}`;
    const refIso = d.paidAt || d.createdAt || "";
    const refMs = Date.parse(refIso);
    const existing = groupMap.get(groupKey) || {
      province: provinceName,
      allocation: allocType,
      total: 0,
      count: 0,
      lastAt: null,
      lastAtMs: -1,
    };
    existing.total += amount;
    existing.count += 1;
    if (!Number.isNaN(refMs) && refMs > existing.lastAtMs) {
      existing.lastAtMs = refMs;
      existing.lastAt = refIso;
    }
    groupMap.set(groupKey, existing);
  }

  const provinceTotals = Array.from(groupMap.values())
    .map(({ province, allocation, total, count, lastAt }) => ({
      province,
      allocation,
      total,
      count,
      lastAt,
    }))
    .sort(
      (a, b) =>
        b.total - a.total ||
        a.province.localeCompare(b.province, "id") ||
        a.allocation.localeCompare(b.allocation, "id")
    );

  return {
    totalsByStatus,
    totalSuccessAmount,
    provinceTotals,
    provinceCount: uniqueProvinces.size,
  };
}

export function sanitizeAllocationInput({
  province,
  allocation = "bibit",
  species,
  note,
}) {
  const cleanProvince = normalizeProvinceName(province).slice(0, 60);
  const cleanAllocation = normalizeAllocationType(allocation);
  const cleanSpecies =
    cleanAllocation === "konsumsi"
      ? ""
      : typeof species === "string"
      ? species.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, 120)
      : "";
  const cleanNote =
    typeof note === "string"
      ? note.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, 200)
      : "";
  return {
    province: cleanProvince,
    allocation: cleanAllocation,
    species: cleanSpecies,
    note: cleanNote,
  };
}

function isAllocationRecordValid(clean) {
  if (!clean.province) return false;
  if (clean.allocation === "konsumsi") {
    return clean.note.length > 0;
  }
  return clean.species.length > 0;
}

/**
 * Penyimpanan alokasi berbasis Firestore (koleksi "allocations").
 * Doc ID bibit tetap `<province.toLowerCase()>` agar data lama tidak tertimpa/hilang;
 * konsumsi memakai `<province.toLowerCase()>__konsumsi`.
 */
export function createFirestoreAllocationStore(getDbFn = getFirestoreDb) {
  function requireDb() {
    const db = typeof getDbFn === "function" ? getDbFn() : getDbFn;
    if (!db) {
      throw new Error("Firestore belum dikonfigurasi");
    }
    return db;
  }

  return {
    async listAllocations() {
      const db = requireDb();
      const snap = await db.collection(ALLOCATIONS_COLLECTION).get();
      return snap.docs
        .map((doc) => {
          const item = doc.data() || {};
          return {
            province: item.province || "",
            allocation: normalizeAllocationType(item.allocation),
            species: item.species || "",
            note: item.note || "",
            updatedAt: item.updatedAt || null,
          };
        })
        .sort(
          (a, b) =>
            String(a.province).localeCompare(String(b.province), "id") ||
            String(a.allocation).localeCompare(String(b.allocation), "id")
        );
    },

    async upsertAllocation({ province, allocation = "bibit", species, note }) {
      const clean = sanitizeAllocationInput({
        province,
        allocation,
        species,
        note,
      });
      if (!isAllocationRecordValid(clean)) {
        return null;
      }

      const db = requireDb();
      const docId = allocationDocId(clean.province, clean.allocation);
      const ref = db.collection(ALLOCATIONS_COLLECTION).doc(docId);

      return db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const existingProvince = snap.exists
          ? normalizeProvinceName(snap.data()?.province)
          : "";
        const record = {
          province: existingProvince || clean.province,
          allocation: clean.allocation,
          species: clean.species,
          note: clean.note,
          updatedAt: new Date().toISOString(),
        };
        tx.set(ref, record);
        return record;
      });
    },
  };
}

/**
 * Penyimpanan alokasi berbasis file JSON lokal (fallback / pengujian offline).
 */
export function createAllocationStore(filePath = DEFAULT_ALLOCATIONS_PATH) {
  function readAll() {
    try {
      if (!fs.existsSync(filePath)) return [];
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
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
    listAllocations() {
      return readAll().map((item) => ({
        province: item?.province || "",
        allocation: normalizeAllocationType(item?.allocation),
        species: item?.species || "",
        note: item?.note || "",
        updatedAt: item?.updatedAt || null,
      }));
    },

    upsertAllocation({ province, allocation = "bibit", species, note }) {
      const clean = sanitizeAllocationInput({
        province,
        allocation,
        species,
        note,
      });
      if (!isAllocationRecordValid(clean)) {
        return null;
      }
      const items = readAll();
      const idx = items.findIndex(
        (item) =>
          normalizeProvinceName(item?.province).toLowerCase() ===
            clean.province.toLowerCase() &&
          normalizeAllocationType(item?.allocation) === clean.allocation
      );
      const record = {
        province:
          idx === -1
            ? clean.province
            : normalizeProvinceName(items[idx].province) || clean.province,
        allocation: clean.allocation,
        species: clean.species,
        note: clean.note,
        updatedAt: new Date().toISOString(),
      };
      if (idx === -1) {
        items.unshift(record);
      } else {
        items[idx] = record;
      }
      items.sort(
        (a, b) =>
          String(a.province).localeCompare(String(b.province), "id") ||
          normalizeAllocationType(a.allocation).localeCompare(
            normalizeAllocationType(b.allocation),
            "id"
          )
      );
      writeAll(items);
      return record;
    },
  };
}

const firestoreAllocationStore = createFirestoreAllocationStore();
const defaultAllocationStore = createAllocationStore();

export async function listAllocations() {
  if (getFirestoreDb()) {
    return firestoreAllocationStore.listAllocations();
  }
  return defaultAllocationStore.listAllocations();
}

export async function upsertAllocation(data) {
  if (getFirestoreDb()) {
    return firestoreAllocationStore.upsertAllocation(data);
  }
  return defaultAllocationStore.upsertAllocation(data);
}
