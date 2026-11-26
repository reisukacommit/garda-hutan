"use client";

import { useState } from "react";
import {
  Flame,
  Wind,
  ShieldAlert,
  TreePine,
  Activity,
  Radio,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  MapPin,
  Clock,
  Compass,
  ArrowUpRight,
} from "lucide-react";

export default function CommandCockpit({
  hotspots = [],
  telemetryStations = [],
  deforestation = [],
  reforestation = [],
  onFlyToCoord,
  onOpenVolunteerModal,
  selectedHotspot,
}) {
  const [activeTab, setActiveTab] = useState("feed"); // 'feed' | 'telemetry' | 'deforest' | 'reforest'
  const [filterSeverity, setFilterSeverity] = useState("ALL");

  const displayedHotspots = hotspots.filter((h) => {
    if (filterSeverity === "ALL") return true;
    return h.severity === filterSeverity;
  });

  return (
    <div className="bg-[#0b1016] border border-zinc-800 rounded-xl overflow-hidden shadow-2xl font-mono text-zinc-200">
      {/* COCKPIT TABS HEADER */}
      <div className="flex items-center justify-between border-b border-zinc-800 bg-[#070a0e] px-4 py-2 text-xs">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab("feed")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded font-bold uppercase tracking-wider text-[11px] transition-colors ${
              activeTab === "feed"
                ? "bg-red-950 text-red-400 border border-red-800/80"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
            <span>LIVE FIRMS STREAM ({hotspots.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("telemetry")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded font-bold uppercase tracking-wider text-[11px] transition-colors ${
              activeTab === "telemetry"
                ? "bg-emerald-950 text-emerald-300 border border-emerald-800/80"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Wind className="w-3.5 h-3.5 text-emerald-400" />
            <span>METEOROLOGY &amp; AQI ({telemetryStations.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("deforest")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded font-bold uppercase tracking-wider text-[11px] transition-colors ${
              activeTab === "deforest"
                ? "bg-amber-950 text-amber-300 border border-amber-800/80"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            <span>DEFOREST ZONES ({deforestation.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("reforest")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded font-bold uppercase tracking-wider text-[11px] transition-colors ${
              activeTab === "reforest"
                ? "bg-teal-950 text-teal-300 border border-teal-800/80"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <TreePine className="w-3.5 h-3.5 text-teal-400" />
            <span>DISPOSISI RELAWAN ({reforestation.length})</span>
          </button>
        </div>

        <div className="hidden md:flex items-center gap-2 text-[10px] text-zinc-500">
          <span>DATA ENGINE: REAL API PIPELINE</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        </div>
      </div>

      {/* TAB CONTENT: 1. LIVE NASA SATELLITE STREAM */}
      {activeTab === "feed" && (
        <div className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs border-b border-zinc-800/80 pb-2">
            <div className="flex items-center gap-2 text-[11px] text-zinc-400">
              <span>Filter Radiative Power:</span>
              <button
                onClick={() => setFilterSeverity("ALL")}
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  filterSeverity === "ALL" ? "bg-zinc-700 text-white" : "text-zinc-500"
                }`}
              >
                SEMUA ({hotspots.length})
              </button>
              <button
                onClick={() => setFilterSeverity("KRITIS")}
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  filterSeverity === "KRITIS" ? "bg-red-800 text-white" : "text-zinc-500"
                }`}
              >
                KRITIS FRP &gt;40MW
              </button>
              <button
                onClick={() => setFilterSeverity("TINGGI")}
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  filterSeverity === "TINGGI" ? "bg-orange-800 text-white" : "text-zinc-500"
                }`}
              >
                TINGGI
              </button>
            </div>
            <span className="text-[10px] text-zinc-500">
              *Klik baris untuk melompatkan peta ke koordinat titik api
            </span>
          </div>

          <div className="max-h-[380px] overflow-y-auto space-y-1.5 pr-1">
            {displayedHotspots.slice(0, 50).map((h) => {
              const isSelected = selectedHotspot?.id === h.id;
              return (
                <div
                  key={h.id}
                  onClick={() => onFlyToCoord && onFlyToCoord({ lat: h.lat, lng: h.lng })}
                  className={`p-2.5 rounded-lg border transition-all cursor-pointer flex items-center justify-between text-xs ${
                    isSelected
                      ? "bg-red-950/60 border-red-500 text-white shadow-lg"
                      : "bg-[#070a0e] hover:bg-zinc-900/80 border-zinc-800/80 text-zinc-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                        h.severity === "KRITIS"
                          ? "bg-red-900 text-red-200"
                          : h.severity === "TINGGI"
                          ? "bg-orange-900 text-orange-200"
                          : "bg-zinc-800 text-zinc-300"
                      }`}
                    >
                      {h.severity}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-white text-xs">{h.province}</strong>
                        <span className="text-[10px] text-zinc-500">({h.regency})</span>
                      </div>
                      <div className="text-[10px] text-zinc-400 flex items-center gap-3">
                        <span>
                          LAT/LON: {h.lat.toFixed(3)}, {h.lng.toFixed(3)}
                        </span>
                        <span>TERRAIN: {h.terrain}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <span className="text-[9px] text-zinc-500 block">FRP (POWER):</span>
                      <span className="font-bold text-red-400">{h.frp} MW</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-zinc-500 block">BRIGHTNESS:</span>
                      <span className="font-bold text-orange-400">{h.brightness} K</span>
                    </div>
                    <div className="text-[10px] text-zinc-500 hidden sm:block">
                      <span>{h.acqTime}</span>
                      <span className="block text-[9px] text-zinc-600">{h.satellite}</span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-white" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB CONTENT: 2. METEOROLOGY & AIR QUALITY (OPEN-METEO) */}
      {activeTab === "telemetry" && (
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between text-xs border-b border-zinc-800/80 pb-2">
            <span className="text-zinc-400 text-[11px]">
              DATA REAL-TIME: Sensor WMO &amp; Pemodelan Atmosfer Terbuka (Open-Meteo European Model)
            </span>
            <span className="text-emerald-400 text-[10px] font-bold">
              ● 7 GROUND STATIONS ONLINE
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {telemetryStations.map((st) => (
              <div
                key={st.id}
                className="bg-[#070a0e] p-3 rounded-lg border border-zinc-800 space-y-2 hover:border-zinc-700 transition-colors"
              >
                <div className="flex items-center justify-between border-b border-zinc-800/80 pb-1.5">
                  <div>
                    <h4 className="font-bold text-white text-xs">{st.name}</h4>
                    <span className="text-[10px] text-zinc-500">
                      LAT: {st.lat} &bull; LON: {st.lng}
                    </span>
                  </div>
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      st.usAqi > 100
                        ? "bg-red-950 text-red-300 border border-red-800"
                        : "bg-emerald-950 text-emerald-300 border border-emerald-800"
                    }`}
                  >
                    AQI {st.usAqi} ({st.airQualityStatus})
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                  <div className="bg-[#0d131a] p-1.5 rounded">
                    <span className="text-zinc-500 block">PM2.5:</span>
                    <strong className="text-white">{st.pm25} μg/m³</strong>
                  </div>
                  <div className="bg-[#0d131a] p-1.5 rounded">
                    <span className="text-zinc-500 block">PM10:</span>
                    <strong className="text-zinc-300">{st.pm10} μg/m³</strong>
                  </div>
                  <div className="bg-[#0d131a] p-1.5 rounded">
                    <span className="text-zinc-500 block">CO LEVEL:</span>
                    <strong className="text-zinc-300">{st.co}</strong>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 text-[10px] text-zinc-400">
                  <span>SUHU: {st.temp}°C ({st.humidity}% RH)</span>
                  <span className="flex items-center gap-1 text-emerald-400">
                    <Wind className="w-3 h-3" /> {st.windSpeed} km/h ({st.windDir}°)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: 3. DEFORESTATION ALERTS */}
      {activeTab === "deforest" && (
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between text-xs border-b border-zinc-800/80 pb-2">
            <span className="text-zinc-400 text-[11px]">
              SPATIAL ALERTS: GLAD Primary Forest Loss &amp; Sentinel-2 Change Detection
            </span>
            <span className="text-amber-400 text-[10px] font-bold">
              {deforestation.length} ZONA PRIORITAS
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {deforestation.length === 0 ? (
              <div className="p-3 text-center text-[11px] text-zinc-500 dark:text-zinc-600 bg-[#0d131a] rounded-lg border border-zinc-800/80">
                Tidak ada zona deforestasi real-time. Layanan seperti GLAD Global Forest Watch butuh kunci API tersendiri.
              </div>
            ) : (
              deforestation.map((d) => (
                <div
                  key={d.id}
                  onClick={() => onFlyToCoord && onFlyToCoord({ lat: d.lat, lng: d.lng })}
                  className="bg-[#070a0e] p-3 rounded-lg border border-zinc-800 hover:border-amber-500/50 transition-all cursor-pointer space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-white text-xs">{d.name}</h4>
                    <span className="text-[9px] bg-red-950 text-red-300 px-1.5 py-0.5 rounded border border-red-800 font-bold">
                      {d.severity}
                    </span>
                  </div>
                  <div className="flex justify-between text-[10px] text-zinc-400">
                    <span>LOKASI: {d.regency}, {d.province}</span>
                    <span className="text-red-400 font-bold">HILANG: {d.areaHa.toLocaleString("id-ID")} Ha</span>
                  </div>
                  <p className="text-[10px] text-zinc-400 leading-relaxed bg-[#0d131a] p-2 rounded">
                    <strong className="text-zinc-300">FAKTOR: </strong> {d.cause}
                  </p>
                  <div className="flex justify-between items-center pt-1 text-[10px] text-zinc-400">
                    <span className="text-zinc-500">{d.lastAlert}</span>
                    <span className="text-amber-400 font-bold">KANAPI HILANG: {d.canopyLoss}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT: 4. VOLUNTEER REFORESTATION DEPLOYMENTS */}
      {activeTab === "reforest" && (
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between text-xs border-b border-zinc-800/80 pb-2">
            <div className="text-[11px] text-zinc-400">
<span className="text-[11px] text-zinc-400">
              Data progres penanaman &amp; pohon TIDAK tersedia real-time &mdash; tidak ada API publik gratis
              untuk statistik reboisasi. Angka 86.320 Ha / 2.450.800+ di atas adalah data contoh (bukan data nyata).
            </span>
            </div>
            <button
              onClick={() => onOpenVolunteerModal && onOpenVolunteerModal()}
              className="text-[10px] bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-black px-2.5 py-1 rounded"
            >
              + DAFTAR SQUAD RELAWAN
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {reforestation.length === 0 ? (
              <div className="p-3 text-center text-[11px] text-zinc-500 dark:text-zinc-600 bg-[#0d131a] rounded-lg border border-zinc-800/80">
                Data progres penanaman / reboisasi TIDAK tersedia real-time (tidak ada API publik gratis untuk
                statistik ini). Jumlah relawan tersimpan dalam form Pendaftaran Relawan, bukan dalam database ini.
              </div>
            ) : (
              reforestation.map((r) => (
                <div
                  key={r.id}
                  className="bg-[#070a0e] p-3 rounded-lg border border-zinc-800 space-y-2 hover:border-emerald-600/50 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-white text-xs">{r.name}</h4>
                    <span className="text-[10px] text-emerald-400 font-bold">
                      {r.progress}% SELESAI
                    </span>
                  </div>
                  <div className="text-[10px] text-zinc-400">
                    📍 {r.regency}, {r.province} &bull; Mitra: {r.leadPartner}
                  </div>
                  <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full"
                      style={{ width: `${r.progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-zinc-400 pt-1">
                    <span>TERTULIS: {r.plantedTrees.toLocaleString("id-ID")} POHON</span>
                    <span className="text-white font-bold">{r.volunteersCount} RELAWAN SIAGA</span>
                  </div>
                  <div className="flex justify-between items-center pt-1 border-t border-zinc-800/80 text-[10px]">
                    <span className="text-zinc-500">AKSI: {r.nextActionDate}</span>
                    <button
                      onClick={() => onOpenVolunteerModal && onOpenVolunteerModal(r.name)}
                      className="text-[10px] bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded font-bold"
                    >
                      GABUNG SEKTOR INI
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
