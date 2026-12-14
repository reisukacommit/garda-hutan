"use client";

import { Flame, CloudSun, Activity } from "lucide-react";
import { CountUpNumber } from "./MotionPrimitives";

export default function StatsOverview({
  hotspotsCount = null,
  criticalFires = null,
  peakFrpMw = null,
  topProvince = null,
  weatherSummary = null,
  isLoading = true,
}) {
  const avgTempNum = weatherSummary?.avgTemp != null ? Number(weatherSummary.avgTemp) : null;

  return (
    <section
      aria-label="Ringkasan Data Real-Time"
      className="bg-[#f7f5ee] dark:bg-[#181818] border-b border-black dark:border-[#434039]"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-black dark:divide-[#434039]">
        {/* COLUMN 1: TITIK PANAS AKTIF */}
        <div className="p-6 sm:p-8 flex items-center justify-between gap-4 hover:bg-[#efeadd] dark:hover:bg-[#222220] transition-colors">
          <div className="space-y-1 min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#4a4740] dark:text-[#c6c0b4] block">
              Titik Panas (24 Jam)
            </span>
            <div className="font-mono text-4xl font-bold tracking-tight tabular-nums">
              {isLoading && hotspotsCount === null ? (
                "..."
              ) : (
                <CountUpNumber value={hotspotsCount ?? 0} />
              )}
            </div>
            <p className="font-serif text-xs text-[#4a4740] dark:text-[#c6c0b4] truncate">
              {criticalFires != null
                ? `${criticalFires} titik kritis (FRP ≥ 40 MW)`
                : "VIIRS NOAA-20 & NOAA-21"}
            </p>
          </div>
          <div className="w-12 h-12 rounded-full border border-black dark:border-[#434039] bg-[#ff2f22] text-white flex items-center justify-center flex-shrink-0">
            <Flame className="w-5 h-5" />
          </div>
        </div>

        {/* COLUMN 2: KONSENTRASI TERTINGGI */}
        <div className="p-6 sm:p-8 flex items-center justify-between gap-4 hover:bg-[#efeadd] dark:hover:bg-[#222220] transition-colors">
          <div className="space-y-1 min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#4a4740] dark:text-[#c6c0b4] block">
              Konsentrasi Tertinggi
            </span>
            <div className="text-2xl sm:text-3xl font-bold tracking-tight truncate">
              {topProvince
                ? topProvince.province
                : isLoading
                ? "Memuat..."
                : "Nihil"}
            </div>
            <p className="font-mono text-xs font-bold text-[#1b6523] dark:text-[#5cb55d] truncate">
              {topProvince ? `${topProvince.count} titik` : "--"}
              {peakFrpMw != null ? ` · Puncak ${peakFrpMw} MW` : ""}
            </p>
          </div>
          <div className="w-12 h-12 rounded-full border border-black dark:border-[#434039] bg-[#f6ef73] text-black flex items-center justify-center flex-shrink-0">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        {/* COLUMN 3: CUACA & KUALITAS UDARA */}
        <div className="p-6 sm:p-8 flex items-center justify-between gap-4 hover:bg-[#efeadd] dark:hover:bg-[#222220] transition-colors">
          <div className="space-y-1 min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#4a4740] dark:text-[#c6c0b4] block">
              Suhu &amp; AQI 8 Stasiun
            </span>
            <div className="font-mono text-4xl font-bold tracking-tight tabular-nums text-[#1b6523] dark:text-[#5cb55d]">
              {avgTempNum != null ? (
                <CountUpNumber value={avgTempNum} decimals={1} suffix="°C" />
              ) : (
                "..."
              )}
            </div>
            <p className="font-serif text-xs text-[#4a4740] dark:text-[#c6c0b4] truncate">
              {weatherSummary?.maxAqiStation
                ? `AQI Maks ${weatherSummary.maxAqiStation.usAqi} (${weatherSummary.maxAqiStation.province})`
                : "Open-Meteo Real-Time"}
            </p>
          </div>
          <div className="w-12 h-12 rounded-full border border-black dark:border-[#434039] bg-[#5cb55d] text-black flex items-center justify-center flex-shrink-0">
            <CloudSun className="w-5 h-5" />
          </div>
        </div>
      </div>
    </section>
  );
}
