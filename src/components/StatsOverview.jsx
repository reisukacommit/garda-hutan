"use client";

import { Flame, CloudSun, Activity } from "lucide-react";

export default function StatsOverview({
  hotspotsCount = null,
  criticalFires = null,
  peakFrpMw = null,
  topProvince = null,
  weatherSummary = null,
  isLoading = true,
}) {
  return (
    <section aria-label="Ringkasan Data Real-Time" className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {/* CARD 1: TITIK PANAS AKTIF (NASA FIRMS REAL-TIME) */}
        <div className="relative overflow-hidden bg-white dark:bg-[#101622] border border-red-200/80 dark:border-red-900/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
              Titik Panas Aktif (24 Jam)
            </span>
            <div className="w-9 h-9 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900/60 flex items-center justify-center text-red-600 dark:text-red-400">
              <Flame className="w-4 h-4 fill-red-500 text-red-500" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight tabular-nums">
              {isLoading && hotspotsCount === null ? "..." : (hotspotsCount ?? 0).toLocaleString("id-ID")}
            </span>
            <span className="text-xs text-red-600 dark:text-red-400 font-bold">
              Deteksi Satelit
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-2.5 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
            <span className="truncate">
              {criticalFires != null
                ? `${criticalFires} titik berdaya api kritis (FRP ≥ 40 MW)`
                : "NASA FIRMS VIIRS NOAA-20 & NOAA-21 Live"}
            </span>
          </p>
        </div>

        {/* CARD 2: PROVINSI TERDAMPAK & DAYA API PUNCAK (NASA FIRMS REAL-TIME) */}
        <div className="relative overflow-hidden bg-white dark:bg-[#101622] border border-amber-200/80 dark:border-amber-900/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
              Konsentrasi Tertinggi &amp; Daya Api
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight truncate">
              {topProvince ? topProvince.province : isLoading ? "Memuat..." : "Nihil"}
            </span>
            {topProvince && (
              <span className="text-xs text-amber-600 dark:text-amber-400 font-bold whitespace-nowrap">
                {topProvince.count} Titik
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-2.5">
            {peakFrpMw != null
              ? `Puncak Radiasi Api (FRP): ${peakFrpMw} MW`
              : "Mengambil data intensitas radiasi termal..."}
          </p>
        </div>

        {/* CARD 3: CUACA & RISIKO KARHUTLA REAL-TIME (OPEN-METEO) */}
        <div className="relative overflow-hidden bg-white dark:bg-[#101622] border border-emerald-200/80 dark:border-emerald-900/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
              Cuaca &amp; Kualitas Udara Nasional
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CloudSun className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl md:text-4xl font-black text-emerald-700 dark:text-emerald-400 tracking-tight tabular-nums">
              {weatherSummary?.avgTemp != null ? `${weatherSummary.avgTemp}°C` : "..."}
            </span>
            <span className="text-xs text-slate-600 dark:text-zinc-400 font-semibold">
              Rata-rata 8 Stasiun
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-2.5 flex items-center justify-between gap-2">
            <span className="truncate">
              {weatherSummary?.maxAqiStation
                ? `AQI Tertinggi: ${weatherSummary.maxAqiStation.usAqi} (${weatherSummary.maxAqiStation.province})`
                : "Memuat telemetri Open-Meteo..."}
            </span>
            {weatherSummary && (
              <span className="text-emerald-700 dark:text-emerald-400 font-bold whitespace-nowrap">
                {weatherSummary.highRiskCount} Stasiun Rawan
              </span>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
