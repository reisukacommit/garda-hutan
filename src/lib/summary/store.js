import fs from "node:fs";
import path from "node:path";
import { SUMMARY_HISTORY_LIMIT } from "./config.js";

const DEFAULT_STORE_PATH = path.resolve(process.cwd(), ".data", "summaries.json");

/**
 * Adaptor penyimpanan berbasis file JSON lokal.
 * Antarmuka (getLatest, save, listHistory) disiapkan agar mudah diganti ke Supabase nanti.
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
    const tmpPath = `${filePath}.tmp`;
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

const defaultStore = createFileSummaryStore();

export const getLatest = () => defaultStore.getLatest();
export const save = (record) => defaultStore.save(record);
export const listHistory = (maxItems) => defaultStore.listHistory(maxItems);
