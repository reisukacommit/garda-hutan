module.exports = [
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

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
"[project]/src/app/api/hotspots/route.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET,
    "dynamic",
    ()=>dynamic
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
;
const dynamic = "force-dynamic";
// In-memory cache untuk mencegah rate-limit NASA FIRMS (10 menit cache)
let cachedData = null;
let lastFetchTime = 0;
const CACHE_DURATION_MS = 5 * 60 * 1000;
async function GET(req) {
    const { searchParams } = new URL(req.url);
    const forceRefresh = searchParams.get("refresh") === "true";
    const sourceParam = searchParams.get("source") || "VIIRS_NOAA20_NRT"; // or VIIRS_NOAA21_NRT or MODIS_NRT
    const now = Date.now();
    if (!forceRefresh && cachedData && now - lastFetchTime < CACHE_DURATION_MS) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            ...cachedData,
            fromCache: true,
            cacheAgeSeconds: Math.round((now - lastFetchTime) / 1000)
        });
    }
    const firmsKey = process.env.NASA_FIRMS_KEY || "5a47d06c02ae90510128797752093430";
    let rawHotspots = [];
    let sourcesUsed = [];
    try {
        // Query VIIRS NOAA-20 (N20) dan NOAA-21 (N21) untuk wilayah Indonesia [95,-11,141,6]
        // 1 day near-real-time
        const primaryUrl = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${firmsKey}/${sourceParam}/95,-11,141,6/1`;
        const controller = new AbortController();
        const timeoutId = setTimeout(()=>controller.abort(), 9000);
        const res = await fetch(primaryUrl, {
            signal: controller.signal,
            headers: {
                "User-Agent": "GardaHutan-GeospatialCommand/2.0"
            },
            next: {
                revalidate: 300
            }
        });
        clearTimeout(timeoutId);
        if (res.ok) {
            const csv = await res.text();
            if (!csv.includes("Invalid API call") && csv.includes("latitude")) {
                const parsed = parseFirmsCsv(csv, sourceParam);
                rawHotspots.push(...parsed);
                sourcesUsed.push(sourceParam);
            }
        }
    } catch (err) {
        console.error("NASA FIRMS fetch primary failed:", err?.message);
    }
    // Jika hasil sedikit (< 10) atau gagal, coba tarik sumber kedua (NOAA-21)
    if (rawHotspots.length < 15) {
        try {
            const fallbackUrl = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${firmsKey}/VIIRS_NOAA21_NRT/95,-11,141,6/1`;
            const resFallback = await fetch(fallbackUrl, {
                headers: {
                    "User-Agent": "GardaHutan-GeospatialCommand/2.0"
                }
            });
            if (resFallback.ok) {
                const csvFallback = await resFallback.text();
                if (!csvFallback.includes("Invalid API call") && csvFallback.includes("latitude")) {
                    const parsed = parseFirmsCsv(csvFallback, "VIIRS_NOAA21_NRT");
                    rawHotspots.push(...parsed);
                    sourcesUsed.push("VIIRS_NOAA21_NRT");
                }
            }
        } catch (e) {
            console.warn("Fallback NASA fetch failed:", e?.message);
        }
    }
    // Hitung statistik komprehensif dari data real NASA
    const totalCount = rawHotspots.length;
    const highConfidenceCount = rawHotspots.filter((h)=>h.confidence === "high" || h.confidence === "h").length;
    const criticalFrpCount = rawHotspots.filter((h)=>h.frp >= 40).length;
    const maxFrp = rawHotspots.reduce((max, h)=>Math.max(max, h.frp || 0), 0);
    // Klasifikasi per provinsi/pulau secara presisi
    const provinceMap = {};
    rawHotspots.forEach((h)=>{
        provinceMap[h.province] = (provinceMap[h.province] || 0) + 1;
    });
    const provinceStats = Object.entries(provinceMap).map(([province, count])=>({
            province,
            count
        })).sort((a, b)=>b.count - a.count);
    const payload = {
        success: true,
        source: `NASA FIRMS Live Earthdata (${sourcesUsed.join(" + ") || "Direct Satellites"})`,
        count: totalCount,
        timestamp: new Date().toISOString(),
        metrics: {
            totalHotspots: totalCount,
            highConfidence: highConfidenceCount,
            criticalFRP: criticalFrpCount,
            peakFrpMw: Math.round(maxFrp * 10) / 10
        },
        provinceStats,
        data: rawHotspots
    };
    cachedData = payload;
    lastFetchTime = Date.now();
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(payload);
}
function parseFirmsCsv(csv, defaultSource) {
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
    const satIdx = headers.indexOf("satellite");
    const dayNightIdx = headers.indexOf("daynight");
    const results = [];
    for(let i = 1; i < lines.length; i++){
        const row = lines[i].split(",").map((c)=>c.trim());
        if (row.length < 4) continue;
        const lat = parseFloat(row[latIdx]);
        const lng = parseFloat(row[lngIdx]);
        if (isNaN(lat) || isNaN(lng)) continue;
        const frp = parseFloat(row[frpIdx]) || 1.5;
        const brightness = parseFloat(row[brightIdx]) || 320.0;
        const rawConf = row[confIdx] || "n";
        const confidence = rawConf === "h" || rawConf === "high" || rawConf > 80 ? "high" : rawConf === "l" || rawConf === "low" || rawConf < 40 ? "low" : "nominal";
        const { province, regency, terrain } = resolveIndonesianGeography(lat, lng);
        results.push({
            id: `nasa-${defaultSource.toLowerCase().slice(0, 5)}-${i}-${Math.round(lat * 100)}`,
            lat,
            lng,
            brightness: Math.round(brightness * 10) / 10,
            frp: Math.round(frp * 10) / 10,
            confidence,
            province,
            regency,
            terrain,
            satellite: row[satIdx] || "NOAA-20 VIIRS",
            acqDate: row[dateIdx] || "Hari ini",
            acqTime: row[timeIdx] ? `${row[timeIdx].padStart(4, "0")} UTC` : "NRT",
            dayNight: row[dayNightIdx] === "D" ? "Siang" : "Malam",
            severity: frp >= 60 ? "KRITIS" : frp >= 25 ? "TINGGI" : "SEDANG"
        });
    }
    return results;
}
// Resolver spasial geografis kepulauan Indonesia
function resolveIndonesianGeography(lat, lng) {
    // Sumatera
    if (lat >= -6.0 && lat <= 6.0 && lng >= 95.0 && lng <= 106.0) {
        if (lat >= 1.5 && lat <= 6.0 && lng <= 98.5) return {
            province: "Aceh",
            regency: "Kawasan Hutan Lindung",
            terrain: "Hutan Rawa Gambut Tripa"
        };
        if (lat >= 0.0 && lat <= 3.5 && lng <= 100.0) return {
            province: "Sumatera Utara",
            regency: "Langkat / Asahan",
            terrain: "Perbukitan Hutan Bukit Barisan"
        };
        if (lat >= -0.5 && lat <= 2.5 && lng >= 100.0 && lng <= 104.0) return {
            province: "Riau",
            regency: "Dumai / Bengkalis / Siak",
            terrain: "Kubah Gambut Dalam KHG"
        };
        if (lat >= -2.5 && lat <= 0.0 && lng >= 101.0 && lng <= 104.5) return {
            province: "Jambi",
            regency: "Tanjung Jabung / Muaro Jambi",
            terrain: "Gambut Lindung & Koridor Sawit"
        };
        if (lat >= -4.5 && lat <= -1.5 && lng >= 103.0 && lng <= 106.0) return {
            province: "Sumatera Selatan",
            regency: "Ogan Komering Ilir / Banyuasin",
            terrain: "Gambut KHG Padang Sugihan"
        };
        return {
            province: "Sumatera",
            regency: "Wilayah Terdampak",
            terrain: "Hutan Tropis Dataran Rendah"
        };
    }
    // Kalimantan (Borneo)
    if (lat >= -4.5 && lat <= 4.5 && lng >= 108.5 && lng <= 119.5) {
        if (lng <= 111.5) return {
            province: "Kalimantan Barat",
            regency: "Ketapang / Kubu Raya",
            terrain: "Lahan Gambut Alih Fungsi"
        };
        if (lng > 111.5 && lng <= 115.5 && lat <= -0.5) return {
            province: "Kalimantan Tengah",
            regency: "Pulang Pisau / Palangka Raya / Kotim",
            terrain: "Kubah Gambut Sebangau Eks-PLG"
        };
        if (lat <= -2.5 && lng >= 114.5 && lng <= 116.5) return {
            province: "Kalimantan Selatan",
            regency: "Banjarbaru / Tanah Laut",
            terrain: "Semak Belukar Rawa Monokultur"
        };
        if (lat > -2.0 && lng > 115.5) return {
            province: "Kalimantan Timur",
            regency: "Kutai Kartanegara / Berau",
            terrain: "Zona Hutan Penyangga & Tambang"
        };
        return {
            province: "Kalimantan Utara",
            regency: "Nunukan / Malinau",
            terrain: "Hutan Hujan Tropis Perbukitan"
        };
    }
    // Papua
    if (lat >= -9.5 && lat <= 0.5 && lng >= 130.0 && lng <= 141.5) {
        if (lat <= -6.0 && lng >= 138.0) return {
            province: "Papua Selatan",
            regency: "Merauke / Mappi / Boven Digoel",
            terrain: "Sabana Kering & Rawa Sungai Digul"
        };
        if (lat <= -3.0 && lng <= 136.0) return {
            province: "Papua Tengah",
            regency: "Mimika / Nabire",
            terrain: "Hutan Dataran Rendah Suku Kamoro"
        };
        return {
            province: "Papua",
            regency: "Jayapura / Keerom",
            terrain: "Hutan Hujan Primer Dataran Rendah"
        };
    }
    // Sulawesi
    if (lat >= -6.0 && lat <= 2.0 && lng >= 118.5 && lng <= 125.5) {
        if (lat >= -3.5 && lat <= 0.5 && lng >= 120.0) return {
            province: "Sulawesi Tengah",
            regency: "Morowali / Luwu",
            terrain: "Perbukitan Ultrabasa Nikel"
        };
        return {
            province: "Sulawesi Selatan",
            regency: "Wajo / Bone",
            terrain: "Lahan Terbuka & Semak Kering"
        };
    }
    // Nusa Tenggara
    if (lat <= -7.5 && lng >= 115.0 && lng <= 126.0) {
        return {
            province: "Nusa Tenggara Timur",
            regency: "Kupang / Timor / Flores",
            terrain: "Sabana Kering Musim Kemarau"
        };
    }
    return {
        province: "Wilayah Indonesia",
        regency: "Sektor Pemantauan Satelit",
        terrain: "Tutupan Vegetasi Tropis"
    };
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__1cztch3sbt9j3._.js.map