"use client";

import { useState, useSyncExternalStore } from "react";
import { ReactCompareSlider, ReactCompareSliderImage } from "react-compare-slider";
import {
  ShieldAlert,
  TreePine,
  MapPin,
  Calendar,
  TrendingDown,
  Camera,
} from "lucide-react";

const COMPARISON_SCENARIOS = [
  {
    id: "sebangau",
    tabLabel: "Sebangau (Kalteng)",
    title: "Kebakaran Gambut Kalimantan vs Taman Nasional Sebangau",
    location: "Palangka Raya & Pulang Pisau, Kalimantan Tengah",
    coords: "2.35° S, 113.82° E",
    forestType: "Hutan Rawa Gambut Habitat Orangutan",
    period: "Dampak Kebakaran Gambut vs Kondisi Hutan Gambut Terjaga",
    beforeLabel: "Sebelum: Kebakaran Hutan Gambut Kalimantan",
    afterLabel: "Sesudah: Ekosistem Gambut Taman Nasional Sebangau",
    beforeImg: "/images/comparison/sebangau-before.jpg",
    afterImg: "/images/comparison/sebangau-after.jpg",
    photoSource: "Dokumentasi Wikimedia Commons — Kebakaran Hutan Kalimantan & TN Sebangau",
    impactSummary:
      "Lahan gambut yang dikeringkan sangat rentan terbakar hebat saat kemarau, menghasilkan kabut asap pekat. Sekat kanal dan revegetasi menjaga muka air gambut tetap basah sehingga ekosistem pulih.",
    facts: [
      { label: "Ekosistem", value: "Gambut Dalam KHG" },
      { label: "Ancaman Utama", value: "Kebakaran & Kanal Kering" },
      { label: "Solusi Restorasi", value: "Sekat Kanal & Jelutung" },
      { label: "Satwa Kunci", value: "Orangutan Kalimantan" },
    ],
  },
  {
    id: "tessonilo",
    tabLabel: "Riau (Sumatera)",
    title: "Hutan Hujan Sumatera vs Alih Fungsi Perkebunan Sawit",
    location: "Pelalawan & Taman Nasional Tesso Nilo, Riau",
    coords: "0.15° N, 101.62° E",
    forestType: "Hutan Hujan Dataran Rendah Tropis",
    period: "Kanopi Hutan Hujan Primer vs Pembukaan Monokultur Sawit",
    beforeLabel: "Sebelum: Hutan Hujan Tropis Sumatera",
    afterLabel: "Sesudah: Ekspansi Lahan Sawit di Riau",
    beforeImg: "/images/comparison/riau-before.jpg",
    afterImg: "/images/comparison/riau-after.jpg",
    photoSource: "Dokumentasi Wikimedia Commons — Hutan Tropis Sumatera & Perkebunan Sawit Riau",
    impactSummary:
      "Alih fungsi hutan hujan dataran rendah menjadi monokultur memutus koridor jelajah gajah dan harimau sumatera serta menghilangkan keanekaragaman hayati lapisan kanopi.",
    facts: [
      { label: "Ekosistem", value: "Hutan Dataran Rendah" },
      { label: "Ancaman Utama", value: "Perambahan & Sawit Ilegal" },
      { label: "Dampak Ekologis", value: "Fragmentasi Koridor Satwa" },
      { label: "Satwa Kunci", value: "Gajah & Harimau Sumatera" },
    ],
  },
  {
    id: "papua",
    tabLabel: "Papua & Borneo",
    title: "Hutan Primer Nusantara vs Pembukaan Lahan Terbuka",
    location: "Bentang Hutan Primer Papua & Kalimantan",
    coords: "4.67° S, 137.93° E",
    forestType: "Hutan Hujan Primer & Dataran Tinggi",
    period: "Hutan Primer Alami vs Kliring Tambang & Lahan Terbuka",
    beforeLabel: "Sebelum: Hutan Primer Terjaga (TN Lorentz, Papua)",
    afterLabel: "Sesudah: Deforestasi & Pembukaan Lahan Terbuka",
    beforeImg: "/images/comparison/papua-before.jpg",
    afterImg: "/images/comparison/papua-after.jpg",
    photoSource: "Dokumentasi Wikimedia Commons — TN Lorentz Papua & Deforestasi Terbuka",
    impactSummary:
      "Pembukaan hutan primer secara masif menghilangkan cadangan karbon ribuan tahun, memicu erosi tanah, banjir bandang di hilir, serta mengancam ruang hidup masyarakat adat.",
    facts: [
      { label: "Ekosistem", value: "Hutan Hujan Primer" },
      { label: "Ancaman Utama", value: "Tambang & Kliring Masif" },
      { label: "Dampak Ekologis", value: "Hilangnya Cadangan Karbon" },
      { label: "Prioritas", value: "Perlindungan Hutan Adat" },
    ],
  },
];

export default function DeforestationComparison({ onOpenVolunteer }) {
  const [activeScenarioId, setActiveScenarioId] = useState("sebangau");
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const scenario =
    COMPARISON_SCENARIOS.find((s) => s.id === activeScenarioId) ||
    COMPARISON_SCENARIOS[0];

  return (
    <section id="deforestasi-section" className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-zinc-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-1.5">
            <ShieldAlert className="w-4 h-4" />
            <span>Dokumentasi Kejadian Nyata</span>
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Komparasi Dampak: Kerusakan vs Kelestarian Hutan
          </h2>
          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1 max-w-xl leading-relaxed">
            Geser pemisah untuk membandingkan dampak kerusakan dan kondisi hutan terjaga di Indonesia.
          </p>
        </div>

        {/* Scenario Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-zinc-900/90 p-1.5 rounded-2xl border border-slate-200 dark:border-zinc-800">
          {COMPARISON_SCENARIOS.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveScenarioId(s.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeScenarioId === s.id
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-zinc-800"
              }`}
            >
              {s.tabLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Main Compare Card */}
      <div className="bg-white dark:bg-[#101622] border border-slate-200 dark:border-zinc-800/80 rounded-3xl p-4 sm:p-6 shadow-sm dark:shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Slider Container (7 cols) */}
          <div className="lg:col-span-7 space-y-2.5">
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800 shadow-lg bg-slate-900">
              {isMounted ? (
                <ReactCompareSlider
                  key={scenario.id}
                  itemOne={
                    <div className="relative w-full h-[320px] sm:h-[400px]">
                      <ReactCompareSliderImage
                        src={scenario.beforeImg}
                        alt={scenario.beforeLabel}
                        style={{ objectFit: "cover", width: "100%", height: "100%" }}
                      />
                      <div className="absolute top-3 left-3 bg-zinc-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-zinc-700/80 text-[11px] font-bold text-zinc-100 flex items-center gap-1.5 shadow-lg max-w-[85%]">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
                        <span className="truncate">{scenario.beforeLabel}</span>
                      </div>
                    </div>
                  }
                  itemTwo={
                    <div className="relative w-full h-[320px] sm:h-[400px]">
                      <ReactCompareSliderImage
                        src={scenario.afterImg}
                        alt={scenario.afterLabel}
                        style={{ objectFit: "cover", width: "100%", height: "100%" }}
                      />
                      <div className="absolute top-3 right-3 bg-zinc-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-emerald-500/50 text-[11px] font-bold text-emerald-300 flex items-center gap-1.5 shadow-lg max-w-[85%]">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
                        <span className="truncate">{scenario.afterLabel}</span>
                      </div>
                    </div>
                  }
                  className="w-full h-[320px] sm:h-[400px]"
                />
              ) : (
                <div className="relative w-full h-[320px] sm:h-[400px] bg-slate-200 dark:bg-zinc-950">
                  <img
                    src={scenario.beforeImg}
                    alt={scenario.beforeLabel}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Slider Guide Bottom Bar */}
              <div className="absolute bottom-3 inset-x-3 pointer-events-none flex justify-between items-center text-[11px] text-zinc-200 bg-zinc-950/80 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-zinc-700/70">
                <span>◀ Geser ke Kiri</span>
                <span className="font-semibold text-emerald-400">
                  Foto Kejadian Nyata
                </span>
                <span>Geser ke Kanan ▶</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-zinc-400 px-1">
              <Camera className="w-3.5 h-3.5 flex-shrink-0 text-slate-400" />
              <span>{scenario.photoSource}</span>
            </div>
          </div>

          {/* Details & Impact Info (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-zinc-400 font-semibold">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{scenario.location}</span>
                <span className="text-slate-400 dark:text-zinc-600">&bull;</span>
                <span>{scenario.coords}</span>
              </div>

              <h3 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white leading-tight">
                {scenario.title}
              </h3>

              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
                <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500" />
                <span>{scenario.period}</span>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-zinc-950/60 p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 space-y-3">
              <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-zinc-300 font-semibold">
                <TrendingDown className="w-3.5 h-3.5 text-amber-500" />
                <span>Ringkasan Dampak Ekologis</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                {scenario.impactSummary}
              </p>
              <div className="grid grid-cols-2 gap-2.5 text-xs pt-1">
                {scenario.facts.map((fact) => (
                  <div
                    key={fact.label}
                    className="bg-white dark:bg-zinc-900/80 p-2.5 rounded-xl border border-slate-200 dark:border-zinc-800"
                  >
                    <span className="text-[10px] text-slate-500 dark:text-zinc-400 block">
                      {fact.label}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {fact.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => onOpenVolunteer && onOpenVolunteer(scenario.location)}
              className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs md:text-sm transition-all shadow-sm hover:shadow-md"
            >
              <TreePine className="w-4 h-4" />
              <span>Daftar Aksi Pemulihan Wilayah Ini</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
