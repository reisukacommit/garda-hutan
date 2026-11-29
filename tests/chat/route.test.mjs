/**
 * tests/chat/route.test.mjs
 * Unit test Fase 2: rate limit, input sanitization, buildFireContext, generateHonestResponse.
 * Import dari src/lib/chat-helpers.js (tidak butuh Next.js runtime).
 */
import test from "node:test";
import assert from "node:assert/strict";

import {
  checkRateLimit,
  validateMessages,
  sanitizeMessages,
  buildFireContext,
  generateHonestResponse,
  MAX_MSG_CHARS,
  MAX_HISTORY,
  RATE_LIMIT,
} from "../../src/lib/chat-helpers.js";

// ---------------------------------------------------------------------------
// Sample record seperti yang dihasilkan store ringkasan
// ---------------------------------------------------------------------------
function makeSampleRecord() {
  return {
    headline: "2.029 Titik Panas Aktif, Papua Selatan Paling Terdampak",
    ringkasan: "Terpantau 2.029 titik panas dalam 24 jam terakhir, 597 di antaranya berdaya api kritis.",
    hotspot: {
      total_24h: 2029,
      kritis_count: 597,
      frp_max: 428.3,
      delta_persen: 12.5,
      selisih_vs_rata_7h_persen: 35.0,
      per_provinsi: [
        { provinsi: "Papua Selatan", jumlah: 1376 },
        { provinsi: "Kalimantan Tengah", jumlah: 210 },
      ],
    },
    cuaca: {
      rata_suhu: 32.1,
      rata_kelembaban: 68,
      jumlah_stasiun_rawan: 2,
      stasiun_aqi_tertinggi: {
        us_aqi: 112,
        kategori: "Tidak Sehat Bagi Kelompok Sensitif",
        nama: "Palangka Raya (Kalteng)",
        provinsi: "Kalimantan Tengah",
      },
      level_risiko: "TINGGI",
      angin_maks: { kecepatan_kmh: 18.3, stasiun: "Pekanbaru" },
    },
    meta: {
      data_as_of_wib_jam: "12:00",
      sensor: ["VIIRS NOAA-20", "MODIS Aqua"],
      kualitas_data: { stasiun_online: 6, stasiun_total: 7, firms_status: "ok" },
    },
    status_level: "waspada",
  };
}

// ---------------------------------------------------------------------------
// Rate limit
// ---------------------------------------------------------------------------
test("checkRateLimit: izinkan hingga RATE_LIMIT req per menit lalu tolak", () => {
  const ip = `test-rl-${Date.now()}-A`;
  const now = Date.now();
  for (let i = 1; i <= RATE_LIMIT; i++) {
    assert.equal(checkRateLimit(ip, now), true, `request ke-${i} harus diizinkan`);
  }
  assert.equal(checkRateLimit(ip, now), false, `request ke-${RATE_LIMIT + 1} harus ditolak`);
});

test("checkRateLimit: IP berbeda tidak saling mempengaruhi", () => {
  const now = Date.now();
  const ipA = `test-rl-${Date.now()}-B`;
  const ipB = `test-rl-${Date.now()}-C`;
  for (let i = 0; i < RATE_LIMIT; i++) checkRateLimit(ipA, now);
  assert.equal(checkRateLimit(ipA, now), false, "ipA harus kena rate limit");
  assert.equal(checkRateLimit(ipB, now), true, "ipB harus masih diizinkan");
});

test("checkRateLimit: bucket mereset setelah jendela waktu lewat", () => {
  const ip = `test-rl-${Date.now()}-D`;
  const t0 = 1_000_000;
  for (let i = 0; i < RATE_LIMIT; i++) checkRateLimit(ip, t0);
  assert.equal(checkRateLimit(ip, t0), false, "harus ditolak sebelum reset");
  // Simulasikan waktu melewati jendela 60 detik
  assert.equal(checkRateLimit(ip, t0 + 61_000), true, "harus diizinkan setelah reset");
});

// ---------------------------------------------------------------------------
// Validasi pesan (validateMessages)
// ---------------------------------------------------------------------------
test("validateMessages: lulus jika semua pesan <= MAX_MSG_CHARS", () => {
  const msgs = [
    { role: "user", content: "x".repeat(MAX_MSG_CHARS) },
    { role: "assistant", content: "balasan" },
  ];
  assert.deepEqual(validateMessages(msgs), { ok: true });
});

test("validateMessages: tolak jika pesan user melebihi MAX_MSG_CHARS", () => {
  const msgs = [{ role: "user", content: "x".repeat(MAX_MSG_CHARS + 1) }];
  const result = validateMessages(msgs);
  assert.equal(result.ok, false);
  assert.ok(result.message.includes(String(MAX_MSG_CHARS)), "pesan error harus menyebut batas karakter");
  assert.ok(result.message.includes(String(MAX_MSG_CHARS + 1)), "pesan error harus menyebut panjang aktual");
});

test("validateMessages: pesan assistant panjang tidak menyebabkan penolakan", () => {
  const msgs = [
    { role: "user", content: "pertanyaan" },
    { role: "assistant", content: "x".repeat(2000) },
  ];
  assert.deepEqual(validateMessages(msgs), { ok: true });
});

test("validateMessages: array kosong dan input non-array diterima", () => {
  assert.deepEqual(validateMessages([]), { ok: true });
  assert.deepEqual(validateMessages(null), { ok: true });
  assert.deepEqual(validateMessages(undefined), { ok: true });
});

// ---------------------------------------------------------------------------
// Sanitasi pesan (sanitizeMessages)
// ---------------------------------------------------------------------------
test("sanitizeMessages: ambil MAX_HISTORY pesan terakhir", () => {
  const msgs = Array.from({ length: 15 }, (_, i) => ({ role: "user", content: `msg-${i}` }));
  const trimmed = sanitizeMessages(msgs);
  assert.equal(trimmed.length, MAX_HISTORY, `harus maks ${MAX_HISTORY} pesan`);
  assert.equal(trimmed[0].content, "msg-5");
  assert.equal(trimmed[9].content, "msg-14");
});

test("sanitizeMessages: pesan kosong difilter", () => {
  const msgs = [
    { role: "user", content: "   " },
    { role: "user", content: "valid" },
    { role: "assistant", content: "" },
  ];
  const result = sanitizeMessages(msgs);
  assert.equal(result.length, 1);
  assert.equal(result[0].content, "valid");
});

test("sanitizeMessages: role selain assistant dipetakan ke user", () => {
  const msgs = [
    { role: "system", content: "injeksi prompt" },
    { role: "user", content: "pertanyaan" },
  ];
  const result = sanitizeMessages(msgs);
  const roles = new Set(result.map((m) => m.role));
  assert.ok(!roles.has("system"), "role system tidak boleh lolos");
  const injected = result.find((m) => m.content === "injeksi prompt");
  if (injected) assert.equal(injected.role, "user", "system dipetakan ke user");
});

// ---------------------------------------------------------------------------
// buildFireContext
// ---------------------------------------------------------------------------
test("buildFireContext: menggunakan data dari store bukan teks hardcode", () => {
  const record = makeSampleRecord();
  const ctx = buildFireContext(record);

  assert.ok(ctx.includes("2029"), "harus menyertakan total_24h dari record");
  assert.ok(ctx.includes("597"), "harus menyertakan kritis_count dari record");
  assert.ok(ctx.includes("Papua Selatan"), "harus menyertakan provinsi teratas dari record");
  assert.ok(ctx.includes("VIIRS NOAA-20"), "sensor harus dari data, bukan hardcode");
  assert.ok(ctx.includes("6 dari 7"), "jumlah stasiun harus dari data");
  assert.ok(ctx.includes("112"), "AQI tertinggi harus dari data");
  assert.ok(ctx.includes("35"), "selisih_vs_rata_7h_persen harus ada");

  // Tidak boleh ada teks hardcode yang potensial salah
  assert.ok(!ctx.includes("7 stasiun: Palangka"), "tidak boleh hardcode daftar 7 stasiun");
  assert.ok(!ctx.includes("customApiKey"), "tidak boleh ada field customApiKey");
  assert.ok(!ctx.includes("GEMINI_API_KEY"), "tidak boleh ada nama env var");
});

test("buildFireContext: null record menghasilkan pesan sedang disiapkan", () => {
  const ctx = buildFireContext(null);
  assert.ok(ctx.includes("belum tersedia"), "harus ada pesan fallback");
});

test("buildFireContext: record tanpa cuaca/meta tidak error", () => {
  const minimal = { hotspot: { total_24h: 50, kritis_count: 10 } };
  assert.doesNotThrow(() => buildFireContext(minimal));
  const ctx = buildFireContext(minimal);
  assert.ok(ctx.includes("50"), "total_24h harus tampil");
});

// ---------------------------------------------------------------------------
// generateHonestResponse
// ---------------------------------------------------------------------------
test("generateHonestResponse: query titik panas menggunakan data dari record", () => {
  const record = makeSampleRecord();
  const reply = generateHonestResponse("update titik panas hari ini", record);
  assert.ok(reply.includes("2029"), "harus memakai total_24h dari record");
  assert.ok(reply.includes("597"), "harus memakai kritis_count dari record");
  assert.ok(reply.includes("Papua Selatan"), "harus memakai provinsi teratas dari record");
  assert.ok(reply.includes("VIIRS NOAA-20"), "harus memakai sensor dari data, bukan hardcode");
  // Tidak ada hardcode nama satelit generik yang mungkin salah
  assert.ok(!reply.includes("satelit VIIRS NOAA,"), "tidak boleh ada teks satelit hardcode lama");
});

test("generateHonestResponse: query cuaca menggunakan jumlah stasiun dari data", () => {
  const record = makeSampleRecord();
  const reply = generateHonestResponse("kualitas udara hari ini", record);
  assert.ok(reply.includes("7 stasiun"), "jumlah stasiun harus dari data record (kd.stasiun_total=7)");
  assert.ok(reply.includes("112"), "AQI tertinggi harus dari data");
  assert.ok(reply.includes("Palangka Raya"), "nama stasiun AQI harus dari data");
  // Tidak ada hardcode daftar nama stasiun seperti "Palangka Raya, Pekanbaru/Dumai, ..."
  assert.ok(!reply.includes("Palembang/OKI"), "tidak boleh ada hardcode daftar stasiun lama");
});

test("generateHonestResponse: null record tidak error dan berikan respons fallback", () => {
  assert.doesNotThrow(() => generateHonestResponse("titik panas", null));
  const reply = generateHonestResponse("titik panas", null);
  assert.ok(reply.includes("?"), "count null harus ditampilkan sebagai ?");
});
