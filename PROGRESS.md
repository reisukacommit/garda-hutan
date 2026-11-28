# Progress Implementasi Fitur Ringkasan Kondisi Terkini

Status per 28 November 2026.

## Ringkasan Status

- [x] **Langkah 0 - Eksplorasi Kode & Desain Awal**
  - Pemetaan `src/lib/firms.js`, `src/app/api/telemetry/route.js`, komponen kartu, dan dark theme.
- [x] **Langkah 1 - Data & Kalkulasi Deterministik (`facts.js`)**
  - Rolling 24 jam berbasis waktu pengamatan satelit (`data_as_of`), deduplikasi <= 30 menit lintas satelit.
  - Normalisasi confidence (VIIRS l/n/h dan MODIS 0-100), perbandingan konsistensi sensor, delta persen (null jika prev < 30).
  - Agregasi top 5 provinsi, klaster grid 0,25 derajat, haversine 100 km stasiun, dan delta cuaca Open-Meteo `past_days=1`.
- [x] **Langkah 2 - Narasi, Validasi & Penyimpanan**
  - `narrate.js`: integrasi AI SDK dengan system prompt Indonesia anti-halusinasi dan retry 1x.
  - `validate.js`: ekstraksi angka Indonesia (1.471 / 26,1), verifikasi eksistensi angka di facts, validasi `fact_refs`, dan pencegahan frasa terlarang.
  - `template.js`: generator deterministik fallback dengan `generated_by = "template"`.
  - `store.js`: adaptor penyimpanan file JSON lokal di `.data/summaries.json` (30 entri).
- [x] **Langkah 3 - API Non-Blocking & Mekanisme Cache**
  - `GET /api/summary/latest`: non-blocking (langsung mengembalikan cache atau status `menyiapkan` jika kosong).
  - Background regeneration dengan single-flight lock berkedaluwarsa 2 menit dan timeout total pipeline 60 detik.
  - Panggilan LLM dibatasi timeout 20 detik (`AbortSignal.timeout(20000)`), `maxRetries: 0` per model, dan `thinkingBudget: 0`.
  - `POST /api/cron/summary`: otorisasi `CRON_SECRET`.
- [x] **Langkah 4 - Tampilan UI (`AiSummaryCard.jsx`)**
  - Dark theme terintegrasi tepat di atas 3 kartu statistik dashboard.
  - Skeleton loading saat memuat atau saat menerima status `menyiapkan` (polling ringan tiap 3 detik).
  - Badge status level, timestamp WIB, 3 sorotan, disclaimer satelit, dan tooltip `fallback_reason`.
  - Perbaikan ESLint React 19: ref diperbarui via `useEffect`, pemanggilan pertama via `queueMicrotask` agar tidak dianggap setState sinkron di dalam effect.
- [x] **Langkah 5 - Pengujian Unit & Integrasi**
  - 13/13 test lulus (`tests/summary/facts.test.mjs` & `tests/summary/narrate_validate_store.test.mjs`).
  - Skrip diagnosis `scripts/test-gemini.mjs` untuk pengujian konektivitas, HTTP/2, dan setelan thinking.
- [x] **Cascade Model Cadangan & Penyelamatan GardaBot**
  - Variabel lingkungan: `GEMINI_MODEL` (utama) dan `GEMINI_FALLBACK_MODELS` (daftar cadangan dipisah koma).
  - Urutan percobaan: Model utama timeout 20 detik, maxRetries 0 -> jika gagal/overload/unsupported lanjut ke model berikutnya -> fallback template deterministik.
  - Field `model_used` tercatat pada entri ringkasan; kegagalan per model dicatat di `fallback_reason` tanpa membocorkan rahasia.
  - Modul bersama `callGeminiWithFallback` dipasang di `src/app/api/chat/route.js` menggantikan hardcode model lama agar GardaBot tidak jatuh ke mesin lokal.
- [x] **Tugas B - Sinkronisasi Pipeline Dashboard**
  - `src/lib/firms.js`: `fetchFirmsHotspots` kini memanggil `fetchFirmsMultiDayHotspots(8)` (fetch multi-hari ber-cache 3 menit), `dedupeHotspots` lintas satelit, dan jendela rolling 24 jam tepat `[data_as_of - 24h, data_as_of]`.
  - Kartu dashboard (`/api/hotspots`), GardaBot chat (`callGeminiWithFallback`), dan `facts.js` sekarang berbagi satu pipeline — tidak ada lagi `day_range=1` atau `dedupeHotspotsLegacy`.
  - Definisi kritis tidak berubah: `frp >= 40 || brightness >= 340`.
  - Shape respons `/api/hotspots` tetap kompatibel (`count`, `metrics`, `provinceBreakdown`, `data`).
  - Test konsistensi otomatis: `facts.hotspot.total_24h`, `kritis_count`, `frp_max`, `provinsi teratas + jumlah` == `aggregateHotspotMetrics` dari data yang sama (lulus di facts.test.mjs).

- [x] **Tugas C1 - Format Angka Desimal Indonesia**
  - `template.js` → `fmtNum`: format desimal menggunakan koma (20,2% dan 67,8%); menangani nilai integer dan null.
  - `narrate.js` SYSTEM_PROMPT: aturan wajib format koma ditegaskan.
  - `validate.js` → `parseIndonesianNumber`: sudah menerima kedua format (koma dan titik) saat memvalidasi angka.

- [x] **Tugas C2 - status_level Berbasis Tren & Risiko**
  - `config.js` STATUS_LEVEL_THRESHOLDS: hapus `kritisCount`; ganti dengan `selisihVsRata7hPersen` (lonjakan tren vs rata-rata 7 hari).
  - Aturan (dari config.js):
    - `perlu_perhatian`: lonjakan tren >= 50% ATAU stasiunRawan >= 3 ATAU US-AQI > 150
    - `waspada`: lonjakan tren >= 20% ATAU stasiunRawan >= 1 ATAU US-AQI > 100
    - `normal`: tren stabil/turun, 0 stasiun rawan, AQI <= 100
  - `computeStatusLevel` gunakan `selisihVsRata7hPersen ?? deltaPersen` (fallback ke delta 24h jika 7 hari tidak mencukupi).
  - `facts.js` → `buildFacts`: meneruskan parameter yang benar ke `computeStatusLevel`.

## Tabel Perbandingan Angka: Lama vs Baru (data nyata ~2026-11-27)

| Metrik | Lama (day_range=1 + dedupeHotspotsLegacy) | Efek dedupe saja | Efek jendela saja | Baru (rolling 24h + dedupeHotspots) |
|---|---|---|---|---|
| Total titik | 1.352 | 1.363 (+11) | 1.999 (+647) | **2.029** |
| Titik kritis | 575 | 581 (+6) | 587 (+12) | **597** |
| Provinsi teratas | Papua Selatan | Papua Selatan | Papua Selatan | **Papua Selatan** |
| Jumlah top provinsi | 836 | 843 | 1.351 | **1.376** |
| FRP max (MW) | 428,3 | 428,3 | 428,3 | **428,3** |

**Selisih dari jendela waktu**: +647 total / +12 kritis (day_range=1 ≈ 00:00–akhir hari kalender vs rolling tepat 24 jam sebelum data_as_of)  
**Selisih dari metode dedupe**: +11 total / +6 kritis (dedupeHotspotsLegacy vs dedupeHotspots lintas satelit)  
**Konsistensi**: `facts.hotspot.*` == `aggregateHotspotMetrics` untuk data yang sama ✓ (test lulus)

## Temuan Diagnosis Gemini API & Model

1. **Model Usang**: `gemini-2.5-flash` telah dipensiunkan oleh Google untuk API key baru/aktif.
2. **Lonjakan Beban & HTTP/2**: `gemini-3.8-flash` saat ini sering mengembalikan *high demand* (503) atau timeout jika tanpa batas retry ketat.
3. **Model Stabil**: `gemini-3-flash-preview` berhasil merespons cepat (~2,4 detik) dengan konfigurasi `thinkingBudget: 0`.
4. **Resiliensi**: Panggilan LLM dilindungi timeout 20 detik dan maxRetries 0 per percobaan, sehingga tidak pernah lagi menggantung 5-15 menit.

## Lint & Test Terakhir

- **node --test**: 13/13 lulus (28 Nov 2026)
- **npx eslint** semua file yang diubah: 0 error, 0 warning (28 Nov 2026)

- [x] **Fase 2 - GardaBot Hardening**
  - `src/lib/chat-helpers.js` (baru): helper murni yang bisa diuji tanpa Next.js runtime.
    - `checkRateLimit(ip, nowMs)`: rate limiter in-memory, 15 req/menit per IP, bucket mereset otomatis.
    - `sanitizeMessages(messages)`: potong ke 10 pesan terakhir, maks 500 karakter/pesan, normalkan role, filter kosong.
    - `buildFireContext(record)`: konteks untuk system prompt dari store record — tidak ada teks/angka hardcode seperti "7 stasiun" atau nama satelit tetap; semua angka dari data.
    - `generateHonestResponse(query, record)`: fallback lokal berbasis kata kunci, menggunakan data dari record bukan literal.
  - `src/app/api/chat/route.js`: diperbarui dengan perubahan minimal.
    - `customApiKey` dari body request dihapus; hanya gunakan `GEMINI_API_KEY` / `GOOGLE_GENERATIVE_AI_API_KEY` dari env.
    - Input disanitasi via `sanitizeMessages` sebelum diteruskan ke LLM.
    - Rate limit 429 dikembalikan jika IP melampaui batas.
    - Konteks data diambil dari `store.getLatest()` (satu sumber kebenaran, tidak memanggil FIRMS per pesan).
    - Timeout per model dipersingkat ke 12 detik (`CHAT_TIMEOUT_MS`).
  - `tests/chat/route.test.mjs` (baru): 12 test unit untuk rate limit (termasuk reset bucket), sanitasi, buildFireContext, dan generateHonestResponse.
  - **25/25 test lulus, lint 0 error 0 warning** (28 Nov 2026).

## Tugas Berikutnya (Menunggu Persetujuan Pengguna)

- Tidak ada tugas yang tertunda.
