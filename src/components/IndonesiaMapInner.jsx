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
      } catch {}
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
    return hotspots.filter(
      (item) =>
        item.province &&
        item.province.toLowerCase().includes(selectedProvince.toLowerCase())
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
    const bg = isCritical ? "#ff2f22" : "#f97316";
    return L.divIcon({
      className: "custom-fire-pin",
      html: `<div style="position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center">${
        isCritical
          ? `<div style="position:absolute;width:${size + 12}px;height:${size + 12}px;border-radius:50%;background:rgba(255,47,34,0.4);animation:flame-pulse 2s infinite ease-out"></div>`
          : ""
      }<div style="width:${size}px;height:${size}px;border-radius:50%;background:${bg};border:2px solid #000000;box-shadow:0 2px 6px rgba(0,0,0,0.45)"></div></div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -size / 2],
    });
  };

  const confLabel = (c) =>
    c === "high" ? "Tinggi" : c === "low" ? "Rendah" : "Sedang";

  return (
    <div
      className="wn-card relative w-full"
      style={{ isolation: "isolate", zIndex: 0 }}
    >
      {/* Toolbar */}
      <div
        className="relative p-3 sm:p-4 bg-[#ebe5de] dark:bg-[#141413] border-b border-black dark:border-[#434039] flex flex-wrap items-center justify-between gap-3"
        style={{ zIndex: 10, position: "relative" }}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-[#f7f5ee] dark:bg-[#181818] px-3 min-h-[44px] rounded-[10px] border border-black dark:border-[#434039] text-xs">
            <span className="font-bold uppercase tracking-wider text-[#4a4740] dark:text-[#c6c0b4] hidden sm:inline">
              Wilayah:
            </span>
            <select
              aria-label="Filter Wilayah Peta"
              value={selectedProvince}
              onChange={(e) => handleProvinceChange(e.target.value)}
              className="bg-transparent font-semibold text-black dark:text-[#f7f5ee] focus:outline-none cursor-pointer text-xs border-0"
            >
              {REGIONS.map((r) => (
                <option
                  key={r.id}
                  value={r.id}
                  className="bg-[#f7f5ee] dark:bg-[#181818] text-black dark:text-[#f7f5ee]"
                >
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center bg-[#f7f5ee] dark:bg-[#181818] p-1 rounded-[12px] border border-black dark:border-[#434039] text-xs font-semibold gap-1">
            {[
              { id: "satellite", label: "Satelit" },
              { id: "dark", label: "Gelap" },
              { id: "light", label: "Terang" },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setTileMode(mode.id)}
                className={
                  "px-3 py-1.5 rounded-[8px] transition-colors cursor-pointer " +
                  (tileMode === mode.id
                    ? "bg-[#5cb55d] text-black border border-black font-bold"
                    : "text-black dark:text-[#f7f5ee] hover:bg-[#8dd1d3] hover:text-black")
                }
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-[#f7f5ee] dark:bg-[#181818] px-3 min-h-[44px] rounded-[10px] border border-black dark:border-[#434039] text-xs font-medium">
            <span
              className={
                "w-2 h-2 rounded-full border border-black " +
                (hotspots.length > 0 ? "bg-[#ff2f22] animate-pulse" : "bg-[#ebe5de]")
              }
            />
            <span className="ml-2">
              Titik Panas:{" "}
              <strong className="font-mono tabular-nums">{filteredHotspots.length}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={
              "flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-[13px] border border-black dark:border-[#434039] text-xs font-semibold transition-colors cursor-pointer " +
              (showHeatmap
                ? "bg-[#ff2f22] text-white"
                : "bg-[#f7f5ee] dark:bg-[#181818] text-black dark:text-[#f7f5ee] hover:bg-[#f6ef73] hover:text-black")
            }
          >
            <span
              className={
                "w-2 h-2 rounded-full border border-black " +
                (showHeatmap ? "bg-white animate-pulse" : "bg-[#ebe5de]")
              }
            />
            <span>Heatmap {showHeatmap ? "ON" : "OFF"}</span>
          </button>
        </div>
      </div>

      {/* Map canvas */}
      <div className="map-canvas-wrapper w-full overflow-hidden" style={{ height: "calc(100vh - 240px)", minHeight: "460px" }}>
        <MapContainer
          center={[-1.5, 116.5]}
          zoom={5}
          zoomControl={false}
          scrollWheelZoom
          minZoom={3}
          maxZoom={16}
          className="w-full h-full"
        >
          <MapResizeFixer />
          <MapFlyController flyTarget={flyTarget} selectedTarget={selectedTarget} />
          <TileLayer
            key={tileMode}
            attribution="&copy; Esri &bull; NASA FIRMS"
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
                <div className="p-3.5 max-w-xs font-sans text-black dark:text-[#f7f5ee]">
                  <div className="flex items-center justify-between border-b border-black dark:border-[#434039] pb-2 mb-2 gap-3">
                    <div className="flex items-center gap-1.5 text-[#b31b12] dark:text-[#ff6b61] font-bold text-xs uppercase tracking-wide">
                      <span className="w-2 h-2 rounded-full bg-[#ff2f22]" />
                      <span>Titik Panas</span>
                    </div>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#f6ef73] text-black border border-black">
                      {h.severity}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <p className="font-bold text-sm">{h.province}</p>
                    <p className="font-serif text-[#4a4740] dark:text-[#c6c0b4]">{h.regency}</p>

                    <div className="grid grid-cols-2 gap-2 bg-[#ebe5de] dark:bg-[#141413] p-2 rounded-[10px] border border-black dark:border-[#434039] my-2 text-[11px]">
                      <div>
                        <span className="text-[#4a4740] dark:text-[#c6c0b4] block text-[10px]">
                          Daya Api (FRP):
                        </span>
                        <span className="font-mono font-bold text-[#b31b12] dark:text-[#ff6b61]">
                          {h.frp} MW
                        </span>
                      </div>
                      <div>
                        <span className="text-[#4a4740] dark:text-[#c6c0b4] block text-[10px]">
                          Suhu Deteksi:
                        </span>
                        <span className="font-mono font-bold">{h.brightness} K</span>
                      </div>
                    </div>

                    <div className="flex justify-between text-[11px] text-[#4a4740] dark:text-[#c6c0b4]">
                      <span>Satelit: {h.satellite}</span>
                      <span>Akurasi: {confLabel(h.confidence)}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-[#4a4740] dark:text-[#c6c0b4]">
                      <span>Waktu: {h.acqTime}</span>
                      <span>{h.dayNight}</span>
                    </div>

                    <div className="pt-2 border-t border-black/30 dark:border-[#434039] flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenVolunteerDispatch &&
                          onOpenVolunteerDispatch(`Aksi pemulihan ${h.province}`)
                        }
                        className="text-xs bg-[#5cb55d] hover:bg-[#8dd1d3] text-black font-bold px-3 py-1.5 rounded-[10px] border border-black transition-colors cursor-pointer"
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
        <div className="absolute bottom-4 right-4 z-20 bg-[#f7f5ee] dark:bg-[#181818] px-3.5 py-2 rounded-[12px] border border-black dark:border-[#434039] text-xs flex items-center gap-2 pointer-events-auto">
          <span className="w-2 h-2 rounded-full bg-[#5cb55d] border border-black" />
          <span className="font-bold text-[#1b6523] dark:text-[#5cb55d]">NASA FIRMS Live</span>
          <span className="text-[#4a4740] dark:text-[#c6c0b4]">|</span>
          <span className="font-mono tabular-nums">{filteredHotspots.length} titik</span>
        </div>

        {filteredHotspots.length === 0 && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 bg-[#f7f5ee] dark:bg-[#181818] px-5 py-4 rounded-[16px] border border-black dark:border-[#434039] text-xs text-center max-w-xs">
            <Compass className="w-5 h-5 text-[#1b6523] dark:text-[#5cb55d] mx-auto mb-1.5" />
            <p className="font-serif">
              Tidak ada titik panas terdeteksi NASA FIRMS pada wilayah &amp; waktu ini. Data ditampilkan apa adanya &mdash; bukan diisi palsu.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
