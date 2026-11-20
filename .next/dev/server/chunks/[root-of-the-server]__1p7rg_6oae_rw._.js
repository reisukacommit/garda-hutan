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
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$mockData$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/data/mockData.js [app-route] (ecmascript)");
;
;
const dynamic = "force-dynamic";
async function GET() {
    const firmsKey = process.env.NASA_FIRMS_KEY;
    let liveHotspots = [];
    let source = "Garda Hutan Verified Dataset";
    if (firmsKey) {
        try {
            // Indonesia Bounding Box: 95.0, -11.0, 141.0, 6.0
            // Request near-real-time VIIRS_SNPP data for 1-2 days
            const firmsUrl = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${firmsKey}/VIIRS_SNPP_NRT/95,-11,141,6/2`;
            const controller = new AbortController();
            const timeoutId = setTimeout(()=>controller.abort(), 6000); // 6s timeout
            const response = await fetch(firmsUrl, {
                signal: controller.signal,
                headers: {
                    "User-Agent": "GardaHutan-Monitor/1.0"
                }
            });
            clearTimeout(timeoutId);
            if (response.ok) {
                const csvText = await response.text();
                const lines = csvText.trim().split("\n");
                if (lines.length > 1 && !csvText.includes("Invalid API call")) {
                    const headers = lines[0].split(",").map((h)=>h.trim());
                    const latIdx = headers.indexOf("latitude");
                    const lngIdx = headers.indexOf("longitude");
                    const brightIdx = headers.indexOf("bright_ti4");
                    const frpIdx = headers.indexOf("frp");
                    const confIdx = headers.indexOf("confidence");
                    const dateIdx = headers.indexOf("acq_date");
                    const timeIdx = headers.indexOf("acq_time");
                    const satIdx = headers.indexOf("satellite");
                    for(let i = 1; i < lines.length && i <= 80; i++){
                        const cols = lines[i].split(",").map((c)=>c.trim());
                        const lat = parseFloat(cols[latIdx]);
                        const lng = parseFloat(cols[lngIdx]);
                        if (!isNaN(lat) && !isNaN(lng)) {
                            liveHotspots.push({
                                id: `firms-${i}`,
                                lat,
                                lng,
                                brightness: parseFloat(cols[brightIdx]) || 330.0,
                                frp: parseFloat(cols[frpIdx]) || 30.0,
                                confidence: cols[confIdx] || "nominal",
                                province: determineProvince(lat, lng),
                                regency: "Kawasan Terdeteksi Satelit",
                                vegetation: "Area Tutupan Vegetasi",
                                satellite: cols[satIdx] || "VIIRS SNPP",
                                detectedAt: `${cols[dateIdx] || "Hari ini"} ${cols[timeIdx] ? cols[timeIdx] + " UTC" : ""}`,
                                status: "Deteksi Satelit NRT",
                                smokeIndex: "Waspada Asap"
                            });
                        }
                    }
                    if (liveHotspots.length > 0) {
                        source = `NASA FIRMS Live Satelit (${liveHotspots.length} titik)`;
                    }
                }
            }
        } catch (err) {
            console.warn("NASA FIRMS fetch error, falling back to verified dataset:", err?.message);
        }
    }
    // Gabungkan jika ada live hotspots, atau gunakan INITIAL_HOTSPOTS yang kaya
    const combined = liveHotspots.length > 0 ? [
        ...liveHotspots,
        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$mockData$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_HOTSPOTS"].slice(0, 15)
    ] : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$mockData$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_HOTSPOTS"];
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        success: true,
        source,
        count: combined.length,
        timestamp: new Date().toISOString(),
        data: combined
    });
}
function determineProvince(lat, lng) {
    if (lat > -6 && lat < 2.5 && lng > 95 && lng < 105) {
        if (lat > 0 && lng > 100 && lng < 103) return "Riau";
        if (lat < 0 && lat > -2 && lng > 101 && lng < 104) return "Jambi";
        if (lat < -1.5 && lng > 103) return "Sumatera Selatan";
        if (lat > 2) return "Aceh / Sumut";
        return "Sumatera";
    }
    if (lat > -4 && lat < 4 && lng > 108 && lng < 119) {
        if (lng < 111) return "Kalimantan Barat";
        if (lat < -1 && lng > 111 && lng < 115) return "Kalimantan Tengah";
        if (lat < -2 && lng > 114) return "Kalimantan Selatan";
        return "Kalimantan Timur / Utara";
    }
    if (lng > 130) return "Papua / Papua Selatan";
    if (lng > 118 && lng < 125) return "Sulawesi";
    return "Wilayah Indonesia";
}
}),
"[project]/src/data/mockData.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Data komprehensif monitoring kebakaran hutan, deforestasi, dan aksi reboisasi Indonesia
__turbopack_context__.s([
    "DEFAULT_ZOOM",
    ()=>DEFAULT_ZOOM,
    "INDONESIA_BOUNDS",
    ()=>INDONESIA_BOUNDS,
    "INITIAL_DEFORESTATION",
    ()=>INITIAL_DEFORESTATION,
    "INITIAL_HOTSPOTS",
    ()=>INITIAL_HOTSPOTS,
    "INITIAL_REFORESTATION",
    ()=>INITIAL_REFORESTATION,
    "MAP_CENTER",
    ()=>MAP_CENTER,
    "NATIONAL_STATS",
    ()=>NATIONAL_STATS,
    "PROVINCIAL_SUMMARIES",
    ()=>PROVINCIAL_SUMMARIES,
    "TREE_SPECIES_CATALOG",
    ()=>TREE_SPECIES_CATALOG
]);
const INDONESIA_BOUNDS = [
    [
        -11.5,
        94.5
    ],
    [
        6.5,
        141.5
    ]
];
const MAP_CENTER = [
    -0.7893,
    115.9213
]; // Pusat kepulauan Indonesia
const DEFAULT_ZOOM = 5;
const INITIAL_HOTSPOTS = [
    // Kalimantan Tengah (Gambut Sebangau & sekitarnya)
    {
        id: "fs-kt-01",
        lat: -2.312,
        lng: 113.885,
        brightness: 345.8,
        frp: 78.4,
        confidence: "high",
        province: "Kalimantan Tengah",
        regency: "Pulang Pisau",
        vegetation: "Kawasan Gambut Dalam",
        satellite: "VIIRS NOAA-20",
        detectedAt: "Hari ini, 09:42 WIB",
        status: "Aktif Meluas",
        smokeIndex: "Berbahaya (ISPU 280)"
    },
    {
        id: "fs-kt-02",
        lat: -2.205,
        lng: 113.916,
        brightness: 338.2,
        frp: 54.1,
        confidence: "high",
        province: "Kalimantan Tengah",
        regency: "Kota Palangka Raya",
        vegetation: "Semak Belukar Gambut",
        satellite: "VIIRS SNPP",
        detectedAt: "Hari ini, 11:15 WIB",
        status: "Proses Pemadaman",
        smokeIndex: "Sangat Tidak Sehat (ISPU 210)"
    },
    {
        id: "fs-kt-03",
        lat: -2.534,
        lng: 112.981,
        brightness: 352.0,
        frp: 92.6,
        confidence: "high",
        province: "Kalimantan Tengah",
        regency: "Kotawaringin Timur",
        vegetation: "Area Alih Fungsi Lahan",
        satellite: "MODIS Aqua",
        detectedAt: "Hari ini, 07:18 WIB",
        status: "Aktif Meluas",
        smokeIndex: "Berbahaya (ISPU 310)"
    },
    {
        id: "fs-kt-04",
        lat: -2.188,
        lng: 112.455,
        brightness: 326.5,
        frp: 35.8,
        confidence: "nominal",
        province: "Kalimantan Tengah",
        regency: "Katingan",
        vegetation: "Hutan Rawa Gambut",
        satellite: "VIIRS NOAA-20",
        detectedAt: "Kemarin, 21:05 WIB",
        status: "Terkendali",
        smokeIndex: "Sedang (ISPU 85)"
    },
    // Kalimantan Barat
    {
        id: "fs-kb-01",
        lat: -1.724,
        lng: 110.125,
        brightness: 341.2,
        frp: 68.3,
        confidence: "high",
        province: "Kalimantan Barat",
        regency: "Ketapang",
        vegetation: "Perbatasan Konsesi & Gambut",
        satellite: "VIIRS NOAA-20",
        detectedAt: "Hari ini, 08:30 WIB",
        status: "Aktif Meluas",
        smokeIndex: "Sangat Tidak Sehat (ISPU 245)"
    },
    {
        id: "fs-kb-02",
        lat: -0.114,
        lng: 109.432,
        brightness: 334.6,
        frp: 46.7,
        confidence: "high",
        province: "Kalimantan Barat",
        regency: "Kubu Raya",
        vegetation: "Gambut Dangkal",
        satellite: "VIIRS SNPP",
        detectedAt: "Hari ini, 10:20 WIB",
        status: "Proses Pemadaman",
        smokeIndex: "Tidak Sehat (ISPU 170)"
    },
    {
        id: "fs-kb-03",
        lat: 0.824,
        lng: 109.112,
        brightness: 320.1,
        frp: 28.4,
        confidence: "nominal",
        province: "Kalimantan Barat",
        regency: "Sambas",
        vegetation: "Lahan Pertanian Terbuka",
        satellite: "MODIS Terra",
        detectedAt: "Hari ini, 06:14 WIB",
        status: "Terkendali",
        smokeIndex: "Sedang (ISPU 75)"
    },
    // Kalimantan Timur & Selatan
    {
        id: "fs-ktm-01",
        lat: 1.842,
        lng: 117.382,
        brightness: 332.9,
        frp: 44.5,
        confidence: "nominal",
        province: "Kalimantan Timur",
        regency: "Berau",
        vegetation: "Hutan Sekunder",
        satellite: "VIIRS NOAA-20",
        detectedAt: "Kemarin, 16:40 WITA",
        status: "Terkendali",
        smokeIndex: "Sedang (ISPU 90)"
    },
    {
        id: "fs-ks-01",
        lat: -3.421,
        lng: 114.812,
        brightness: 339.4,
        frp: 58.0,
        confidence: "high",
        province: "Kalimantan Selatan",
        regency: "Banjarbaru",
        vegetation: "Semak Belukar Dekat Bandara",
        satellite: "VIIRS SNPP",
        detectedAt: "Hari ini, 12:05 WITA",
        status: "Proses Pemadaman",
        smokeIndex: "Tidak Sehat (ISPU 185)"
    },
    // Sumatera - Riau
    {
        id: "fs-ri-01",
        lat: 1.674,
        lng: 101.442,
        brightness: 349.5,
        frp: 88.0,
        confidence: "high",
        province: "Riau",
        regency: "Kota Dumai",
        vegetation: "Gambut Tebal",
        satellite: "VIIRS NOAA-20",
        detectedAt: "Hari ini, 09:12 WIB",
        status: "Aktif Meluas",
        smokeIndex: "Berbahaya (ISPU 320)"
    },
    {
        id: "fs-ri-02",
        lat: 0.884,
        lng: 102.148,
        brightness: 342.3,
        frp: 69.2,
        confidence: "high",
        province: "Riau",
        regency: "Bengkalis",
        vegetation: "Kawasan Lindung Gambut",
        satellite: "VIIRS SNPP",
        detectedAt: "Hari ini, 10:45 WIB",
        status: "Aktif Meluas",
        smokeIndex: "Sangat Tidak Sehat (ISPU 260)"
    },
    {
        id: "fs-ri-03",
        lat: 0.612,
        lng: 101.992,
        brightness: 335.8,
        frp: 51.0,
        confidence: "high",
        province: "Riau",
        regency: "Siak",
        vegetation: "Hutan Tanaman Industri",
        satellite: "MODIS Aqua",
        detectedAt: "Hari ini, 07:40 WIB",
        status: "Proses Pemadaman",
        smokeIndex: "Tidak Sehat (ISPU 190)"
    },
    {
        id: "fs-ri-04",
        lat: 0.231,
        lng: 102.124,
        brightness: 328.0,
        frp: 39.5,
        confidence: "nominal",
        province: "Riau",
        regency: "Pelalawan",
        vegetation: "Perkebunan & Semak",
        satellite: "VIIRS NOAA-20",
        detectedAt: "Kemarin, 22:30 WIB",
        status: "Terkendali",
        smokeIndex: "Sedang (ISPU 98)"
    },
    // Sumatera - Jambi & Sumatera Selatan
    {
        id: "fs-jb-01",
        lat: -1.412,
        lng: 103.954,
        brightness: 340.2,
        frp: 64.7,
        confidence: "high",
        province: "Jambi",
        regency: "Tanjung Jabung Timur",
        vegetation: "Gambut Dekat Pesisir",
        satellite: "VIIRS SNPP",
        detectedAt: "Hari ini, 08:50 WIB",
        status: "Aktif Meluas",
        smokeIndex: "Sangat Tidak Sehat (ISPU 225)"
    },
    {
        id: "fs-jb-02",
        lat: -1.725,
        lng: 103.782,
        brightness: 331.0,
        frp: 42.1,
        confidence: "nominal",
        province: "Jambi",
        regency: "Muaro Jambi",
        vegetation: "Hutan Sekunder Gambut",
        satellite: "MODIS Terra",
        detectedAt: "Kemarin, 18:20 WIB",
        status: "Terkendali",
        smokeIndex: "Tidak Sehat (ISPU 145)"
    },
    {
        id: "fs-ss-01",
        lat: -3.342,
        lng: 104.982,
        brightness: 348.6,
        frp: 81.3,
        confidence: "high",
        province: "Sumatera Selatan",
        regency: "Ogan Komering Ilir (OKI)",
        vegetation: "Lahan Gambut Dalam KHG",
        satellite: "VIIRS NOAA-20",
        detectedAt: "Hari ini, 11:30 WIB",
        status: "Aktif Meluas",
        smokeIndex: "Berbahaya (ISPU 295)"
    },
    {
        id: "fs-ss-02",
        lat: -2.812,
        lng: 104.621,
        brightness: 336.5,
        frp: 52.4,
        confidence: "high",
        province: "Sumatera Selatan",
        regency: "Banyuasin",
        vegetation: "Semak Belukar Rawa",
        satellite: "VIIRS SNPP",
        detectedAt: "Hari ini, 09:05 WIB",
        status: "Proses Pemadaman",
        smokeIndex: "Tidak Sehat (ISPU 180)"
    },
    // Sumatera Utara & Aceh
    {
        id: "fs-ac-01",
        lat: 3.754,
        lng: 96.654,
        brightness: 329.1,
        frp: 38.2,
        confidence: "nominal",
        province: "Aceh",
        regency: "Aceh Barat",
        vegetation: "Rawa Gambut Rawa Tripa",
        satellite: "VIIRS NOAA-20",
        detectedAt: "Hari ini, 07:10 WIB",
        status: "Proses Pemadaman",
        smokeIndex: "Sedang (ISPU 95)"
    },
    // Papua & Papua Selatan
    {
        id: "fs-pp-01",
        lat: -7.824,
        lng: 139.754,
        brightness: 344.0,
        frp: 74.9,
        confidence: "high",
        province: "Papua Selatan",
        regency: "Merauke",
        vegetation: "Sabana & Hutan Rawa",
        satellite: "VIIRS NOAA-20",
        detectedAt: "Hari ini, 13:20 WIT",
        status: "Aktif Meluas",
        smokeIndex: "Tidak Sehat (ISPU 195)"
    },
    {
        id: "fs-pp-02",
        lat: -6.421,
        lng: 139.421,
        brightness: 337.3,
        frp: 56.2,
        confidence: "high",
        province: "Papua Selatan",
        regency: "Mappi",
        vegetation: "Hutan Hujan Rendah",
        satellite: "VIIRS SNPP",
        detectedAt: "Hari ini, 11:45 WIT",
        status: "Proses Pemadaman",
        smokeIndex: "Tidak Sehat (ISPU 160)"
    },
    {
        id: "fs-pp-03",
        lat: -5.845,
        lng: 140.215,
        brightness: 324.8,
        frp: 31.0,
        confidence: "low",
        province: "Papua Selatan",
        regency: "Boven Digoel",
        vegetation: "Kawasan Pembukaan Perkebunan",
        satellite: "MODIS Aqua",
        detectedAt: "Kemarin, 14:10 WIT",
        status: "Terkendali",
        smokeIndex: "Sedang (ISPU 80)"
    },
    // Sulawesi & Nusa Tenggara
    {
        id: "fs-sl-01",
        lat: -2.521,
        lng: 121.284,
        brightness: 331.4,
        frp: 41.0,
        confidence: "nominal",
        province: "Sulawesi Tengah",
        regency: "Morowali",
        vegetation: "Perbukitan Hutan Sekunder",
        satellite: "VIIRS NOAA-20",
        detectedAt: "Hari ini, 10:00 WITA",
        status: "Terkendali",
        smokeIndex: "Sedang (ISPU 88)"
    },
    {
        id: "fs-nt-01",
        lat: -8.621,
        lng: 120.452,
        brightness: 333.8,
        frp: 45.3,
        confidence: "nominal",
        province: "Nusa Tenggara Timur",
        regency: "Manggarai Timur",
        vegetation: "Sabana Kering",
        satellite: "VIIRS SNPP",
        detectedAt: "Kemarin, 15:30 WITA",
        status: "Terkendali",
        smokeIndex: "Sedang (ISPU 70)"
    }
];
const INITIAL_DEFORESTATION = [
    {
        id: "def-01",
        name: "Taman Nasional Tesso Nilo",
        province: "Riau",
        regency: "Pelalawan",
        lat: 0.154,
        lng: 101.621,
        areaHa: 4250,
        lossRate: "+18.4% tahun ini",
        severity: "Kritis",
        cause: "Perambahan Liar & Perkebunan Sawit Ilegal",
        canopyLoss: "38%",
        forestType: "Hutan Hujan Dataran Rendah Tropis",
        lastAlert: "2 hari yang lalu via Sentinel-2",
        description: "Kawasan habitat gajah dan harimau sumatera mengalami alih fungsi menjadi kebun sawit tanpa izin."
    },
    {
        id: "def-02",
        name: "Koridor Gambut Rawa Tripa",
        province: "Aceh",
        regency: "Nagan Raya & Aceh Barat",
        lat: 3.824,
        lng: 96.612,
        areaHa: 1820,
        lossRate: "+12.1% tahun ini",
        severity: "Tinggi",
        cause: "Pengeringan Kanal Gambut & Penebangan",
        canopyLoss: "29%",
        forestType: "Hutan Gambut Dalam Kritis",
        lastAlert: "Kemarin via GLAD Alerts",
        description: "Kanal-kanal drainase memicu degradasi kubah gambut yang rawan terbakar saat musim kemarau."
    },
    {
        id: "def-03",
        name: "Kawasan Penyangga Sebangau",
        province: "Kalimantan Tengah",
        regency: "Pulang Pisau & Katingan",
        lat: -2.482,
        lng: 113.654,
        areaHa: 3120,
        lossRate: "+22.5% tahun ini",
        severity: "Kritis",
        cause: "Pembalakan Liar & Dampak Karhutla Berulang",
        canopyLoss: "44%",
        forestType: "Gambut Lindung Habitat Orangutan",
        lastAlert: "Hari ini via Landsat-8",
        description: "Deforestasi parah mempersempit koridor jelajah 6.000 individu orangutan Kalimantan."
    },
    {
        id: "def-04",
        name: "Bentang Alam Boven Digoel",
        province: "Papua Selatan",
        regency: "Boven Digoel",
        lat: -5.742,
        lng: 140.382,
        areaHa: 8500,
        lossRate: "+31.2% tahun ini",
        severity: "Kritis",
        cause: "Pembukaan Skala Masif Proyek Perkebunan",
        canopyLoss: "52%",
        forestType: "Hutan Primer Perawan Papua",
        lastAlert: "3 hari yang lalu via Planet Labs",
        description: "Salah satu hamparan hutan perawan terakhir di pulau Papua yang mengalami laju pembukaan terluas."
    },
    {
        id: "def-05",
        name: "Hutan Lindung Sungai Wain",
        province: "Kalimantan Timur",
        regency: "Balikpapan & Penajam",
        lat: -1.112,
        lng: 116.842,
        areaHa: 890,
        lossRate: "+8.7% tahun ini",
        severity: "Sedang",
        cause: "Aktivitas Tambang Ilegal & Akses Jalan Logistik",
        canopyLoss: "19%",
        forestType: "Hutan Lindung Resapan Air Kota",
        lastAlert: "4 hari yang lalu via Sentinel-2",
        description: "Ancaman perambahan liar di zona penyangga penyuplai air bersih utama kota."
    },
    {
        id: "def-06",
        name: "Hutan Dataran Rendah Morowali",
        province: "Sulawesi Tengah",
        regency: "Morowali",
        lat: -2.612,
        lng: 121.341,
        areaHa: 3400,
        lossRate: "+26.0% tahun ini",
        severity: "Kritis",
        cause: "Koridor Tambang & Penambangan Terbuka",
        canopyLoss: "41%",
        forestType: "Hutan Hujan Ultrabasa Karst",
        lastAlert: "Kemarin via GLAD Alerts",
        description: "Deforestasi di lereng bukit mengancam limpasan sedimen ke laut dan terumbu karang teluk."
    },
    {
        id: "def-07",
        name: "Suaka Margasatwa Padang Sugihan",
        province: "Sumatera Selatan",
        regency: "Ogan Komering Ilir",
        lat: -2.942,
        lng: 105.021,
        areaHa: 2450,
        lossRate: "+15.3% tahun ini",
        severity: "Tinggi",
        cause: "Perambahan Lahan & Dampak Pasca Terbakar",
        canopyLoss: "33%",
        forestType: "Rawa Gambut Pantai",
        lastAlert: "Hari ini via MODIS Fire/Loss",
        description: "Kawasan rawa gambut yang membutuhkan intervensi sekat kanal dan penanaman ulang mendesak."
    },
    {
        id: "def-08",
        name: "Taman Nasional Bukit Tigapuluh",
        province: "Jambi",
        regency: "Tebo & Indragiri Hulu",
        lat: -1.184,
        lng: 102.582,
        areaHa: 1950,
        lossRate: "+11.5% tahun ini",
        severity: "Tinggi",
        cause: "Penebangan Liar Kayu Bernilai Tinggi & Jalan Tikus",
        canopyLoss: "25%",
        forestType: "Hutan Perbukitan Tropis",
        lastAlert: "5 hari yang lalu via Sentinel-2",
        description: "Target utama perburuan kayu ulin dan meranti oleh sindikat pembalakan liar lokal."
    }
];
const INITIAL_REFORESTATION = [
    {
        id: "re-01",
        name: "Restorasi Gambut Sebangau: Hutan Bernapas",
        province: "Kalimantan Tengah",
        regency: "Palangka Raya & Pulang Pisau",
        lat: -2.352,
        lng: 113.821,
        targetTrees: 75000,
        plantedTrees: 48350,
        areaRestoredHa: 1420,
        volunteersCount: 1250,
        leadPartner: "Aliansi Garda Hutan & Relawan Gambut Kalteng",
        treeSpecies: [
            "Jelutung Rawa",
            "Meranti Rawa",
            "Belangeran"
        ],
        status: "Terbuka Relawan",
        progress: 64,
        nextActionDate: "Minggu, 29 November 2026",
        nextActionLocation: "Posko Relawan Dermaga Kereng Bangkirai",
        image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
        description: "Aksi restorasi ekosistem gambut terdegradasi akibat karhutla berulang. Penanaman bibit pohon ramah gambut dan pembuatan sekat kanal untuk menaikkan muka air."
    },
    {
        id: "re-02",
        name: "Penyelamatan Koridor Satwa Bukit Tigapuluh",
        province: "Jambi",
        regency: "Tebo",
        lat: -1.242,
        lng: 102.612,
        targetTrees: 50000,
        plantedTrees: 36200,
        areaRestoredHa: 980,
        volunteersCount: 890,
        leadPartner: "Komunitas Rimba & Relawan Muda Sumatera",
        treeSpecies: [
            "Ulin (Kayu Besi)",
            "Gaharu",
            "Tembesu",
            "Durian Hutan"
        ],
        status: "Terbuka Relawan",
        progress: 72,
        nextActionDate: "Sabtu, 5 Desember 2026",
        nextActionLocation: "Desa Muara Kilis, Tebo, Jambi",
        image: "https://images.unsplash.com/photo-1511497584788-87676104235f?auto=format&fit=crop&w=800&q=80",
        description: "Menghubungkan kembali koridor jelajah gajah dan harimau sumatera dengan menanam pohon pakan dan kanopi pelindung."
    },
    {
        id: "re-03",
        name: "Sabuk Hijau Hutan Lindung Sungai Wain",
        province: "Kalimantan Timur",
        regency: "Balikpapan",
        lat: -1.145,
        lng: 116.892,
        targetTrees: 35000,
        plantedTrees: 24800,
        areaRestoredHa: 650,
        volunteersCount: 640,
        leadPartner: "Garda Hutan Borneo & Forum Komunikasi Relawan Kaltim",
        treeSpecies: [
            "Bangkirai",
            "Meranti Merah",
            "Ulin",
            "Trembesi"
        ],
        status: "Terbuka Relawan",
        progress: 70,
        nextActionDate: "Minggu, 6 Desember 2026",
        nextActionLocation: "Pintu Masuk KM 15 Karang Joang, Balikpapan",
        image: "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=800&q=80",
        description: "Mengamankan daerah tangkapan air dan zona penyangga hutan dari ekspansi illegal tambang dan pembalakan."
    },
    {
        id: "re-04",
        name: "Benteng Sabuk Hijau Pesisir Merauke",
        province: "Papua Selatan",
        regency: "Merauke",
        lat: -8.124,
        lng: 140.125,
        targetTrees: 60000,
        plantedTrees: 42100,
        areaRestoredHa: 1850,
        volunteersCount: 1100,
        leadPartner: "Relawan Konservasi Cenderawasih & Pemuda Adat",
        treeSpecies: [
            "Bakau Merah (Rhizophora)",
            "Api-api",
            "Matoa"
        ],
        status: "Terbuka Relawan",
        progress: 70,
        nextActionDate: "Sabtu, 12 Desember 2026",
        nextActionLocation: "Kawasan Pesisir Pantai Lampu Satu, Merauke",
        image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
        description: "Penanaman mangrove masif dan restorasi sempadan sungai untuk menahan laju intrusi air laut dan memulihkan hutan perawan Papua."
    },
    {
        id: "re-05",
        name: "Rehabilitasi Gambut Riau Hijau",
        province: "Riau",
        regency: "Siak & Bengkalis",
        lat: 0.782,
        lng: 102.052,
        targetTrees: 45000,
        plantedTrees: 31500,
        areaRestoredHa: 1120,
        volunteersCount: 820,
        leadPartner: "Manggala Relawan Riau & Yayasan Gambut Lestari",
        treeSpecies: [
            "Nyatoh",
            "Pulai Gambut",
            "Kapur Naga"
        ],
        status: "Terbuka Relawan",
        progress: 70,
        nextActionDate: "Minggu, 13 Desember 2026",
        nextActionLocation: "Kampung Dosan, Pusako, Siak, Riau",
        image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
        description: "Revegetasi di atas lahan bekas terbakar dengan pohon bernilai ekonomi lokal tanpa harus membakar lahan."
    },
    {
        id: "re-06",
        name: "Restorasi Sabuk Gunung Cycloop",
        province: "Papua",
        regency: "Jayapura",
        lat: -2.512,
        lng: 140.542,
        targetTrees: 25000,
        plantedTrees: 18400,
        areaRestoredHa: 520,
        volunteersCount: 520,
        leadPartner: "Forum Penyelamat Cagar Alam Cycloop",
        treeSpecies: [
            "Damar",
            "Matoa",
            "Cemara Gunung"
        ],
        status: "Berjalan Aktif",
        progress: 73,
        nextActionDate: "Sabtu, 19 Desember 2026",
        nextActionLocation: "Pos Sentani Timur, Jayapura",
        image: "https://images.unsplash.com/photo-1511497584788-87676104235f?auto=format&fit=crop&w=800&q=80",
        description: "Menghijaukan kembali lereng Pegunungan Cycloop untuk mencegah banjir bandang berulang dan melindungi sumber mata air Danau Sentani."
    }
];
const NATIONAL_STATS = {
    activeHotspots: 148,
    activeHotspotsChange: "-12% vs minggu lalu",
    burnedAreaHa: 38450,
    burnedAreaChange: "38.450 Ha tercatat tahun ini",
    deforestationAlertsHa: 122900,
    deforestationTrend: "Darurat di 4 Provinsi",
    repairedAreaHa: 86320,
    repairedPercent: "69.4% target pemulihan 2026",
    treesPlantedTotal: 2450800,
    registeredVolunteers: 14820,
    fireFightersDeployed: 3450,
    peatlandDamsBuilt: 428,
    carbonOffsetTons: 642100,
    lastUpdated: "20 November 2026, 14:00 WIB"
};
const PROVINCIAL_SUMMARIES = [
    {
        province: "Kalimantan Tengah",
        hotspots: 42,
        deforestationHa: 28400,
        repairedHa: 22150,
        plantedTrees: 580000,
        volunteers: 3420,
        status: "Siaga Darurat Karhutla",
        ispu: 280,
        ispuLevel: "Berbahaya"
    },
    {
        province: "Riau",
        hotspots: 31,
        deforestationHa: 24100,
        repairedHa: 18400,
        plantedTrees: 510000,
        volunteers: 2950,
        status: "Siaga 1 Asap Gambut",
        ispu: 260,
        ispuLevel: "Sangat Tidak Sehat"
    },
    {
        province: "Sumatera Selatan",
        hotspots: 24,
        deforestationHa: 16800,
        repairedHa: 12900,
        plantedTrees: 390000,
        volunteers: 2100,
        status: "Siaga Karhutla KHG",
        ispu: 215,
        ispuLevel: "Sangat Tidak Sehat"
    },
    {
        province: "Kalimantan Barat",
        hotspots: 22,
        deforestationHa: 19500,
        repairedHa: 14200,
        plantedTrees: 420000,
        volunteers: 2450,
        status: "Siaga 2 Lahan Terbuka",
        ispu: 185,
        ispuLevel: "Tidak Sehat"
    },
    {
        province: "Papua Selatan",
        hotspots: 18,
        deforestationHa: 21400,
        repairedHa: 9800,
        plantedTrees: 260000,
        volunteers: 1800,
        status: "Waspada Alih Fungsi",
        ispu: 120,
        ispuLevel: "Sedang"
    },
    {
        province: "Jambi",
        hotspots: 11,
        deforestationHa: 12700,
        repairedHa: 8870,
        plantedTrees: 290800,
        volunteers: 2100,
        status: "Waspada Gambut",
        ispu: 165,
        ispuLevel: "Tidak Sehat"
    }
];
const TREE_SPECIES_CATALOG = [
    {
        id: "sp-ulin",
        name: "Ulin / Kayu Besi (Eusideroxylon zwageri)",
        habitat: "Kalimantan & Sumatera",
        carbonAbsorption: "Tinggi (120 kg CO₂/tahun)",
        lifespan: "Lebih dari 300 tahun",
        idealFor: "Restorasi Hutan Hujan Primer & Koridor Satwa",
        priceDonation: 35000,
        badge: "Pohon Raja Borneo",
        icon: "🌳"
    },
    {
        id: "sp-meranti",
        name: "Meranti Merah (Shorea leprosula)",
        habitat: "Sumatera, Kalimantan & Maluku",
        carbonAbsorption: "Sangat Tinggi (145 kg CO₂/tahun)",
        lifespan: "150-250 tahun",
        idealFor: "Pemulihan Kanopi Atas Hutan Tropis",
        priceDonation: 25000,
        badge: "Penjaga Kanopi",
        icon: "🌲"
    },
    {
        id: "sp-jelutung",
        name: "Jelutung Rawa (Dyera costulata)",
        habitat: "Lahan Gambut Kalimantan & Sumatera",
        carbonAbsorption: "Tinggi & Menahan Air Gambut",
        lifespan: "100+ tahun",
        idealFor: "Restorasi Khusus Kubah Gambut Pasca Karhutla",
        priceDonation: 20000,
        badge: "Penyelamat Gambut",
        icon: "🌿"
    },
    {
        id: "sp-gaharu",
        name: "Gaharu (Aquilaria microcarpa)",
        habitat: "Hutan Tropis Nusantara",
        carbonAbsorption: "Sedang (85 kg CO₂/tahun)",
        lifespan: "80-120 tahun",
        idealFor: "Pemberdayaan Hutan Adat & Agroforestri",
        priceDonation: 40000,
        badge: "Bernilai Ekologis Tinggi",
        icon: "🪵"
    },
    {
        id: "sp-bakau",
        name: "Bakau Kurap (Rhizophora mucronata)",
        habitat: "Pesisir Sumatera, Kalimantan, Papua",
        carbonAbsorption: "Karbon Biru Masif (3x Hutan Darat)",
        lifespan: "70-100 tahun",
        idealFor: "Pencegahan Abrasi & Perlindungan Habitat Laut",
        priceDonation: 15000,
        badge: "Pahlawan Karbon Biru",
        icon: "🌊"
    }
];
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__1p7rg_6oae_rw._.js.map