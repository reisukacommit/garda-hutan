# Progress Garda Hutan (per 16 Des 2026)

## 1. Sudah Selesai
- **Ringkasan AI & RAG GardaBot**: `facts.js` (NASA FIRMS rolling 24 jam + Open-Meteo), `narrate.js` (cascade model + fallback template), `summary/store.js` (koleksi Firestore `"summaries"`), `service.js` (`after()` dari `next/server` untuk refresh background), `AiSummaryCard.jsx` (menampilkan tanggal & jam WIB via `id-ID` `Asia/Jakarta`), serta RAG 153 chunk (`gemini-embedding-001` 768-dim, `.data/kb-index.json` dikecualikan dari `.gitignore` + `outputFileTracingIncludes` di `next.config.mjs`).
- **Donasi DOKU & Leaderboard**: Checkout non-SNAP (`src/lib/doku.js`, `src/lib/donasi-store.js` koleksi Firestore `"donations"` dengan transaction atomik), status polling 5 detik (`/donasi/status/[invoice]`), leaderboard 10 teratas dengan cache 30 detik (`/api/donasi/leaderboard`), dan lokasi provinsi prioritas (`/api/donasi/lokasi`, `src/lib/provinsi-prioritas.js`).
- **Relawan Firestore**: `firebase-admin` (`src/lib/firebase-admin.js`), koleksi `"volunteers"` (`src/lib/relawan-store.js`, lokasi `asia-southeast2` — belum diverifikasi di kode), `POST /api/relawan` (tanpa GET publik).
- **Panel Admin (`/admin`)**: `src/app/admin/page.jsx`, `/api/admin/overview`, & `/api/admin/alokasi` (`src/lib/admin-store.js` koleksi Firestore `"allocations"`) dengan auth `ADMIN_KEY`; memisahkan donasi per provinsi menurut jenis (`bibit` wajib pilih spesies dengan doc ID lama tetap terjaga, `konsumsi` wajib catatan tanpa dropdown bibit), serta tabel Data Relawan.
- **Laporan Titik Api Firestore**: `src/lib/laporan-store.js` (koleksi `"reports"`), `POST /api/laporan` (validasi, batas panjang, rate limit, tanpa GET publik), `ReportModal.jsx` (sukses tampil hanya jika tersimpan), dan bagian **"Laporan Titik Api"** di `/admin`.
- **Keamanan**: `.env.local` sudah berhenti dilacak Git (`git ls-files .env.local` kosong).

## 2. Alur Singkat
- **Donasi**: `VolunteerModal.jsx` pilih lokasi (`/api/donasi/lokasi`) $\rightarrow$ `POST /api/donasi/doku/create` simpan `PENDING` & buat link DOKU $\rightarrow$ bayar di DOKU $\rightarrow$ `POST /api/donasi/doku/notify` & `GET /api/donasi/doku/status` perbarui `SUCCESS` $\rightarrow$ cache leaderboard direset.
- **Relawan**: `VolunteerModal.jsx` kirim form $\rightarrow$ `POST /api/relawan` validasi & rate limit $\rightarrow$ simpan ke Firestore `"volunteers"` (`relawan-store.js`) $\rightarrow$ terbitkan E-Tiket.
- **Admin**: `/admin` (`page.jsx`) masukkan `ADMIN_KEY` $\rightarrow$ `GET /api/admin/overview` & `POST /api/admin/alokasi` verifikasi `verifyAdminKey()` (`admin-store.js`) $\rightarrow$ baca `.data/donations.json`, alokasi, & Firestore `"volunteers"`.
- **AI Summary**: `AiSummaryCard.jsx` panggil `GET /api/summary/latest` $\rightarrow$ `getLatestSummaryWithSWR()` (`service.js`) baca `.data/summaries.json` $\rightarrow$ jika umur $\ge 3$ jam (`SUMMARY_TTL_HOURS`) picu `refreshSummary()` di background (atau paksa via `POST /api/cron/summary` dengan `CRON_SECRET`) $\rightarrow$ ditandai `stale` jika $> 6$ jam (`SUMMARY_STALE_HOURS`).

## 3. Env yang Dibutuhkan (Nama Variabel Saja)
- `NASA_FIRMS_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_FALLBACK_MODELS`, `GEMINI_EMBEDDING_MODEL`
- `SUMMARY_TTL_HOURS`, `CRON_SECRET`
- `DOKU_CLIENT_ID`, `DOKU_SECRET_KEY`, `DOKU_ENV`, `DOKU_PAYMENT_METHODS`, `NEXT_PUBLIC_SITE_URL`
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
- `ADMIN_KEY` *(kode login lama `/admin/login`, `ADMIN_PASSWORD`, dan `ADMIN_SESSION_SECRET` telah dihapus).*

## 4. Belum Dikerjakan
- Hosting & deploy ke production (Vercel), pasang jadwal cron eksternal untuk `/api/cron/summary` (dan opsi rekonsiliasi donasi `PENDING`).
- Ganti Notify URL DOKU ke domain hosting production.
- Cek status terakhir tiket simulator QRIS DOKU dan uji webhook notifikasi QRIS langsung di `/api/donasi/doku/notify`.
- Perbaiki 3 error ESLint lama (`ReforestationMapComparison.jsx`, `ReportModal.jsx`) dan build dengan `npx next build --webpack`.
