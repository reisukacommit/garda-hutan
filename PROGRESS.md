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
- [x] **Langkah 5 - Pengujian Unit & Integrasi**
  - 13/13 test lulus (`tests/summary/facts.test.mjs` & `tests/summary/narrate_validate_store.test.mjs`).
  - Skrip diagnosis `scripts/test-gemini.mjs` untuk pengujian konektivitas, HTTP/2, dan setelan thinking.
- [x] **Cascade Model Cadangan & Penyelamatan GardaBot**
  - Variabel lingkungan: `GEMINI_MODEL` (utama) dan `GEMINI_FALLBACK_MODELS` (daftar cadangan dipisah koma).
  - Urutan percobaan: Model utama timeout 20 detik, maxRetries 0 -> jika gagal/overload/unsupported lanjut ke model berikutnya -> fallback template deterministik.
  - Field `model_used` tercatat pada entri ringkasan; kegagalan per model dicatat di `fallback_reason` tanpa membocorkan rahasia.
  - Modul bersama `callGeminiWithFallback` dipasang di `src/app/api/chat/route.js` menggantikan hardcode model lama agar GardaBot tidak jatuh ke mesin lokal.

## Temuan Diagnosis Gemini API & Model

1. **Model Usang**: `gemini-2.5-flash` telah dipensiunkan oleh Google untuk API key baru/aktif.
2. **Lonjakan Beban & HTTP/2**: `gemini-3.8-flash` saat ini sering mengembalikan *high demand* (503) atau timeout jika tanpa batas retry ketat.
3. **Model Stabil**: `gemini-3-flash-preview` berhasil merespons cepat (~2,4 detik) dengan konfigurasi `thinkingBudget: 0`.
4. **Resiliensi**: Panggilan LLM dilindungi timeout 20 detik dan maxRetries 0 per percobaan, sehingga tidak pernah lagi menggantung 5-15 menit.

## Tugas Berikutnya (Menunggu Persetujuan Pengguna)

- [ ] **Sinkronisasi Dashboard**: Penyatuan pipeline kartu dashboard dan facts.js (evaluasi day_range=1 vs rolling 24h dan metode dedupe).
- [ ] **Tuning status_level**: Penyesuaian ambang berbasis deviasi vs rata-rata 7 hari.
- [ ] **Fase 2 - Perbaikan GardaBot Lanjutan**: Pembacaan facts dari store bersama, pembersihan body request API key kustom, dan pembatasan rate limit.
