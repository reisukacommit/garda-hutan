import { NextResponse } from "next/server";
import { getFirmsSummary } from "@/lib/firms";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const body = await req.json();
    const { messages = [], customApiKey } = body;
    const lastUser = messages.filter((m) => m.role === "user").pop();
    const query = (lastUser && lastUser.content) || "";

    const live = await getFirmsSummary().catch(() => null);
    const apiKey = customApiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    const fireContext = `Data titik panas NASA FIRMS terkini (real-time, dipakai bersama dengan rute /api/hotspots — sumber tunggal, tidak divergen):
- Total titik panas aktif: ${live ? live.count : "gagal mengambil"} deteksi
- Titik kritis (FRP >= 40): ${live ? live.critical : "?"}
- Satelit: ${live ? live.satellites.join(", ") : "?"}
- 5 provinsi teratas: ${live ? live.top.map((t) => `${t.province} (${t.count})`).join(", ") : "?"}
- Waktu pengambilan: ${live ? live.at : "?"}

PENTING: Tidak ada API publik real-time untuk data progres penanaman/reboisasi atau deforestasi per lokasi. JANGAN mengarang angka seperti "X hektar sudah dipulihkan", "Y pohon tertanam", atau "Z relawan terdaftar". Jika ditanya hal itu, jelaskan dengan jujur bahwa data semacam itu tidak tersedia real-time via API publik.`;

    if (apiKey) {
      try {
        const { createGoogleGenerativeAI } = await import("@ai-sdk/google");
        const { generateText } = await import("ai");
        const google = createGoogleGenerativeAI({ apiKey });
        const systemPrompt = `Anda "GardaBot AI", asisten pemantauan Garda Hutan Indonesia. Jawab dengan Markdown, ramah, dan jujur. Anda HANYA boleh memberi angka yang berasal dari data real-time berikut. Untuk hal di luar jangkauan data, akui keterbatasan dengan jelas.

${fireContext}`;

        const result = await generateText({
          model: google("gemini-1.5-flash"),
          system: systemPrompt,
          messages: messages.map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content })),
        });
        if (result && result.text) {
          return NextResponse.json({ role: "assistant", content: result.text, isAiGenerated: true });
        }
      } catch (sdkError) {
        console.warn("Gemini gagal, pakai mesin lokal:", sdkError && sdkError.message);
      }
    }

    const reply = generateHonestResponse(query, live);
    return NextResponse.json({ role: "assistant", content: reply, isAiGenerated: false });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      {
        role: "assistant",
        content:
          "Halo! Saya GardaBot AI. Terjadi kendala koneksi sebentar. Data titik panas bisa Anda lihat langsung di peta dan panel telemetri. Ada yang ingin Anda tanyakan?",
      },
      { status: 200 }
    );
  }
}

function generateHonestResponse(query, live) {
  const q = (query || "").toLowerCase().trim();
  const count = live ? live.count : null;
  const critical = live ? live.critical : null;
  const top = live ? live.top : [];

  if (q.includes("update") || q.includes("kebakaran") || q.includes("karhutla") || q.includes("titik api") || q.includes("hotspot") || q.includes("titik panas")) {
    const provList = top.length
      ? top.map((t, i) => `${i + 1}. **${t.province}** &mdash; ${t.count} titik`).join("\n")
      : "Data belum tersedia saat ini.";
    return `### Titik Panas Aktif (NASA FIRMS, real-time)

Saat ini terdeteksi **${count != null ? count : "?"} titik panas** dari satelit VIIRS NOAA, dengan **${critical != null ? critical : "?"}** di antaranya berdaya api (FRP) tinggi.

5 provinsi dengan deteksi terbanyak:
${provList}

Catatan penting: NASA FIRMS mendeteksi **anomali termal / titik panas**, yang mencakup kebakaran vegetasi, pembukaan lahan, dan pembakaran pertanian &mdash; tidak semuanya kebakaran hutan. Tingkat kepercayaan (confidence) tiap titik bervariasi.`;
  }

  if (q.includes("reboisasi") || q.includes("penanaman") || q.includes("pulih") || q.includes("rehabilitasi") || q.includes("pohon tertanam") || q.includes("perbaiki")) {
    return `### Soal Data Reboisasi / Penanaman

Saya harus jujur: **tidak ada API publik real-time** yang menyediakan data progres penanaman pohon atau luas hutan yang dipulihkan per lokasi. Karena itu saya tidak menampilkan angka seperti "X hektar sudah pulih" atau "Y pohon tertanam" &mdash; angka semacam itu akan jadi data karangan.

Yang tersedia secara **real-time** di platform ini:
* Titik panas aktif (NASA FIRMS) &mdash; ${count != null ? count + " deteksi hari ini" : "lihat peta"}.
* Kualitas udara & cuaca (Open-Meteo) di panel Telemetri.

Jika Anda ingin turun aksi, gunakan tombol **Daftar Relawan** &mdash; itu fitur pendaftaran (bukan klaim data existing). Wilayah prioritasnya saya tentukan dari provinsi dengan titik panas terbanyak.`;
  }

  if (q.includes("deforestasi") || q.includes("gundul") || q.includes("penebangan") || q.includes("sawit")) {
    return `### Soal Data Deforestasi

Sama seperti reboisasi, data deforestasi per lokasi secara **real-time tidak tersedia via API publik** yang saya bisa akses di sini (layanan seperti Global Forest Watch memerlukan kunci API tersendiri). Jadi saya tidak memberi angka spesifik yang berisiko tidak akurat.

Yang bisa saya tunjukkan secara nyata: **sebaran titik panas** dari NASA FIRMS (indikasi aktivitas pembakaran/pembukaan lahan). Provinsi dengan titik panas terbanyak saat ini: ${top.length ? top[0].province + " (" + top[0].count + " titik)" : "lihat peta"}.`;
  }

  if (q.includes("relawan") || q.includes("daftar") || q.includes("gabung") || q.includes("adopsi")) {
    return `### Cara Daftar Relawan

1. Klik tombol **"Daftar Relawan Reboisasi"** di atas.
2. Pilih wilayah prioritas &mdash; daftarnya diambil dari provinsi dengan titik panas terbanyak (data NASA FIRMS nyata).
3. Isi nama, WhatsApp, domisili, dan peran yang diminati.
4. Sistem menerbitkan E-Tiket Relawan digital.

Ini adalah fitur **pendaftaran**, bukan klaim jumlah relawan yang sudah ada. Untuk adopsi bibit, Anda memilih spesies pohon endemik (Ulin, Meranti, Jelutung, dll) &mdash; info spesies tersebut faktual.`;
  }

  if (q.includes("udara") || q.includes("cuaca") || q.includes("aqi") || q.includes("pm") || q.includes("asap") || q.includes("angin")) {
    return `### Kualitas Udara & Cuaca (Open-Meteo, real-time)

Data ini ditampilkan di panel **Telemetri Atmosfer** untuk 7 stasiun: Palangka Raya, Pekanbaru/Dumai, Palembang/OKI, Pontianak/Ketapang, Muaro Jambi, Merauke, dan Balikpapan/IKN.

Tiap stasiun menampilkan: PM2.5, PM10, US-AQI, suhu, kelembapan, kecepatan angin, serta **risiko kebakaran (FDRS)** yang dihitung dari kelembapan & suhu. Semua angka diambil langsung dari API Open-Meteo, bukan karangan.`;
  }

  return `### Halo! Saya GardaBot AI

Saya hanya memberi angka yang **benar-benar real-time** dari API publik:
* **Titik panas** dari NASA FIRMS &mdash; ${count != null ? count + " deteksi aktif hari ini" : "lihat peta"}.
* **Kualitas udara & cuaca** dari Open-Meteo (panel Telemetri).

Untuk data progres reboisasi atau deforestasi per lokasi, saya **tidak mengarang angka** karena tidak ada API publik real-time untuk itu. Coba tanya: "update titik panas hari ini" atau "kualitas udara di mana saja yang dipantau".`;
}
