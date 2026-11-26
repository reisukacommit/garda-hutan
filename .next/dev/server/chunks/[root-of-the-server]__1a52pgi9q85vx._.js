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
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firms$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/firms.js [app-route] (ecmascript)");
;
;
const dynamic = "force-dynamic";
async function GET(req) {
    const { searchParams } = new URL(req.url);
    const forceRefresh = searchParams.get("refresh") === "true";
    try {
        const payload = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firms$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["fetchFirmsHotspots"])(forceRefresh);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(payload);
    } catch (err) {
        console.error("Hotspots route error:", err && err.message);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            success: false,
            error: "Gagal mengambil data NASA FIRMS",
            count: 0,
            data: []
        }, {
            status: 502
        });
    }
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

//# sourceMappingURL=%5Broot-of-the-server%5D__1a52pgi9q85vx._.js.map