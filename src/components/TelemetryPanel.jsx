"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Wind,
  Droplets,
  Thermometer,
  RefreshCw,
  Activity,
  Sun,
  Cloud,
  CloudRain,
  CloudFog,
  CloudLightning,
  CloudDrizzle,
  ChevronDown,
} from "lucide-react";
import { CountUpNumber, InteractiveCard } from "./MotionPrimitives";

const MU = "\u00B5";
const DEG = "\u00B0";
const SUP3 = "\u00B3";

function aqiStyle(usAqi) {
  if (usAqi == null) return { badgeBg: "bg-[#ebe5de] text-black", label: "N/A" };
  if (usAqi <= 50) return { badgeBg: "bg-[#8cd08c] text-black", label: "BAIK" };
  if (usAqi <= 100) return { badgeBg: "bg-[#f6ef73] text-black", label: "SEDANG" };
  if (usAqi <= 150) return { badgeBg: "bg-[#ffb347] text-black", label: "TIDAK SEHAT" };
  if (usAqi <= 200) return { badgeBg: "bg-[#da5e50] text-white", label: "SANGAT TIDAK SEHAT" };
  return { badgeBg: "bg-[#ff2f22] text-white", label: "BERBAHAYA" };
}

function fireRiskTab(risk) {
  switch ((risk || "").toUpperCase()) {
    case "EKSTREM":
      return "bg-[#ff2f22] text-white";
    case "TINGGI":
      return "bg-[#ffb347] text-black";
    case "SEDANG":
      return "bg-[#f6ef73] text-black";
    case "RENDAH":
      return "bg-[#8cd08c] text-black";
    default:
      return "bg-[#ebe5de] text-black";
  }
}

function WeatherIcon({ category }) {
  switch (category) {
    case "clear":
      return <Sun className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
    case "rain":
      return <CloudRain className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" />;
    case "fog":
      return <CloudFog className="w-3.5 h-3.5 text-[#4a4740] dark:text-[#c6c0b4]" />;
    case "storm":
      return <CloudLightning className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />;
    default:
      return <Cloud className="w-3.5 h-3.5 text-[#4a4740] dark:text-[#c6c0b4]" />;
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
  const [expandedCards, setExpandedCards] = useState({});
  const [expandAll, setExpandAll] = useState(false);

  const isControlled = externalData !== null || onExternalRefresh !== null;
  const data = isControlled ? externalData : internalData;
  const loading = isControlled ? externalLoading : internalLoading;
  const lastUpdated = isControlled
    ? externalData?.timestamp
      ? new Date(externalData.timestamp)
      : null
    : internalLastUpdated;

  const fetchTelemetry = useCallback(
    async (silent = false) => {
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
    },
    [onExternalRefresh]
  );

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

  const toggleCard = (id) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleAll = () => {
    const next = !expandAll;
    setExpandAll(next);
    const updated = {};
    for (const st of stations) {
      updated[st.id] = next;
    }
    setExpandedCards(updated);
  };

  return (
    <section id="telemetry-section" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-black dark:border-[#434039] pb-4">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em]">
            Cuaca &amp; Kualitas Udara (8 Stasiun)
          </h2>
          <p className="font-serif text-base text-[#4a4740] dark:text-[#c6c0b4]">
            Klik &ldquo;Detail&rdquo; pada kartu stasiun untuk melihat kelembapan, angin, awan, dan PM2.5.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
          {lastUpdated && (
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-mono text-[#4a4740] dark:text-[#c6c0b4]">
              <span className="w-2 h-2 rounded-full bg-[#5cb55d]" />
              <span>{lastUpdated.toLocaleTimeString("id-ID")}</span>
            </span>
          )}
          <button
            type="button"
            onClick={handleToggleAll}
            className="wn-btn-paper text-xs uppercase"
          >
            <span>{expandAll ? "Ringkas Semua" : "Detail Semua"}</span>
          </button>
          <button
            type="button"
            onClick={() => fetchTelemetry()}
            disabled={refreshing}
            className="wn-btn-paper text-xs uppercase disabled:opacity-50"
          >
            <RefreshCw className={"w-3.5 h-3.5 " + (refreshing ? "animate-spin" : "")} />
            <span>{refreshing ? "Memuat..." : "Refresh"}</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="wn-card h-44 animate-pulse bg-[#f7f5ee]/60 dark:bg-[#181818]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-start">
          {stations.map((st, idx) => {
            const aqi = aqiStyle(st.usAqi);
            const online = st.status === "ONLINE";
            const isOpen = Boolean(expandedCards[st.id]);

            return (
              <InteractiveCard
                key={st.id}
                delay={idx * 0.04}
                className="wn-card flex flex-col justify-between"
              >
                {/* Header */}
                <div className="border-b border-black dark:border-[#434039] flex items-stretch justify-between gap-2">
                  <div className="px-4 py-3 flex items-center gap-2 min-w-0">
                    <span
                      className={
                        "w-2 h-2 rounded-full flex-shrink-0 border border-black " +
                        (online ? "bg-[#5cb55d]" : "bg-[#ebe5de]")
                      }
                      title={online ? "Online" : "Offline"}
                    />
                    <h3 className="text-sm font-bold truncate leading-tight">
                      {st.name}
                    </h3>
                  </div>

                  <div
                    className={`px-3 py-2 border-l border-black dark:border-[#434039] rounded-tl-[16px] text-[10px] font-bold uppercase tracking-[0.05em] flex items-center flex-shrink-0 ${
                      online ? fireRiskTab(st.fireRisk) : "bg-[#ebe5de] text-black"
                    }`}
                  >
                    {online ? st.fireRisk : "OFFLINE"}
                  </div>
                </div>

                {/* Scannable Top Summary */}
                <div className="p-4 flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="font-mono text-3xl font-bold tabular-nums leading-none">
                        {online && st.usAqi != null ? (
                          <CountUpNumber value={Math.round(st.usAqi)} />
                        ) : (
                          "--"
                        )}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#4a4740] dark:text-[#c6c0b4]">
                        AQI
                      </span>
                    </div>
                    <span
                      className={`inline-block text-[10px] font-bold uppercase tracking-[0.04em] mt-1.5 px-2 py-0.5 rounded-full border border-black dark:border-[#434039] ${aqi.badgeBg}`}
                    >
                      {aqi.label}
                    </span>
                  </div>

                  <div className="text-right space-y-1">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-black dark:border-[#434039] bg-[#ebe5de] dark:bg-[#141413] text-[11px] font-semibold">
                      <WeatherIcon category={st.weatherCategory} />
                      <span>{st.weatherLabel || "N/A"}</span>
                    </div>
                    <p className="font-mono text-xs font-bold tabular-nums">
                      {online && st.temp != null ? `${st.temp.toFixed(1)}${DEG}C` : "--"}
                    </p>
                  </div>
                </div>

                {/* Expandable Detail Drawer */}
                <div className="border-t border-black dark:border-[#434039]">
                  <button
                    type="button"
                    onClick={() => toggleCard(st.id)}
                    aria-expanded={isOpen}
                    className="w-full px-4 py-2.5 bg-[#ebe5de]/50 dark:bg-[#141413]/70 hover:bg-[#f6ef73] hover:text-black transition-colors flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.05em] cursor-pointer"
                  >
                    <span>{isOpen ? "Sembunyikan" : "Detail Atmosfer"}</span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden border-t border-black dark:border-[#434039]"
                      >
                        <div className="px-4 py-2 divide-y divide-black/20 dark:divide-[#434039] text-xs">
                          <MetricRow
                            icon={<Thermometer className="w-3.5 h-3.5 text-[#b31b12] dark:text-[#ff6b61]" />}
                            label="Hujan"
                            value={online && st.precipitation != null ? st.precipitation : "--"}
                            unit="mm"
                          />
                          <MetricRow
                            icon={<Droplets className="w-3.5 h-3.5 text-[#1b6523] dark:text-[#8dd1d3]" />}
                            label="Lembab"
                            value={online && st.humidity != null ? String(Math.round(st.humidity)) : "--"}
                            unit="%"
                          />
                          <MetricRow
                            icon={<Wind className="w-3.5 h-3.5" />}
                            label="Angin"
                            value={online && st.windSpeed != null ? st.windSpeed.toFixed(1) : "--"}
                            unit="km/h"
                          />
                          <MetricRow
                            icon={<CloudDrizzle className="w-3.5 h-3.5 text-[#4a4740] dark:text-[#c6c0b4]" />}
                            label="Awan"
                            value={online && st.cloudCover != null ? String(Math.round(st.cloudCover)) : "--"}
                            unit="%"
                          />
                          <MetricRow
                            icon={<Activity className="w-3.5 h-3.5 text-[#1b6523] dark:text-[#5cb55d]" />}
                            label="PM2.5"
                            value={online && st.pm25 != null ? st.pm25.toFixed(1) : "--"}
                            unit={pmUnit}
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </InteractiveCard>
            );
          })}
        </div>
      )}
    </section>
  );
}

function MetricRow({ icon, label, value, unit }) {
  return (
    <div className="py-1.5 flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#4a4740] dark:text-[#c6c0b4]">
        <span>{icon}</span>
        <span>{label}</span>
      </div>
      <span className="font-mono font-bold tabular-nums text-xs">
        {value}
        <span className="font-normal text-[#4a4740] dark:text-[#c6c0b4] ml-0.5">{unit}</span>
      </span>
    </div>
  );
}
