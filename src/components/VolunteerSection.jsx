"use client";

import { TreePine, MapPin, Flame, Heart, Info } from "lucide-react";
import { TREE_SPECIES_CATALOG } from "@/data/mockData";
import DonationLeaderboard from "./DonationLeaderboard";
import { CountUpNumber, InteractiveCard } from "./MotionPrimitives";

const NON_PROVINCE_FALLBACKS = new Set(["indonesia", "sumatera"]);

export default function VolunteerSection({
  onOpenVolunteerForm,
  onOpenDonationForm,
  priorityRegions = [],
}) {
  const visibleRegions = priorityRegions.filter(
    (r) =>
      r?.province &&
      !NON_PROVINCE_FALLBACKS.has(r.province.trim().toLowerCase())
  );
  const hasRegions = visibleRegions.length > 0;

  return (
    <section id="reboisasi-section" className="space-y-14">
      {/* SECTION 1: WILAYAH PRIORITAS + DONASI PER DAERAH */}
      <div className="space-y-6">
        <div className="border-b border-black dark:border-[#434039] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em]">
              Wilayah Prioritas Pemulihan
            </h2>
            <p className="font-serif text-base text-[#4a4740] dark:text-[#c6c0b4]">
              Urutan otomatis berdasarkan konsentrasi titik panas terbanyak. Donasi
              diarahkan ke provinsi pilihan Anda.
            </p>
          </div>
        </div>

        {hasRegions ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleRegions.map((r, idx) => {
              const tabColor =
                idx === 0
                  ? "bg-[#ff2f22] text-white"
                  : idx <= 2
                  ? "bg-[#f6ef73] text-black"
                  : "bg-[#8dd1d3] text-black";
              return (
                <InteractiveCard
                  key={r.province}
                  delay={idx * 0.05}
                  className="wn-card flex flex-col justify-between"
                >
                  <div className="border-b border-black dark:border-[#434039] flex items-stretch justify-between gap-2">
                    <div className="px-5 py-3 flex items-center gap-2 min-w-0">
                      <MapPin className="w-4 h-4 text-[#1b6523] dark:text-[#5cb55d] flex-shrink-0" />
                      <h3 className="text-lg font-bold truncate">{r.province}</h3>
                    </div>
                    <div
                      className={`px-3.5 py-2 border-l border-black dark:border-[#434039] rounded-tl-[18px] text-[10px] font-bold uppercase tracking-[0.05em] flex items-center flex-shrink-0 ${tabColor}`}
                    >
                      {idx === 0 ? "Paling Rawan" : `Prioritas #${idx + 1}`}
                    </div>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="flex items-baseline gap-2">
                      <Flame className="w-5 h-5 text-[#ff2f22] flex-shrink-0 self-center" />
                      <CountUpNumber
                        value={r.count}
                        className="font-mono text-3xl sm:text-4xl font-bold tabular-nums"
                      />
                      <span className="font-serif text-xs text-[#4a4740] dark:text-[#c6c0b4]">
                        titik panas
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenDonationForm && onOpenDonationForm(r.province)
                        }
                        className="wn-btn text-xs uppercase px-3.5"
                      >
                        <Heart className="w-3.5 h-3.5" />
                        <span>Donasi</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenVolunteerForm &&
                          onOpenVolunteerForm(`Aksi pemulihan wilayah ${r.province}`)
                        }
                        className="wn-btn-paper text-xs uppercase px-3.5"
                      >
                        <TreePine className="w-3.5 h-3.5 text-[#1b6523] dark:text-[#5cb55d]" />
                        <span>Relawan</span>
                      </button>
                    </div>
                  </div>
                </InteractiveCard>
              );
            })}
          </div>
        ) : (
          <div className="wn-card p-10 text-center space-y-2">
            <Flame className="w-8 h-8 text-[#4a4740] dark:text-[#c6c0b4] mx-auto" />
            <p className="font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4]">
              Memuat data titik panas dari NASA FIRMS...
            </p>
          </div>
        )}
      </div>

      {/* SECTION 2: REFERENSI BIBIT ENDEMIK (INFO; JENIS DITENTUKAN ADMIN) */}
      <div id="adopsi-section" className="space-y-7">
        <div className="text-center space-y-1.5 py-1">
          <span className="font-serif text-base uppercase tracking-[0.08em] text-[#1b6523] dark:text-[#5cb55d] block">
            !! Referensi Bibit Endemik !!
          </span>
          <h3 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em]">
            Bibit yang Dipakai untuk Restorasi
          </h3>
          <div className="max-w-2xl mx-auto flex items-start justify-center gap-2 text-left">
            <Info className="w-4 h-4 text-[#1b6523] dark:text-[#5cb55d] flex-shrink-0 mt-0.5" />
            <p className="font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4]">
              Jenis bibit untuk tiap provinsi ditentukan Garda Hutan sesuai kondisi
              lahan di lokasi, sehingga Anda tidak perlu memilih spesies saat berdonasi.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {TREE_SPECIES_CATALOG.map((sp, i) => {
            const tabColors = [
              "bg-[#8cd08c] text-black",
              "bg-[#f6ef73] text-black",
              "bg-[#8dd1d3] text-black",
              "bg-[#f3d8ec] text-black",
              "bg-[#5cb55d] text-black",
            ];
            return (
              <InteractiveCard
                key={sp.id}
                delay={i * 0.05}
                className="wn-card"
              >
                <div className="border-b border-black dark:border-[#434039] flex items-stretch justify-between gap-2">
                  <div className="px-5 py-3 flex items-center gap-2 min-w-0">
                    <TreePine className="w-4 h-4 text-[#1b6523] dark:text-[#5cb55d] flex-shrink-0" />
                    <h4 className="text-base font-bold truncate">{sp.name}</h4>
                  </div>
                  <div
                    className={`px-3 py-2 border-l border-black dark:border-[#434039] rounded-tl-[18px] text-[10px] font-bold uppercase tracking-[0.04em] flex items-center flex-shrink-0 ${
                      tabColors[i % tabColors.length]
                    }`}
                  >
                    {sp.badge}
                  </div>
                </div>

                <div className="p-5">
                  <dl className="divide-y divide-black/25 dark:divide-[#434039] text-xs">
                    <div className="pb-2 flex items-center justify-between gap-3">
                      <dt className="font-bold uppercase tracking-wider text-[10px] text-[#4a4740] dark:text-[#c6c0b4]">
                        Tipe Habitat
                      </dt>
                      <dd className="font-serif text-right">{sp.habitat}</dd>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-3">
                      <dt className="font-bold uppercase tracking-wider text-[10px] text-[#4a4740] dark:text-[#c6c0b4]">
                        Serapan
                      </dt>
                      <dd className="font-semibold text-[#1b6523] dark:text-[#5cb55d] text-right">
                        {sp.carbonAbsorption}
                      </dd>
                    </div>
                    <div className="pt-2 flex items-center justify-between gap-3">
                      <dt className="font-bold uppercase tracking-wider text-[10px] text-[#4a4740] dark:text-[#c6c0b4]">
                        Fungsi
                      </dt>
                      <dd className="font-serif text-right">{sp.idealFor}</dd>
                    </div>
                  </dl>
                </div>
              </InteractiveCard>
            );
          })}
        </div>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => onOpenDonationForm && onOpenDonationForm("AUTO")}
            className="wn-btn text-xs uppercase"
          >
            <Heart className="w-4 h-4" />
            <span>Donasi Sekarang</span>
          </button>
        </div>
      </div>

      {/* SECTION 3: LEADERBOARD DONASI BIBIT */}
      <DonationLeaderboard />
    </section>
  );
}
