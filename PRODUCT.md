# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Masyarakat Indonesia, relawan lingkungan, koordinator lapangan, serta pemantau kebakaran hutan dan kualitas udara yang membutuhkan informasi kondisi karhutla secara cepat, akurat, dan dapat ditindaklanjuti.

## Product Purpose

Garda Hutan adalah portal pemantauan hutan Indonesia dan mobilisasi aksi reboisasi secara real-time. Platform ini menghubungkan data satelit titik panas, telemetri cuaca dan kualitas udara, dokumentasi komparasi deforestasi, serta saluran pendaftaran relawan dan donasi bibit pohon endemik dalam satu antarmuka terbuka yang transparan.

## Positioning

Seluruh metrik titik panas, cuaca, dan kualitas udara bersumber langsung dari API publik real-time (NASA FIRMS VIIRS NOAA-20/NOAA-21 dan Open-Meteo) tanpa angka simulasi, serta secara jujur membedakan data pengamatan langsung dengan alur pendaftaran relawan/donasi bibit.

## Operating Context

Pengguna mengakses portal di desktop maupun perangkat seluler untuk memeriksa sebaran titik api per provinsi, memantau indeks risiko kebakaran (FDRS) dan US-AQI di 8 stasiun utama, membandingkan dampak kerusakan vs kelestarian hutan, berkonsultasi dengan GardaBot AI (RAG), melaporkan insiden darurat, atau mendaftar aksi penanaman dan donasi bibit via QRIS/DOKU.

## Capabilities and Constraints

- Ringkasan kondisi terkini berbasis AI & template deterministik (`/api/summary/latest`) serta asisten GardaBot AI (`/api/chat`).
- Peta spasial interaktif Leaflet dengan layer heatmap dan filter wilayah provinsi (`/api/hotspots`).
- Telemetri cuaca & kualitas udara 8 stasiun real-time (`/api/telemetry`).
- Komparasi gambar sebelum & sesudah deforestasi menggunakan `react-compare-slider` dengan foto dokumentasi Wikimedia Commons di `public/images/comparison/`.
- Wilayah prioritas pemulihan, katalog 5 spesies pohon endemik Nusantara, modal pendaftaran relawan / adopsi bibit + checkout DOKU QRIS (`/api/donasi/doku/create`), leaderboard donasi (`/api/donasi/leaderboard`), dan modal laporan darurat.
- Kendala: tidak ada API publik real-time untuk progres penanaman lapangan, sehingga platform tidak mengklaim angka progres tanam eksisting.

## Brand Commitments

- Nama brand: **GARDA HUTAN** (`Garda Hutan Indonesia`), berbahasa Indonesia.
- Referensi visual yang ditetapkan pengguna: **https://wastenot.world/?ref=siteinspire** — palet kertas hangat editorial (`#ebe5de` dan `#f7f5ee`), garis tepi hitam tipis `1px solid #000`, aksen hijau `#5cb55d` / `#8cd08c`, aksen pendukung `#f6ef73`, `#8dd1d3`, `#f3d8ec`, `#ff2f22`, serta perpaduan tipografi neo-grotesque sans dan editorial serif.
- Tema default: terang editorial ala `wastenot.world`, dengan tombol switch ke dark mode tetap tersedia.

## Evidence on Hand

- Foto dokumentasi komparasi di `public/images/comparison/` (`sebangau-before.jpg`, `sebangau-after.jpg`, `riau-before.jpg`, `riau-after.jpg`, `papua-before.jpg`, `papua-after.jpg`).
- Data spesies pohon & koordinat wilayah di `src/data/mockData.js`.
- Endpoint API live di `src/app/api/`.

## Product Principles

1. Transparansi sumber data nyata: bedakan secara tegas metrik satelit/telemetri langsung dari pendaftaran aksi lapangan.
2. Kemudahan navigasi wilayah dan fitur: pengguna harus dapat melompat cepat ke provinsi prioritas, peta, atau formulir aksi dalam hitungan detik.
3. Keterbacaan tinggi di kondisi darurat dan lapangan: kontras jelas, hierarki tipografi tegas, dan responsif penuh di ponsel maupun desktop.
4. Konsistensi sistem visual editorial terbuka: setiap kartu, tabel, peta, dan modal berbicara dalam bahasa desain yang seragam tanpa kehilangan fungsi interaktif.

## Accessibility & Inclusion

Navigasi keyboard penuh (`skip-link`, fokus jelas), dukungan kontras WCAG AA pada mode terang editorial maupun mode gelap, serta label dan atribut ARIA yang jelas untuk pembaca layar.
