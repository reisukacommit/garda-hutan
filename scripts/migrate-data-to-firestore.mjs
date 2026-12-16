import fs from "node:fs";
import path from "node:path";
import { getFirestoreDb } from "../src/lib/firebase-admin.js";

function readJsonArray(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

async function insertIfAbsent(docRef, record) {
  return docRef.firestore.runTransaction(async (tx) => {
    const snap = await tx.get(docRef);
    if (snap.exists) {
      return false;
    }
    tx.create(docRef, record);
    return true;
  });
}

async function migrateDonations(db, dataDir) {
  const items = readJsonArray(path.join(dataDir, "donations.json"));
  let migrated = 0;
  let skipped = 0;

  for (const item of items) {
    const invoice = typeof item?.invoice === "string" ? item.invoice.trim() : "";
    if (!invoice) {
      skipped += 1;
      continue;
    }
    const inserted = await insertIfAbsent(
      db.collection("donations").doc(invoice),
      item
    );
    if (inserted) migrated += 1;
    else skipped += 1;
  }

  return { total: items.length, migrated, skipped };
}

async function migrateAllocations(db, dataDir) {
  const items = readJsonArray(path.join(dataDir, "allocations.json"));
  let migrated = 0;
  let skipped = 0;

  for (const item of items) {
    const province =
      typeof item?.province === "string"
        ? item.province.replace(/\s+/g, " ").trim()
        : "";
    if (!province) {
      skipped += 1;
      continue;
    }
    const docId = province.toLowerCase();
    const inserted = await insertIfAbsent(
      db.collection("allocations").doc(docId),
      { ...item, province }
    );
    if (inserted) migrated += 1;
    else skipped += 1;
  }

  return { total: items.length, migrated, skipped };
}

async function main() {
  const db = getFirestoreDb();
  if (!db) {
    console.error("Konfigurasi Firebase Admin tidak tersedia. Jalankan dengan --env-file=.env.local");
    process.exit(1);
  }

  const dataDir = path.resolve(process.cwd(), ".data");
  const donations = await migrateDonations(db, dataDir);
  const allocations = await migrateAllocations(db, dataDir);

  console.log("Migrasi selesai:", { donations, allocations });
}

main().catch((err) => {
  console.error("Migrasi gagal:", err?.message || "unknown_error");
  process.exit(1);
});
