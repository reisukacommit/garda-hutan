(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/components/IndonesiaMapInner.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>IndonesiaMapInner
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$MapContainer$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/react-leaflet/lib/MapContainer.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$TileLayer$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/react-leaflet/lib/TileLayer.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$Marker$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/react-leaflet/lib/Marker.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$Popup$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/react-leaflet/lib/Popup.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$hooks$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/react-leaflet/lib/hooks.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/leaflet/dist/leaflet-src.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$compass$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Compass$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/compass.mjs [app-client] (ecmascript) <export default as Compass>");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature(), _s3 = __turbopack_context__.k.signature();
"use client";
;
;
;
;
function MapResizeFixer() {
    _s();
    const map = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$hooks$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMap"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "MapResizeFixer.useEffect": ()=>{
            if (!map) return;
            const trigger = {
                "MapResizeFixer.useEffect.trigger": ()=>{
                    try {
                        map.invalidateSize();
                    } catch (e) {}
                }
            }["MapResizeFixer.useEffect.trigger"];
            trigger();
            const t1 = setTimeout(trigger, 150);
            const t2 = setTimeout(trigger, 400);
            const t3 = setTimeout(trigger, 800);
            const t4 = setTimeout(trigger, 1500);
            window.addEventListener("resize", trigger);
            return ({
                "MapResizeFixer.useEffect": ()=>{
                    clearTimeout(t1);
                    clearTimeout(t2);
                    clearTimeout(t3);
                    clearTimeout(t4);
                    window.removeEventListener("resize", trigger);
                }
            })["MapResizeFixer.useEffect"];
        }
    }["MapResizeFixer.useEffect"], [
        map
    ]);
    return null;
}
_s(MapResizeFixer, "IoceErwr5KVGS9kN4RQ1bOkYMAg=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$hooks$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMap"]
    ];
});
_c = MapResizeFixer;
function MapFlyController({ flyTarget, selectedTarget }) {
    _s1();
    const map = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$hooks$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMap"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "MapFlyController.useEffect": ()=>{
            if (selectedTarget && selectedTarget.lat && selectedTarget.lng) {
                map.flyTo([
                    selectedTarget.lat,
                    selectedTarget.lng
                ], 8, {
                    duration: 1.5
                });
            }
        }
    }["MapFlyController.useEffect"], [
        selectedTarget,
        map
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "MapFlyController.useEffect": ()=>{
            if (flyTarget && flyTarget.center) {
                map.flyTo(flyTarget.center, flyTarget.zoom || 6, {
                    duration: 1.5
                });
            }
        }
    }["MapFlyController.useEffect"], [
        flyTarget,
        map
    ]);
    return null;
}
_s1(MapFlyController, "tm7v5wxt+lXe+JHmDCjcGD98tIQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$hooks$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMap"]
    ];
});
_c1 = MapFlyController;
function HeatmapLayer({ points, isVisible }) {
    _s2();
    const map = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$hooks$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMap"])();
    const heatLayerRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "HeatmapLayer.useEffect": ()=>{
            if (("TURBOPACK compile-time value", "object") === "undefined" || !map) return;
            let isMounted = true;
            const initHeatLayer = {
                "HeatmapLayer.useEffect.initHeatLayer": async ()=>{
                    try {
                        if (!__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].heatLayer) {
                            const heatModule = await __turbopack_context__.A("[project]/node_modules/leaflet.heat/src/HeatLayer.js [app-client] (ecmascript, async loader)");
                            const HeatLayerClass = heatModule.HeatLayer || heatModule.default?.HeatLayer || heatModule.default;
                            if (HeatLayerClass) __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].heatLayer = ({
                                "HeatmapLayer.useEffect.initHeatLayer": (latlngs, options)=>new HeatLayerClass(latlngs, options)
                            })["HeatmapLayer.useEffect.initHeatLayer"];
                        }
                        if (!isMounted) return;
                        if (heatLayerRef.current) {
                            map.removeLayer(heatLayerRef.current);
                            heatLayerRef.current = null;
                        }
                        if (!isVisible || !points || points.length === 0) return;
                        const heatPoints = points.map({
                            "HeatmapLayer.useEffect.initHeatLayer.heatPoints": (p)=>{
                                const intensity = Math.min(1.0, Math.max(0.3, (p.frp || 15) / 70));
                                return [
                                    p.lat,
                                    p.lng,
                                    intensity
                                ];
                            }
                        }["HeatmapLayer.useEffect.initHeatLayer.heatPoints"]);
                        if (typeof __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].heatLayer === "function") {
                            const heat = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].heatLayer(heatPoints, {
                                radius: 25,
                                blur: 18,
                                maxZoom: 10,
                                max: 1.0,
                                gradient: {
                                    0.2: "#fef08a",
                                    0.45: "#f59e0b",
                                    0.7: "#ea580c",
                                    0.9: "#dc2626",
                                    1.0: "#991b1b"
                                }
                            });
                            heat.addTo(map);
                            heatLayerRef.current = heat;
                        }
                    } catch (err) {
                        console.warn("HeatLayer init error:", err);
                    }
                }
            }["HeatmapLayer.useEffect.initHeatLayer"];
            initHeatLayer();
            return ({
                "HeatmapLayer.useEffect": ()=>{
                    isMounted = false;
                    if (heatLayerRef.current && map) {
                        map.removeLayer(heatLayerRef.current);
                        heatLayerRef.current = null;
                    }
                }
            })["HeatmapLayer.useEffect"];
        }
    }["HeatmapLayer.useEffect"], [
        map,
        points,
        isVisible
    ]);
    return null;
}
_s2(HeatmapLayer, "WKMQI2e9KryzFD4jRnfAegg2n+c=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$hooks$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMap"]
    ];
});
_c2 = HeatmapLayer;
const REGIONS = [
    {
        id: "all",
        name: "Seluruh Indonesia (Nasional)",
        center: [
            -1.5,
            116.5
        ],
        zoom: 5
    },
    {
        id: "Kalimantan Tengah",
        name: "Kalimantan Tengah (Palangka Raya / Gambut)",
        center: [
            -2.21,
            113.92
        ],
        zoom: 7
    },
    {
        id: "Riau",
        name: "Riau (Pelalawan / Tesso Nilo)",
        center: [
            0.51,
            101.45
        ],
        zoom: 7
    },
    {
        id: "Sumatera Selatan",
        name: "Sumatera Selatan (Ogan Komering Ilir)",
        center: [
            -3.0,
            104.8
        ],
        zoom: 7
    },
    {
        id: "Kalimantan Barat",
        name: "Kalimantan Barat (Ketapang / Pontianak)",
        center: [
            -0.05,
            110.5
        ],
        zoom: 7
    },
    {
        id: "Kalimantan Timur",
        name: "Kalimantan Timur (Kutai / IKN)",
        center: [
            -0.4,
            116.8
        ],
        zoom: 7
    },
    {
        id: "Papua Selatan",
        name: "Papua Selatan (Merauke / Boven Digoel)",
        center: [
            -7.8,
            139.8
        ],
        zoom: 6
    },
    {
        id: "Jambi",
        name: "Jambi (Muaro Jambi)",
        center: [
            -1.6,
            103.2
        ],
        zoom: 8
    },
    {
        id: "Aceh",
        name: "Aceh & Sumatera Utara (Leuser)",
        center: [
            3.8,
            97.5
        ],
        zoom: 7
    }
];
const TILE_SOURCES = {
    satellite: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    dark: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    light: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
};
function IndonesiaMapInner({ hotspots = [], selectedTarget = null, onOpenVolunteerDispatch }) {
    _s3();
    const [showHeatmap, setShowHeatmap] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [tileMode, setTileMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("satellite");
    const [selectedProvince, setSelectedProvince] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("all");
    const [flyTarget, setFlyTarget] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const filteredHotspots = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "IndonesiaMapInner.useMemo[filteredHotspots]": ()=>{
            if (selectedProvince === "all") return hotspots;
            return hotspots.filter({
                "IndonesiaMapInner.useMemo[filteredHotspots]": (item)=>item.province && item.province.toLowerCase().includes(selectedProvince.toLowerCase())
            }["IndonesiaMapInner.useMemo[filteredHotspots]"]);
        }
    }["IndonesiaMapInner.useMemo[filteredHotspots]"], [
        hotspots,
        selectedProvince
    ]);
    const handleProvinceChange = (provId)=>{
        setSelectedProvince(provId);
        const found = REGIONS.find((r)=>r.id === provId);
        if (found) setFlyTarget({
            center: found.center,
            zoom: found.zoom,
            timestamp: Date.now()
        });
    };
    const createFireMarker = (frp)=>{
        const isCritical = frp >= 35;
        const size = isCritical ? 20 : 14;
        const bg = isCritical ? "#ef4444" : "#f97316";
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].divIcon({
            className: "custom-fire-pin",
            html: `<div style="position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center">${isCritical ? `<div style="position:absolute;width:${size + 12}px;height:${size + 12}px;border-radius:50%;background:rgba(239,68,68,0.4);animation:flame-pulse 2s infinite ease-out"></div>` : ""}<div style="width:${size}px;height:${size}px;border-radius:50%;background:${bg};border:2px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.5)"></div></div>`,
            iconSize: [
                size,
                size
            ],
            iconAnchor: [
                size / 2,
                size / 2
            ],
            popupAnchor: [
                0,
                -size / 2
            ]
        });
    };
    const confLabel = (c)=>c === "high" ? "Tinggi" : c === "low" ? "Rendah" : "Sedang";
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "relative w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0c1117] shadow-xl",
        style: {
            isolation: "isolate",
            zIndex: 0
        },
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "relative p-3 md:p-4 bg-slate-50 dark:bg-[#101721] border-b border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3",
                style: {
                    zIndex: 10,
                    position: "relative"
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap items-center gap-2.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-1.5 bg-white dark:bg-[#080d14] px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs shadow-sm",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-slate-500 dark:text-zinc-400 font-medium hidden sm:inline",
                                        children: "Wilayah:"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                        lineNumber: 167,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        value: selectedProvince,
                                        onChange: (e)=>handleProvinceChange(e.target.value),
                                        className: "bg-transparent text-slate-900 dark:text-zinc-100 font-semibold focus:outline-none cursor-pointer text-xs",
                                        children: REGIONS.map((r)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: r.id,
                                                className: "bg-white dark:bg-[#111822] text-slate-900 dark:text-zinc-100",
                                                children: r.name
                                            }, r.id, false, {
                                                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                lineNumber: 174,
                                                columnNumber: 17
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                        lineNumber: 168,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                lineNumber: 166,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center bg-white dark:bg-[#080d14] p-1 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs font-semibold shadow-sm",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: ()=>setTileMode("satellite"),
                                        className: "px-2.5 py-1 rounded-lg transition-all " + (tileMode === "satellite" ? "bg-emerald-600 text-white font-bold" : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"),
                                        children: "Satelit"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                        lineNumber: 182,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: ()=>setTileMode("dark"),
                                        className: "px-2.5 py-1 rounded-lg transition-all " + (tileMode === "dark" ? "bg-slate-800 text-white font-bold" : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"),
                                        children: "Gelap"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                        lineNumber: 188,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: ()=>setTileMode("light"),
                                        className: "px-2.5 py-1 rounded-lg transition-all " + (tileMode === "light" ? "bg-slate-200 dark:bg-zinc-700 text-slate-900 dark:text-white font-bold" : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"),
                                        children: "Terang"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                        lineNumber: 194,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                lineNumber: 181,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                        lineNumber: 165,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap items-center gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center bg-white dark:bg-[#080d14] px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs font-medium shadow-sm",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "w-1.5 h-1.5 rounded-full " + (hotspots.length > 0 ? "bg-red-500 animate-pulse" : "bg-slate-400")
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                        lineNumber: 205,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "ml-1.5 text-slate-600 dark:text-zinc-300",
                                        children: [
                                            "Titik Panas: ",
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                className: "text-slate-900 dark:text-white",
                                                children: filteredHotspots.length
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                lineNumber: 206,
                                                columnNumber: 85
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                        lineNumber: 206,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                lineNumber: 204,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: ()=>setShowHeatmap(!showHeatmap),
                                className: "flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold shadow-sm transition-all " + (showHeatmap ? "bg-red-50 text-red-700 border-red-300 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800" : "bg-white text-slate-600 border-slate-300 dark:bg-[#080d14] dark:text-zinc-400 dark:border-zinc-700"),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "w-2 h-2 rounded-full " + (showHeatmap ? "bg-red-500 animate-pulse" : "bg-slate-400 dark:bg-zinc-600")
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                        lineNumber: 213,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: [
                                            "Heatmap ",
                                            showHeatmap ? "ON" : "OFF"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                        lineNumber: 214,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                lineNumber: 209,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                        lineNumber: 203,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                lineNumber: 164,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "map-canvas-wrapper w-full overflow-hidden",
                style: {
                    height: "calc(100vh - 220px)"
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$MapContainer$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MapContainer"], {
                        center: [
                            -1.5,
                            116.5
                        ],
                        zoom: 5,
                        zoomControl: false,
                        scrollWheelZoom: true,
                        minZoom: 3,
                        maxZoom: 16,
                        className: "w-full h-full",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(MapResizeFixer, {}, void 0, false, {
                                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                lineNumber: 222,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(MapFlyController, {
                                flyTarget: flyTarget,
                                selectedTarget: selectedTarget
                            }, void 0, false, {
                                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                lineNumber: 223,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$TileLayer$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TileLayer"], {
                                attribution: "© Esri • NASA FIRMS",
                                url: TILE_SOURCES[tileMode] || TILE_SOURCES.satellite,
                                keepBuffer: 8,
                                updateWhenIdle: false,
                                updateWhenZooming: true,
                                maxZoom: 16
                            }, tileMode, false, {
                                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                lineNumber: 224,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(HeatmapLayer, {
                                points: hotspots,
                                isVisible: showHeatmap
                            }, void 0, false, {
                                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                lineNumber: 233,
                                columnNumber: 11
                            }, this),
                            filteredHotspots.slice(0, 200).map((h)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$Marker$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Marker"], {
                                    position: [
                                        h.lat,
                                        h.lng
                                    ],
                                    icon: createFireMarker(h.frp),
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$Popup$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Popup"], {
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "p-3 max-w-xs text-zinc-100 font-sans",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex items-center justify-between border-b border-zinc-800 pb-2 mb-2",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex items-center gap-1.5 text-orange-400 font-bold text-xs",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "w-2 h-2 rounded-full bg-orange-500 animate-pulse"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                                    lineNumber: 241,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    children: "Titik Panas Satelit"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                                    lineNumber: 242,
                                                                    columnNumber: 23
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                            lineNumber: 240,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-900 text-zinc-300 border border-zinc-700",
                                                            children: h.severity
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                            lineNumber: 244,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                    lineNumber: 239,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "space-y-1.5 text-xs",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                            className: "font-bold text-white text-sm",
                                                            children: h.province
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                            lineNumber: 250,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                            className: "text-zinc-400",
                                                            children: h.regency
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                            lineNumber: 251,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "grid grid-cols-2 gap-2 bg-[#0a0f14] p-2 rounded-lg border border-zinc-800/80 my-2 text-[11px]",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                            className: "text-zinc-500 block text-[10px]",
                                                                            children: "Daya Api (FRP):"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                                            lineNumber: 255,
                                                                            columnNumber: 25
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                            className: "font-bold text-orange-400",
                                                                            children: [
                                                                                h.frp,
                                                                                " MW"
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                                            lineNumber: 256,
                                                                            columnNumber: 25
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                                    lineNumber: 254,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                            className: "text-zinc-500 block text-[10px]",
                                                                            children: "Suhu Deteksi:"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                                            lineNumber: 259,
                                                                            columnNumber: 25
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                            className: "font-bold text-amber-400",
                                                                            children: [
                                                                                h.brightness,
                                                                                " K"
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                                            lineNumber: 260,
                                                                            columnNumber: 25
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                                    lineNumber: 258,
                                                                    columnNumber: 23
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                            lineNumber: 253,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex justify-between text-[11px] text-zinc-400",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    children: [
                                                                        "Satelit: ",
                                                                        h.satellite
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                                    lineNumber: 265,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    children: [
                                                                        "Kepercayaan: ",
                                                                        confLabel(h.confidence)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                                    lineNumber: 266,
                                                                    columnNumber: 23
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                            lineNumber: 264,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex justify-between text-[11px] text-zinc-400",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    children: [
                                                                        "Waktu: ",
                                                                        h.acqTime
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                                    lineNumber: 269,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    children: h.dayNight
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                                    lineNumber: 270,
                                                                    columnNumber: 23
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                            lineNumber: 268,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "pt-2 border-t border-zinc-800 flex justify-end",
                                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                onClick: ()=>onOpenVolunteerDispatch && onOpenVolunteerDispatch(`Aksi pemulihan ${h.province}`),
                                                                className: "text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1.5 rounded-lg transition-colors",
                                                                children: "Ajukan Aksi Pemulihan"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                                lineNumber: 274,
                                                                columnNumber: 23
                                                            }, this)
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                            lineNumber: 273,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                                    lineNumber: 249,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                            lineNumber: 238,
                                            columnNumber: 17
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                        lineNumber: 237,
                                        columnNumber: 15
                                    }, this)
                                }, h.id, false, {
                                    fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                    lineNumber: 236,
                                    columnNumber: 13
                                }, this))
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                        lineNumber: 221,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "absolute bottom-4 right-4 z-20 bg-slate-900/90 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-zinc-700/80 text-xs text-zinc-300 flex items-center gap-2.5 shadow-lg pointer-events-auto",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "w-2 h-2 rounded-full bg-emerald-400 animate-pulse"
                            }, void 0, false, {
                                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                lineNumber: 290,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "font-semibold text-emerald-400",
                                children: "NASA FIRMS Live"
                            }, void 0, false, {
                                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                lineNumber: 291,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-zinc-600",
                                children: "|"
                            }, void 0, false, {
                                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                lineNumber: 292,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-zinc-300",
                                children: [
                                    filteredHotspots.length,
                                    " titik panas terpantau"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                lineNumber: 293,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                        lineNumber: 289,
                        columnNumber: 9
                    }, this),
                    filteredHotspots.length === 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 bg-slate-900/90 backdrop-blur-md px-5 py-3 rounded-xl border border-zinc-700 text-xs text-zinc-300 text-center max-w-xs",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$compass$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Compass$3e$__["Compass"], {
                                className: "w-5 h-5 text-emerald-400 mx-auto mb-1.5"
                            }, void 0, false, {
                                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                                lineNumber: 298,
                                columnNumber: 13
                            }, this),
                            "Tidak ada titik panas terdeteksi NASA FIRMS pada wilayah & waktu ini. Data ditampilkan apa adanya — bukan diisi palsu."
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                        lineNumber: 297,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/IndonesiaMapInner.jsx",
                lineNumber: 220,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/IndonesiaMapInner.jsx",
        lineNumber: 162,
        columnNumber: 5
    }, this);
}
_s3(IndonesiaMapInner, "88xR3kyE6kQFq6Djqr4LVHx7uaw=");
_c3 = IndonesiaMapInner;
var _c, _c1, _c2, _c3;
__turbopack_context__.k.register(_c, "MapResizeFixer");
__turbopack_context__.k.register(_c1, "MapFlyController");
__turbopack_context__.k.register(_c2, "HeatmapLayer");
__turbopack_context__.k.register(_c3, "IndonesiaMapInner");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/IndonesiaMapInner.jsx [app-client] (ecmascript, next/dynamic entry)", (function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/src/components/IndonesiaMapInner.jsx [app-client] (ecmascript)"));
}),
]);

//# sourceMappingURL=src_components_IndonesiaMapInner_jsx_07z9h3t67ye1l._.js.map