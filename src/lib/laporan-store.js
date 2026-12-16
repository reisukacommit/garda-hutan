import { getFirestoreDb } from "./firebase-admin.js";

const REPORTS_COLLECTION = "reports";

/**
 * Menyimpan laporan titik api baru ke koleksi Firestore "reports".
 */
export async function createReport({
  reportCode,
  type,
  province,
  latitude = "",
  longitude = "",
  description,
  reporterName,
  reporterPhone,
  createdAt = new Date().toISOString(),
}) {
  const db = getFirestoreDb();
  if (!db) {
    throw new Error("Layanan penyimpanan laporan tidak tersedia");
  }

  const record = {
    reportCode,
    type,
    province,
    latitude,
    longitude,
    description,
    reporterName,
    reporterPhone,
    createdAt,
  };

  await db.collection(REPORTS_COLLECTION).doc(reportCode).set(record);
  return record;
}

/**
 * Mengambil daftar laporan titik api dari Firestore, diurutkan terbaru di atas.
 */
export async function listReports({ limit = 200 } = {}) {
  const db = getFirestoreDb();
  if (!db) {
    return { configured: false, items: [] };
  }

  const snap = await db
    .collection(REPORTS_COLLECTION)
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();

  const items = snap.docs.map((doc) => {
    const d = doc.data() || {};
    return {
      id: doc.id,
      reportCode: d.reportCode || doc.id,
      type: d.type || "",
      province: d.province || "",
      latitude: d.latitude || "",
      longitude: d.longitude || "",
      description: d.description || "",
      reporterName: d.reporterName || "",
      reporterPhone: d.reporterPhone || "",
      createdAt: d.createdAt || null,
    };
  });

  return { configured: true, items };
}
