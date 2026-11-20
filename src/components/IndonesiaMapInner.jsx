"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import {
  Flame,
  AlertTriangle,
  TreePine,
  Layers,
  Compass,
  ArrowRight,
} from "lucide-react";

// Hook/Komponen untuk memperbaiki isu tile Leaflet tidak render penuh (chunk / grey box)
function MapResizeFixer() {
  const map = useMap();
  useEffect(() => {
    if (!map) return;
    const triggerResize = () => {
      try {
        map.invalidateSize();
      } catch (e) {
        // ignore
      }
    };

    triggerResize();
    const t1 = setTimeout(triggerResize, 150);
    const t2 = setTimeout(triggerResize, 400);
    const t3 = setTimeout(triggerResize, 800);
    const t4 = setTimeout(triggerResize, 1500);

    window.addEventListener("resize", triggerResize);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      window.removeEventListener("resize", triggerResize);
    };
  }, [map]);
  return null;
}

// Controller untuk flyTo saat pengguna memilih lokasi
function MapFlyController({ flyTarget, selectedTarget }) {
  const map = useMap();
  useEffect(() => {
    if (selectedTarget && selectedTarget.lat && selectedTarget.lng) {
      map.flyTo([selectedTarget.lat, selectedTarget.lng], 8, {
        duration: 1.5,
      });
    }
  }, [selectedTarget, map]);

  useEffect(() => {
    if (flyTarget && flyTarget.center) {
      map.flyTo(flyTarget.center, flyTarget.zoom || 6, {
        duration: 1.5,
      });
    }
  }, [flyTarget, map]);

  return null;
}

// Heatmap Layer menggunakan leaflet.heat
function HeatmapLayer({ points, isVisible }) {
  const map = useMap();
  const heatLayerRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined" || !map) return;
    let isMounted = true;

    const initHeatLayer = async () => {
      try {
        if (!L.heatLayer) {
          const heatModule = await import("leaflet.heat");
          const HeatLayerClass =
            heatModule.HeatLayer ||
            heatModule.default?.HeatLayer ||
            heatModule.default;
          if (HeatLayerClass) {
            L.heatLayer = (latlngs, options) =>
              new HeatLayerClass(latlngs, options);
          }
        }
        if (!isMounted) return;

        if (heatLayerRef.current) {
          map.removeLayer(heatLayerRef.current);
          heatLayerRef.current = null;
        }

        if (!isVisible || !points || points.length === 0) return;

        // Titik panas: [lat, lng, intensity]
        const heatPoints = points.map((p) => {
          const intensity = Math.min(1.0, Math.max(0.3, (p.frp || 15) / 70));
          return [p.lat, p.lng, intensity];
        });

        if (typeof L.heatLayer === "function") {
          const heat = L.heatLayer(heatPoints, {
            radius: 25,
            blur: 18,
            maxZoom: 10,
            max: 1.0,
            gradient: {
              0.2: "#fef08a",
              0.45: "#f59e0b",
              0.7: "#ea580c",
              0.9: "#dc2626",
              1.0: "#991b1b",
            },
          });

          heat.addTo(map);
          heatLayerRef.current = heat;
        }
      } catch (err) {
        console.warn("HeatLayer init error:", err);
      }
    };

    initHeatLayer();

    return () => {
      isMounted = false;
      if (heatLayerRef.current && map) {
        map.removeLayer(heatLayerRef.current);
        heatLayerRef.current = null;
      }
    };
  }, [map, points, isVisible]);

  return null;
}

const REGIONS = [
  { id: "all", name: "🗺️ Seluruh Indonesia (Nasional)", center: [-1.5, 116.5], zoom: 5 },
  { id: "Kalimantan Tengah", name: "📍 Kalimantan Tengah (Palangka Raya / Gambut)", center: [-2.21, 113.92], zoom: 7 },
  { id: "Riau", name: "📍 Riau (Pelalawan / Tesso Nilo)", center: [0.51, 101.45], zoom: 7 },
  { id: "Sumatera Selatan", name: "📍 Sumatera Selatan (Ogan Komering Ilir)", center: [-3.0, 104.8], zoom: 7 },
  { id: "Kalimantan Barat", name: "📍 Kalimantan Barat (Ketapang / Pontianak)", center: [-0.05, 110.5], zoom: 7 },
  { id: "Kalimantan Timur", name: "📍 Kalimantan Timur (Kutai / IKN)", center: [-0.4, 116.8], zoom: 7 },
  { id: "Papua Selatan", name: "📍 Papua Selatan (Merauke / Boven Digoel)", center: [-7.8, 139.8], zoom: 6 },
  { id: "Jambi", name: "📍 Jambi (Muaro Jambi)", center: [-1.6, 103.2], zoom: 8 },
  { id: "Aceh", name: "📍 Aceh & Sumatera Utara (Leuser)", center: [3.8, 97.5], zoom: 7 },
];

const TILE_SOURCES = {
  satellite: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  dark: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
  light: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
};

export default function IndonesiaMapInner({
  hotspots = [],
  deforestation = [],
  reforestation = [],
  selectedTarget = null,
  onOpenVolunteerDispatch,
  onSelectHotspot,
}) {
  const [activeLayer, setActiveLayer] = useState("all"); // 'all', 'fire', 'deforest', 'reforest'
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [tileMode, setTileMode] = useState("satellite"); // 'satellite', 'dark', 'light'
  const [selectedProvince, setSelectedProvince] = useState("all");
  const [flyTarget, setFlyTarget] = useState(null);

  // Filter Data
  const filteredHotspots = useMemo(() => {
    return hotspots.filter((item) => {
      const matchProv =
        selectedProvince === "all" ||
        item.province?.toLowerCase().includes(selectedProvince.toLowerCase());
      const matchLayer = activeLayer === "all" || activeLayer === "fire";
      return matchProv && matchLayer;
    });
  }, [hotspots, selectedProvince, activeLayer]);

  const filteredDeforest = useMemo(() => {
    return deforestation.filter((item) => {
      const matchProv =
        selectedProvince === "all" ||
        item.province?.toLowerCase().includes(selectedProvince.toLowerCase());
      const matchLayer = activeLayer === "all" || activeLayer === "deforest";
      return matchProv && matchLayer;
    });
  }, [deforestation, selectedProvince, activeLayer]);

  const filteredReforest = useMemo(() => {
    return reforestation.filter((item) => {
      const matchProv =
        selectedProvince === "all" ||
        item.province?.toLowerCase().includes(selectedProvince.toLowerCase());
      const matchLayer = activeLayer === "all" || activeLayer === "reforest";
      return matchProv && matchLayer;
    });
  }, [reforestation, selectedProvince, activeLayer]);

  const handleProvinceChange = (provId) => {
    setSelectedProvince(provId);
    const found = REGIONS.find((r) => r.id === provId);
    if (found) {
      setFlyTarget({ center: found.center, zoom: found.zoom, timestamp: Date.now() });
    }
  };

  // Custom Icon Clean & Modern
  const createFireMarker = (frp) => {
    const isCritical = frp >= 35;
    const size = isCritical ? 20 : 14;
    const bg = isCritical ? "#ef4444" : "#f97316";

    return L.divIcon({
      className: "custom-fire-pin",
      html: `
        <div style="position: relative; width: ${size}px; height: ${size}px; display: flex; align-items: center; justify-content: center;">
          ${
            isCritical
              ? `<div style="position: absolute; width: ${size + 12}px; height: ${size + 12}px; border-radius: 50%; background: rgba(239, 68, 68, 0.4); animation: flame-pulse 2s infinite ease-out;"></div>`
              : ""
          }
          <div style="width: ${size}px; height: ${size}px; border-radius: 50%; background: ${bg}; border: 2px solid #ffffff; box-shadow: 0 2px 8px rgba(0,0,0,0.5);"></div>
        </div>
      `,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -size / 2],
    });
  };

  const createDeforestMarker = () => {
    return L.divIcon({
      className: "custom-deforest-pin",
      html: `
        <div style="width: 14px; height: 14px; border-radius: 3px; background: #eab308; border: 2px solid #ffffff; transform: rotate(45deg); box-shadow: 0 2px 6px rgba(0,0,0,0.6);"></div>
      `,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
      popupAnchor: [0, -9],
    });
  };

  const createReforestMarker = () => {
    return L.divIcon({
      className: "custom-reforest-pin",
      html: `
        <div style="position: relative; width: 18px; height: 18px; display: flex; align-items: center; justify-content: center;">
          <div style="position: absolute; width: 26px; height: 26px; border-radius: 50%; background: rgba(16, 185, 129, 0.4); animation: reforest-pulse 2.2s infinite ease-out;"></div>
          <div style="width: 16px; height: 16px; border-radius: 50%; background: #10b981; border: 2px solid #ffffff; box-shadow: 0 2px 8px rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; color: #fff; font-size: 9px; font-weight: bold;">🌱</div>
        </div>
      `,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
      popupAnchor: [0, -11],
    });
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0c1117] shadow-xl" style={{ isolation: "isolate", zIndex: 0 }}>
      {/* MAP DEDICATED TOOLBAR (ALWAYS VISIBLE & RESPONSIVE) — sits above map canvas */}
      <div className="relative p-3 md:p-4 bg-slate-50 dark:bg-[#101721] border-b border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3" style={{ zIndex: 10, position: "relative" }}>
        {/* Left Side: Region Droplist + Map Mode (Satelit / Gelap / Terang) */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Region Droplist ("Mau ke Daerah Mana") */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-[#080d14] px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs shadow-sm">
            <span className="text-slate-500 dark:text-zinc-400 font-medium hidden sm:inline">Wilayah:</span>
            <select
              value={selectedProvince}
              onChange={(e) => handleProvinceChange(e.target.value)}
              className="bg-transparent text-slate-900 dark:text-zinc-100 font-semibold focus:outline-none cursor-pointer text-xs"
            >
              {REGIONS.map((r) => (
                <option key={r.id} value={r.id} className="bg-white dark:bg-[#111822] text-slate-900 dark:text-zinc-100">
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          {/* Mode Peta Switcher */}
          <div className="flex items-center bg-white dark:bg-[#080d14] p-1 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs font-semibold shadow-sm">
            <button
              onClick={() => setTileMode("satellite")}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                tileMode === "satellite"
                  ? "bg-emerald-600 text-white shadow-sm font-bold"
                  : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              🛰️ Satelit
            </button>
            <button
              onClick={() => setTileMode("dark")}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                tileMode === "dark"
                  ? "bg-slate-800 text-white shadow-sm font-bold"
                  : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              🌙 Gelap
            </button>
            <button
              onClick={() => setTileMode("light")}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                tileMode === "light"
                  ? "bg-slate-200 dark:bg-zinc-700 text-slate-900 dark:text-white shadow-sm font-bold"
                  : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              ☀️ Terang
            </button>
          </div>
        </div>

        {/* Right Side: Layer Filters + Heatmap Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Layer Filter Tabs */}
          <div className="flex items-center bg-white dark:bg-[#080d14] p-1 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs font-medium shadow-sm">
            <button
              onClick={() => setActiveLayer("all")}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeLayer === "all"
                  ? "bg-emerald-600 text-white font-bold"
                  : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => setActiveLayer("fire")}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all ${
                activeLayer === "fire"
                  ? "bg-red-600 text-white font-bold"
                  : "text-slate-600 dark:text-zinc-400 hover:text-red-500"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              <span>Titik Api ({hotspots.length})</span>
            </button>
            <button
              onClick={() => setActiveLayer("deforest")}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeLayer === "deforest"
                  ? "bg-amber-600 text-white font-bold"
                  : "text-slate-600 dark:text-zinc-400 hover:text-amber-500"
              }`}
            >
              Deforestasi ({deforestation.length})
            </button>
            <button
              onClick={() => setActiveLayer("reforest")}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeLayer === "reforest"
                  ? "bg-emerald-600 text-white font-bold"
                  : "text-slate-600 dark:text-zinc-400 hover:text-emerald-500"
              }`}
            >
              Reboisasi ({reforestation.length})
            </button>
          </div>

          {/* Heatmap Toggle */}
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold shadow-sm transition-all ${
              showHeatmap
                ? "bg-red-50 text-red-700 border-red-300 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800"
                : "bg-white text-slate-600 border-slate-300 dark:bg-[#080d14] dark:text-zinc-400 dark:border-zinc-700"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                showHeatmap ? "bg-red-500 animate-pulse" : "bg-slate-400 dark:bg-zinc-600"
              }`}
            />
            <span>Heatmap {showHeatmap ? "ON" : "OFF"}</span>
          </button>
        </div>
      </div>

      {/* MAP CANVAS (Z-INDEX ISOLATED) */}
      <div className="map-canvas-wrapper w-full h-[540px] md:h-[600px] bg-slate-900 overflow-hidden">
        <MapContainer
          center={[-1.5, 116.5]}
          zoom={5}
          zoomControl={false}
          scrollWheelZoom={true}
          minZoom={3}
          maxZoom={15}
          className="w-full h-full"
        >
          <MapResizeFixer />
          <MapFlyController flyTarget={flyTarget} selectedTarget={selectedTarget} />

          <TileLayer
            key={tileMode}
            attribution='&copy; Esri &bull; NASA FIRMS &bull; USGS'
            url={TILE_SOURCES[tileMode] || TILE_SOURCES.satellite}
            keepBuffer={8}
            updateWhenIdle={false}
            updateWhenZooming={true}
            maxZoom={16}
          />

        {/* Heatmap Layer */}
        <HeatmapLayer
          points={activeLayer === "deforest" ? [] : hotspots}
          isVisible={showHeatmap}
        />

        {/* TITIK API (REAL NASA FIRMS) */}
        {filteredHotspots.slice(0, 150).map((h) => (
          <Marker
            key={h.id}
            position={[h.lat, h.lng]}
            icon={createFireMarker(h.frp)}
            eventHandlers={{
              click: () => onSelectHotspot && onSelectHotspot(h),
            }}
          >
            <Popup>
              <div className="p-3 max-w-xs text-zinc-100 font-sans">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-2">
                  <div className="flex items-center gap-1.5 text-red-400 font-bold text-xs">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span>Titik Api Terdeteksi Satelit</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-950 text-red-300 border border-red-800">
                    {h.severity}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <p className="font-bold text-white text-sm">
                    {h.province}
                  </p>
                  <p className="text-zinc-400 text-xs">{h.regency}</p>
                  <p className="text-emerald-400 text-[11px]">{h.terrain}</p>

                  <div className="grid grid-cols-2 gap-2 bg-[#0a0f14] p-2 rounded-lg border border-zinc-800/80 my-2 text-[11px]">
                    <div>
                      <span className="text-zinc-500 block text-[10px]">Daya Api (FRP):</span>
                      <span className="font-bold text-red-400">{h.frp} MW</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[10px]">Suhu Satelit:</span>
                      <span className="font-bold text-orange-400">{h.brightness} K</span>
                    </div>
                  </div>

                  <div className="flex justify-between text-[11px] text-zinc-400">
                    <span>Satelit: {h.satellite}</span>
                    <span>Waktu: {h.acqTime}</span>
                  </div>

                  <div className="pt-2 border-t border-zinc-800 flex justify-end">
                    <button
                      onClick={() =>
                        onOpenVolunteerDispatch &&
                        onOpenVolunteerDispatch(`Sektor Karhutla ${h.province}`)
                      }
                      className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1.5 rounded-lg transition-colors"
                    >
                      Bantu Pemulihan
                    </button>
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* DEFORESTASI */}
        {filteredDeforest.map((d) => (
          <Marker
            key={d.id}
            position={[d.lat, d.lng]}
            icon={createDeforestMarker()}
          >
            <Popup>
              <div className="p-3 max-w-xs text-zinc-100 font-sans">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-2">
                  <span className="text-amber-400 font-bold text-xs flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Area Deforestasi Kritis</span>
                  </span>
                  <span className="text-[10px] bg-amber-950 text-amber-300 px-2 py-0.5 rounded-full border border-amber-800 font-bold">
                    {d.severity}
                  </span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <p className="font-bold text-white text-sm">{d.name}</p>
                  <p className="text-zinc-400">{d.regency}, {d.province}</p>
                  <div className="bg-[#0a0f14] p-2 rounded-lg border border-zinc-800 text-[11px] space-y-1">
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Luas Hilang:</span>
                      <span className="text-red-400 font-bold">{d.areaHa.toLocaleString("id-ID")} Ha</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Kehilangan Kanopi:</span>
                      <span className="text-amber-400 font-bold">{d.canopyLoss}</span>
                    </div>
                  </div>
                  <p className="text-zinc-300 text-[11px] pt-1">
                    <span className="text-zinc-400">Penyebab: </span>
                    {d.cause}
                  </p>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* REBOISASI */}
        {filteredReforest.map((r) => (
          <Marker
            key={r.id}
            position={[r.lat, r.lng]}
            icon={createReforestMarker()}
          >
            <Popup>
              <div className="p-3.5 max-w-xs text-zinc-100 font-sans">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-2">
                  <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
                    <TreePine className="w-3.5 h-3.5" />
                    <span>Aksi Reboisasi Relawan</span>
                  </span>
                  <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-800 font-bold">
                    {r.progress}% Pulih
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <p className="font-bold text-white text-sm">{r.name}</p>
                  <p className="text-zinc-400 text-xs">{r.regency}, {r.province}</p>

                  <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full"
                      style={{ width: `${r.progress}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[11px] text-zinc-300">
                    <span>Tertanam: <strong className="text-emerald-400">{r.plantedTrees.toLocaleString("id-ID")}</strong></span>
                    <span>Target: {r.targetTrees.toLocaleString("id-ID")}</span>
                  </div>

                  <button
                    onClick={() =>
                      onOpenVolunteerDispatch && onOpenVolunteerDispatch(r.name)
                    }
                    className="w-full mt-2 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold rounded-lg text-xs transition-colors"
                  >
                    Gabung Aksi Tanam Pohon
                  </button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
        </MapContainer>

        {/* QUICK STATUS TICKER (BOTTOM RIGHT) */}
        <div className="absolute bottom-4 right-4 z-20 bg-slate-900/90 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-zinc-700/80 text-xs text-zinc-300 flex items-center gap-2.5 shadow-lg pointer-events-auto">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-emerald-400">NASA Satelit Live</span>
          <span className="text-zinc-600">|</span>
          <span className="text-zinc-300">{filteredHotspots.length} Titik Api Terpantau</span>
        </div>
      </div>
    </div>
  );
}
