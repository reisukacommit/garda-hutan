"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from "react-leaflet";
import L from "leaflet";
import { ReactCompareSlider } from "react-compare-slider";

const SAT_TILE =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

function distanceKm(a, b) {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a[0] * Math.PI) / 180) * Math.cos((b[0] * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

function ResizeFix() {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        map.invalidateSize();
      } catch (e) {}
    }, 250);
    return () => clearTimeout(t);
  }, [map]);
  return null;
}

function fireIcon(frp) {
  const critical = frp >= 35;
  const size = critical ? 18 : 12;
  const bg = critical ? "#ef4444" : "#f97316";
  return L.divIcon({
    className: "",
    html: `<div style="position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center">${
      critical ? `<div style="position:absolute;width:${size + 10}px;height:${size + 10}px;border-radius:50%;background:rgba(239,68,68,0.4);animation:flame-pulse 2s infinite ease-out"></div>` : ""
    }<div style="width:${size}px;height:${size}px;border-radius:50%;background:${bg};border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.5)"></div></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function zoneIcon() {
  return L.divIcon({
    className: "",
    html: `<div style="position:relative;width:22px;height:22px;display:flex;align-items:center;justify-content:center"><div style="position:absolute;width:30px;height:30px;border-radius:50%;background:rgba(16,185,129,0.3);animation:reforest-pulse 2.2s infinite ease-out"></div><div style="width:20px;height:20px;border-radius:50%;background:#10b981;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.5)"></div></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

export default function ReforestationMapSliderInner({ site, hotspots = [] }) {
  const center = [site.lat, site.lng];
  const nearbyFires = hotspots
    .filter((h) => distanceKm([h.lat, h.lng], center) <= 80)
    .sort((a, b) => (b.frp || 0) - (a.frp || 0))
    .slice(0, 30);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-300 dark:border-zinc-800 shadow-xl">
      <ReactCompareSlider
        itemOne={
          <div className="relative w-full h-[400px] md:h-[460px]">
            <MapContainer
              center={center}
              zoom={12}
              zoomControl={false}
              scrollWheelZoom={false}
              dragging={false}
              doubleClickZoom={false}
              className="w-full h-full"
              style={{ background: "#1a1410" }}
            >
              <ResizeFix />
              <TileLayer url={SAT_TILE} attribution="&copy; Esri" maxZoom={16} />
              {nearbyFires.map((h) => (
                <Marker key={h.id} position={[h.lat, h.lng]} icon={fireIcon(h.frp)}>
                  <Popup>
                    <div style={{ minWidth: 160, color: "#f1f5f9" }}>
                      <strong style={{ color: "#f87171" }}>Titik Panas Terdeteksi</strong>
                      <div style={{ fontSize: 11, marginTop: 4 }}>{h.regency}, {h.province}</div>
                      <div style={{ fontSize: 11 }}>FRP: {h.frp} MW &middot; {h.severity}</div>
                      <div style={{ fontSize: 10, color: "#a1a1aa", marginTop: 2 }}>{h.satellite} &middot; {h.acqDate}</div>
                    </div>
                  </Popup>
                </Marker>
              ))}
              <Circle
                center={center}
                radius={2500}
                pathOptions={{ color: "#ef4444", weight: 2, fillColor: "#ef4444", fillOpacity: 0.12, dashArray: "6 6" }}
              />
            </MapContainer>
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ background: "radial-gradient(circle at center, rgba(239,68,68,0.10) 0%, rgba(120,53,15,0.22) 100%)" }}
            />
            <div className="absolute top-3 left-3 bg-zinc-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-red-500/50 text-xs font-bold text-red-300 flex items-center gap-1.5 shadow-lg">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span>SEBELUM &middot; titik panas aktif (NASA FIRMS)</span>
            </div>
          </div>
        }
        itemTwo={
          <div className="relative w-full h-[400px] md:h-[460px]">
            <MapContainer
              center={center}
              zoom={12}
              zoomControl={false}
              scrollWheelZoom={false}
              dragging={false}
              doubleClickZoom={false}
              className="w-full h-full"
              style={{ background: "#0a1410" }}
            >
              <ResizeFix />
              <TileLayer url={SAT_TILE} attribution="&copy; Esri" maxZoom={16} />
              <Marker position={center} icon={zoneIcon()}>
                <Popup>
                  <div style={{ minWidth: 160, color: "#f1f5f9" }}>
                    <strong style={{ color: "#34d399" }}>Kawasan Restorasi</strong>
                    <div style={{ fontSize: 11, marginTop: 4 }}>{site.name}</div>
                    <div style={{ fontSize: 11 }}>{site.location}</div>
                    <div style={{ fontSize: 10, color: "#a1a1aa", marginTop: 2 }}>{site.note}</div>
                  </div>
                </Popup>
              </Marker>
              <Circle
                center={center}
                radius={2500}
                pathOptions={{ color: "#10b981", weight: 2, fillColor: "#10b981", fillOpacity: 0.15 }}
              />
            </MapContainer>
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ background: "radial-gradient(circle at center, rgba(16,185,129,0.08) 0%, rgba(6,78,59,0.20) 100%)" }}
            />
            <div className="absolute top-3 right-3 bg-zinc-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-emerald-500/50 text-xs font-bold text-emerald-300 flex items-center gap-1.5 shadow-lg">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>SESUDAH &middot; kawasan restorasi/lindung</span>
            </div>
          </div>
        }
        className="w-full h-[400px] md:h-[460px]"
      />

      <div className="absolute bottom-3 inset-x-3 pointer-events-none flex justify-between items-center text-[11px] text-zinc-200 bg-zinc-950/70 backdrop-blur-md px-3 py-1.5 rounded-xl border border-zinc-700/80">
        <span>◀ Geser</span>
        <span className="font-semibold text-emerald-400">Komparasi spasial satelit</span>
        <span>Geser ▶</span>
      </div>
    </div>
  );
}
