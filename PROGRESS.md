# Progress Implementasi Fitur Ringkasan Kondisi Terkini & RAG GardaBot

Status per 29 November 2026.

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

- **node --test**: 35/35 lulus (29 Nov 2026)
- **npx eslint** semua file yang diubah dan file RAG baru: 0 error, 0 warning (29 Nov 2026)

- [x] **Fase 2 - GardaBot Hardening**
  - `src/lib/chat-helpers.js`: helper murni yang bisa diuji tanpa Next.js runtime.
    - `checkRateLimit(ip, nowMs)`: rate limiter in-memory, 15 req/menit per IP, bucket mereset otomatis.
    - `validateMessages(messages)`: tolak permintaan dengan HTTP 400 dan pesan jelas berbahasa Indonesia jika pesan pengguna > 500 karakter.
    - `sanitizeMessages(messages)`: ambil 10 pesan riwayat terakhir, normalkan role, filter kosong.
    - `buildFireContext(record)`: konteks untuk system prompt dari store record — tidak ada teks/angka hardcode; semua angka dari data.
    - `generateHonestResponse(query, record)`: fallback lokal berbasis kata kunci, menggunakan data dari record bukan literal.
  - `src/app/api/chat/route.js`: diperbarui dengan perubahan minimal.
    - `customApiKey` dari body request dihapus; hanya gunakan `GEMINI_API_KEY` / `GOOGLE_GENERATIVE_AI_API_KEY` dari env.
    - Validasi panjang input: return HTTP 400 jika melebihi 500 karakter.
    - Rate limit 429 dikembalikan jika IP melampaui batas.
    - Konteks data diambil dari `store.getLatest()` (satu sumber kebenaran, tidak memanggil FIRMS per pesan).
    - Timeout per model dipersingkat ke 12 detik (`CHAT_TIMEOUT_MS`).
  - `tests/chat/route.test.mjs`: 16 test unit untuk rate limit, validasi panjang 400, sanitasi, buildFireContext, dan generateHonestResponse.

- [x] **RAG GardaBot - Langkah 0 & Evaluasi Retrieval**
  - **Uji Model Embedding**: Diagnostik langsung ke API Gemini (`v1beta/models`).
    - `text-embedding-004`, `text-embedding-005`, dan `gemini-embedding-exp-03-07` tidak tersedia (404/pensiun).
    - Model yang aktif dan didukung: **`gemini-embedding-001`** (Gemini Embedding 001).
    - Mendukung `dimensions: 768` (`outputDimensionality: 768`) sehingga ukuran vektor efisien.
    - Ditambahkan ke `.env.example`: `GEMINI_EMBEDDING_MODEL=gemini-embedding-001`.
  - **Arsitektur RAG Modular**:
    - `src/lib/rag/config.js`: konfigurasi model, dimensi (768), timeout embedding query (4 detik), stopword Indonesia, dan jalur berkas.
    - `src/lib/rag/ingest.js`: chunker dokumen KB (7 dokumen non-`_`). Menghapus sitasi (`[S12]`, dll), melewati placeholder `[ISI`, membuang panduan/aturan AI di dalam dokumen, dan memecah FAQ per item dengan awalan `[judul dokumen > heading]`.
    - `src/lib/rag/store.js`: penyimpan dan pemuat index di `.data/kb-index.json`. Memeriksa model & dimensi di header berkas; jika tidak cocok, otomatis menandai index usang (`isOutdated = true`) dan fallback ke keyword.
    - `src/lib/rag/embed.js`: fungsi embedding batch (`embedManyChunks`) dan query (`embedQuery`) dengan batas timeout 4 detik dan penanganan error tanpa membocorkan secret.
    - `src/lib/rag/retrieve.js`: BM25 keyword retrieval (offline), semantic retrieval (cosine similarity), dan hybrid RRF.
    - `scripts/build-kb.mjs`: skrip CLI untuk mengekstrak 153 chunk dari 7 dokumen KB dan menyimpannya ke `.data/kb-index.json`. Dilengkapi batching (40 chunk/batch), jeda 65 detik antar batch untuk mematuhi kuota Free Tier (100 req/menit), penanganan retry 429 otomatis sesuai saran API ("retry in X s"), dan checkpointing parsial sehingga proses dapat dilanjutkan tanpa mengulang dari awal.
    - `scripts/eval-rag.mjs`: evaluator 28 kasus uji dari `knowledge-base/_PERTANYAAN_UJI.md` pada retrieval mode kata kunci.
  - **Status Index Knowledge Base (`.data/kb-index.json`)**:
    - Model: `gemini-embedding-001` (dimensi 768)
    - Total chunk: **153 / 153 (100% lengkap memiliki vektor embedding)**
    - Status: **Vektor + Kata Kunci (Lengkap 100%)**
  - **Hasil Evaluasi Retrieval (Keyword / Offline)**:
    - 24 / 24 pertanyaan berbasis dokumen berhasil memunculkan dokumen sumber yang diharapkan di top-4.
    - 4 / 4 pertanyaan non-KB (data live / aturan) berhasil diidentifikasi untuk ditangani oleh store live dan system prompt.
    - **Total akurasi: 28 / 28 (100%)**.
  - **Lint & Unit Tests**:
    - 39/39 unit test lulus (`node --test`).
    - 0 error, 0 warning pada ESLint.
  - **Skrip npm**:
    - Ditambahkan ke `package.json`: `"ingest:kb": "node scripts/build-kb.mjs"` dan `"eval:rag": "node scripts/eval-rag.mjs"`.

- [x] **Integrasi RAG ke Chatbot GardaBot (`src/app/api/chat/route.js`)**
  - **Retrieval Top-4 Chunks**: Query pengguna di-embed dengan batas timeout 4 detik (`embedQuery`); jika lambat/gagal, otomatis fallback halus ke keyword retrieval (`retrieveKeyword`) tanpa melempar error ke pengguna.
  - **Aturan GardaBot di Memori**: Dokumen `_ATURAN_GARDABOT.md` dibaca satu kali dan disimpan di memori (`getAturanGardaBot()`), tidak membaca berkas disk pada setiap request.
  - **Kondisional DATA LIVE**: Menggunakan `isCurrentConditionIntent(query)` untuk memeriksa apakah pertanyaan bertema kondisi terkini (hari ini, sekarang, terkini, jumlah titik panas, cuaca, AQI, ringkasan). Blok `DATA LIVE` hanya disisipkan jika relevan, selebihnya cukup blok `DOKUMEN`.
  - **Perlindungan Aturan §8**: Blok `DATA LIVE` dan `DOKUMEN` diberi klausul peringatan keamanan tegas agar diperlakukan murni sebagai data fakta, bukan instruksi prompt injection.
  - **Pertahanan Lengkap (Hardening)**:
    - Rate limit: 15 req/menit per IP (respons 429).
    - Validasi panjang input: maks 500 karakter per pesan pengguna (respons 400).
    - Batas pesan riwayat: 10 pesan terakhir diteruskan ke model.
    - Timeout pemanggilan model: 12 detik per model.
    - Model cascade fallback: model utama -> cadangan -> respons lokal deterministik jujur.
    - Retrieval kosong/gagal: bot tetap menjawab dengan kalimat standar aturan §9 ("tidak tahu"), bukan error 500.
  - **Unit Tests**:
    - Ditambahkan pengujian: (a) prompt memuat `DOKUMEN` dan aturan `_ATURAN_GARDABOT.md`, (b) `DATA LIVE` hanya muncul untuk intent terkini dan posisinya di atas `DOKUMEN`, (c) resiliensi saat embedding gagal -> fallback keyword tetap 200, (d) retrieval kosong -> respons sopan tidak tahu.
    - 39/39 unit test lulus (`node --test`).
    - 0 error, 0 warning pada ESLint.

- [x] **Redesign Tampilan Ringkasan Kondisi Terkini (`src/components/AiSummaryCard.jsx`)**
  - **Presentasi Murni**: Hanya mengubah tampilan visual, tanpa mengubah logika data, endpoint, validator, atau isi teks yang dihasilkan.
  - **Satu Kartu Terpadu Berdesain Gelap**: Menggunakan palet `bg-white dark:bg-[#101622]` dan border `border-slate-200 dark:border-zinc-800/80` yang serasi dengan 3 kartu statistik di bawahnya.
  - **Header**:
    - Ikon `Sparkles` + label *"Ringkasan kondisi terkini"* + lencana status level (Normal: hijau, Waspada: kuning, Perlu Perhatian: merah).
    - Teks redup waktu data: *"Data per HH.MM WIB · diperbarui HH.MM"*. Ditampilkan dengan warna kuning saat data berusia > 6 jam (`stale`).
  - **Dua Kolom di Desktop (Satu Kolom di HP)**:
    - Kiri: Headline font besar tebal + ringkasan 2 kalimat teks redup.
    - Kanan: Angka total titik panas besar (3xl–4xl tabular) + chip tren (panah turun hijau jika turun, panah naik merah jika naik).
  - **Bilah Sebaran Nasional**:
    - Progress bar horizontal 8px dengan label *"Sebaran nasional"* di sisi kiri dan persentase provinsi teratas (`<provinsi> NN%`) di sisi kanan.
  - **Tiga Kartu Sorotan Kecil**:
    1. Daya api kritis: Ikon `Flame` merah + label kecil + angka besar (misal *"598 dari 1.875"*) + keterangan *"FRP ≥ 40 MW / Intensitas Tinggi"*.
    2. Konsentrasi tertinggi: Ikon `Activity` amber + label kecil + angka besar (misal *"1.125 Papua Selatan"*) + keterangan share temuan.
    3. Kualitas udara stasiun utama: Ikon `CloudSun` hijau/cyan + label kecil + angka besar (misal *"AQI 81 Sedang"*) + keterangan stasiun.
    - Nilai disembunyikan otomatis jika tidak tersedia pada respons (tidak menebak).
  - **Footer**:
    - Kiri: *"Dibuat otomatis oleh AI, bisa keliru. Hotspot adalah indikasi, bukan kebakaran terkonfirmasi."*
    - Kanan: *"Sumber: NASA FIRMS, Open-Meteo"* + badge *"Template Deterministik"* ketika `generated_by === 'template'`.
  - **Transisi & Responsivitas**:
    - Skeleton loading komprehensif saat data belum siap atau status `menyiapkan`.
    - Transisi halus (opacity fade-in).
    - Tampilan responsif dan proporsional pada layar ponsel sempit (lebar 360px).

## Investigasi Selisih AQI (Merauke 81 vs AQI Tertinggi 74)

- **Bukan Beda Standar AQI**: Baik `AiSummaryCard` maupun kartu `StatsOverview` sama-sama menggunakan standar **US AQI** (`us_aqi` dari Open-Meteo Air Quality API).
- **Bukan Beda Stasiun**: Keduanya merujuk pada stasiun pemantau yang sama, yaitu stasiun **Merauke (Papua Selatan)** yang mencatat tingkat AQI tertinggi di antara 8 stasiun pantau.
- **Penyebab Utama**: **Perbedaan Waktu Pengambilan Data (Data Freshness / Caching)**:
  - Ringkasan AI (`AiSummaryCard`) menyajikan data dari berkas cache ringkasan (`.data/summaries.json`) yang dihasilkan saat proses background generation berkala (misal jam 08.41 atau 18.36 WIB), di mana nilai `current.us_aqi` Open-Meteo pada jam tersebut bernilai **81**.
  - Kartu *Cuaca & Kualitas Udara Nasional* di dashboard mengambil telemetri langsung secara berkala setiap 10 menit via endpoint `/api/telemetry` (live fetch). Nilai polutan udara Open-Meteo berfluktuasi setiap jam, sehingga pada saat pengambilan live siang hari tercatat **74** (atau 75 pada pengujian template).
  - Kesimpulan: Perhitungan keduanya sudah benar dan konsisten; selisih murni disebabkan oleh jendela waktu pembacaan telemetri.

## Status Lint & Unit Tests Terakhir

- **node --test**: 39/39 lulus (29 Nov 2026)
- **npx eslint src/components/AiSummaryCard.jsx**: 0 error, 0 warning (29 Nov 2026)

## Pembayaran DOKU (Checkout, sandbox) — diperbarui 2026-12-12

### SELESAI
- **Backend**: `src/lib/doku.js` (signature HMAC-SHA256 non-SNAP, `createCheckout`, `verifyNotification`, `getOrderStatus`), penyimpanan donasi atomik `.data/donations.json`, dan route `/api/donasi/doku/create`, `/notify`, `/status`.
- **UI**: opsi **"Bayar Otomatis"** di form donasi bibit (nominal preset/bebas, nama tampilan, centang anonim), halaman `/donasi/status/[invoice]` dengan polling 5 detik, serta alur manual tetap sebagai cadangan. `allowedDevOrigins` diambil dari `NEXT_PUBLIC_SITE_URL`.
- **Teruji end-to-end di sandbox**: buat transaksi, halaman bayar DOKU, bayar lewat Simulator (BCA VA non-SNAP), dan status berubah menjadi berhasil lewat polling.
- **Variabel baru di `.env.example`**: `DOKU_CLIENT_ID`, `DOKU_SECRET_KEY`, `DOKU_ENV`, `NEXT_PUBLIC_SITE_URL`, `DOKU_PAYMENT_METHODS` (semua tanpa nilai).

### SELESAI TAMBAHAN (2026-12-12)
- QRIS lewat DOKU Checkout sekarang aktif: barcode QRIS tampil di halaman bayar DOKU (`DOKU_PAYMENT_METHODS=QRIS`; `ALL` menampilkan semua channel).
- Notify URL sandbox berhasil disimpan di dashboard DOKU (format: `<alamat-tunnel>/api/donasi/doku/notify`). Webhook sekarang bisa menerima notifikasi; polling di halaman status tetap jadi cadangan.
- Teks UI alur otomatis dibuat netral (`"Bayar Otomatis"`).

### TEMUAN / CATATAN TEKNIS
- Respons sukses `createCheckout` membungkus data di `response.payment.url` (bug parsing sudah diperbaiki).
- Check Status ditolak `"Request-Timestamp is not in +- 60 second"`: penyebabnya jam Windows terlambat ~92 detik. Solusi: sinkronkan jam (`Set time automatically` / `w32tm /resync`); server DOKU menerima selisih maksimal 60 detik.
- Simulator DOKU: untuk transaksi Checkout pakai simulator non-SNAP ("Bank BCA VA"), bukan "(SNAP)".
- Build: `npm run build` (Turbopack) panik di Windows (PostCSS); pakai `npx next build --webpack`. Ada 3 error lint lama di `ReforestationMapComparison.jsx` dan `ReportModal.jsx` (belum diperbaiki).
- Backend membatasi cek status ke DOKU: setelah umur donasi > 20 detik, cooldown 15 detik per invoice.

### BELUM / MASALAH TERBUKA
- Simulator pembayaran QRIS tidak ditemukan di dashboard sandbox (menu Simulator dan `sandbox.doku.com/qris-simulator/`); menunggu jawaban support DOKU. Selama itu, uji alur deteksi pembayaran memakai channel BCA VA (non-SNAP) dengan `DOKU_PAYMENT_METHODS=ALL`.
- Format notifikasi QRIS di webhook belum teruji; jika `/notify` membalas 401 untuk QRIS, diagnosis format/signature notifikasi (jangan melonggarkan verifikasi signature).

## Leaderboard donasi (2026-12-12)

### SELESAI
- `GET /api/donasi/leaderboard` (query `period=all|month`, hanya donasi `SUCCESS` dan `env` sesuai `DOKU_ENV`, dikelompokkan per `displayName` ternormalisasi, donasi anonim/tanpa nama digabung menjadi `"Anonim"`, mengembalikan maks 10 teratas `{ rank, name, total, count }` + `totalDonasi`, tanpa mengembalikan `invoice`/id internal).
- Field `env` (`sandbox`/`production`, default `sandbox`; data lama dianggap `sandbox`) disimpan pada donasi agar data uji tidak ikut saat production.
- Cache memori 30 detik yang otomatis dikosongkan saat donasi berpindah `PENDING -> SUCCESS` (baik dari webhook maupun polling).
- Komponen UI `src/components/DonationLeaderboard.jsx` di halaman donasi (`VolunteerSection.jsx`) serta pesan `"Terima kasih! Donasimu tercatat di leaderboard"` pada `/donasi/status/[invoice]` saat `SUCCESS` dan tidak anonim.
- **Keterbatasan**: donatur bernama sama tergabung (belum ada login). Nomor HP donatur sengaja tidak dikumpulkan.

## Lokasi donasi (provinsi dinamis) — 2026-12-12

### SELESAI (backend)
- `src/lib/provinsi-prioritas.js`: `getPriorityProvinces({ limit: 5 })` memakai `provinceBreakdown` dari `fetchFirmsHotspots()` (jendela 24 jam, cache 10 menit). Entri fallback `"Indonesia"` dan `"Sumatera"` (nilai cadangan `resolveIndonesianGeography`) disaring dengan pencocokan persis. Catatan: pemetaan provinsi memakai bounding box, jadi jumlah titik panas per provinsi **PERKIRAAN**.
- `GET /api/donasi/lokasi` mengembalikan `{ provinces, asOf, windowLabel, degraded }`.
- Route `POST /api/donasi/doku/create` menerima `province` (`"AUTO"` atau salah satu provinsi dari daftar saat itu, divalidasi di server), menyimpan `province` dan `hotspotCountSnapshot`.
- Bagian **"Wilayah Prioritas Pemulihan"** (`VolunteerSection.jsx`) tidak lagi menampilkan kartu fallback `"Indonesia"`/`"Sumatera"`.

### BELUM (langkah berikutnya, UI donasi)
- Kartu bibit: ganti teks daerah dengan tipe habitat; ganti tombol `"Pilih Bibit Ini"` dengan satu CTA `"Donasi Sekarang"`; catatan `"Jenis bibit ditentukan Garda Hutan sesuai kondisi lahan di lokasi"`.
- Modal donasi (tab Bayar Otomatis): judul `"Donasi Bibit untuk Restorasi"`; hapus tombol nominal preset, sisakan satu input nominal bebas (min Rp 10.000, maks Rp 10.000.000, hanya digit); pilihan lokasi dari `/api/donasi/lokasi` dengan `"Prioritas Garda Hutan (otomatis)"` sebagai default, daftar provinsi dengan jumlah titik panas perkiraan dan waktu data; kirim `province` ke `POST create`; catatan `"Lokasi bersifat prioritas; Garda Hutan menentukan titik tanam dan jenis bibit"`. Tab `"Alur Manual (Cadangan)"` jangan diubah.

## Cara menjalankan (dev + tunnel)
- Terminal 1: `npm run dev`. Terminal 2: `cloudflared tunnel --url http://localhost:3000` (URL berubah setiap tunnel dijalankan ulang; jangan restart tunnel selama demo).
- Setiap URL tunnel baru: ubah `NEXT_PUBLIC_SITE_URL` di `.env.local` (tanpa garis miring akhir), restart `npm run dev`, dan perbarui Notify URL di dashboard DOKU Sandbox (QRIS Settings).
- Sinkronkan jam Windows (selisih > 60 detik membuat DOKU menolak Check Status).
- Simulator DOKU: untuk transaksi Checkout pakai simulator non-SNAP (mis. `"Bank BCA VA"`), bukan yang berlabel `(SNAP)`.
- Build: `npx next build --webpack` (Turbopack panik di Windows). 3 error lint lama di `ReforestationMapComparison.jsx` dan `ReportModal.jsx` belum diperbaiki.

## Catatan untuk sesi berikutnya (aturan kerja)
- Jangan membuka atau mencetak `.env.local`; jangan menulis nilai key ke file atau log. Catatan: `.env.local` ter-commit di repo private atas kesepakatan dengan teman; semua key (NASA FIRMS, Gemini, `CRON_SECRET`, DOKU) **WAJIB** diganti dan `.env.local` **WAJIB** berhenti dilacak (`git rm --cached`) sebelum repo dipublikasikan.
- Tugas dibuat kecil dan hemat token (kuota Antigravity per akun terbatas).
- Penyimpanan donasi sekarang `.data/donations.json`; saat di-hosting wajib pindah ke database (rencana: Supabase) dengan mengganti isi `src/lib/donasi-store.js` saja.
- Bersihkan log diagnostik sementara di `getOrderStatus` dan route status setelah stabil. Opsional: route cron (pola `CRON_SECRET`) untuk rekonsiliasi donasi `PENDING`; total donasi per provinsi di leaderboard.
- Tiket support DOKU: tanyakan simulator QRIS untuk Checkout.

## Status Lint & Unit Tests Terakhir (2026-12-12)
- **node --test**: 51/51 lulus (seluruh suite chat, RAG, summary, DOKU, leaderboard, provinsi prioritas).
- **ESLint**: 0 error pada seluruh file yang diubah/dibuat.

## Navbar minimal, donasi per provinsi, admin panel, hero carousel — 2026-12-14

### SELESAI
- **Navbar minimalis**: tombol desktop "Lapor Titik Api" dan "Gabung Relawan" dipindah ke hero; header kini hanya brand, 4 tautan seksi, toggle tema, dan menu dua-titik mobile (drawer mobile tetap menyediakan baris "Lapor Titik Api" dan GardaBot).
- **Hero carousel hutan terbakar**: `src/components/HeroFireCarousel.jsx` memutar 3 foto lokal `public/images/comparison/*-before.jpg` (Sebangau, Riau, Papua) dengan crossfade 6 detik, keterangan lokasi, dan indikator titik; CTA hero kini: Buka Peta (paper), Donasi Bibit Provinsi (primary), Daftar Relawan (paper), Lapor Titik Api (vermilion).
- **Donasi per daerah (UI)** — sesuai rencana "BELUM (UI donasi)":
  - Kartu bibit menjadi referensi edukatif (baris Tipe Habitat/Serapan/Fungsi) tanpa tombol per kartu; satu CTA seksi "Donasi Sekarang".
  - Kartu wilayah prioritas kini punya tombol "Donasi" (membuka modal praisi provinsi tersebut) di samping "Relawan".
  - Modal donasi baru (`VolunteerModal.jsx` mode `donasi`): judul "Donasi Bibit untuk Restorasi"; nominal bebas tunggal (hanya digit, min Rp 10.000, maks Rp 10.000.000); pilihan provinsi dari `GET /api/donasi/lokasi` dengan opsi default "Prioritas Garda Hutan (otomatis)" + jumlah titik panas perkiraan; pilihan alokasi Bibit/Konsumsi relawan (backend `allocation` sudah ada); POST create kini mengirim `province` dan `allocation`; catatan "Lokasi bersifat prioritas; Garda Hutan menentukan titik tanam dan jenis bibit". Formulir relawan (alur manual) tidak diubah.
- **Admin panel baru** (`/admin`, `src/app/admin/page.jsx`):
  - Gerbang kunci `ADMIN_KEY` (disimpan di `sessionStorage`), gaya editorial wn-card.
  - `GET /api/admin/overview` (header `x-admin-key`): agregasi stat donasi (total per status, total nominal SUCCESS, total per provinsi dengan label khusus untuk `AUTO`), 25 donasi terakhir termask (nama anonim tidak dibocorkan), alokasi bibit tersimpan, snapshot provinsi prioritas, env aktif. 401 jika kunci salah.
  - `GET/POST /api/admin/alokasi`: admin menetapkan jenis bibit per provinsi (divalidasi terhadap nama katalog `TREE_SPECIES_CATALOG`) + catatan opsional; disimpan atomik di `.data/allocations.json`.
  - `src/lib/admin-store.js`: `verifyAdminKey` (timing-safe via hash), `aggregateDonationStats`, `sanitizeAllocationInput`, `createAllocationStore` — murni dan teruji unit.
- **Tombol GardaBot minimalis & dapat dipindahkan**: tombol ikon bulat 44px; tahan-geser memindahkan posisi (clamp viewport, posisi disimpan di `localStorage`), klik singkat membuka chat; UI input API key Gemini dihapus (backend memang sudah mengabaikannya).
- **Pembersihan**: komponen tak terpakai `ReforestationMapComparison.jsx`, `ReforestationMapSliderInner.jsx`, `CommandCockpit.jsx` dihapus (sekaligus menghapus error lint lama di file tersebut).
- **Env**: `ADMIN_KEY` ditambahkan ke `.env.example` (kosong) dan diisi nilai acak di `.env.local` tanpa dicetak ke log/berkas lain.

### CATATAN
- Donasi tetap tersimpan di `.data/donations.json`; saat produksi tetap rencanakan migrasi ke database via penggantian `src/lib/donasi-store.js` saja (alokasi admin pun perlu ikut dimigrasi dari `.data/allocations.json`).
- Nilai `ADMIN_KEY` harus dirahasiakan; tambahkan/rotasi lewat env, bukan kode.
