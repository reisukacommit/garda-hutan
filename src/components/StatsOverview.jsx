"use client";

import {
  Flame,
  TreePine,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from "lucide-react";

export default function StatsOverview({
  hotspotsCount = 569,
  repairedAreaHa = 86320,
  plantedTrees = 2450800,
  volunteersCount = 14820,
}) {
  return (
    <section className="space-y-4">
      {/* 3 CORE EYE-CATCHING METRICS (TRITONE, FLAT & MODERN) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* CARD 1: TITIK API AKTIF */}
        <div className="relative overflow-hidden bg-white dark:bg-[#0f151e] hover:border-red-500 border border-red-200 dark:border-red-900/60 rounded-2xl p-5 shadow-sm dark:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
              Titik Api Aktif (Hari Ini)
            </span>
            <div className="w-8 h-8 rounded-xl bg-red-100 dark:bg-red-950/80 border border-red-200 dark:border-red-800/80 flex items-center justify-center text-red-600 dark:text-red-400">
              <Flame className="w-4 h-4 fill-red-500 text-red-500" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {hotspotsCount}
            </span>
            <span className="text-xs text-red-600 dark:text-red-400 font-bold">Titik Terdeteksi</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-2 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span>Satelit NASA VIIRS NOAA-20 &amp; NOAA-21 Live</span>
          </p>
        </div>

        {/* CARD 2: DEFORESTASI TERPANTAU */}
        <div className="relative overflow-hidden bg-white dark:bg-[#0f151e] hover:border-amber-500 border border-amber-200 dark:border-amber-900/60 rounded-2xl p-5 shadow-sm dark:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
              Deforestasi &amp; Kehilangan Tutupan
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/80 border border-amber-200 dark:border-amber-800/80 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              122.900
            </span>
            <span className="text-xs text-amber-600 dark:text-amber-400 font-bold">Hektar Terpantau</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-2">
            Perambahan liar &amp; alih fungsi lahan gambut
          </p>
        </div>

        {/* CARD 3: HUTAN SUDAH DIPERBAIKI / REBOISASI (HIGHLIGHT) */}
        <div className="relative overflow-hidden bg-emerald-50/70 dark:bg-[#0a1814] border-2 border-emerald-600 dark:border-emerald-500 rounded-2xl p-5 shadow-sm dark:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Hutan Berhasil Dipulihkan</span>
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <TreePine className="w-4 h-4 fill-white text-white" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl md:text-4xl font-black text-emerald-800 dark:text-emerald-300 tracking-tight">
              {repairedAreaHa.toLocaleString("id-ID")}
            </span>
            <span className="text-xs text-emerald-700 dark:text-emerald-400 font-bold">Hektar Pulih</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-zinc-300 mt-2 flex items-center justify-between font-medium">
            <span>
              🌱 <strong className="text-slate-900 dark:text-white">{plantedTrees.toLocaleString("id-ID")}</strong> Pohon Tertanam
            </span>
            <span className="text-emerald-700 dark:text-emerald-400 font-bold">
              {volunteersCount.toLocaleString("id-ID")} Relawan
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
