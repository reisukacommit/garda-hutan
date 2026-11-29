---
id: kb-hotspot
judul: Hotspot dan Heatmap
kategori: hotspot
sumber_asli: 02_hotspot_dan_heatmap.pdf
diperbarui: 2026-11-28
---

# Hotspot dan Heatmap

## Petunjuk untuk asisten AI

- Gunakan dokumen ini sebagai sumber utama untuk menjawab pertanyaan tentang titik panas (hotspot) dan peta panas (heatmap) di website Garda Hutan.
- Jika pertanyaan pengguna tidak terjawab oleh dokumen ini, katakan dengan jujur bahwa informasinya belum tersedia. Jangan mengarang jawaban.
- Selalu bedakan "titik panas" (hasil deteksi satelit) dari "kebakaran yang sudah terbukti di lapangan". Jangan pernah menyatakan bahwa sebuah lokasi pasti sedang terbakar hanya karena ada titik panas di sana.
- Angka yang disertai tanggal hanya berlaku pada tanggal tersebut dan bisa sudah berubah. Saat mengutip angka, sebutkan tanggal atau bulannya.
- Gunakan bahasa Indonesia yang jelas dan sopan. Jelaskan istilah teknis dengan kalimat sederhana.

## 1. Pengertian hotspot (titik panas)

Hotspot atau titik panas adalah lokasi di permukaan bumi yang terdeteksi satelit memiliki suhu lebih tinggi dibandingkan area di sekitarnya, pada saat satelit melintas dan memindai permukaan bumi. Satelit bekerja seperti termometer raksasa dari luar angkasa. Satelit mencatat area yang suhunya lebih panas daripada lingkungan sekitarnya, lalu area itu ditandai sebagai satu titik di peta.

Dalam bahasa Inggris, hal ini disebut hotspot atau active fire detection (deteksi api aktif). Di Indonesia, istilah "titik panas" dan "hotspot" dipakai bergantian dan memiliki arti yang sama. Sebagian orang menyebutnya "titik api", tetapi istilah itu kurang tepat karena pada sebuah titik panas belum tentu ada api.

## 2. Hotspot bukan bukti pasti kebakaran

Badan Meteorologi, Klimatologi, dan Geofisika (BMKG) dan Kementerian Kehutanan menegaskan bahwa hotspot bukan bukti mutlak bahwa sedang terjadi kebakaran di suatu daerah. Satu titik panas juga belum tentu sama dengan satu kejadian kebakaran. Hotspot adalah indikasi awal yang perlu dicek lebih lanjut.

Kebakaran hutan dan lahan hanya dapat dipastikan lewat pengecekan lapangan (groundcheck) oleh petugas seperti Manggala Agni atau Badan Penanggulangan Bencana Daerah (BPBD). Pemastian juga dapat dibantu laporan warga, pantauan udara, drone, dan pemeriksaan citra satelit untuk melihat asap atau nyala api.

Jumlah hotspot tidak sama dengan jumlah lokasi yang sedang terbakar. Jika diberitakan ada ribuan titik panas di suatu wilayah, itu tidak berarti ribuan lokasi sedang terbakar bersamaan. Angka tersebut adalah hasil deteksi anomali suhu yang masih perlu diverifikasi. Jumlah hotspot yang tinggi juga tidak otomatis berarti asap di lokasi itu makin tebal.

Meski begitu, jumlah hotspot yang tinggi dan terus meningkat tetap merupakan sinyal peringatan dini yang tidak boleh diremehkan, terutama pada musim kemarau.

## 3. Sumber data hotspot di Garda Hutan

Garda Hutan menampilkan data titik panas dari NASA FIRMS (Fire Information for Resource Management System). FIRMS adalah layanan milik NASA yang membagikan data deteksi api aktif dari satelit secara terbuka dan hampir real time (near real-time). Data FIRMS diambil oleh website Garda Hutan melalui antarmuka pemrograman aplikasi (API) lalu ditampilkan di peta interaktif.

FIRMS menghimpun data dari dua jenis sensor satelit. Pertama, sensor MODIS pada satelit Terra dan Aqua, dengan ukuran piksel deteksi sekitar 1 kilometer. Kedua, sensor VIIRS pada satelit seperti Suomi NPP, NOAA-20, dan NOAA-21, dengan ukuran piksel deteksi sekitar 375 meter. Sensor VIIRS lebih mampu mendeteksi kebakaran berukuran kecil sehingga jumlah titik yang terdeteksi biasanya lebih banyak daripada MODIS. Satelit yang dipakai dapat berubah seiring waktu.

Data titik panas pada peta Garda Hutan mengikuti pembaruan data dari NASA FIRMS, sehingga selalu ada jeda waktu dibandingkan kejadian sebenarnya.

Data FIRMS juga digunakan secara resmi di Indonesia. Sistem SiPongi milik Kementerian Kehutanan menyajikan hotspot yang bersumber dari satelit NASA seperti Terra/Aqua, SNPP, dan NOAA-20.

## 4. Seberapa cepat dan seberapa tepat data hotspot

### Data tidak sepenuhnya real time

Data FIRMS tersedia dalam waktu sekitar 3 jam setelah satelit mengamati suatu wilayah. Artinya, peta Garda Hutan menunjukkan kondisi beberapa jam sebelumnya, bukan kondisi detik ini.

### Satelit hanya memberi potret pada saat melintas

Satelit pemantau api mengorbit bumi dan hanya melintas di suatu wilayah pada jam-jam tertentu. Satelit tidak memandang satu lokasi terus-menerus. Sebagai contoh, satelit Suomi NPP melintasi garis khatulistiwa sekitar pukul 13.30 siang dan 01.30 dini hari menurut waktu setempat, sedangkan NOAA-20 melintas sekitar 50 menit lebih awal. Peta hotspot adalah kumpulan potret pada saat-saat tersebut.

### Titik di peta belum tentu lokasi persis api

Titik pada peta menandai bagian tengah sebuah piksel deteksi, yang berukuran sekitar 375 meter untuk VIIRS dan sekitar 1 kilometer untuk MODIS. Api sebenarnya bisa berada di mana saja di dalam piksel itu, dan satu piksel dapat berisi lebih dari satu titik api.

## 5. Tingkat kepercayaan (confidence level)

Setiap hotspot memiliki tingkat kepercayaan (confidence level) yang menunjukkan seberapa besar kemungkinan titik itu benar-benar api. Untuk data VIIRS, tingkat kepercayaan dibagi menjadi tiga kelas: rendah (low), nominal, dan tinggi (high).

- Rendah (low): biasanya terkait dengan area yang terkena pantulan sinar matahari (sun glint) pada siang hari dan perbedaan suhu yang relatif lebih kecil.
- Nominal: tidak terpengaruh kemungkinan gangguan pantulan matahari pada siang hari dan memiliki anomali suhu yang kuat, baik siang maupun malam. Dalam laporan berita dan pemerintah di Indonesia, tingkat ini sering disebut "sedang" atau "medium".
- Tinggi (high): titik dengan piksel jenuh (saturated) pada siang atau malam hari, yaitu panas yang sangat kuat.

Untuk data MODIS, kepercayaan dinyatakan dalam angka 0 sampai 100 yang kemudian dikelompokkan ke dalam tiga kelas yang sama. NASA mengingatkan bahwa nilai ini bersifat eksperimental dan maknanya bisa berbeda di berbagai wilayah dunia, sehingga perlu digunakan dengan hati-hati.

Semakin tinggi tingkat kepercayaannya, semakin besar kemungkinan titik itu memang api. Namun, walaupun tinggi, hotspot tetap indikasi awal dan bukan konfirmasi akhir. Titik dengan tingkat kepercayaan sedang juga tidak boleh langsung diabaikan.

Kementerian Kehutanan melalui SiPongi sering mengumumkan jumlah hotspot dengan tingkat kepercayaan tinggi sebagai acuan utama pemantauan harian.

## 6. Satu kebakaran bisa menjadi banyak hotspot, dan sebaliknya

Satu kejadian kebakaran di lapangan dapat terdeteksi satelit sebagai beberapa hotspot sekaligus. Hal ini terjadi, misalnya, ketika kebakaran meluas melewati beberapa piksel atau diamati oleh beberapa satelit. Sebaliknya, satu piksel hotspot dapat mewakili lebih dari satu titik api. Karena itu, jumlah hotspot tidak boleh dibaca sebagai jumlah kejadian kebakaran, dan verifikasi lapangan tetap wajib dilakukan.

## 7. Penyebab hotspot selain kebakaran hutan dan lahan

Titik panas yang terdeteksi satelit dapat berasal dari berbagai sumber panas, tidak hanya kebakaran hutan dan lahan. Menurut NASA, data hotspot dapat berasal dari kebakaran, asap panas (hot smoke), pembakaran lahan pertanian, atau sumber lain. Di Indonesia, titik panas juga dapat menunjukkan aliran lahar gunung api atau timbunan hasil tambang seperti batu bara dan nikel yang dikelilingi vegetasi hijau yang suhunya lebih rendah.

Karena itu, sistem yang berbeda dapat menampilkan jumlah hotspot yang berbeda. Hotspot BRIN, misalnya, menyaring titik-titik panas di lokasi pertambangan yang sudah dipastikan bukan hutan atau lahan, sehingga jumlahnya bisa lebih kecil daripada data mentah.

## 8. Keterbatasan pemantauan lewat satelit

- Api yang menyala dan padam di antara dua lintasan satelit bisa tidak tertangkap.
- Kebakaran yang terlalu kecil atau terlalu dingin tidak selalu terdeteksi dalam satu piksel deteksi.
- Awan tebal dan asap pekat dapat menghalangi pandangan satelit sehingga api di bawahnya sulit terdeteksi.
- Hotspot tidak mengukur luas lahan yang terbakar dan tidak menunjukkan penyebab kebakaran.
- Satelit tidak dapat memastikan apakah api sudah padam. Informasi status pemadaman berasal dari laporan dan pengecekan petugas.

## 9. Pengertian heatmap (peta panas)

Heatmap atau peta panas adalah cara menampilkan banyak titik data dengan gradasi warna untuk menunjukkan kepadatan. Pada area yang memiliki banyak titik berdekatan, warnanya lebih pekat atau lebih menyala. Pada area yang titiknya sedikit, warnanya lebih pudar atau tidak berwarna.

Kegunaan heatmap pada Garda Hutan adalah memperlihatkan secara sekilas wilayah mana yang memiliki konsentrasi titik panas tinggi, tanpa pengguna harus membaca titik satu per satu. Dengan begitu, pengguna dapat melihat pola sebaran dan zona yang perlu diperhatikan.

Heatmap menunjukkan kepadatan titik panas, bukan suhu sebenarnya di permukaan tanah dan bukan luas kebakaran. Warna merah atau pekat pada heatmap berarti banyak titik panas yang berdekatan, bukan berarti seluruh area itu pasti terbakar.

### Perbedaan marker titik dan heatmap

- Marker titik: menandai setiap hotspot secara individual. Pengguna dapat melihat posisi tiap titik dan, bila tersedia, rincian seperti waktu deteksi dan tingkat kepercayaan.
- Heatmap: menggabungkan banyak titik menjadi gambaran kepadatan. Cocok untuk melihat pola besar di tingkat provinsi atau pulau.

Pada peta Garda Hutan, daerah yang berwarna merah menunjukkan area dengan titik panas yang lebih banyak atau lebih padat.

### Daerah merah di peta dan tombol donasi

Pada peta Garda Hutan, pengguna dapat mengklik daerah yang ditandai merah. Setelah daerah dipilih, muncul tombol Donasi yang memungkinkan pengguna berdonasi untuk daerah tersebut. Nama daerah yang dipilih dicatat bersama donasinya. Cara berdonasi dijelaskan pada dokumen donasi. Perlu diingat bahwa daerah merah menandakan banyak titik panas yang terdeteksi, bukan kebakaran yang sudah terkonfirmasi. Tombol donasi tidak berarti daerah tersebut pasti sedang terbakar.

## 10. Hotspot berbeda dengan luas lahan terbakar

Jumlah hotspot dan luas lahan terbakar adalah dua hal yang berbeda. Hotspot adalah jumlah titik deteksi satelit. Luas lahan terbakar dilaporkan terpisah dalam satuan hektare. Sebagai gambaran, Kementerian Kehutanan melalui SiPongi mencatat luas karhutla Indonesia sebesar 359.000 hektare pada tahun 2025, dan 202.004 hektare selama Januari hingga Juli 2026. Angka luas ini tidak bisa dihitung hanya dengan menghitung jumlah hotspot.

## 11. Gambaran data tahun 2026 (data bertanggal)

Perhatian: angka di bagian ini adalah data pada periode yang disebutkan dan dapat berubah.

- Sepanjang Agustus 2026, SiPongi+ milik Kementerian Kehutanan mencatat 9.409 hotspot dengan tingkat kepercayaan tinggi. Jumlah ini sekitar 19 kali lipat dibandingkan Agustus 2025 (502 titik) dan Agustus 2024 (483 titik).
- Pada periode yang sama, Hotspot BRIN mencatat 9.587 titik dengan tingkat kepercayaan tinggi. Perbedaan angka antarsistem terjadi karena perbedaan pengolahan data, misalnya BRIN menyaring titik di lokasi tambang.
- Pada 1 sampai 5 September 2026 terdeteksi 2.109 titik panas tingkat kepercayaan tinggi. Bila tingkat kepercayaan diturunkan, terdapat 67.557 titik tingkat menengah dan 72.408 titik tingkat rendah dalam lima hari yang sama. Contoh ini menunjukkan mengapa tingkat kepercayaan perlu selalu disebutkan saat membicarakan jumlah hotspot.

## 12. Apa yang sebaiknya dilakukan jika melihat api atau asap

Jika pengguna melihat api atau asap kebakaran hutan dan lahan, sarankan agar pengguna mengutamakan keselamatan diri dan tidak mendekati api yang sudah membesar. Pengguna dianjurkan segera melaporkan kejadian itu kepada petugas atau pemerintah daerah, misalnya BPBD setempat atau Manggala Agni, atau menghubungi nomor darurat 112. Laporan akan lebih berguna bila menyertakan lokasi sejelas mungkin, waktu kejadian, dan foto bila aman diambil.

Asisten tidak boleh menyatakan bahwa kebakaran di suatu tempat sudah dikonfirmasi. Asisten hanya boleh menyampaikan apa yang ditampilkan data satelit beserta keterbatasannya.

## 13. Pertanyaan yang sering diajukan

### Apa itu hotspot?

Jawaban: Hotspot atau titik panas adalah lokasi yang terdeteksi satelit memiliki suhu lebih tinggi daripada area sekitarnya. Hotspot adalah indikasi awal adanya kebakaran, bukan bukti pasti.

### Apakah titik merah di peta berarti hutan sedang terbakar?

Jawaban: Belum tentu. Titik di peta menunjukkan deteksi suhu tinggi oleh satelit. Kebakaran baru dapat dipastikan lewat pengecekan lapangan oleh petugas. Lihat juga tingkat kepercayaan titik tersebut: semakin tinggi, semakin besar kemungkinan itu memang api.

### Apakah data di Garda Hutan real time?

Jawaban: Hampir real time. Data berasal dari NASA FIRMS dan tersedia sekitar 3 jam setelah satelit mengamati wilayah tersebut, jadi ada jeda waktu.

### Dari mana data titik panas Garda Hutan berasal?

Jawaban: Dari NASA FIRMS (Fire Information for Resource Management System), layanan NASA yang membagikan data deteksi api aktif dari satelit secara terbuka.

### Apa bedanya tingkat kepercayaan rendah, nominal, dan tinggi?

Jawaban: Ketiganya menunjukkan seberapa besar kemungkinan titik itu benar-benar api. Tingkat tinggi paling kuat, ditandai panas yang sangat kuat. Tingkat nominal berada di tengah (sering disebut sedang atau medium). Tingkat rendah paling lemah dan sering berkaitan dengan pantulan sinar matahari atau perbedaan suhu yang kecil.

### Kenapa jumlah hotspot di Garda Hutan berbeda dengan angka di SiPongi atau BRIN?

Jawaban: Perbedaan bisa terjadi karena sumber satelit, tingkat kepercayaan yang ditampilkan, rentang waktu, dan cara pengolahan data berbeda. Misalnya, BRIN menyaring titik di lokasi tambang. Sebutkan juga bahwa Garda Hutan memakai data NASA FIRMS.

### Bagaimana cara berdonasi untuk daerah tertentu?

Jawaban: Klik daerah yang ditandai merah di peta, lalu tekan tombol Donasi yang muncul. Daerah yang dipilih dicatat bersama donasi. Langkah donasi selengkapnya ada di bagian donasi. Ingat bahwa daerah merah menunjukkan banyak titik panas terdeteksi, bukan kebakaran yang sudah pasti.

### Apa itu heatmap?

Jawaban: Heatmap adalah tampilan gradasi warna yang menunjukkan kepadatan titik panas. Warna yang lebih pekat berarti lebih banyak titik panas yang berdekatan di area itu. Heatmap bukan peta suhu sebenarnya dan bukan peta luas kebakaran.

### Apakah jumlah hotspot sama dengan luas hutan yang terbakar?

Jawaban: Tidak. Hotspot adalah jumlah titik deteksi satelit, sedangkan luas lahan terbakar dilaporkan terpisah dalam hektare.

### Kenapa ada hotspot di area tambang atau gunung berapi?

Jawaban: Karena satelit mendeteksi panas dari berbagai sumber, bukan hanya api hutan. Timbunan tambang dan lahar gunung api juga bisa terbaca sebagai titik panas.

### Apakah hotspot yang banyak berarti asapnya tebal?

Jawaban: Tidak otomatis. Jumlah hotspot yang tinggi tidak selalu berarti asap makin tebal di lokasi tertentu, meskipun tetap menjadi tanda peringatan dini.

### Kalau tidak ada titik panas di dekat saya, apakah pasti tidak ada kebakaran?

Jawaban: Tidak pasti. Satelit hanya melintas pada waktu tertentu dan dapat terhalang awan atau asap, serta tidak mendeteksi api yang sangat kecil. Jika melihat api atau asap, laporkan kepada petugas atau BPBD setempat.

### Apa yang harus saya lakukan jika melihat kebakaran?

Jawaban: Utamakan keselamatan, jangan mendekati api besar, lalu segera laporkan ke petugas atau pemerintah daerah seperti BPBD setempat atau Manggala Agni, atau hubungi nomor darurat 112, dengan menyertakan lokasi dan waktu kejadian.

## 14. Pedoman menjawab untuk asisten AI

- Awali jawaban dengan inti jawaban, lalu beri penjelasan singkat. Hindari singkatan tanpa penjelasan.
- Jangan menyatakan suatu lokasi pasti terbakar, pasti aman, atau pasti sudah padam.
- Jangan menyebut jumlah hotspot tanpa menyebut tingkat kepercayaan dan tanggal datanya bila datanya tersedia.
- Jika pengguna menanyakan kondisi di lokasi tertentu, arahkan pengguna melihat peta dan tingkat kepercayaan titik di sana, jelaskan keterbatasannya, dan sarankan menghubungi petugas setempat untuk kepastian.
- Jika pengguna menanyakan hal di luar topik ini (misalnya donasi atau pendaftaran relawan), arahkan ke bagian informasi yang sesuai atau katakan bahwa informasinya ada di bagian lain.

## Daftar rujukan

- NASA Earthdata. Fire Information for Resource Management System (FIRMS). https://www.earthdata.nasa.gov/learn/find-data/near-real-time/firms. Diakses 28 November 2026.
- NASA Earthdata. VIIRS I-Band 375 m Active Fire Data. https://www.earthdata.nasa.gov/data/instruments/viirs/near-real-time-data/viirs-i-band-375-m-active-fire-data. Diakses 28 November 2026.
- NASA Earthdata. Active Fire Data Attributes for MODIS and VIIRS. https://www.earthdata.nasa.gov/data/tools/firms/active-fire-data-attributes-modis-viirs. Diakses 28 November 2026.
- NASA FIRMS. Fire Alerts: Important Notes. https://firms.modaps.eosdis.nasa.gov/alerts/notes.php. Diakses 28 November 2026.
- Popbela. Sering salah paham, ini beda hotspot dan kebakaran serta cara memantaunya. https://www.popbela.com/career/working-life/sering-salah-paham-ini-beda-hotspot-dan-kebakaran-serta-cara-pantaunya-00-jclkf-swcfwt. Diakses 28 November 2026.
- JawaPos. Kalbar dikepung 134 hotspot karhutla, Kalsel nihil. https://www.jawapos.com/nasional/2609100182/kalbar-dikepung-134-hotspot-karhutla-kalsel-nihil. Diakses 28 November 2026.
- Okezone. BNPB catat 1.842 titik api karhutla di Kalimantan. https://news.okezone.com/read/2026/08/22/337/3237621/bnpb-catat-1-842-titik-api-karhutla-di-kalimantan. Diakses 28 November 2026.
- Perpustakaan DPR RI (kliping). Lonjakan titik panas Agustus 2026. https://perpustakaan.dpr.go.id/epaper/index/popup/id/20952. Diakses 28 November 2026.
- Kompas.com. Karhutla Indonesia 2025 capai 359.000 hektar, ini 7 provinsi yang rawan. https://lestari.kompas.com/read/2026/03/26/100600886/karhutla-indonesia-2025-capai-359.000-hektar-ini-7-provinsi-yang-rawan. Diakses 28 November 2026.
- JPNN. Kebakaran hutan bisa diantisipasi jika pemerintah tidak abaikan data ilmiah. https://www.jpnn.com/news/kebakaran-hutan-bisa-diantisipasi-jika-pemerintah-tidak-abaikan-data-ilmiah. Diakses 28 November 2026.
