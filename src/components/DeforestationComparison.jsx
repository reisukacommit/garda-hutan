"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { ReactCompareSlider, ReactCompareSliderImage } from "react-compare-slider";
import { TreePine, MapPin, Camera } from "lucide-react";

const COMPARISON_SCENARIOS = [
  {
    id: "sebangau",
    tabLabel: "Sebangau (Kalteng)",
    title: "Kebakaran Gambut vs TN Sebangau",
    location: "Kalimantan Tengah",
    coords: "2.35° S, 113.82° E",
    beforeLabel: "Kebakaran Gambut",
    afterLabel: "TN Sebangau Terjaga",
    beforeImg: "/images/comparison/sebangau-before.jpg",
    afterImg: "/images/comparison/sebangau-after.jpg",
    photoSource: "Wikimedia Commons — Kalimantan & TN Sebangau",
    impactSummary:
      "Gambut kering memicu kebakaran berulang; sekat kanal dan revegetasi menjaga muka air tetap basah.",
    facts: [
      { label: "Ekosistem", value: "Gambut Dalam KHG" },
      { label: "Ancaman", value: "Kanal Kering & Api" },
      { label: "Solusi", value: "Sekat Kanal & Jelutung" },
      { label: "Satwa", value: "Orangutan Kalimantan" },
    ],
  },
  {
    id: "tessonilo",
    tabLabel: "Riau (Sumatera)",
    title: "Hutan Hujan vs Ekspansi Sawit",
    location: "Riau",
    coords: "0.15° N, 101.62° E",
    beforeLabel: "Hutan Hujan Sumatera",
    afterLabel: "Ekspansi Lahan Sawit",
    beforeImg: "/images/comparison/riau-before.jpg",
    afterImg: "/images/comparison/riau-after.jpg",
    photoSource: "Wikimedia Commons — Sumatera & Riau",
    impactSummary:
      "Konversi monokultur memutus koridor jelajah gajah dan harimau sumatera serta merusak kanopi primer.",
    facts: [
      { label: "Ekosistem", value: "Hutan Dataran Rendah" },
      { label: "Ancaman", value: "Perambahan Ilegal" },
      { label: "Dampak", value: "Fragmentasi Habitat" },
      { label: "Satwa", value: "Gajah & Harimau" },
    ],
  },
  {
    id: "papua",
    tabLabel: "Papua & Borneo",
    title: "Hutan Primer vs Lahan Terbuka",
    location: "Papua & Kalimantan",
    coords: "4.67° S, 137.93° E",
    beforeLabel: "Hutan Primer TN Lorentz",
    afterLabel: "Pembukaan Lahan Terbuka",
    beforeImg: "/images/comparison/papua-before.jpg",
    afterImg: "/images/comparison/papua-after.jpg",
    photoSource: "Wikimedia Commons — TN Lorentz Papua",
    impactSummary:
      "Kliring hutan primer melepas cadangan karbon ribuan tahun dan memicu erosi serta banjir bandang.",
    facts: [
      { label: "Ekosistem", value: "Hutan Hujan Primer" },
      { label: "Ancaman", value: "Tambang & Kliring" },
      { label: "Dampak", value: "Emisi Karbon Tinggi" },
      { label: "Prioritas", value: "Proteksi Hutan Adat" },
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
      {/* Header + Animated Tab Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-black dark:border-[#434039] pb-4">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em]">
            Komparasi Kerusakan vs Kelestarian
          </h2>
          <p className="font-serif text-base text-[#4a4740] dark:text-[#c6c0b4]">
            Geser pemisah foto untuk melihat perbandingan kondisi lapangan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
          {COMPARISON_SCENARIOS.map((s) => {
            const active = activeScenarioId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveScenarioId(s.id)}
                className="relative min-h-[44px] px-4 rounded-[13px] border border-black dark:border-[#434039] text-xs font-semibold transition-colors cursor-pointer overflow-hidden bg-[#f7f5ee] dark:bg-[#181818] text-black dark:text-[#f7f5ee] hover:bg-[#8dd1d3] hover:text-black"
              >
                {active && (
                  <motion.span
                    layoutId="comparisonTabActive"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute inset-0 bg-[#5cb55d] z-0"
                  />
                )}
                <span className={`relative z-10 ${active ? "text-black font-bold" : ""}`}>
                  {s.tabLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Editorial Card */}
      <div className="wn-card">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 7 cols: Compare Slider */}
          <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-black dark:border-[#434039] flex flex-col justify-between bg-[#ebe5de] dark:bg-[#141413]">
            <div className="relative overflow-hidden">
              {isMounted ? (
                <ReactCompareSlider
                  key={scenario.id}
                  itemOne={
                    <div className="relative w-full h-[300px] sm:h-[400px]">
                      <ReactCompareSliderImage
                        src={scenario.beforeImg}
                        alt={scenario.beforeLabel}
                        style={{ objectFit: "cover", width: "100%", height: "100%" }}
                      />
                      <div className="absolute top-3 left-3 bg-[#ff2f22] text-white px-3 py-1 rounded-full border border-black text-[11px] font-bold max-w-[80%] truncate">
                        {scenario.beforeLabel}
                      </div>
                    </div>
                  }
                  itemTwo={
                    <div className="relative w-full h-[300px] sm:h-[400px]">
                      <ReactCompareSliderImage
                        src={scenario.afterImg}
                        alt={scenario.afterLabel}
                        style={{ objectFit: "cover", width: "100%", height: "100%" }}
                      />
                      <div className="absolute top-3 right-3 bg-[#8cd08c] text-black px-3 py-1 rounded-full border border-black text-[11px] font-bold max-w-[80%] truncate">
                        {scenario.afterLabel}
                      </div>
                    </div>
                  }
                  className="w-full h-[300px] sm:h-[400px]"
                />
              ) : (
                <div className="relative w-full h-[300px] sm:h-[400px]">
                  <Image
                    src={scenario.beforeImg}
                    alt={scenario.beforeLabel}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                </div>
              )}
            </div>

            <div className="px-4 py-2.5 border-t border-black dark:border-[#434039] bg-[#f7f5ee] dark:bg-[#181818] flex flex-wrap items-center justify-between gap-2 text-xs text-[#4a4740] dark:text-[#c6c0b4]">
              <span className="inline-flex items-center gap-1.5 font-serif italic">
                <Camera className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{scenario.photoSource}</span>
              </span>
              <span className="font-mono text-[11px] uppercase font-semibold text-black dark:text-[#f7f5ee]">
                ◀ Geser ▶
              </span>
            </div>
          </div>

          {/* Right 5 cols: Concise Info & Animated Switch */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={scenario.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1b6523] dark:text-[#5cb55d]">
                  <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{scenario.location}</span>
                  <span className="text-[#4a4740] dark:text-[#c6c0b4]">&bull;</span>
                  <span className="font-mono text-[#4a4740] dark:text-[#c6c0b4]">{scenario.coords}</span>
                </div>

                <h3 className="text-2xl font-bold tracking-[-0.02em] leading-snug">
                  {scenario.title}
                </h3>

                <p className="font-serif text-[15px] text-[#2b2925] dark:text-[#d8d3c8] leading-relaxed">
                  {scenario.impactSummary}
                </p>

                <dl className="border-y border-black dark:border-[#434039] divide-y divide-black/25 dark:divide-[#434039] text-sm">
                  {scenario.facts.map((fact) => (
                    <div key={fact.label} className="py-2 flex items-center justify-between gap-4">
                      <dt className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#4a4740] dark:text-[#c6c0b4]">
                        {fact.label}
                      </dt>
                      <dd className="font-semibold text-right">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={() => onOpenVolunteer && onOpenVolunteer(scenario.location)}
              className="wn-btn w-full text-xs uppercase"
            >
              <TreePine className="w-4 h-4" />
              <span>Pulihkan Wilayah Ini</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
