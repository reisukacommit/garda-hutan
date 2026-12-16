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

/**
 * Agregasi donasi untuk panel admin: total per status, jumlah sukses,
 * dan total donasi per provinsi (hanya status SUCCESS pada env aktif).
 */
export function aggregateDonationStats(donations, { env = "sandbox" } = {}) {
  const list = Array.isArray(donations) ? donations : [];
  const totalsByStatus = { PENDING: 0, SUCCESS: 0, FAILED: 0, EXPIRED: 0 };
  let totalSuccessAmount = 0;
  const provinceMap = new Map();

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
    const key = rawProvince || AUTO_PROVINCE_LABEL;
    const refIso = d.paidAt || d.createdAt || "";
    const refMs = Date.parse(refIso);
    const existing = provinceMap.get(key) || {
      province: key,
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
    provinceMap.set(key, existing);
  }

  const provinceTotals = Array.from(provinceMap.values())
    .map(({ province, total, count, lastAt }) => ({ province, total, count, lastAt }))
    .sort((a, b) => b.total - a.total || a.province.localeCompare(b.province, "id"));

  return {
    totalsByStatus,
    totalSuccessAmount,
    provinceTotals,
    provinceCount: provinceTotals.length,
  };
}

export function sanitizeAllocationInput({ province, species, note }) {
  const cleanProvince = normalizeProvinceName(province).slice(0, 60);
  const cleanSpecies =
    typeof species === "string" ? species.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, 120) : "";
  const cleanNote =
    typeof note === "string" ? note.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, 200) : "";
  return { province: cleanProvince, species: cleanSpecies, note: cleanNote };
}

/**
 * Penyimpanan alokasi bibit berbasis Firestore (koleksi "allocations").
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
            species: item.species || "",
            note: item.note || "",
            updatedAt: item.updatedAt || null,
          };
        })
        .sort((a, b) =>
          String(a.province).localeCompare(String(b.province), "id")
        );
    },

    async upsertAllocation({ province, species, note }) {
      const clean = sanitizeAllocationInput({ province, species, note });
      if (!clean.province || !clean.species) {
        return null;
      }

      const db = requireDb();
      const docId = clean.province.toLowerCase();
      const ref = db.collection(ALLOCATIONS_COLLECTION).doc(docId);

      return db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const existingProvince = snap.exists
          ? normalizeProvinceName(snap.data()?.province)
          : "";
        const record = {
          province: existingProvince || clean.province,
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
 * Penyimpanan alokasi bibit berbasis file JSON lokal (fallback / pengujian offline).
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
        species: item?.species || "",
        note: item?.note || "",
        updatedAt: item?.updatedAt || null,
      }));
    },

    upsertAllocation({ province, species, note }) {
      const clean = sanitizeAllocationInput({ province, species, note });
      if (!clean.province || !clean.species) {
        return null;
      }
      const items = readAll();
      const idx = items.findIndex(
        (item) => normalizeProvinceName(item?.province).toLowerCase() === clean.province.toLowerCase()
      );
      const record = {
        province: idx === -1 ? clean.province : normalizeProvinceName(items[idx].province) || clean.province,
        species: clean.species,
        note: clean.note,
        updatedAt: new Date().toISOString(),
      };
      if (idx === -1) {
        items.unshift(record);
      } else {
        items[idx] = record;
      }
      items.sort((a, b) => String(a.province).localeCompare(String(b.province), "id"));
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
