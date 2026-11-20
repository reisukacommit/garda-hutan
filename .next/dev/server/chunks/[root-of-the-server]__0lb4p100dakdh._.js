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
"[project]/src/app/api/hotspots/route.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET,
    "dynamic",
    ()=>dynamic
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$dns__$5b$external$5d$__$28$dns$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/dns [external] (dns, cjs)");
;
;
// Pastikan koneksi menggunakan IPv4 terlebih dahulu untuk mencegah timeout IPv6 NASA
try {
    __TURBOPACK__imported__module__$5b$externals$5d2f$dns__$5b$external$5d$__$28$dns$2c$__cjs$29$__["default"].setDefaultResultOrder("ipv4first");
} catch (e) {
// ignore
}
const dynamic = "force-dynamic";
let cachedPayload = null;
let lastCacheTime = 0;
const CACHE_TTL_MS = 3 * 60 * 1000; // 3 menit cache
async function GET(req) {
    const { searchParams } = new URL(req.url);
    const forceRefresh = searchParams.get("refresh") === "true";
    const now = Date.now();
    if (!forceRefresh && cachedPayload && now - lastCacheTime < CACHE_TTL_MS) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            ...cachedPayload,
            fromCache: true,
            cacheAgeSec: Math.round((now - lastCacheTime) / 1000)
        });
    }
    const firmsKey = process.env.NASA_FIRMS_KEY || "5a47d06c02ae90510128797752093430";
    let combinedHotspots = [];
    let sourcesUsed = [];
    // Tarik data satelit NASA VIIRS NOAA-20 (NRT 1 day Indonesia)
    try {
        const urlN20 = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${firmsKey}/VIIRS_NOAA20_NRT/95,-11,141,6/1`;
        const resN20 = await fetch(urlN20, {
            headers: {
                "User-Agent": "GardaHutan-Command/2.0"
            },
            next: {
                revalidate: 180
            }
        });
        if (resN20.ok) {
            const csv = await resN20.text();
            if (!csv.includes("Invalid API call") && csv.includes("latitude")) {
                const parsed = parseFirmsCsv(csv, "VIIRS NOAA-20");
                combinedHotspots.push(...parsed);
                sourcesUsed.push("VIIRS NOAA-20");
            }
        }
    } catch (err) {
        console.error("N20 fetch error:", err?.message);
    }
    // Tarik juga satelit NASA VIIRS NOAA-21 (NRT 1 day Indonesia)
    try {
        const urlN21 = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${firmsKey}/VIIRS_NOAA21_NRT/95,-11,141,6/1`;
        const resN21 = await fetch(urlN21, {
            headers: {
                "User-Agent": "GardaHutan-Command/2.0"
            },
            next: {
                revalidate: 180
            }
        });
        if (resN21.ok) {
            const csv = await resN21.text();
            if (!csv.includes("Invalid API call") && csv.includes("latitude")) {
                const parsed = parseFirmsCsv(csv, "VIIRS NOAA-21");
                combinedHotspots.push(...parsed);
                sourcesUsed.push("VIIRS NOAA-21");
            }
        }
    } catch (err) {
        console.error("N21 fetch error:", err?.message);
    }
    // Deduping / Filter jika ada duplikasi koordinat sangat dekat
    const uniqueHotspots = [];
    const seenGeo = new Set();
    for (const h of combinedHotspots){
        const key = `${h.lat.toFixed(3)}_${h.lng.toFixed(3)}`;
        if (!seenGeo.has(key)) {
            seenGeo.add(key);
            uniqueHotspots.push(h);
        }
    }
    // Urutkan berdasarkan FRP (Fire Radiative Power / Daya Api Tertinggi)
    uniqueHotspots.sort((a, b)=>(b.frp || 0) - (a.frp || 0));
    // Hitung metrik agregat
    const totalCount = uniqueHotspots.length;
    const criticalCount = uniqueHotspots.filter((h)=>h.frp >= 40 || h.brightness >= 340).length;
    const maxFrp = uniqueHotspots.reduce((max, h)=>Math.max(max, h.frp || 0), 0);
    const avgBrightness = totalCount > 0 ? uniqueHotspots.reduce((acc, h)=>acc + h.brightness, 0) / totalCount : 0;
    // Breakdown per provinsi
    const provMap = {};
    uniqueHotspots.forEach((h)=>{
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
        data: uniqueHotspots
    };
    cachedPayload = payload;
    lastCacheTime = now;
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(payload);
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
            acqDate: row[dateIdx] || "2026-11-20",
            acqTime: row[timeIdx] ? `${row[timeIdx].padStart(4, "0")} UTC` : "NRT",
            dayNight: row[dayNightIdx] === "D" ? "Siang" : "Malam",
            severity: frp >= 50 || brightness >= 345 ? "KRITIS" : frp >= 20 ? "TINGGI" : "SEDANG"
        });
    }
    return results;
}
function resolveIndonesianGeography(lat, lng) {
    // Sumatera
    if (lat >= -6.0 && lat <= 6.0 && lng >= 95.0 && lng <= 106.0) {
        if (lat >= 1.5 && lng <= 98.5) return {
            province: "Aceh",
            regency: "Rawa Tripa / Aceh Barat",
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
            terrain: "Kubah Gambut KHG Rawan Karhutla"
        };
        if (lat >= -2.5 && lat <= 0.0 && lng >= 101.0 && lng <= 104.5) return {
            province: "Jambi",
            regency: "Tanjung Jabung / Muaro Jambi",
            terrain: "Gambut Sekunder & Koridor Sawit"
        };
        if (lat >= -4.5 && lat <= -1.5 && lng >= 103.0 && lng <= 106.0) return {
            province: "Sumatera Selatan",
            regency: "Ogan Komering Ilir / Banyuasin",
            terrain: "Gambut Rawa KHG Sugihan"
        };
        return {
            province: "Sumatera",
            regency: "Sektor Lintas Sumatera",
            terrain: "Hutan Hujan Dataran Rendah"
        };
    }
    // Kalimantan (Borneo)
    if (lat >= -4.5 && lat <= 4.5 && lng >= 108.5 && lng <= 119.5) {
        if (lng <= 111.5) return {
            province: "Kalimantan Barat",
            regency: "Ketapang / Kubu Raya / Sambas",
            terrain: "Lahan Gambut & Semak Alih Fungsi"
        };
        if (lng > 111.5 && lng <= 115.5 && lat <= -0.5) return {
            province: "Kalimantan Tengah",
            regency: "Pulang Pisau / Palangka Raya / Kotim",
            terrain: "Kubah Gambut Dalam Sebangau"
        };
        if (lat <= -2.5 && lng >= 114.5 && lng <= 116.5) return {
            province: "Kalimantan Selatan",
            regency: "Banjarbaru / Tanah Laut",
            terrain: "Rawa Gambut Semak Terbuka"
        };
        if (lat > -2.0 && lng > 115.5) return {
            province: "Kalimantan Timur",
            regency: "Kutai Kartanegara / Berau",
            terrain: "Zona Hutan Sekunder Penyangga"
        };
        return {
            province: "Kalimantan Utara",
            regency: "Nunukan / Malinau",
            terrain: "Hutan Tropis Dataran Tinggi"
        };
    }
    // Papua
    if (lat >= -9.5 && lat <= 0.5 && lng >= 130.0 && lng <= 141.5) {
        if (lat <= -6.0 && lng >= 138.0) return {
            province: "Papua Selatan",
            regency: "Merauke / Mappi / Boven Digoel",
            terrain: "Sabana Kering & Rawa Gambut Digul"
        };
        if (lat <= -3.0 && lng <= 136.0) return {
            province: "Papua Tengah",
            regency: "Mimika / Nabire",
            terrain: "Hutan Rawa Dataran Rendah"
        };
        return {
            province: "Papua",
            regency: "Jayapura / Keerom",
            terrain: "Hutan Primer Perawan Papua"
        };
    }
    // Sulawesi
    if (lat >= -6.0 && lat <= 2.0 && lng >= 118.5 && lng <= 125.5) {
        if (lat >= -3.5 && lat <= 0.5 && lng >= 120.0) return {
            province: "Sulawesi Tengah",
            regency: "Morowali / Luwu Timur",
            terrain: "Perbukitan Hutan Karst Ultrabasa"
        };
        return {
            province: "Sulawesi Selatan",
            regency: "Wajo / Bone / Gowa",
            terrain: "Lahan Terbuka & Semak Kering"
        };
    }
    // Nusa Tenggara & Bali
    if (lat <= -7.5 && lng >= 114.0 && lng <= 126.0) {
        return {
            province: "Nusa Tenggara Timur",
            regency: "Kupang / Timor Tengah / Sumba",
            terrain: "Sabana Kering Musim Kemarau"
        };
    }
    // Maluku
    if (lng >= 126.0 && lng <= 132.0) {
        return {
            province: "Maluku",
            regency: "Seram / Buru / Aru",
            terrain: "Hutan Kepulauan Tropis"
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

//# sourceMappingURL=%5Broot-of-the-server%5D__0lb4p100dakdh._.js.map