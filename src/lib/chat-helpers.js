/**
 * src/lib/chat-helpers.js
 * Helper murni untuk chat route: rate limiter, sanitasi input, dan pembangun konteks.
 * Dipisahkan agar dapat diuji tanpa Next.js runtime.
 */

// ---------------------------------------------------------------------------
// Konstanta
// ---------------------------------------------------------------------------
export const MAX_MSG_CHARS = 500;
export const MAX_HISTORY = 10;
export const RATE_LIMIT = 15;        // maks permintaan per jendela
export const RATE_WINDOW_MS = 60_000; // 1 menit
export const CHAT_TIMEOUT_MS = 12_000;

// ---------------------------------------------------------------------------
// Rate limiter in-memory
// ---------------------------------------------------------------------------
const ipBuckets = new Map(); // Map<ip, { count: number, resetAt: number }>

/**
 * Periksa apakah permintaan dari `ip` masih dalam batas rate limit.
 * Mengembalikan true jika diizinkan, false jika melampaui batas.
 */
export function checkRateLimit(ip, nowMs = Date.now()) {
  let bucket = ipBuckets.get(ip);
  if (!bucket || nowMs >= bucket.resetAt) {
    bucket = { count: 0, resetAt: nowMs + RATE_WINDOW_MS };
    ipBuckets.set(ip, bucket);
  }
  bucket.count += 1;
  return bucket.count <= RATE_LIMIT;
}

// ---------------------------------------------------------------------------
// Validasi & sanitasi input pesan
// ---------------------------------------------------------------------------
/**
 * Validasi awal sebelum sanitasi:
 * - Jika ada pesan pengguna yang melebihi MAX_MSG_CHARS, kembalikan objek error.
 * - Pesan dari assistant tidak diperiksa panjangnya (konten kita sendiri).
 * Mengembalikan { ok: true } jika valid, { ok: false, message: string } jika tidak.
 */
export function validateMessages(messages) {
  if (!Array.isArray(messages)) return { ok: true };
  for (const m of messages) {
    if (m.role !== "assistant" && typeof m.content === "string" && m.content.length > MAX_MSG_CHARS) {
      return {
        ok: false,
        message: `Pesan terlalu panjang. Maksimal ${MAX_MSG_CHARS} karakter per pesan (pesan Anda: ${m.content.length} karakter).`,
      };
    }
  }
  return { ok: true };
}

/**
 * Potong riwayat pesan ke MAX_HISTORY terakhir, normalkan role (hanya "user" / "assistant"),
 * dan filter pesan kosong. Panjang konten sudah divalidasi sebelum fungsi ini dipanggil.
 */
export function sanitizeMessages(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .slice(-MAX_HISTORY)
    .map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: typeof m.content === "string" ? m.content : "",
    }))
    .filter((m) => m.content.trim());
}

// ---------------------------------------------------------------------------
// Pembangun konteks dari store ringkasan
// ---------------------------------------------------------------------------
/**
 * Membangun teks konteks untuk system prompt GardaBot dari record store ringkasan.
 * Semua angka diambil dari data — tidak ada teks hardcode seperti "7 stasiun" atau nama satelit tetap.
 */
export function buildFireContext(record) {
  if (!record) {
    return "Data kondisi terkini belum tersedia (ringkasan sedang disiapkan).";
  }

  const lines = [];

  if (record.headline) lines.push(`Ringkasan terkini: ${record.headline}`);
  if (record.ringkasan) lines.push(`Detail: ${record.ringkasan}`);

  lines.push("", "--- DATA FACTS ---");

  const hs = record.hotspot || {};
  if (hs.total_24h != null)              lines.push(`Titik panas aktif (24 jam): ${hs.total_24h}`);
  if (hs.kritis_count != null)           lines.push(`Titik berdaya api kritis: ${hs.kritis_count}`);
  if (hs.frp_max != null)                lines.push(`FRP maksimum (MW): ${hs.frp_max}`);
  if (hs.delta_persen != null)           lines.push(`Perubahan vs periode sebelumnya: ${hs.delta_persen}%`);
  if (hs.selisih_vs_rata_7h_persen != null)
    lines.push(`Selisih vs rata-rata 7 hari: ${hs.selisih_vs_rata_7h_persen}%`);
  if (Array.isArray(hs.per_provinsi) && hs.per_provinsi.length) {
    const top5 = hs.per_provinsi
      .slice(0, 5)
      .map((p) => `${p.provinsi} (${p.jumlah})`)
      .join(", ");
    lines.push(`5 provinsi teratas: ${top5}`);
  }

  const c = record.cuaca || {};
  if (c.rata_suhu != null)              lines.push(`Rata-rata suhu: ${c.rata_suhu} °C`);
  if (c.rata_kelembaban != null)        lines.push(`Rata-rata kelembapan: ${c.rata_kelembaban}%`);
  if (c.jumlah_stasiun_rawan != null)   lines.push(`Stasiun risiko tinggi/ekstrem: ${c.jumlah_stasiun_rawan}`);
  if (c.stasiun_aqi_tertinggi) {
    const aq = c.stasiun_aqi_tertinggi;
    lines.push(
      `AQI tertinggi: ${aq.us_aqi} (${aq.kategori}) di ${aq.nama}${aq.provinsi ? ", " + aq.provinsi : ""}`
    );
  }
  if (c.level_risiko)   lines.push(`Level risiko kebakaran: ${c.level_risiko}`);
  if (c.angin_maks)     lines.push(`Angin terkencang: ${c.angin_maks.kecepatan_kmh} km/j di ${c.angin_maks.stasiun}`);

  const meta = record.meta || {};
  const sensors = meta.sensor;
  if (Array.isArray(sensors) && sensors.length)
    lines.push(`Satelit / sensor aktif: ${sensors.join(", ")}`);
  const kd = meta.kualitas_data || {};
  if (kd.stasiun_online != null && kd.stasiun_total != null)
    lines.push(`Stasiun cuaca online: ${kd.stasiun_online} dari ${kd.stasiun_total}`);
  if (meta.data_as_of_wib_jam)
    lines.push(`Data per: ${meta.data_as_of_wib_jam} WIB`);

  lines.push(
    "",
    "PENTING: Tidak ada API publik real-time untuk data progres penanaman/reboisasi atau deforestasi per lokasi. " +
      'JANGAN mengarang angka seperti "X hektar sudah dipulihkan" atau "Y pohon tertanam". ' +
      "Jika ditanya hal itu, jelaskan dengan jujur bahwa data semacam itu tidak tersedia real-time via API publik."
  );

  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Fallback respons lokal berbasis kata kunci
// ---------------------------------------------------------------------------
export function generateHonestResponse(query, record) {
  const q = (query || "").toLowerCase().trim();
  const hs = record?.hotspot || {};
  const count    = hs.total_24h ?? null;
  const critical = hs.kritis_count ?? null;
  const topProv  = Array.isArray(hs.per_provinsi) ? hs.per_provinsi : [];
  const cuaca    = record?.cuaca || {};
  const sensors  = record?.meta?.sensor || [];
  const kd       = record?.meta?.kualitas_data || {};
  const stLabel  = kd.stasiun_total != null ? kd.stasiun_total + " stasiun" : "beberapa stasiun";

  if (
    q.includes("update") || q.includes("kebakaran") || q.includes("karhutla") ||
    q.includes("titik api") || q.includes("hotspot") || q.includes("titik panas")
  ) {
    const provList = topProv.length
      ? topProv.slice(0, 5).map((t, i) => `${i + 1}. **${t.provinsi}** &mdash; ${t.jumlah} titik`).join("\n")
      : "Data belum tersedia saat ini.";
    const satLabel = sensors.length ? sensors.join(", ") : "NASA FIRMS";
    return `### Titik Panas Aktif (NASA FIRMS, real-time)\n\nSaat ini terdeteksi **${count ?? "?"} titik panas** dari ${satLabel}, dengan **${critical ?? "?"}** di antaranya berdaya api kritis.\n\n5 provinsi dengan deteksi terbanyak:\n${provList}\n\nCatatan penting: NASA FIRMS mendeteksi **anomali termal / titik panas**, yang mencakup kebakaran vegetasi, pembukaan lahan, dan pembakaran pertanian &mdash; tidak semuanya kebakaran hutan. Tingkat kepercayaan (confidence) tiap titik bervariasi.`;
  }

  if (
    q.includes("reboisasi") || q.includes("penanaman") || q.includes("pulih") ||
    q.includes("rehabilitasi") || q.includes("pohon tertanam") || q.includes("perbaiki")
  ) {
    return `### Soal Data Reboisasi / Penanaman\n\nSaya harus jujur: **tidak ada API publik real-time** yang menyediakan data progres penanaman pohon atau luas hutan yang dipulihkan per lokasi. Karena itu saya tidak menampilkan angka seperti "X hektar sudah pulih" atau "Y pohon tertanam" &mdash; angka semacam itu akan jadi data karangan.\n\nYang tersedia secara **real-time** di platform ini:\n* Titik panas aktif (NASA FIRMS) &mdash; ${count != null ? count + " deteksi hari ini" : "lihat peta"}.\n* Kualitas udara & cuaca (Open-Meteo) di panel Telemetri.\n\nJika Anda ingin turun aksi, gunakan tombol **Daftar Relawan** &mdash; itu fitur pendaftaran (bukan klaim data existing). Wilayah prioritasnya diambil dari provinsi dengan titik panas terbanyak.`;
  }

  if (
    q.includes("deforestasi") || q.includes("gundul") ||
    q.includes("penebangan") || q.includes("sawit")
  ) {
    const topLabel = topProv.length
      ? topProv[0].provinsi + " (" + topProv[0].jumlah + " titik)"
      : "lihat peta";
    return `### Soal Data Deforestasi\n\nSama seperti reboisasi, data deforestasi per lokasi secara **real-time tidak tersedia via API publik** yang saya bisa akses di sini (layanan seperti Global Forest Watch memerlukan kunci API tersendiri). Jadi saya tidak memberi angka spesifik yang berisiko tidak akurat.\n\nYang bisa saya tunjukkan secara nyata: **sebaran titik panas** dari NASA FIRMS (indikasi aktivitas pembakaran/pembukaan lahan). Provinsi dengan titik panas terbanyak saat ini: ${topLabel}.`;
  }

  if (
    q.includes("relawan") || q.includes("daftar") ||
    q.includes("gabung") || q.includes("adopsi")
  ) {
    return `### Cara Daftar Relawan\n\n1. Klik tombol **"Daftar Relawan Reboisasi"** di atas.\n2. Pilih wilayah prioritas &mdash; daftarnya diambil dari provinsi dengan titik panas terbanyak (data NASA FIRMS nyata).\n3. Isi nama, WhatsApp, domisili, dan peran yang diminati.\n4. Sistem menerbitkan E-Tiket Relawan digital.\n\nIni adalah fitur **pendaftaran**, bukan klaim jumlah relawan yang sudah ada. Untuk adopsi bibit, Anda memilih spesies pohon endemik (Ulin, Meranti, Jelutung, dll) &mdash; info spesies tersebut faktual.`;
  }

  if (
    q.includes("udara") || q.includes("cuaca") || q.includes("aqi") ||
    q.includes("pm") || q.includes("asap") || q.includes("angin")
  ) {
    const aqiInfo = cuaca.stasiun_aqi_tertinggi
      ? `AQI tertinggi saat ini: **${cuaca.stasiun_aqi_tertinggi.us_aqi}** (${cuaca.stasiun_aqi_tertinggi.kategori}) di ${cuaca.stasiun_aqi_tertinggi.nama}.`
      : "Lihat panel Telemetri untuk AQI terkini.";
    return `### Kualitas Udara & Cuaca (Open-Meteo, real-time)\n\nData ini ditampilkan di panel **Telemetri Atmosfer** untuk ${stLabel} di wilayah rawan (Kalimantan, Sumatera, Papua, dll).\n\n${aqiInfo}\n\nTiap stasiun menampilkan: PM2.5, PM10, US-AQI, suhu, kelembapan, kecepatan angin, serta **risiko kebakaran (FDRS)**. Semua angka diambil langsung dari API Open-Meteo, bukan karangan.`;
  }

  return `### Halo! Saya GardaBot AI\n\nSaya hanya memberi angka yang **benar-benar real-time** dari API publik:\n* **Titik panas** dari NASA FIRMS &mdash; ${count != null ? count + " deteksi aktif hari ini" : "lihat peta"}.\n* **Kualitas udara & cuaca** dari Open-Meteo (panel Telemetri).\n\nUntuk data progres reboisasi atau deforestasi per lokasi, saya **tidak mengarang angka** karena tidak ada API publik real-time untuk itu. Coba tanya: "update titik panas hari ini" atau "kualitas udara di mana saja yang dipantau".`;
}
