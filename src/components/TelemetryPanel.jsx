"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Wind,
  Droplets,
  Thermometer,
  Gauge,
  RefreshCw,
  Activity,
  AlertTriangle,
  Radio,
  Sun,
  Cloud,
  CloudRain,
  CloudFog,
  CloudLightning,
  CloudDrizzle,
} from "lucide-react";

const MU = "\u00B5";
const DEG = "\u00B0";
const SUP3 = "\u00B3";

function aqiStyle(usAqi) {
  if (usAqi == null) return { color: "#64748b", label: "N/A" };
  if (usAqi <= 50) return { color: "#10b981", label: "BAIK" };
  if (usAqi <= 100) return { color: "#84cc16", label: "SEDANG" };
  if (usAqi <= 150) return { color: "#eab308", label: "TIDAK SEHAT" };
  if (usAqi <= 200) return { color: "#f97316", label: "SANGAT TIDAK SEHAT" };
  return { color: "#ef4444", label: "BERBAHAYA" };
}

function fireRiskStyle(risk) {
  switch ((risk || "").toUpperCase()) {
    case "EKSTREM":
      return { color: "#ef4444", dot: "bg-red-500" };
    case "TINGGI":
      return { color: "#f97316", dot: "bg-orange-500" };
    case "SEDANG":
      return { color: "#eab308", dot: "bg-yellow-500" };
    case "RENDAH":
      return { color: "#10b981", dot: "bg-emerald-500" };
    default:
      return { color: "#64748b", dot: "bg-slate-400" };
  }
}

function WeatherIcon({ category }) {
  switch (category) {
    case "clear":
      return <Sun className="w-3.5 h-3.5 text-amber-500" />;
    case "rain":
      return <CloudRain className="w-3.5 h-3.5 text-sky-500" />;
    case "fog":
      return <CloudFog className="w-3.5 h-3.5 text-slate-400" />;
    case "storm":
      return <CloudLightning className="w-3.5 h-3.5 text-purple-500" />;
    default:
      return <Cloud className="w-3.5 h-3.5 text-slate-400" />;
  }
}

export default function TelemetryPanel({
  externalData = null,
  externalLoading = false,
  onExternalRefresh = null,
}) {
  const [internalData, setInternalData] = useState(null);
  const [internalLoading, setInternalLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [internalLastUpdated, setInternalLastUpdated] = useState(null);

  const isControlled = externalData !== null || onExternalRefresh !== null;
  const data = isControlled ? externalData : internalData;
  const loading = isControlled ? externalLoading : internalLoading;
  const lastUpdated = isControlled
    ? (externalData?.timestamp ? new Date(externalData.timestamp) : null)
    : internalLastUpdated;

  const fetchTelemetry = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true);
    try {
      if (onExternalRefresh) {
        await onExternalRefresh();
      } else {
        const res = await fetch("/api/telemetry");
        if (res.ok) {
          const json = await res.json();
          setInternalData(json);
          setInternalLastUpdated(new Date());
        }
      }
    } catch (err) {
      console.error("Telemetry fetch error:", err && err.message);
    } finally {
      setInternalLoading(false);
      setRefreshing(false);
    }
  }, [onExternalRefresh]);

  useEffect(() => {
    if (isControlled) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/telemetry");
        if (res.ok && active) {
          const json = await res.json();
          setInternalData(json);
          setInternalLastUpdated(new Date());
        }
      } catch (err) {
        console.error("Telemetry fetch error:", err && err.message);
      } finally {
        if (active) setInternalLoading(false);
      }
    })();
    const t = setInterval(() => fetchTelemetry(true), 10 * 60 * 1000);
    return () => {
      active = false;
      clearInterval(t);
    };
  }, [isControlled, fetchTelemetry]);

  const stations = (data && data.stations) || [];
  const pmUnit = MU + "g/m" + SUP3;

  return (
    <section id="telemetry-section" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 dark:border-zinc-800/80 pb-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1">
            <Radio className="w-4 h-4" />
            <span>Cuaca &amp; Telemetri Atmosfer Real-Time</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Cuaca Langsung, Kualitas Udara &amp; Risiko Kebakaran
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
            8 stasiun pemantauan cuaca, kualitas udara &amp; indeks risiko kebakaran hutan (Open-Meteo).
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {lastUpdated && (
            <span className="hidden sm:inline-flex text-[11px] text-slate-500 dark:text-zinc-400 items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Diperbarui {lastUpdated.toLocaleTimeString("id-ID")}
            </span>
          )}
          <button
            onClick={() => fetchTelemetry()}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:border-emerald-500 dark:hover:border-emerald-500 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={"w-3.5 h-3.5 " + (refreshing ? "animate-spin" : "")} />
            <span>{refreshing ? "Memuat..." : "Refresh"}</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-48 rounded-2xl bg-slate-200/70 dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {stations.map((st) => {
            const aqi = aqiStyle(st.usAqi);
            const fr = fireRiskStyle(st.fireRisk);
            const online = st.status === "ONLINE";
            return (
              <div
                key={st.id}
                className="relative overflow-hidden rounded-2xl border bg-white dark:bg-[#101622] border-slate-200 dark:border-zinc-800/80 p-4 shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold text-slate-800 dark:text-zinc-100 truncate pr-2 leading-tight">
                    {st.name}
                  </span>
                  <span
                    className={"flex-shrink-0 w-2 h-2 rounded-full " + (online ? "bg-emerald-500 animate-pulse" : "bg-slate-400")}
                    title={online ? "Online" : "Offline"}
                  />
                </div>

                {/* Cuaca & AQI Header */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div>
                    <div className="flex items-end gap-1">
                      <span
                        className="text-2xl font-black tabular-nums leading-none"
                        style={{ color: aqi.color }}
                      >
                        {online && st.usAqi != null ? Math.round(st.usAqi) : "--"}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wide mb-0.5" style={{ color: aqi.color }}>
                        AQI
                      </span>
                    </div>
                    <span
                      className="inline-block text-[10px] font-bold uppercase tracking-wide mt-1 px-2 py-0.5 rounded-full"
                      style={{ color: aqi.color, background: aqi.color + "1a" }}
                    >
                      {aqi.label}
                    </span>
                  </div>

                  {/* Kondisi Cuaca Aktual */}
                  <div className="text-right">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-[11px] font-semibold text-slate-700 dark:text-zinc-200">
                      <WeatherIcon category={st.weatherCategory} />
                      <span>{st.weatherLabel || "N/A"}</span>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-zinc-400 mt-1 tabular-nums">
                      Hujan: {online && st.precipitation != null ? `${st.precipitation} mm` : "--"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                  <Metric
                    icon={<Thermometer className="w-3 h-3 text-red-500" />}
                    label="Suhu"
                    value={online && st.temp != null ? st.temp.toFixed(1) : "--"}
                    unit={DEG + "C"}
                  />
                  <Metric
                    icon={<Droplets className="w-3 h-3 text-sky-500" />}
                    label="Lembab"
                    value={online && st.humidity != null ? String(Math.round(st.humidity)) : "--"}
                    unit="%"
                  />
                  <Metric
                    icon={<Wind className="w-3 h-3 text-cyan-500" />}
                    label="Angin"
                    value={online && st.windSpeed != null ? st.windSpeed.toFixed(1) : "--"}
                    unit="km/h"
                  />
                  <Metric
                    icon={<CloudDrizzle className="w-3 h-3 text-indigo-400" />}
                    label="Awan"
                    value={online && st.cloudCover != null ? String(Math.round(st.cloudCover)) : "--"}
                    unit="%"
                  />
                  <Metric
                    icon={<Activity className="w-3 h-3 text-emerald-500" />}
                    label="PM2.5"
                    value={online && st.pm25 != null ? st.pm25.toFixed(1) : "--"}
                    unit={pmUnit}
                  />
                  <div className="flex items-center gap-1 bg-slate-50 dark:bg-zinc-950/60 rounded-lg px-2 py-1.5 border border-slate-200/80 dark:border-zinc-800">
                    <span className={"w-1.5 h-1.5 rounded-full flex-shrink-0 " + fr.dot + (online ? " animate-pulse" : "")} />
                    <span className="text-slate-500 dark:text-zinc-400 truncate">Risiko</span>
                    <span className="ml-auto font-bold truncate" style={{ color: online ? fr.color : "#64748b" }}>
                      {online ? st.fireRisk : "--"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {data && (
        <p className="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center gap-1.5 pt-1">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
          <span>
            Sumber: {data.source}. Risiko api (FDRS) dihitung dari kelembapan &amp; suhu udara real-time.
          </span>
        </p>
      )}
    </section>
  );
}

function Metric({ icon, label, value, unit }) {
  return (
    <div className="flex items-center gap-1 bg-slate-50 dark:bg-zinc-950/60 rounded-lg px-2 py-1.5 border border-slate-200/80 dark:border-zinc-800">
      <span className="flex-shrink-0">{icon}</span>
      <span className="text-slate-500 dark:text-zinc-400 truncate">{label}</span>
      <span className="ml-auto font-bold text-slate-800 dark:text-zinc-100 tabular-nums truncate">
        {value}
        <span className="text-slate-400 dark:text-zinc-500 font-normal ml-0.5">{unit}</span>
      </span>
    </div>
  );
}
