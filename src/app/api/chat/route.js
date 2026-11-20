import { NextResponse } from "next/server";
import {
  NATIONAL_STATS,
  PROVINCIAL_SUMMARIES,
  INITIAL_HOTSPOTS,
  INITIAL_DEFORESTATION,
  INITIAL_REFORESTATION,
  TREE_SPECIES_CATALOG,
} from "@/data/mockData";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const body = await req.json();
    const { messages = [], customApiKey } = body;
    const lastUserMessage = messages.filter((m) => m.role === "user").pop();
    const query = lastUserMessage?.content || "";

    const apiKey =
      customApiKey ||
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    // Jika ada API Key Google/Gemini, coba panggil SDK AI
    if (apiKey) {
      try {
        const { createGoogleGenerativeAI } = await import("@ai-sdk/google");
        const { generateText } = await import("ai");

        const google = createGoogleGenerativeAI({ apiKey });
        const systemPrompt = `Anda adalah "GardaBot AI" (Asisten Cerdas Garda Hutan Indonesia).
Tugas Anda adalah memantau dan memberikan update terkini mengenai:
1. Kasus kebakaran hutan (Karhutla) dan sebaran titik api di Indonesia (Kalimantan, Sumatera, Papua, Sulawesi, dll).
2. Laju deforestasi / penggundulan hutan dan faktor penyebabnya (pembukaan lahan sawit, tambang liar, pembalakan).
3. JUMLAH HUTAN YANG SUDAH DIPERBAIKI / DIREBOISASI: Total lahan terehabilitasi (86.320 Ha), jumlah pohon yang sudah ditanam (2.450.800+ pohon), serta target pemulihan.
4. Program relawan / volunteer reboisasi dan aksi tanam pohon nusantara.
5. Rekomendasi bibit pohon lokal (Ulin, Meranti, Jelutung Rawa, Gaharu, Mangrove) untuk restorasi gambut & tanah mineral.

Data Referensi Terkini Sistem Garda Hutan:
- Total Titik Panas Aktif Nasional: ${NATIONAL_STATS.activeHotspots} titik
- Luas Karhutla Terbakar Tahun Ini: ${NATIONAL_STATS.burnedAreaHa.toLocaleString("id-ID")} Ha
- Luas Deforestasi Terpantau: ${NATIONAL_STATS.deforestationAlertsHa.toLocaleString("id-ID")} Ha
- LUAS HUTAN DIPERBAIKI / DIREHABILITASI: ${NATIONAL_STATS.repairedAreaHa.toLocaleString("id-ID")} Ha (${NATIONAL_STATS.repairedPercent})
- Total Pohon Tertanam: ${NATIONAL_STATS.treesPlantedTotal.toLocaleString("id-ID")} bibit
- Relawan Terdaftar: ${NATIONAL_STATS.registeredVolunteers.toLocaleString("id-ID")} relawan
- Sekat Kanal Gambut Dibangun: ${NATIONAL_STATS.peatlandDamsBuilt} unit
- Provinsi Terkritis: Kalimantan Tengah (42 hotspots, ISPU 280), Riau (31 hotspots, ISPU 260), Sumsel (24 hotspots), Kalbar (22 hotspots), Papua Selatan (18 hotspots).
- Lokasi Aksi Relawan Aktif: Sebangau Kalteng, Bukit Tigapuluh Jambi, Sungai Wain Kaltim, Pesisir Merauke Papua, Riau Hijau.

Format respon dengan Markdown yang rapi, ramah, profesional, menggunakan emotikon yang relevan, dan berikan data angka yang presisi.`;

        const result = await generateText({
          model: google("gemini-1.5-flash"),
          system: systemPrompt,
          messages: messages.map((m) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: m.content,
          })),
        });

        if (result && result.text) {
          return NextResponse.json({
            role: "assistant",
            content: result.text,
            isAiGenerated: true,
          });
        }
      } catch (sdkError) {
        console.warn("Gemini AI API call failed, using intelligent rule-based engine:", sdkError?.message);
      }
    }

    // Mesin AI Cerdas Terintegrasi (Fallback & Standalone)
    const reply = generateSmartForestResponse(query);
    return NextResponse.json({
      role: "assistant",
      content: reply,
      isAiGenerated: false,
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      {
        role: "assistant",
        content:
          "Halo! Saya GardaBot AI. Terjadi sedikit kendala koneksi, namun data monitoring kami menunjukkan ada 148 titik api aktif hari ini dan 86.320 Ha hutan telah berhasil direhabilitasi oleh tim relawan & KLHK. Ada yang ingin Anda tanyakan seputar wilayah tertentu?",
      },
      { status: 200 }
    );
  }
}

function generateSmartForestResponse(query) {
  const q = query.toLowerCase().trim();

  // 1. Pertanyaan tentang Update Kebakaran Hutan (Hotspot) Hari Ini
  if (
    q.includes("update") ||
    q.includes("kebakaran") ||
    q.includes("karhutla") ||
    q.includes("titik api") ||
    q.includes("hotspot")
  ) {
    if (q.includes("perbaiki") || q.includes("rehabilitasi") || q.includes("reboisasi") || q.includes("pulih")) {
      return `### 📊 Update Karhutla & Progres Pemulihan Hutan Nasional
*(Pembaruan: ${NATIONAL_STATS.lastUpdated})*

Berikut adalah komparasi kondisi kebakaran dan area yang telah berhasil diperbaiki:

🔥 **Kondisi Kebakaran Hutan (Terdampak):**
* **Titik Api Aktif (Hotspot):** **${NATIONAL_STATS.activeHotspots} titik** tersebar di 6 provinsi utama.
* **Total Luas Karhutla Terbakar:** **${NATIONAL_STATS.burnedAreaHa.toLocaleString("id-ID")} Hektar** tercatat sepanjang tahun berjalan.
* **Provinsi Paling Rawan Saat Ini:** Kalimantan Tengah (42 titik api), Riau (31 titik api), Sumatera Selatan (24 titik api).

🌱 **Kondisi Hutan yang Telah Diperbaiki / Direhabilitasi:**
* **Luas Hutan yang Berhasil Dipulihkan:** **${NATIONAL_STATS.repairedAreaHa.toLocaleString("id-ID")} Hektar** (Mencapai **${NATIONAL_STATS.repairedPercent}**).
* **Total Bibit Pohon Tertanam:** **${NATIONAL_STATS.treesPlantedTotal.toLocaleString("id-ID")} pohon** dari berbagai spesies lokal (Ulin, Meranti, Jelutung).
* **Sekat Kanal Gambut Dibangun:** **${NATIONAL_STATS.peatlandDamsBuilt} unit** untuk membasahi kembali gambut kering.
* **Relawan Terlibat:** **${NATIONAL_STATS.registeredVolunteers.toLocaleString("id-ID")} relawan** di seluruh Indonesia!

🌿 *Anda dapat bergabung langsung dalam aksi penanaman berikutnya di menu **Aksi Reboisasi** atau mendaftarkan diri sebagai relawan!*`;
    }

    return `### 🔥 Laporan Situasi Kebakaran Hutan (Karhutla) Indonesia
*(Data Deteksi Satelit VIIRS NOAA-20 & MODIS Terra/Aqua)*

Saat ini terpantau **${NATIONAL_STATS.activeHotspots} titik api aktif** di wilayah Indonesia dengan rincian provinsi tertinggi:

1. **Kalimantan Tengah:** 42 titik api *(Konsentrasi di Pulang Pisau, Palangka Raya, Kotim - Status Gambut Kritis, ISPU 280)*
2. **Riau:** 31 titik api *(Dumai, Bengkalis, Siak - Asap tebal mengarah ke barat laut, ISPU 260)*
3. **Sumatera Selatan:** 24 titik api *(Ogan Komering Ilir & Banyuasin - Lahan gambut KHG)*
4. **Kalimantan Barat:** 22 titik api *(Ketapang & Kubu Raya)*
5. **Papua Selatan:** 18 titik api *(Merauke & Mappi - Sabana dan rawa)*
6. **Jambi:** 11 titik api *(Tanjung Jabung Timur & Muaro Jambi)*

⚠️ **Catatan Petugas Lapangan:**
Sebagian besar kebakaran terkonsentrasi pada kawasan **lahan gambut dalam** yang telah mengalami pengeringan kanal. Tim Manggala Agni dan Relawan Garda Hutan saat ini sedang melakukan operasi pemadaman darat dan water bombing di 14 sektor prioritas.`;
  }

  // 2. Pertanyaan tentang Hutan yang Sudah Diperbaiki / Reboisasi
  if (
    q.includes("perbaiki") ||
    q.includes("pulih") ||
    q.includes("rehabilitasi") ||
    q.includes("reboisasi") ||
    q.includes("tanam pohon") ||
    q.includes("pohon tertanam")
  ) {
    return `### 🌱 Update Restorasi & Hutan yang Berhasil Diperbaiki
*(Upaya Kolaborasi Aliansi Relawan Garda Hutan, Komunitas Adat & KLHK)*

Sampai dengan pekan ini, kabar baik dari upaya pemulihan ekosistem hutan nusantara:

* 🌳 **Total Area Berhasil Diperbaiki:** **${NATIONAL_STATS.repairedAreaHa.toLocaleString("id-ID")} Hektar** lahan bekas terbakar dan terdegradasi telah ditanami kembali.
* 🌲 **Jumlah Pohon Tertanam:** **${NATIONAL_STATS.treesPlantedTotal.toLocaleString("id-ID")} bibit pohon endemik**.
* 💧 **Pemulihan Hidrologi Gambut:** **${NATIONAL_STATS.peatlandDamsBuilt} sekat kanal** aktif mempertahankan kelembapan kubah gambut agar tidak terbakar lagi.
* 👥 **Kekuatan Relawan:** **${NATIONAL_STATS.registeredVolunteers.toLocaleString("id-ID")} pemuda dan relawan konservasi**.

**📍 Progres per Wilayah Restorasi Utama:**
* **Sebangau (Kalteng):** 1.420 Ha pulih, 48.350 pohon ditanam (Progres 64%).
* **Bukit Tigapuluh (Jambi/Riau):** 980 Ha pulih, 36.200 pohon ditanam (Progres 72%).
* **Sungai Wain (Kaltim):** 650 Ha pulih, 24.800 pohon ditanam (Progres 70%).
* **Pesisir Merauke (Papua):** 1.850 Ha mangrove & sempadan sungai pulih (Progres 70%).

💡 *Ingin ikut menanam? Anda bisa memilih proyek di menu **Aksi Reboisasi** dan mendapatkan E-Sertifikat Relawan!*`;
  }

  // 3. Pertanyaan tentang Penggundulan Hutan / Deforestasi
  if (
    q.includes("gundul") ||
    q.includes("deforestasi") ||
    q.includes("penebangan") ||
    q.includes("illegal logging") ||
    q.includes("sawit") ||
    q.includes("tambang")
  ) {
    return `### 🚨 Status Deforestasi & Penggundulan Hutan Indonesia
*(Analisis Citra Satelit Sentinel-2, Landsat-8 & GLAD Alerts)*

Tahun ini terdeteksi akumulasi kehilangan tutupan hutan primer sebesar **${NATIONAL_STATS.deforestationAlertsHa.toLocaleString("id-ID")} Hektar**. 

**4 Wilayah Deforestasi Paling Kritis:**
1. **Boven Digoel (Papua Selatan):** 8.500 Ha — Pembukaan hutan perawan skala besar untuk konsesi perkebunan. Kehilangan kanopi mencapai 52%.
2. **Taman Nasional Tesso Nilo (Riau):** 4.250 Ha — Perambahan liar dan alih fungsi menjadi perkebunan sawit ilegal di habitat gajah.
3. **Morowali (Sulawesi Tengah):** 3.400 Ha — Pembukaan koridor lereng bukit untuk ekspansi penambangan nikel terbuka.
4. **Kawasan Gambut Sebangau (Kalteng):** 3.120 Ha — Penebangan liar dan pembuatan kanal ilegal yang mengeringkan gambut.

🛡️ **Tindakan Pencegahan:**
Garda Hutan secara aktif meneruskan koordinat spasial deforestasi ke satgas penegakan hukum kehutanan serta mengorganisir tim relawan untuk aksi patroli drone dan restorasi batas hutan.`;
  }

  // 4. Pertanyaan tentang Cara Daftar Relawan / Volunteer
  if (
    q.includes("volunteer") ||
    q.includes("relawan") ||
    q.includes("daftar") ||
    q.includes("gabung") ||
    q.includes("cara ikut") ||
    q.includes("adopsi")
  ) {
    return `### 🤝 Cara Bergabung Sebagai Relawan Reboisasi Garda Hutan

Menjadi bagian dari garda penyelamat hutan Indonesia sangat mudah! Berikut langkahnya:

1. **Pilih Lokasi Aksi:** Buka tab **"Aksi Reboisasi"** pada website ini dan pilih lokasi terdekat (Sebangau Kalteng, Bukit Tigapuluh Jambi, Sungai Wain Kaltim, Riau, atau Merauke Papua).
2. **Isi Formulir Relawan:** Klik tombol **"Daftar Jadi Relawan"**, masukkan nama, nomor WhatsApp, domisili, dan peran yang diinginkan:
   * 🌱 *Relawan Lapangan (Aksi Tanam & Pembibitan)*
   * 🚚 *Tim Logistik & Medis Lapangan*
   * 🚁 *Tim Monitoring Satelit & Drone*
   * 📢 *Edukator & Dokumentasi Lingkungan*
3. **Dapatkan E-Tiket Relawan:** Sistem akan langsung menerbitkan ID Relawan resmi dan tiket aksi digital.
4. **Adopsi Pohon:** Jika Anda berhalangan hadir ke lapangan, Anda juga dapat **mengadopsi bibit pohon** (Ulin, Meranti, Jelutung) mulai dari Rp 15.000/pohon dan tim relawan kami yang akan menanam serta merawatnya!

Yuk daftar sekarang, alam membutuhkan aksi nyata kita! 🌲`;
  }

  // 5. Pertanyaan tentang Jenis Pohon
  if (
    q.includes("pohon") ||
    q.includes("bibit") ||
    q.includes("spesies") ||
    q.includes("ulin") ||
    q.includes("meranti") ||
    q.includes("jelutung") ||
    q.includes("gambut")
  ) {
    return `### 🌳 Rekomendasi Pohon Terbaik untuk Restorasi Hutan Indonesia

Penanaman tidak boleh asal sembarang pohon. Kami menggunakan pohon lokal berdaya adaptasi tinggi:

1. **Jelutung Rawa (*Dyera costulata*):**
   * *Cocok untuk:* Lahan gambut basah dan pasca karhutla.
   * *Keunggulan:* Akarnya mengunci air gambut dan getahnya bernilai ekonomi bagi masyarakat tanpa harus menebang pohon.
2. **Ulin / Kayu Besi (*Eusideroxylon zwageri*):**
   * *Cocok untuk:* Hutan hujan dataran rendah Kalimantan & Sumatera.
   * *Keunggulan:* Serapan karbon 120 kg CO₂/thn dan usia hidup hingga ratusan tahun.
3. **Meranti Merah (*Shorea leprosula*):**
   * *Cocok untuk:* Mengembalikan kanopi hutan primer yang rusak akibat deforestasi.
4. **Bakau Kurap (*Rhizophora mucronata*):**
   * *Cocok untuk:* Pesisir dan muara sungai, penyerap karbon biru (3x lipat hutan darat).

Semua bibit ini tersedia untuk program adopsi di platform Garda Hutan!`;
  }

  // 6. Lapor Kebakaran / Kontak Darurat
  if (q.includes("lapor") || q.includes("darurat") || q.includes("bantuan") || q.includes("nomor") || q.includes("pemadam")) {
    return `### 🚨 Kontak Darurat Penanganan Karhutla
Jika Anda melihat titik api atau kebakaran hutan di sekitar Anda:

* 📞 **Manggala Agni KLHK (Pusat):** (021) 573-0144 / Hotline: 0811-9659-111
* 🚒 **Posko Damkar & Penyelamatan:** 113
* 🛡️ **Pusdalops BNPB:** 117
* 📱 **Formulir Lapor Mandiri:** Klik tombol **"Lapor Karhutla"** di bagian atas website ini untuk mengirim koordinat GPS dan foto langsung ke sistem kami.`;
  }

  // Default Fallback Ramah
  return `### 🌲 Halo! Saya GardaBot AI, Asisten Garda Hutan Indonesia.

Saya dapat membantu Anda dengan informasi real-time mengenai:
* 🔥 **Update Karhutla:** Sebaran ${NATIONAL_STATS.activeHotspots} titik api aktif hari ini di Kalimantan, Sumatera, Papua.
* 🌱 **Progres Pemulihan:** ${NATIONAL_STATS.repairedAreaHa.toLocaleString("id-ID")} Ha hutan yang sudah diperbaiki & ${NATIONAL_STATS.treesPlantedTotal.toLocaleString("id-ID")} pohon tertanam.
* 🚨 **Pantauan Deforestasi:** Analisis perambahan liar dan kehilangan tutupan hutan.
* 🤝 **Aksi Relawan:** Cara mendaftar menjadi relawan penanaman pohon di daerah Anda.

*Silakan ketik pertanyaan Anda, misalnya: "Bagaimana kondisi kebakaran di Kalimantan Tengah?" atau "Berapa hektar hutan yang sudah diperbaiki tahun ini?"*`;
}
