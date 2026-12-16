import fs from "node:fs";
import path from "node:path";
import { SUMMARY_HISTORY_LIMIT } from "./config.js";
import { getFirestoreDb } from "../firebase-admin.js";

const DEFAULT_STORE_PATH = path.resolve(process.cwd(), ".data", "summaries.json");
const SUMMARIES_COLLECTION = "summaries";

/**
 * Adaptor penyimpanan ringkasan berbasis Firestore (koleksi "summaries").
 */
export function createFirestoreSummaryStore(
  getDbFn = getFirestoreDb,
  limit = SUMMARY_HISTORY_LIMIT
) {
  function requireDb() {
    const db = typeof getDbFn === "function" ? getDbFn() : getDbFn;
    if (!db) {
      throw new Error("Firestore belum dikonfigurasi");
    }
    return db;
  }

  return {
    async getLatest() {
      const db = requireDb();
      const snap = await db
        .collection(SUMMARIES_COLLECTION)
        .orderBy("generated_at", "desc")
        .limit(1)
        .get();
      return snap.empty ? null : snap.docs[0].data();
    },

    async save(record) {
      const db = requireDb();
      const rawId = record?.generated_at || new Date().toISOString();
      const docId = String(rawId).replace(/[^0-9A-Za-z_-]/g, "_");
      await db.collection(SUMMARIES_COLLECTION).doc(docId).set(record);
      return record;
    },

    async listHistory(maxItems = limit) {
      const db = requireDb();
      const snap = await db
        .collection(SUMMARIES_COLLECTION)
        .orderBy("generated_at", "desc")
        .limit(maxItems)
        .get();
      return snap.docs.map((doc) => doc.data());
    },
  };
}

/**
 * Adaptor penyimpanan berbasis file JSON lokal (fallback / pengujian offline).
 */
export function createFileSummaryStore(filePath = DEFAULT_STORE_PATH, limit = SUMMARY_HISTORY_LIMIT) {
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
    async getLatest() {
      const items = readAll();
      return items.length > 0 ? items[0] : null;
    },

    async save(record) {
      const items = readAll();
      const next = [record, ...items].slice(0, limit);
      writeAll(next);
      return record;
    },

    async listHistory(maxItems = limit) {
      const items = readAll();
      return items.slice(0, maxItems);
    },
  };
}

const firestoreStore = createFirestoreSummaryStore();
const defaultStore = createFileSummaryStore();

function getActiveStore() {
  return getFirestoreDb() ? firestoreStore : defaultStore;
}

export const getLatest = () => getActiveStore().getLatest();
export const save = (record) => getActiveStore().save(record);
export const listHistory = (maxItems) => getActiveStore().listHistory(maxItems);
