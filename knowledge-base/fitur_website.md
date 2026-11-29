---
id: kb-fitur-website
judul: Fitur dan Tampilan Website Garda Hutan
kategori: fitur_website
sumber_asli: tampilan website Garda Hutan dan dokumentasi pengembangan fitur ringkasan
diperbarui: 2026-11-29
status: draf_perlu_dicek_tim
---

<!-- Draf dari tampilan website saat ini. Tim perlu memeriksa agar sesuai kondisi sebenarnya. Bagian yang belum diketahui sengaja tidak diisi. -->

# Fitur dan Tampilan Website Garda Hutan

## Menu navigasi dan tombol utama

Bagian atas website Garda Hutan memuat menu Cuaca & AQI, Peta Pantauan, Komparasi, dan Aksi Relawan. Di sebelah kanan ada tombol Lapor Titik Api, tombol Gabung Relawan, dan tombol untuk mengganti tampilan terang atau gelap. Di pojok kanan bawah ada tombol Tanya GardaBot AI untuk membuka asisten chat.

Rincian cara kerja menu Komparasi dan fitur Lapor Titik Api belum dijelaskan di dokumen ini. Untuk perbandingan foto sebelum dan sesudah pemulihan, lihat bagian "Transparansi data dan fitur Before-After" pada dokumen Tentang Garda Hutan.

## Kartu statistik di beranda

Di beranda ada tiga kartu statistik utama.

- **Titik Panas Aktif (24 Jam):** jumlah deteksi titik panas oleh satelit dalam 24 jam terakhir, dihitung sebagai jendela waktu bergulir yang berakhir pada waktu data terbaru, bukan per hari kalender. Kartu ini juga menunjukkan berapa di antaranya yang berdaya api kritis. Titik dianggap kritis jika daya radiasi apinya (FRP, Fire Radiative Power, dalam megawatt) mencapai sekitar 40 MW atau suhu kecerahan satelitnya sangat tinggi.
- **Konsentrasi Tertinggi & Daya Api:** provinsi dengan jumlah titik panas terbanyak beserta jumlahnya, dan puncak daya radiasi api (FRP) tertinggi yang terdeteksi.
- **Cuaca & Kualitas Udara Nasional:** rata-rata suhu dari seluruh stasiun pemantauan, nilai AQI tertinggi beserta lokasinya, dan jumlah stasiun yang berstatus rawan.

Angka di kartu-kartu ini adalah angka terkini dari data satelit dan cuaca, sehingga untuk pertanyaan seperti "berapa titik panas sekarang" jawabannya harus diambil dari data langsung, bukan dari dokumen ini.

## Cuaca dan kualitas udara (telemetri atmosfer)

Bagian Cuaca & AQI menampilkan data langsung dari Open-Meteo untuk 8 stasiun pemantauan: Palangka Raya (Kalimantan Tengah), Pekanbaru/Dumai (Riau), Palembang/OKI (Sumatera Selatan), Pontianak/Ketapang (Kalimantan Barat), Muaro Jambi (Jambi), Merauke (Papua Selatan), Balikpapan/IKN (Kalimantan Timur), dan Meulaboh/Rawa Tripa (Aceh).

Setiap stasiun menampilkan indeks kualitas udara (AQI) beserta kategorinya (misalnya Baik atau Sedang), PM2.5, suhu, kelembapan, kecepatan angin, tutupan awan, curah hujan, kondisi cuaca, dan indikator risiko kebakaran. Indikator risiko kebakaran dihitung dari kondisi cuaca seperti kelembapan dan suhu. Data ini adalah pemantauan cuaca, bukan pengukuran resmi instansi pemerintah.

## Ringkasan Kondisi Terkini (dibuat AI)

Di bagian atas beranda ada kartu Ringkasan Kondisi Terkini. Isinya judul, ringkasan singkat, tiga sorotan, dan lencana status (normal, waspada, atau perlu perhatian).

- Ringkasan ditulis otomatis oleh AI, tetapi semua angkanya dihitung terlebih dahulu oleh sistem dari data NASA FIRMS dan Open-Meteo. AI hanya menyusun kalimat dari angka yang sudah ada.
- Ringkasan diperbarui otomatis secara berkala, kira-kira setiap beberapa jam. Kartu menampilkan waktu pembaruan dan waktu data dalam WIB.
- Lencana status ditentukan oleh aturan otomatis di sistem (misalnya memperhatikan perubahan jumlah titik panas dan kondisi stasiun), bukan oleh AI.
- Jika layanan AI sedang tidak tersedia, kartu memakai teks cadangan berbasis template dan menampilkan label "Template Deterministik". Isi angkanya tetap sama.
- Kartu memuat catatan bahwa ringkasan dibuat otomatis, bisa keliru, dan bahwa hotspot adalah indikasi, bukan kebakaran terkonfirmasi.

## Sumber dan kesegaran data

- Titik panas berasal dari NASA FIRMS (sensor VIIRS dan MODIS). Data tersedia sekitar 3 jam setelah satelit mengamati, jadi peta menunjukkan kondisi beberapa jam sebelumnya, bukan detik ini. Lihat dokumen Hotspot dan Heatmap.
- Cuaca dan kualitas udara berasal dari Open-Meteo.
- Jumlah titik panas di Garda Hutan bisa berbeda dengan SiPongi atau BRIN karena sumber satelit, tingkat kepercayaan, rentang waktu, dan pengolahan data berbeda.
- Waktu pada kartu dan ringkasan ditampilkan dalam WIB.

## Informasi yang belum tersedia di dokumen

Jika pengguna menanyakan hal berikut, katakan bahwa rinciannya belum tersedia dan arahkan ke admin Garda Hutan (kontak di bagian bawah website) atau, untuk keadaan darurat, ke petugas setempat atau 112:

- langkah rinci fitur Lapor Titik Api dan ke mana laporan diteruskan,
- rincian menu Komparasi,
- kuota, jadwal, dan lokasi kegiatan relawan tertentu (data kegiatan ada di halaman Aksi Relawan),
- nominal atau harga bibit tertentu (tertera di halaman donasi).
