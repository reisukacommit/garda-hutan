import fs from "node:fs";
import path from "node:path";

const DEFAULT_DONATIONS_PATH = path.resolve(
  process.cwd(),
  ".data",
  "donations.json"
);

export const VALID_DONATION_STATUSES = new Set([
  "PENDING",
  "SUCCESS",
  "FAILED",
  "EXPIRED",
]);

/**
 * Store donasi berbasis file JSON lokal dengan penulisan atomik (.tmp -> rename).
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
    async createDonation({
      invoice,
      amount,
      displayName = "",
      isAnonymous = false,
      dokuRequestId = null,
      createdAt = new Date().toISOString(),
    }) {
      const items = readAll();
      const record = {
        invoice,
        type: "bibit",
        amount,
        status: "PENDING",
        displayName,
        isAnonymous: Boolean(isAnonymous),
        createdAt,
        paidAt: null,
        dokuRequestId,
      };
      items.unshift(record);
      writeAll(items);
      return record;
    },

    async getDonationByInvoice(invoice) {
      if (!invoice) return null;
      const items = readAll();
      return items.find((item) => item.invoice === invoice) || null;
    },

    /**
     * Memperbarui status donasi. Transisi hanya boleh maju dari PENDING
     * agar notifikasi ganda atau check-status berulang bersifat idempoten.
     */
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
        // Sudah final (SUCCESS/FAILED/EXPIRED), abaikan mutasi status lebih lanjut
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
        paidAt: nextStatus === "SUCCESS" ? paidAt || new Date().toISOString() : current.paidAt,
        dokuRequestId:
          dokuRequestId !== undefined ? dokuRequestId : current.dokuRequestId,
      };
      items[idx] = updated;
      writeAll(items);
      return updated;
    },
  };
}

const defaultStore = createFileDonationStore();

export const createDonation = (data) => defaultStore.createDonation(data);
export const getDonationByInvoice = (invoice) =>
  defaultStore.getDonationByInvoice(invoice);
export const updateDonationStatus = (invoice, nextStatus, opts) =>
  defaultStore.updateDonationStatus(invoice, nextStatus, opts);
