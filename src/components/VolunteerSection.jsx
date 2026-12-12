"use client";

import {
  TreePine,
  MapPin,
  Flame,
  Award,
  Heart,
} from "lucide-react";
import { TREE_SPECIES_CATALOG } from "@/data/mockData";
import DonationLeaderboard from "./DonationLeaderboard";

const NON_PROVINCE_FALLBACKS = new Set(["indonesia", "sumatera"]);

export default function VolunteerSection({
  onOpenVolunteerForm,
  onOpenAdoptModal,
  priorityRegions = [],
  hotspotsCount = 0,
}) {
  const visibleRegions = priorityRegions.filter(
    (r) =>
      r?.province &&
      !NON_PROVINCE_FALLBACKS.has(r.province.trim().toLowerCase())
  );
  const hasRegions = visibleRegions.length > 0;

  return (
    <section id="reboisasi-section" className="py-8 space-y-8">
      {/* SECTION 1: WILAYAH PRIORITAS (dari data titik panas nyata) */}
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            <TreePine className="w-4 h-4" />
            <span>Aksi Relawan Reboisasi</span>
          </div>
          <h2 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Wilayah Prioritas Pemulihan
          </h2>
          <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-xl leading-relaxed">
            Diurutkan otomatis berdasarkan jumlah titik panas terbanyak dari satelit NASA FIRMS.
          </p>
        </div>

        {/* Priority region cards */}
        {hasRegions ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleRegions.map((r, idx) => (
              <div
                key={r.province}
                className="bg-white dark:bg-zinc-900/70 border border-slate-200 dark:border-zinc-800 hover:border-emerald-400 dark:hover:border-emerald-500/50 rounded-2xl p-5 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400 dark:text-zinc-500">
                      Prioritas #{idx + 1}
                    </span>
                    {idx === 0 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60">
                        Paling rawan
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{r.province}</h3>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <Flame className="w-4 h-4 text-red-500" />
                    <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">{r.count}</span>
                    <span className="text-xs text-slate-500 dark:text-zinc-400">titik panas aktif</span>
                  </div>
                </div>

                <button
                  onClick={() => onOpenVolunteerForm && onOpenVolunteerForm(`Aksi pemulihan wilayah ${r.province}`)}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all flex items-center justify-center gap-1.5"
                >
                  <TreePine className="w-3.5 h-3.5" />
                  <span>Daftar Relawan di {r.province}</span>
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-slate-50 dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800 rounded-2xl">
            <Flame className="w-8 h-8 text-slate-300 dark:text-zinc-700 mx-auto mb-2" />
            <p className="text-sm text-slate-500 dark:text-zinc-400">
              Sedang mengambil data titik panas dari NASA FIRMS...
            </p>
          </div>
        )}
      </div>

      {/* SECTION 2: KATALOG POHON ENDEMIK (info edukatif, bukan klaim data) */}
      <div id="adopsi-section" className="bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800/80 rounded-3xl p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-zinc-800 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-1">
              <Award className="w-4 h-4" />
              <span>Pilihan Bibit Endemik Nusantara</span>
            </div>
            <h3 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Pohon untuk Aksi Restorasi
            </h3>
            <p className="text-xs md:text-sm text-slate-600 dark:text-zinc-400 mt-1 max-w-xl leading-relaxed">
              Pilih spesies pohon endemik untuk didaftarkan pada aksi penanaman.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {TREE_SPECIES_CATALOG.map((sp) => (
            <div
              key={sp.id}
              className="bg-slate-50 dark:bg-zinc-950/60 border border-slate-200 dark:border-zinc-800 hover:border-emerald-400 dark:hover:border-emerald-500/50 rounded-2xl p-4 flex flex-col justify-between space-y-4 transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{sp.icon}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/60">
                    {sp.badge}
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{sp.name}</h4>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 pt-0.5">{sp.habitat}</p>
                </div>
                <div className="space-y-1 text-[11px] bg-white dark:bg-zinc-900/80 p-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300">
                  <div>
                    <span className="text-slate-400 dark:text-zinc-500 block text-[10px]">Serapan Karbon:</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">{sp.carbonAbsorption}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 dark:text-zinc-500 block text-[10px]">Daya Tahan:</span>
                    <span className="text-slate-700 dark:text-zinc-200">{sp.lifespan}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 dark:text-zinc-500 block text-[10px]">Cocok untuk:</span>
                    <span className="text-slate-700 dark:text-zinc-200">{sp.idealFor}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-zinc-800">
                <button
                  onClick={() => onOpenAdoptModal && onOpenAdoptModal(sp)}
                  className="w-full py-2 px-3 rounded-xl bg-slate-800 dark:bg-zinc-800 hover:bg-emerald-600 dark:hover:bg-emerald-600 text-slate-100 dark:text-zinc-100 hover:text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <Heart className="w-3 h-3 text-red-400" />
                  <span>Pilih Bibit Ini</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 3: LEADERBOARD DONASI BIBIT */}
      <DonationLeaderboard />
    </section>
  );
}
