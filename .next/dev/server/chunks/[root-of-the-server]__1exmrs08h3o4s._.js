module.exports = [
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[externals]/dns [external] (dns, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("dns", () => require("dns"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/node:stream [external] (node:stream, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),
"[externals]/path [external] (path, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),
"[project]/src/app/api/chat/route.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST,
    "dynamic",
    ()=>dynamic
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firms$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/firms.js [app-route] (ecmascript)");
;
;
const dynamic = "force-dynamic";
async function POST(req) {
    try {
        const body = await req.json();
        const { messages = [], customApiKey } = body;
        const lastUser = messages.filter((m)=>m.role === "user").pop();
        const query = lastUser && lastUser.content || "";
        const live = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firms$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getFirmsSummary"])().catch(()=>null);
        const apiKey = customApiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
        const fireContext = `Data titik panas NASA FIRMS terkini (real-time, dipakai bersama dengan rute /api/hotspots — sumber tunggal, tidak divergen):
- Total titik panas aktif: ${live ? live.count : "gagal mengambil"} deteksi
- Titik kritis (FRP >= 40): ${live ? live.critical : "?"}
- Satelit: ${live ? live.satellites.join(", ") : "?"}
- 5 provinsi teratas: ${live ? live.top.map((t)=>`${t.province} (${t.count})`).join(", ") : "?"}
- Waktu pengambilan: ${live ? live.at : "?"}

PENTING: Tidak ada API publik real-time untuk data progres penanaman/reboisasi atau deforestasi per lokasi. JANGAN mengarang angka seperti "X hektar sudah dipulihkan", "Y pohon tertanam", atau "Z relawan terdaftar". Jika ditanya hal itu, jelaskan dengan jujur bahwa data semacam itu tidak tersedia real-time via API publik.`;
        if (apiKey) {
            try {
                const { createGoogleGenerativeAI } = await __turbopack_context__.A("[project]/node_modules/@ai-sdk/google/dist/index.js [app-route] (ecmascript, async loader)");
                const { generateText } = await __turbopack_context__.A("[project]/node_modules/ai/dist/index.js [app-route] (ecmascript, async loader)");
                const google = createGoogleGenerativeAI({
                    apiKey
                });
                const systemPrompt = `Anda "GardaBot AI", asisten pemantauan Garda Hutan Indonesia. Jawab dengan Markdown, ramah, dan jujur. Anda HANYA boleh memberi angka yang berasal dari data real-time berikut. Untuk hal di luar jangkauan data, akui keterbatasan dengan jelas.

${fireContext}`;
                const result = await generateText({
                    model: google("gemini-2.5-flash"),
                    system: systemPrompt,
                    messages: messages.map((m)=>({
                            role: m.role === "assistant" ? "assistant" : "user",
                            content: m.content
                        }))
                });
                if (result && result.text) {
                    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                        role: "assistant",
                        content: result.text,
                        isAiGenerated: true
                    });
                }
            } catch (sdkError) {
                console.warn("Gemini gagal, pakai mesin lokal:", sdkError && sdkError.message);
            }
        }
        const reply = generateHonestResponse(query, live);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            role: "assistant",
            content: reply,
            isAiGenerated: false
        });
    } catch (error) {
        console.error("Chat API error:", error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            role: "assistant",
            content: "Halo! Saya GardaBot AI. Terjadi kendala koneksi sebentar. Data titik panas bisa Anda lihat langsung di peta dan panel telemetri. Ada yang ingin Anda tanyakan?"
        }, {
            status: 200
        });
    }
}
function generateHonestResponse(query, live) {
    const q = (query || "").toLowerCase().trim();
    const count = live ? live.count : null;
    const critical = live ? live.critical : null;
    const top = live ? live.top : [];
    if (q.includes("update") || q.includes("kebakaran") || q.includes("karhutla") || q.includes("titik api") || q.includes("hotspot") || q.includes("titik panas")) {
        const provList = top.length ? top.map((t, i)=>`${i + 1}. **${t.province}** &mdash; ${t.count} titik`).join("\n") : "Data belum tersedia saat ini.";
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
}),
"[project]/src/lib/firms.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "fetchFirmsHotspots",
    ()=>fetchFirmsHotspots,
    "getFirmsSummary",
    ()=>getFirmsSummary
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$dns__$5b$external$5d$__$28$dns$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/dns [external] (dns, cjs)");
;
try {
    __TURBOPACK__imported__module__$5b$externals$5d2f$dns__$5b$external$5d$__$28$dns$2c$__cjs$29$__["default"].setDefaultResultOrder("ipv4first");
} catch (e) {}
// Cache bersama untuk semua rute (hotspots + chat) agar tidak fetch ganda & tidak divergen
let cachedPayload = null;
let lastCacheTime = 0;
const CACHE_TTL_MS = 3 * 60 * 1000;
async function fetchFirmsHotspots(forceRefresh = false) {
    const now = Date.now();
    if (!forceRefresh && cachedPayload && now - lastCacheTime < CACHE_TTL_MS) {
        return {
            ...cachedPayload,
            fromCache: true,
            cacheAgeSec: Math.round((now - lastCacheTime) / 1000)
        };
    }
    const firmsKey = process.env.NASA_FIRMS_KEY || "5a47d06c02ae90510128797752093430";
    let combined = [];
    let sourcesUsed = [];
    const satellites = [
        "VIIRS_NOAA20_NRT",
        "VIIRS_NOAA21_NRT"
    ];
    for (const sat of satellites){
        try {
            const url = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${firmsKey}/${sat}/95,-11,141,6/1`;
            const res = await fetch(url, {
                headers: {
                    "User-Agent": "GardaHutan-Command/2.0"
                },
                next: {
                    revalidate: 180
                }
            });
            if (!res.ok) continue;
            const csv = await res.text();
            if (csv.includes("Invalid API call") || !csv.includes("latitude")) continue;
            const parsed = parseFirmsCsv(csv, sat.replace("_NRT", "").replace(/_/g, " "));
            combined.push(...parsed);
            sourcesUsed.push(sat.replace("_NRT", "").replace(/_/g, " "));
        } catch (err) {
            console.error(`FIRMS fetch error (${sat}):`, err && err.message);
        }
    }
    // dedup
    const seen = new Set();
    const unique = [];
    for (const h of combined){
        const key = `${h.lat.toFixed(3)}_${h.lng.toFixed(3)}`;
        if (!seen.has(key)) {
            seen.add(key);
            unique.push(h);
        }
    }
    unique.sort((a, b)=>(b.frp || 0) - (a.frp || 0));
    const totalCount = unique.length;
    const criticalCount = unique.filter((h)=>h.frp >= 40 || h.brightness >= 340).length;
    const maxFrp = unique.reduce((max, h)=>Math.max(max, h.frp || 0), 0);
    const avgBrightness = totalCount > 0 ? unique.reduce((acc, h)=>acc + h.brightness, 0) / totalCount : 0;
    const provMap = {};
    unique.forEach((h)=>{
        provMap[h.province] = (provMap[h.province] || 0) + 1;
    });
    const provinceBreakdown = Object.entries(provMap).map(([province, count])=>({
            province,
            count
        })).sort((a, b)=>b.count - a.count);
    const payload = {
        success: true,
        source: `NASA FIRMS Earthdata Live (${sourcesUsed.join(" + ")})`,
        count: totalCount,
        timestamp: new Date().toISOString(),
        metrics: {
            totalHotspots: totalCount,
            criticalFires: criticalCount,
            peakFrpMw: Math.round(maxFrp * 10) / 10,
            avgBrightnessKelvin: Math.round(avgBrightness * 10) / 10,
            activeSatellites: sourcesUsed
        },
        provinceBreakdown,
        data: unique
    };
    cachedPayload = payload;
    lastCacheTime = now;
    return {
        ...payload,
        fromCache: false
    };
}
async function getFirmsSummary() {
    const data = await fetchFirmsHotspots();
    return {
        count: data.count,
        critical: data.metrics.criticalFires,
        top: data.provinceBreakdown.slice(0, 5),
        satellites: data.metrics.activeSatellites,
        at: data.timestamp
    };
}
function parseFirmsCsv(csv, satelliteLabel) {
    const lines = csv.trim().split("\n");
    if (lines.length <= 1) return [];
    const headers = lines[0].split(",").map((h)=>h.trim().toLowerCase());
    const latIdx = headers.indexOf("latitude");
    const lngIdx = headers.indexOf("longitude");
    const brightIdx = headers.indexOf("bright_ti4") !== -1 ? headers.indexOf("bright_ti4") : headers.indexOf("brightness");
    const frpIdx = headers.indexOf("frp");
    const confIdx = headers.indexOf("confidence");
    const dateIdx = headers.indexOf("acq_date");
    const timeIdx = headers.indexOf("acq_time");
    const dayNightIdx = headers.indexOf("daynight");
    const results = [];
    for(let i = 1; i < lines.length; i++){
        const row = lines[i].split(",").map((c)=>c.trim());
        if (row.length < 4) continue;
        const lat = parseFloat(row[latIdx]);
        const lng = parseFloat(row[lngIdx]);
        if (isNaN(lat) || isNaN(lng)) continue;
        const frp = parseFloat(row[frpIdx]) || 1.2;
        const brightness = parseFloat(row[brightIdx]) || 320.0;
        const rawConf = row[confIdx] || "n";
        const confidence = rawConf === "h" || rawConf === "high" || rawConf > 80 ? "high" : rawConf === "l" || rawConf === "low" || rawConf < 40 ? "low" : "nominal";
        const { province, regency, terrain } = resolveIndonesianGeography(lat, lng);
        results.push({
            id: `firms-${satelliteLabel.toLowerCase().replace(/[^a-z0-9]/g, "")}-${i}-${Math.round(lat * 100)}`,
            lat,
            lng,
            brightness: Math.round(brightness * 10) / 10,
            frp: Math.round(frp * 10) / 10,
            confidence,
            province,
            regency,
            terrain,
            satellite: satelliteLabel,
            acqDate: row[dateIdx] || new Date().toISOString().slice(0, 10),
            acqTime: row[timeIdx] ? `${row[timeIdx].padStart(4, "0")} UTC` : "NRT",
            dayNight: row[dayNightIdx] === "D" ? "Siang" : "Malam",
            severity: frp >= 50 || brightness >= 345 ? "KRITIS" : frp >= 20 ? "TINGGI" : "SEDANG"
        });
    }
    return results;
}
function resolveIndonesianGeography(lat, lng) {
    if (lat >= -6.0 && lat <= 6.0 && lng >= 95.0 && lng <= 106.0) {
        if (lat >= 1.5 && lng <= 98.5) return {
            province: "Aceh",
            regency: "Aceh Barat / Rawa Tripa",
            terrain: "Gambut Dalam & Lindung"
        };
        if (lat >= 0.0 && lat <= 3.5 && lng <= 100.0) return {
            province: "Sumatera Utara",
            regency: "Langkat / Labuhanbatu",
            terrain: "Perbukitan Hutan Lindung"
        };
        if (lat >= -0.5 && lat <= 2.5 && lng >= 100.0 && lng <= 104.0) return {
            province: "Riau",
            regency: "Dumai / Bengkalis / Siak",
            terrain: "Kubah Gambut KHG"
        };
        if (lat >= -2.5 && lat <= 0.0 && lng >= 101.0 && lng <= 104.5) return {
            province: "Jambi",
            regency: "Tanjung Jabung / Muaro Jambi",
            terrain: "Gambut Sekunder"
        };
        if (lat >= -4.5 && lat <= -1.5 && lng >= 103.0 && lng <= 106.0) return {
            province: "Sumatera Selatan",
            regency: "Ogan Komering Ilir / Banyuasin",
            terrain: "Gambut Rawa KHG"
        };
        return {
            province: "Sumatera",
            regency: "Lintas Sumatera",
            terrain: "Hutan Dataran Rendah"
        };
    }
    if (lat >= -4.5 && lat <= 4.5 && lng >= 108.5 && lng <= 119.5) {
        if (lng <= 111.5) return {
            province: "Kalimantan Barat",
            regency: "Ketapang / Kubu Raya / Sambas",
            terrain: "Lahan Gambut & Semak"
        };
        if (lng <= 115.5 && lat <= -0.5) return {
            province: "Kalimantan Tengah",
            regency: "Pulang Pisau / Palangka Raya",
            terrain: "Kubah Gambut Sebangau"
        };
        if (lat <= -2.5 && lng >= 114.5 && lng <= 116.5) return {
            province: "Kalimantan Selatan",
            regency: "Banjarbaru / Tanah Laut",
            terrain: "Rawa Gambut"
        };
        if (lat > -2.0 && lng > 115.5) return {
            province: "Kalimantan Timur",
            regency: "Kutai Kartanegara / Berau",
            terrain: "Hutan Sekunder"
        };
        return {
            province: "Kalimantan Utara",
            regency: "Nunukan / Malinau",
            terrain: "Hutan Dataran Tinggi"
        };
    }
    if (lat >= -9.5 && lat <= 0.5 && lng >= 130.0 && lng <= 141.5) {
        if (lat <= -6.0 && lng >= 138.0) return {
            province: "Papua Selatan",
            regency: "Merauke / Mappi / Boven Digoel",
            terrain: "Sabana & Rawa Gambut"
        };
        if (lat <= -3.0 && lng <= 136.0) return {
            province: "Papua Tengah",
            regency: "Mimika / Nabire",
            terrain: "Hutan Rawa"
        };
        return {
            province: "Papua",
            regency: "Jayapura / Keerom",
            terrain: "Hutan Primer Papua"
        };
    }
    if (lat >= -6.0 && lat <= 2.0 && lng >= 118.5 && lng <= 125.5) {
        if (lat >= -3.5 && lat <= 0.5 && lng >= 120.0) return {
            province: "Sulawesi Tengah",
            regency: "Morowali / Luwu Timur",
            terrain: "Perbukitan Karst"
        };
        return {
            province: "Sulawesi Selatan",
            regency: "Wajo / Bone / Gowa",
            terrain: "Lahan Terbuka Kering"
        };
    }
    if (lat <= -7.5 && lng >= 114.0 && lng <= 126.0) return {
        province: "Nusa Tenggara Timur",
        regency: "Kupang / Sumba",
        terrain: "Sabana Kering"
    };
    if (lng >= 126.0 && lng <= 132.0) return {
        province: "Maluku",
        regency: "Seram / Buru / Aru",
        terrain: "Hutan Kepulauan Tropis"
    };
    return {
        province: "Indonesia",
        regency: "Sektor Pemantauan Satelit",
        terrain: "Tutupan Vegetasi Tropis"
    };
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__1exmrs08h3o4s._.js.map