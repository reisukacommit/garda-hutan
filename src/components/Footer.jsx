"use client";

import { Phone, ArrowUp } from "lucide-react";

export default function Footer({ onOpenReport, onOpenVolunteer }) {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="bg-[#f7f5ee] dark:bg-[#181818] border-t border-black dark:border-[#434039] text-black dark:text-[#f7f5ee] transition-colors">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div className="p-6 sm:p-10 border-b border-black dark:border-[#434039] flex flex-wrap items-center justify-between gap-4">
            <div className="font-sans font-extrabold text-3xl sm:text-5xl tracking-[-0.045em] uppercase text-[#1b6523] dark:text-[#5cb55d] leading-none">
              GARDA HUTAN
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-black dark:border-[#434039] bg-[#8cd08c] dark:bg-[#2c5e2d] text-black dark:text-[#f7f5ee] text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-black dark:bg-[#5cb55d] animate-pulse" />
              <span>API Publik Real-Time</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 flex-1">
            <div className="p-6 sm:p-8 border-b sm:border-b-0 sm:border-r border-black dark:border-[#434039] flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#4a4740] dark:text-[#c6c0b4] block">
                  GH V1.0 &bull; DATA TERBUKA
                </span>
                <p className="font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4]">
                  NASA FIRMS VIIRS &bull; Open-Meteo &bull; Esri World Imagery
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenVolunteer && onOpenVolunteer()}
                  className="wn-btn text-xs uppercase"
                >
                  Daftar Relawan
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
              <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-base sm:text-lg font-semibold">
                <button
                  type="button"
                  onClick={() => scrollTo("telemetry-section")}
                  className="text-left hover:text-[#1b6523] dark:hover:text-[#5cb55d] transition-colors cursor-pointer"
                >
                  Telemetri
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo("map-section")}
                  className="text-left hover:text-[#1b6523] dark:hover:text-[#5cb55d] transition-colors cursor-pointer"
                >
                  Peta Api
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo("comparison-section")}
                  className="text-left hover:text-[#1b6523] dark:hover:text-[#5cb55d] transition-colors cursor-pointer"
                >
                  Komparasi
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo("volunteer-section")}
                  className="text-left hover:text-[#1b6523] dark:hover:text-[#5cb55d] transition-colors cursor-pointer"
                >
                  Prioritas
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo("adopsi-section")}
                  className="text-left hover:text-[#1b6523] dark:hover:text-[#5cb55d] transition-colors cursor-pointer"
                >
                  Bibit Pohon
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo("leaderboard-donasi")}
                  className="text-left hover:text-[#1b6523] dark:hover:text-[#5cb55d] transition-colors cursor-pointer"
                >
                  Donasi
                </button>
              </div>

              <div className="pt-3 border-t border-black/20 dark:border-[#434039] flex items-center justify-between text-xs text-[#4a4740] dark:text-[#c6c0b4]">
                <span>&copy; 2026 Garda Hutan</span>
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  className="inline-flex items-center gap-1 font-semibold text-black dark:text-[#f7f5ee] hover:text-[#1b6523] dark:hover:text-[#5cb55d] cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                  <span>Ke Atas</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-black dark:border-[#434039] p-6 sm:p-8 pb-0 flex flex-col justify-between bg-[#ebe5de]/50 dark:bg-[#141413]">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.06em] text-[#b31b12] dark:text-[#ff6b61]">
              <Phone className="w-4 h-4" />
              <span>Hotline Darurat</span>
            </div>

            <div className="border border-black dark:border-[#434039] rounded-[16px] bg-[#f7f5ee] dark:bg-[#181818] divide-y divide-black dark:divide-[#434039] overflow-hidden">
              <div className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="font-serif text-[#4a4740] dark:text-[#c6c0b4]">Manggala Agni KLHK</span>
                <span className="font-mono font-bold tabular-nums">0811-9659-111</span>
              </div>
              <div className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="font-serif text-[#4a4740] dark:text-[#c6c0b4]">Pusdalops BNPB</span>
                <span className="font-mono font-bold tabular-nums">117 / (021) 29827793</span>
              </div>
              <div className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="font-serif text-[#4a4740] dark:text-[#c6c0b4]">Pemadam Kebakaran</span>
                <span className="font-mono font-bold text-[#b31b12] dark:text-[#ff6b61] tabular-nums">113</span>
              </div>
            </div>
          </div>

          <div className="pt-6 flex justify-end">
            <button
              type="button"
              onClick={() => onOpenReport && onOpenReport()}
              className="px-7 py-3.5 rounded-t-[20px] rounded-b-none border border-b-0 border-black dark:border-[#434039] bg-[#f3d8ec] dark:bg-[#5b3b52] hover:bg-[#5cb55d] dark:hover:bg-[#5cb55d] hover:text-black text-black dark:text-[#f7f5ee] font-semibold uppercase tracking-[0.05em] text-sm transition-colors cursor-pointer min-h-[48px]"
            >
              Kirim Laporan Darurat
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
