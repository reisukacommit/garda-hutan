"use client";

import { useState, useEffect } from "react";
import {
  Flame,
  TreePine,
  ShieldAlert,
  Bot,
  UserPlus,
  Compass,
  Menu,
  X,
  Sun,
  Moon,
} from "lucide-react";

export default function Navbar({
  onOpenReport,
  onOpenVolunteer,
  onOpenChat,
  hotspotsCount = 569,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setIsDarkMode(isDark);
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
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
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-[#080d14]/95 backdrop-blur-md border-b border-slate-200 dark:border-zinc-800 transition-colors duration-150">
      {/* CLEAN SOLID STATUS TICKER (TRITONE) */}
      <div className="bg-slate-100 dark:bg-[#0c1219] border-b border-slate-200 dark:border-zinc-800/80 py-1.5 px-4 text-xs transition-colors">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-700 dark:text-zinc-300">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            <span>
              Pantauan Hari Ini:{" "}
              <strong className="text-red-600 dark:text-red-400 font-bold">
                {hotspotsCount} titik api aktif
              </strong>{" "}
              (NASA Satelit) &bull;{" "}
              <strong className="text-emerald-700 dark:text-emerald-400 font-bold">
                86.320 Ha
              </strong>{" "}
              hutan berhasil direhabilitasi.
            </span>
          </div>

          <button
            onClick={onOpenChat}
            className="hidden md:flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-300 transition-colors font-semibold"
          >
            <Bot className="w-3.5 h-3.5" />
            <span>Tanya Asisten AI &rarr;</span>
          </button>
        </div>
      </div>

      {/* MAIN NAVBAR */}
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        {/* Brand */}
        <div
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-2.5 cursor-pointer select-none"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md">
            <TreePine className="w-5 h-5 text-white fill-white" />
          </div>
          <div>
            <span className="font-black text-base tracking-tight text-emerald-800 dark:text-emerald-400">
              GARDA HUTAN
            </span>
            <p className="text-[10px] text-slate-500 dark:text-zinc-400 -mt-0.5 font-medium">
              Monitoring Karhutla &amp; Restorasi Indonesia
            </p>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-700 dark:text-zinc-300">
          <button
            onClick={() => scrollTo("map-section")}
            className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
          >
            <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Peta Pemantauan</span>
          </button>
          <button
            onClick={() => scrollTo("comparison-section")}
            className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
          >
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            <span>Citra Deforestasi</span>
          </button>
          <button
            onClick={() => scrollTo("volunteer-section")}
            className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
          >
            <TreePine className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Aksi Reboisasi Relawan</span>
          </button>
          <button
            onClick={onOpenChat}
            className="text-emerald-700 dark:text-emerald-300 hover:text-emerald-600 transition-colors flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-300 dark:border-emerald-800/60"
          >
            <Bot className="w-4 h-4" />
            <span>GardaBot AI</span>
          </button>
        </nav>

        {/* Action Buttons & Theme Switcher */}
        <div className="hidden sm:flex items-center gap-2.5">
          {/* Light / Dark Mode Toggle */}
          <button
            onClick={toggleTheme}
            title={isDarkMode ? "Beralih ke Mode Terang" : "Beralih ke Mode Gelap"}
            aria-label="Toggle Theme"
            className="p-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 transition-colors"
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>

          <button
            onClick={onOpenReport}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 dark:bg-red-950/60 dark:hover:bg-red-900/80 dark:text-red-200 dark:border-red-800/60 transition-all"
          >
            <Flame className="w-3.5 h-3.5 text-red-600 dark:text-orange-400" />
            <span>Lapor Titik Api</span>
          </button>

          <button
            onClick={() => onOpenVolunteer()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-sm"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Gabung Relawan</span>
          </button>
        </div>

        {/* Mobile Toggle */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            onClick={toggleTheme}
            aria-label="Toggle Theme"
            className="p-2 rounded-lg bg-slate-100 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700"
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-slate-100 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 text-slate-800 dark:text-zinc-200"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-[#080d14] border-b border-slate-200 dark:border-zinc-800 p-4 space-y-3 text-sm">
          <div className="flex flex-col gap-2 font-medium">
            <button
              onClick={() => scrollTo("map-section")}
              className="text-left py-2 px-3 text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg"
            >
              🗺️ Peta Pemantauan &amp; Heatmap
            </button>
            <button
              onClick={() => scrollTo("comparison-section")}
              className="text-left py-2 px-3 text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg"
            >
              🚨 Citra Satelit Deforestasi
            </button>
            <button
              onClick={() => scrollTo("volunteer-section")}
              className="text-left py-2 px-3 text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg"
            >
              🌱 Aksi Reboisasi Relawan
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenChat();
              }}
              className="text-left py-2 px-3 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 rounded-lg border border-emerald-300 dark:border-emerald-800 font-semibold"
            >
              🤖 Tanya GardaBot AI
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-zinc-800">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenReport();
              }}
              className="py-2.5 bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-200 rounded-xl border border-red-200 dark:border-red-800 font-semibold text-xs"
            >
              Lapor Titik Api
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenVolunteer();
              }}
              className="py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs"
            >
              Gabung Relawan
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
