"use client";

import { useState, useSyncExternalStore } from "react";
import {
  Flame,
  Sun,
  Moon,
  UserPlus,
  ArrowUpRight,
} from "lucide-react";

export default function Navbar({
  onOpenReport,
  onOpenVolunteer,
  onOpenChat,
  hotspotsCount = 0,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isDarkMode = useSyncExternalStore(
    (cb) => {
      window.addEventListener("garda_theme_change", cb);
      return () => window.removeEventListener("garda_theme_change", cb);
    },
    () => document.documentElement.classList.contains("dark"),
    () => false
  );

  const toggleTheme = () => {
    const nextDark = !isDarkMode;
    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("garda_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("garda_theme", "light");
    }
    window.dispatchEvent(new Event("garda_theme_change"));
  };

  const scrollTo = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#f7f5ee] dark:bg-[#181818] border-y border-black dark:border-[#434039] transition-colors duration-150">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Wordmark (WasteNot style) */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2.5 text-left cursor-pointer group min-h-[44px]"
          >
            <span className="font-sans font-extrabold text-xl sm:text-2xl tracking-[-0.04em] uppercase text-[#1b6523] dark:text-[#5cb55d] group-hover:text-black dark:group-hover:text-white transition-colors">
              GARDA HUTAN
            </span>
            <span className="hidden md:inline-block font-serif italic text-xs text-[#4a4740] dark:text-[#c6c0b4] border-l border-black dark:border-[#434039] pl-2.5">
              Pantauan &amp; Restorasi Terbuka
            </span>
          </button>

          {/* Desktop Nav Links */}
          <nav aria-label="Navigasi Utama" className="hidden lg:flex items-center gap-6">
            <button
              type="button"
              onClick={() => scrollTo("telemetry-section")}
              className="font-sans font-semibold text-[16px] text-black dark:text-[#f7f5ee] hover:text-[#1b6523] dark:hover:text-[#5cb55d] transition-colors min-h-[44px] px-1 cursor-pointer"
            >
              Telemetri
            </button>
            <button
              type="button"
              onClick={() => scrollTo("map-section")}
              className="font-sans font-semibold text-[16px] text-black dark:text-[#f7f5ee] hover:text-[#1b6523] dark:hover:text-[#5cb55d] transition-colors min-h-[44px] px-1 cursor-pointer"
            >
              Peta Pantauan
            </button>
            <button
              type="button"
              onClick={() => scrollTo("comparison-section")}
              className="font-sans font-semibold text-[16px] text-black dark:text-[#f7f5ee] hover:text-[#1b6523] dark:hover:text-[#5cb55d] transition-colors min-h-[44px] px-1 cursor-pointer"
            >
              Komparasi
            </button>
            <button
              type="button"
              onClick={() => scrollTo("volunteer-section")}
              className="font-sans font-semibold text-[16px] text-black dark:text-[#f7f5ee] hover:text-[#1b6523] dark:hover:text-[#5cb55d] transition-colors min-h-[44px] px-1 cursor-pointer"
            >
              Relawan
            </button>
          </nav>

          {/* Action Buttons & Theme */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Theme"
              title={isDarkMode ? "Ganti ke Mode Kertas Terang" : "Ganti ke Mode Gelap Hemat Daya"}
              className="w-11 h-11 rounded-[13px] border border-black dark:border-[#434039] bg-[#f7f5ee] dark:bg-[#141413] hover:bg-[#f6ef73] dark:hover:bg-[#2a2a27] text-black dark:text-[#f7f5ee] flex items-center justify-center transition-colors cursor-pointer"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-[#f6ef73]" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onOpenReport}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-[13px] border border-black dark:border-[#434039] bg-[#ff2f22] hover:bg-[#da5e50] text-white font-semibold text-xs uppercase tracking-[0.04em] transition-colors cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Lapor Titik Api</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenVolunteer && onOpenVolunteer()}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-[13px] border border-black dark:border-[#434039] bg-[#5cb55d] hover:bg-[#8dd1d3] text-black font-semibold text-xs uppercase tracking-[0.04em] transition-colors cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Gabung Relawan</span>
            </button>

            {/* WasteNot style two-dot mobile menu button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-11 h-11 rounded-[13px] border border-black dark:border-[#434039] bg-[#f7f5ee] dark:bg-[#141413] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <span className="font-bold text-base leading-none text-black dark:text-[#f7f5ee]">&times;</span>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-black dark:bg-[#f7f5ee]" />
                  <span className="w-2 h-2 rounded-full bg-black dark:bg-[#f7f5ee]" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer (WasteNot header__mobile style) */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#f7f5ee] dark:bg-[#181818] border-t border-black dark:border-[#434039]">
          <div className="divide-y divide-black dark:divide-[#434039]">
            <button
              type="button"
              onClick={() => scrollTo("telemetry-section")}
              className="w-full px-6 py-4 flex items-center justify-between text-2xl font-semibold text-[#1b6523] dark:text-[#5cb55d] hover:bg-[#efeadd] dark:hover:bg-[#222220] transition-colors text-left"
            >
              <span>Cuaca &amp; AQI</span>
              <ArrowUpRight className="w-5 h-5 text-black dark:text-[#f7f5ee]" />
            </button>
            <button
              type="button"
              onClick={() => scrollTo("map-section")}
              className="w-full px-6 py-4 flex items-center justify-between text-2xl font-semibold text-[#1b6523] dark:text-[#5cb55d] hover:bg-[#efeadd] dark:hover:bg-[#222220] transition-colors text-left"
            >
              <span>Peta Titik Api ({hotspotsCount})</span>
              <ArrowUpRight className="w-5 h-5 text-black dark:text-[#f7f5ee]" />
            </button>
            <button
              type="button"
              onClick={() => scrollTo("comparison-section")}
              className="w-full px-6 py-4 flex items-center justify-between text-2xl font-semibold text-[#1b6523] dark:text-[#5cb55d] hover:bg-[#efeadd] dark:hover:bg-[#222220] transition-colors text-left"
            >
              <span>Komparasi Hutan</span>
              <ArrowUpRight className="w-5 h-5 text-black dark:text-[#f7f5ee]" />
            </button>
            <button
              type="button"
              onClick={() => scrollTo("volunteer-section")}
              className="w-full px-6 py-4 flex items-center justify-between text-2xl font-semibold text-[#1b6523] dark:text-[#5cb55d] hover:bg-[#efeadd] dark:hover:bg-[#222220] transition-colors text-left"
            >
              <span>Wilayah &amp; Relawan</span>
              <ArrowUpRight className="w-5 h-5 text-black dark:text-[#f7f5ee]" />
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenChat && onOpenChat();
              }}
              className="w-full px-6 py-4 flex items-center justify-between text-2xl font-semibold text-black dark:text-[#f7f5ee] bg-[#8cd08c] dark:bg-[#2c5e2d] text-left"
            >
              <span>Tanya GardaBot AI</span>
              <ArrowUpRight className="w-5 h-5" />
            </button>
          </div>
          <div className="p-4 grid grid-cols-2 gap-3 border-t border-black dark:border-[#434039] bg-[#ebe5de] dark:bg-[#141413]">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenReport && onOpenReport();
              }}
              className="min-h-[44px] rounded-[13px] border border-black bg-[#ff2f22] text-white font-semibold text-xs uppercase tracking-wider"
            >
              Lapor Titik Api
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenVolunteer && onOpenVolunteer();
              }}
              className="min-h-[44px] rounded-[13px] border border-black bg-[#5cb55d] text-black font-semibold text-xs uppercase tracking-wider"
            >
              Gabung Relawan
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
