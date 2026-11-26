"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { Compass } from "lucide-react";

function MapResizeFixer() {
  const map = useMap();
  useEffect(() => {
    if (!map) return;
    const trigger = () => {
      try {
        map.invalidateSize();
      } catch (e) {}
    };
    trigger();
    const t1 = setTimeout(trigger, 150);
    const t2 = setTimeout(trigger, 400);
    const t3 = setTimeout(trigger, 800);
    const t4 = setTimeout(trigger, 1500);
    window.addEventListener("resize", trigger);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      window.removeEventListener("resize", trigger);
    };
  }, [map]);
  return null;
}

function MapFlyController({ flyTarget, selectedTarget }) {
  const map = useMap();
  useEffect(() => {
    if (selectedTarget && selectedTarget.lat && selectedTarget.lng) {
      map.flyTo([selectedTarget.lat, selectedTarget.lng], 8, { duration: 1.5 });
    }
  }, [selectedTarget, map]);
  useEffect(() => {
    if (flyTarget && flyTarget.center) {
      map.flyTo(flyTarget.center, flyTarget.zoom || 6, { duration: 1.5 });
    }
  }, [flyTarget, map]);
  return null;
}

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
            heatModule.HeatLayer || heatModule.default?.HeatLayer || heatModule.default;
          if (HeatLayerClass) L.heatLayer = (latlngs, options) => new HeatLayerClass(latlngs, options);
        }
        if (!isMounted) return;
        if (heatLayerRef.current) {
          map.removeLayer(heatLayerRef.current);
          heatLayerRef.current = null;
        }
        if (!isVisible || !points || points.length === 0) return;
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
            gradient: { 0.2: "#fef08a", 0.45: "#f59e0b", 0.7: "#ea580c", 0.9: "#dc2626", 1.0: "#991b1b" },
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
  { id: "all", name: "Seluruh Indonesia (Nasional)", center: [-1.5, 116.5], zoom: 5 },
  { id: "Kalimantan Tengah", name: "Kalimantan Tengah (Palangka Raya / Gambut)", center: [-2.21, 113.92], zoom: 7 },
  { id: "Riau", name: "Riau (Pelalawan / Tesso Nilo)", center: [0.51, 101.45], zoom: 7 },
  { id: "Sumatera Selatan", name: "Sumatera Selatan (Ogan Komering Ilir)", center: [-3.0, 104.8], zoom: 7 },
  { id: "Kalimantan Barat", name: "Kalimantan Barat (Ketapang / Pontianak)", center: [-0.05, 110.5], zoom: 7 },
  { id: "Kalimantan Timur", name: "Kalimantan Timur (Kutai / IKN)", center: [-0.4, 116.8], zoom: 7 },
  { id: "Papua Selatan", name: "Papua Selatan (Merauke / Boven Digoel)", center: [-7.8, 139.8], zoom: 6 },
  { id: "Jambi", name: "Jambi (Muaro Jambi)", center: [-1.6, 103.2], zoom: 8 },
  { id: "Aceh", name: "Aceh & Sumatera Utara (Leuser)", center: [3.8, 97.5], zoom: 7 },
];

const TILE_SOURCES = {
  satellite: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  dark: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
  light: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
};

export default function IndonesiaMapInner({
  hotspots = [],
  selectedTarget = null,
  onOpenVolunteerDispatch,
}) {
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [tileMode, setTileMode] = useState("satellite");
  const [selectedProvince, setSelectedProvince] = useState("all");
  const [flyTarget, setFlyTarget] = useState(null);

  const filteredHotspots = useMemo(() => {
    if (selectedProvince === "all") return hotspots;
    return hotspots.filter((item) =>
      item.province && item.province.toLowerCase().includes(selectedProvince.toLowerCase())
    );
  }, [hotspots, selectedProvince]);

  const handleProvinceChange = (provId) => {
    setSelectedProvince(provId);
    const found = REGIONS.find((r) => r.id === provId);
    if (found) setFlyTarget({ center: found.center, zoom: found.zoom, timestamp: Date.now() });
  };

  const createFireMarker = (frp) => {
    const isCritical = frp >= 35;
    const size = isCritical ? 20 : 14;
    const bg = isCritical ? "#ef4444" : "#f97316";
    return L.divIcon({
      className: "custom-fire-pin",
      html: `<div style="position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center">${
        isCritical
          ? `<div style="position:absolute;width:${size + 12}px;height:${size + 12}px;border-radius:50%;background:rgba(239,68,68,0.4);animation:flame-pulse 2s infinite ease-out"></div>`
          : ""
      }<div style="width:${size}px;height:${size}px;border-radius:50%;background:${bg};border:2px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.5)"></div></div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -size / 2],
    });
  };

  const confLabel = (c) =>
    c === "high" ? "Tinggi" : c === "low" ? "Rendah" : "Sedang";

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0c1117] shadow-xl" style={{ isolation: "isolate", zIndex: 0 }}>
      {/* Toolbar */}
      <div className="relative p-3 md:p-4 bg-slate-50 dark:bg-[#101721] border-b border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3" style={{ zIndex: 10, position: "relative" }}>
        <div className="flex flex-wrap items-center gap-2.5">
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

          <div className="flex items-center bg-white dark:bg-[#080d14] p-1 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs font-semibold shadow-sm">
            <button
              onClick={() => setTileMode("satellite")}
              className={"px-2.5 py-1 rounded-lg transition-all " + (tileMode === "satellite" ? "bg-emerald-600 text-white font-bold" : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white")}
            >
              Satelit
            </button>
            <button
              onClick={() => setTileMode("dark")}
              className={"px-2.5 py-1 rounded-lg transition-all " + (tileMode === "dark" ? "bg-slate-800 text-white font-bold" : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white")}
            >
              Gelap
            </button>
            <button
              onClick={() => setTileMode("light")}
              className={"px-2.5 py-1 rounded-lg transition-all " + (tileMode === "light" ? "bg-slate-200 dark:bg-zinc-700 text-slate-900 dark:text-white font-bold" : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white")}
            >
              Terang
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-white dark:bg-[#080d14] px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs font-medium shadow-sm">
            <span className={"w-1.5 h-1.5 rounded-full " + (hotspots.length > 0 ? "bg-red-500 animate-pulse" : "bg-slate-400")} />
            <span className="ml-1.5 text-slate-600 dark:text-zinc-300">Titik Panas: <strong className="text-slate-900 dark:text-white">{filteredHotspots.length}</strong></span>
          </div>

          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={"flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold shadow-sm transition-all " + (showHeatmap ? "bg-red-50 text-red-700 border-red-300 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800" : "bg-white text-slate-600 border-slate-300 dark:bg-[#080d14] dark:text-zinc-400 dark:border-zinc-700")}
          >
            <span className={"w-2 h-2 rounded-full " + (showHeatmap ? "bg-red-500 animate-pulse" : "bg-slate-400 dark:bg-zinc-600")} />
            <span>Heatmap {showHeatmap ? "ON" : "OFF"}</span>
          </button>
        </div>
      </div>

      {/* Map canvas */}
      <div className="map-canvas-wrapper w-full overflow-hidden" style={{ height: "calc(100vh - 220px)" }}>
        <MapContainer center={[-1.5, 116.5]} zoom={5} zoomControl={false} scrollWheelZoom minZoom={3} maxZoom={16} className="w-full h-full">
          <MapResizeFixer />
          <MapFlyController flyTarget={flyTarget} selectedTarget={selectedTarget} />
          <TileLayer
            key={tileMode}
            attribution='&copy; Esri &bull; NASA FIRMS'
            url={TILE_SOURCES[tileMode] || TILE_SOURCES.satellite}
            keepBuffer={8}
            updateWhenIdle={false}
            updateWhenZooming
            maxZoom={16}
          />
          <HeatmapLayer points={hotspots} isVisible={showHeatmap} />

          {filteredHotspots.slice(0, 200).map((h) => (
            <Marker key={h.id} position={[h.lat, h.lng]} icon={createFireMarker(h.frp)}>
              <Popup>
                <div className="p-3 max-w-xs text-zinc-100 font-sans">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-2">
                    <div className="flex items-center gap-1.5 text-orange-400 font-bold text-xs">
                      <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                      <span>Titik Panas Satelit</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-900 text-zinc-300 border border-zinc-700">
                      {h.severity}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <p className="font-bold text-white text-sm">{h.province}</p>
                    <p className="text-zinc-400">{h.regency}</p>

                    <div className="grid grid-cols-2 gap-2 bg-[#0a0f14] p-2 rounded-lg border border-zinc-800/80 my-2 text-[11px]">
                      <div>
                        <span className="text-zinc-500 block text-[10px]">Daya Api (FRP):</span>
                        <span className="font-bold text-orange-400">{h.frp} MW</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block text-[10px]">Suhu Deteksi:</span>
                        <span className="font-bold text-amber-400">{h.brightness} K</span>
                      </div>
                    </div>

                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Satelit: {h.satellite}</span>
                      <span>Kepercayaan: {confLabel(h.confidence)}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Waktu: {h.acqTime}</span>
                      <span>{h.dayNight}</span>
                    </div>

                    <div className="pt-2 border-t border-zinc-800 flex justify-end">
                      <button
                        onClick={() => onOpenVolunteerDispatch && onOpenVolunteerDispatch(`Aksi pemulihan ${h.province}`)}
                        className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Ajukan Aksi Pemulihan
                      </button>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Status ticker */}
        <div className="absolute bottom-4 right-4 z-20 bg-slate-900/90 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-zinc-700/80 text-xs text-zinc-300 flex items-center gap-2.5 shadow-lg pointer-events-auto">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-emerald-400">NASA FIRMS Live</span>
          <span className="text-zinc-600">|</span>
          <span className="text-zinc-300">{filteredHotspots.length} titik panas terpantau</span>
        </div>

        {filteredHotspots.length === 0 && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 bg-slate-900/90 backdrop-blur-md px-5 py-3 rounded-xl border border-zinc-700 text-xs text-zinc-300 text-center max-w-xs">
            <Compass className="w-5 h-5 text-emerald-400 mx-auto mb-1.5" />
            Tidak ada titik panas terdeteksi NASA FIRMS pada wilayah &amp; waktu ini. Data ditampilkan apa adanya &mdash; bukan diisi palsu.
          </div>
        )}
      </div>
    </div>
  );
}
