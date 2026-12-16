import { getFirestoreDb } from "./firebase-admin.js";

const VOLUNTEERS_COLLECTION = "volunteers";

/**
 * Menyimpan pendaftaran relawan baru ke koleksi Firestore "volunteers".
 */
export async function createVolunteer({
  ticketId,
  name,
  email,
  phone,
  city,
  location,
  role,
  createdAt = new Date().toISOString(),
}) {
  const db = getFirestoreDb();
  if (!db) {
    throw new Error("Layanan penyimpanan relawan tidak tersedia");
  }

  const record = {
    ticketId,
    name,
    email,
    phone,
    city,
    location,
    role,
    createdAt,
  };

  await db.collection(VOLUNTEERS_COLLECTION).doc(ticketId).set(record);
  return record;
}

/**
 * Mengambil daftar pendaftaran relawan dari Firestore, diurutkan terbaru di atas.
 */
export async function listVolunteers({ limit = 200 } = {}) {
  const db = getFirestoreDb();
  if (!db) {
    return { configured: false, items: [] };
  }

  const snap = await db
    .collection(VOLUNTEERS_COLLECTION)
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();

  const items = snap.docs.map((doc) => {
    const d = doc.data() || {};
    return {
      id: doc.id,
      ticketId: d.ticketId || doc.id,
      name: d.name || "",
      email: d.email || "",
      phone: d.phone || "",
      city: d.city || "",
      location: d.location || "",
      role: d.role || "",
      createdAt: d.createdAt || null,
    };
  });

  return { configured: true, items };
}
