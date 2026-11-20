"use client";

import { useState, useEffect } from "react";
import {
  ReactCompareSlider,
  ReactCompareSliderImage,
} from "react-compare-slider";
import {
  ShieldAlert,
  TreePine,
  Layers,
  ArrowRight,
  TrendingDown,
  Info,
  Calendar,
  MapPin,
} from "lucide-react";

const COMPARISON_SCENARIOS = [
  {
    id: "sebangau",
    title: "Restorasi Gambut Sebangau — Pemulihan Pasca Karhutla",
    location: "Palangka Raya, Kalimantan Tengah",
    coords: "2.35° S, 113.82° E",
    period: "2019 (Pasca Kebakaran Hebat) vs 2026 (Hasil Reboisasi Relawan)",
    beforeLabel: "2019: Lahan Gambut Hangus & Terbakar",
    afterLabel: "2026: Revegetasi & Pemulihan Relawan (48.000+ Pohon)",
    beforeImg:
      "https://images.unsplash.com/photo-1599818814728-66289d023fbe?auto=format&fit=crop&w=1200&q=80",
    afterImg:
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80",
    description:
      "Pada kebakaran besar 2019, lebih dari 12.000 hektar kubah gambut Sebangau hangus dan mengeluarkan kabut asap pekat. Melalui gerakan relawan penanaman 48.000 bibit Jelutung Rawa dan pembangunan 428 sekat kanal, kini 1.420 Ha lahan gambut kembali basah dan menghijau.",
    stats: [
      { label: "Luas Terpulihkan", value: "1.420 Ha", trend: "up" },
      { label: "Pohon Ditanam", value: "48.350 Batang", trend: "up" },
      { label: "Ketinggian Air Gambut", value: "+45 cm (Stabil)", trend: "up" },
    ],
  },
  {
    id: "tessonilo",
    title: "Taman Nasional Tesso Nilo — Ancaman Alih Fungsi Sawit",
    location: "Pelalawan, Riau",
    coords: "0.15° N, 101.62° E",
    period: "2016 (Tutupan Kanopi Tropis) vs 2026 (Perambahan Sawit Liar)",
    beforeLabel: "Kanopi Hutan Hujan Primer (Habitat Gajah)",
    afterLabel: "Pembukaan Lahan Ilegal Menjadi Monokultur",
    beforeImg:
      "https://images.unsplash.com/photo-1511497584788-87676104235f?auto=format&fit=crop&w=1200&q=80",
    afterImg:
      "https://images.unsplash.com/photo-1602980085444-77cc8c642e12?auto=format&fit=crop&w=1200&q=80",
    description:
      "Tesso Nilo dulunya merupakan surga keanekaragaman hayati dengan kepadatan gajah dan harimau sumatera tertinggi. Perambahan tanpa izin memusnahkan lebih dari 4.250 hektar vegetasi kanopi alami, mendorong relawan untuk memperketat patroli pemantauan batas.",
    stats: [
      { label: "Kanopi Hilang", value: "38%", trend: "down" },
      { label: "Area Kritis", value: "4.250 Ha", trend: "down" },
      { label: "Target Restorasi", value: "2.500 Ha", trend: "up" },
    ],
  },
  {
    id: "bovendigoel",
    title: "Bentang Hutan Primer Boven Digoel — Deforestasi Skala Besar",
    location: "Papua Selatan",
    coords: "5.74° S, 140.38° E",
    period: "2018 (Hutan Perawan Papua) vs 2026 (Kliring Skala Masif)",
    beforeLabel: "Hutan Hujan Alami Perawan Papua",
    afterLabel: "Kliring Hutan Skala Besar (Landsat)",
    beforeImg:
      "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80",
    afterImg:
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80",
    description:
      "Salah satu benteng hutan perawan terakhir di timur Indonesia mengalami kehilangan lebih dari 8.500 hektar tutupan pohon akibat proyek perkebunan skala luas. Masyarakat adat dan relawan terus menyuarakan morotarium pembukaan hutan primer.",
    stats: [
      { label: "Deforestasi Tercatat", value: "8.500 Ha", trend: "down" },
      { label: "Kehilangan Kanopi", value: "52%", trend: "down" },
      { label: "Zona Adat Dilindungi", value: "12.000 Ha", trend: "up" },
    ],
  },
];

export default function DeforestationComparison({ onOpenVolunteer }) {
  const [activeScenarioId, setActiveScenarioId] = useState("sebangau");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const scenario =
    COMPARISON_SCENARIOS.find((s) => s.id === activeScenarioId) ||
    COMPARISON_SCENARIOS[0];

  return (
    <section id="deforestasi-section" className="py-12 space-y-6">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-2">
            <ShieldAlert className="w-4 h-4" />
            <span>Citra Satelit &amp; Komparasi Spasial</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Komparasi Nyata: Kerusakan vs Pemulihan Hutan
          </h2>
          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1 max-w-2xl leading-relaxed">
            Geser pemisah untuk melihat perubahan nyata pada kanopi hutan Indonesia: dari dampak kebakaran &amp; deforestasi hingga bukti nyata hasil reboisasi pohon oleh relawan.
          </p>
        </div>

        {/* Scenario Switcher Buttons */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-100 dark:bg-zinc-900/80 p-1.5 rounded-2xl border border-slate-200 dark:border-zinc-800">
          {COMPARISON_SCENARIOS.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveScenarioId(s.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeScenarioId === s.id
                  ? "bg-emerald-600 text-white shadow-md"
                  : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-zinc-800"
              }`}
            >
              {s.id === "sebangau"
                ? "🌱 Restorasi Sebangau"
                : s.id === "tessonilo"
                ? "🚨 Tesso Nilo Riau"
                : "🌲 Boven Digoel Papua"}
            </button>
          ))}
        </div>
      </div>

      {/* Main Compare Card */}
      <div className="bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800/80 rounded-3xl p-4 md:p-6 shadow-lg dark:shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Slider Container (7 cols) */}
          <div className="lg:col-span-7">
            <div className="relative rounded-2xl overflow-hidden border border-slate-300 dark:border-zinc-800 shadow-xl group">
              {isMounted ? (
                <ReactCompareSlider
                  itemOne={
                    <div className="relative w-full h-[360px] md:h-[440px]">
                      <ReactCompareSliderImage
                        src={scenario.beforeImg}
                        alt={scenario.beforeLabel}
                        style={{ objectFit: "cover", width: "100%", height: "100%" }}
                      />
                      <div className="absolute top-4 left-4 bg-zinc-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-zinc-700/80 text-xs font-bold text-zinc-100 flex items-center gap-1.5 shadow-lg">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                        <span>{scenario.beforeLabel}</span>
                      </div>
                    </div>
                  }
                  itemTwo={
                    <div className="relative w-full h-[360px] md:h-[440px]">
                      <ReactCompareSliderImage
                        src={scenario.afterImg}
                        alt={scenario.afterLabel}
                        style={{ objectFit: "cover", width: "100%", height: "100%" }}
                      />
                      <div className="absolute top-4 right-4 bg-zinc-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-emerald-500/50 text-xs font-bold text-emerald-300 flex items-center gap-1.5 shadow-lg">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        <span>{scenario.afterLabel}</span>
                      </div>
                    </div>
                  }
                  className="w-full h-[360px] md:h-[440px]"
                />
              ) : (
                <div className="relative w-full h-[360px] md:h-[440px] bg-slate-200 dark:bg-zinc-950">
                  <img
                    src={scenario.beforeImg}
                    alt={scenario.beforeLabel}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4 bg-zinc-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-zinc-700/80 text-xs font-bold text-zinc-100 flex items-center gap-1.5 shadow-lg">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    <span>{scenario.beforeLabel}</span>
                  </div>
                </div>
              )}

              {/* Slider Guide Bottom Bar */}
              <div className="absolute bottom-3 inset-x-4 pointer-events-none flex justify-between items-center text-[11px] text-zinc-300 bg-zinc-950/70 backdrop-blur-md px-3 py-1.5 rounded-xl border border-zinc-800">
                <span>◀ Geser ke Kiri</span>
                <span className="font-semibold text-emerald-400">
                  Interaktif Perbandingan Satelit
                </span>
                <span>Geser ke Kanan ▶</span>
              </div>
            </div>
          </div>

          {/* Details & Case Study Stats (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                <MapPin className="w-3.5 h-3.5" />
                <span>{scenario.location}</span>
                <span className="text-slate-400 dark:text-zinc-600">&bull;</span>
                <span className="text-slate-500 dark:text-zinc-400">{scenario.coords}</span>
              </div>

              <h3 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white leading-tight">
                {scenario.title}
              </h3>

              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400 pt-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500" />
                <span>{scenario.period}</span>
              </div>
            </div>

            <p className="text-xs md:text-sm text-slate-700 dark:text-zinc-300 leading-relaxed bg-slate-50 dark:bg-zinc-950/60 p-4 rounded-2xl border border-slate-200 dark:border-zinc-800/80">
              {scenario.description}
            </p>

            {/* Metrics Chips */}
            <div className="grid grid-cols-3 gap-2.5">
              {scenario.stats.map((st, i) => (
                <div
                  key={i}
                  className="bg-slate-50 dark:bg-zinc-950/70 p-3 rounded-xl border border-slate-200 dark:border-zinc-800 space-y-1 text-center"
                >
                  <span className="text-[10px] text-slate-500 dark:text-zinc-400 block truncate">
                    {st.label}
                  </span>
                  <span
                    className={`text-sm md:text-base font-black ${
                      st.trend === "up" ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {st.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Action Call — flat tritone, no gradient */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <button
                onClick={() => onOpenVolunteer && onOpenVolunteer(scenario.title)}
                className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs md:text-sm transition-all shadow-sm"
              >
                <TreePine className="w-4 h-4" />
                <span>Daftar Aksi Pemulihan Wilayah Ini</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
