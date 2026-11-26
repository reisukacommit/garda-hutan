"use client";

import { TreePine, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-100 dark:bg-zinc-950 border-t border-slate-200 dark:border-zinc-900 pt-12 pb-8 text-slate-600 dark:text-zinc-400 text-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand & Mission */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold shadow-md">
                <TreePine className="w-4 h-4" />
              </div>
              <span className="text-base font-black text-slate-900 dark:text-white tracking-tight">
                GARDA HUTAN
              </span>
            </div>
            <p className="text-slate-600 dark:text-zinc-400 text-xs leading-relaxed">
              Platform pemantauan kondisi hutan, titik api, cuaca &amp; kualitas udara real-time, serta mobilisasi relawan reboisasi Indonesia.
            </p>
            <div className="pt-1 flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Terhubung API Publik Real-Time</span>
            </div>
          </div>

          {/* Col 2: Sumber Data & Satelit */}
          <div className="space-y-3">
            <h4 className="text-slate-900 dark:text-zinc-200 font-bold text-xs uppercase tracking-wider">
              Sumber Data Real-Time
            </h4>
            <ul className="space-y-2 text-slate-600 dark:text-zinc-400">
              <li>&bull; NASA FIRMS (VIIRS NOAA-20 &amp; NOAA-21)</li>
              <li>&bull; Open-Meteo Weather Forecast API</li>
              <li>&bull; Open-Meteo Air Quality (PM2.5, PM10, US-AQI)</li>
              <li>&bull; Esri World Imagery &amp; Leaflet</li>
              <li>&bull; Wikimedia Commons (Dokumentasi Kejadian)</li>
            </ul>
          </div>

          {/* Col 3: Posko & Hotline Darurat */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 text-red-600 dark:text-red-400">
              <Phone className="w-3.5 h-3.5" /> Hotline Tanggap Darurat
            </h4>
            <div className="space-y-2 text-xs">
              <div className="bg-white dark:bg-zinc-900/80 p-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 space-y-0.5">
                <span className="text-slate-500 dark:text-zinc-500 block text-[10px]">Manggala Agni KLHK:</span>
                <span className="font-bold text-slate-900 dark:text-zinc-200">0811-9659-111 / (021) 573-0144</span>
              </div>
              <div className="bg-white dark:bg-zinc-900/80 p-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 space-y-0.5">
                <span className="text-slate-500 dark:text-zinc-500 block text-[10px]">Pusdalops BNPB:</span>
                <span className="font-bold text-slate-900 dark:text-zinc-200">117 / (021) 29827793</span>
              </div>
              <div className="bg-white dark:bg-zinc-900/80 p-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 space-y-0.5">
                <span className="text-slate-500 dark:text-zinc-500 block text-[10px]">Pemadam Kebakaran RI:</span>
                <span className="font-bold text-red-600 dark:text-red-400">113</span>
              </div>
            </div>
          </div>

          {/* Col 4: Transparansi Data */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Transparansi Data
            </h4>
            <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
              Seluruh metrik titik panas, cuaca, dan kualitas udara pada dashboard diambil langsung dari API publik tanpa angka simulasi.
            </p>
            <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 p-3 rounded-2xl space-y-1">
              <span className="text-emerald-800 dark:text-emerald-300 font-bold block text-[11px]">
                Pendaftaran Relawan Terbuka
              </span>
              <span className="text-slate-600 dark:text-zinc-400 text-[10px] block">
                Prioritas wilayah ditentukan otomatis dari deteksi titik panas tertinggi.
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-200 dark:border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500 dark:text-zinc-500 text-[11px]">
          <div>
            &copy; 2026 <strong className="text-slate-700 dark:text-zinc-300">Garda Hutan Indonesia</strong> &mdash; Inisiatif Pemantauan &amp; Restorasi Terbuka.
          </div>
          <div className="text-slate-500 dark:text-zinc-400">
            Didedikasikan untuk kelestarian hutan hujan tropis Nusantara.
          </div>
        </div>
      </div>
    </footer>
  );
}
