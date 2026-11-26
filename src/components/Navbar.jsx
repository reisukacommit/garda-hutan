"use client";

import { useState, useSyncExternalStore } from "react";
import {
  Flame,
  TreePine,
  ShieldAlert,
  Compass,
  Menu,
  X,
  Sun,
  Moon,
  UserPlus,
  CloudSun,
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
    () => true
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
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/85 dark:bg-[#090d12]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-zinc-800/80 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">
          {/* Brand */}
          <div
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2.5 cursor-pointer select-none group"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/25 group-hover:shadow-lg group-hover:shadow-emerald-600/35 transition-all">
              <Flame className="w-5 h-5 text-white fill-white" />
            </div>
            <div>
              <span className="font-black text-base sm:text-lg tracking-tight text-slate-900 dark:text-white">
                GARDA HUTAN
              </span>
              <p className="text-[10px] text-slate-500 dark:text-zinc-400 font-medium tracking-wide hidden sm:block">
                Pemantauan &amp; Restorasi Hutan Indonesia
              </p>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1">
            <button
              onClick={() => scrollTo("telemetry-section")}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800/80 transition-all"
            >
              <CloudSun className="w-4 h-4 text-sky-500" />
              <span>Cuaca &amp; AQI</span>
            </button>
            <button
              onClick={() => scrollTo("map-section")}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800/80 transition-all"
            >
              <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Peta Pantauan</span>
            </button>
            <button
              onClick={() => scrollTo("comparison-section")}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800/80 transition-all"
            >
              <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Komparasi</span>
            </button>
            <button
              onClick={() => scrollTo("volunteer-section")}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800/80 transition-all"
            >
              <TreePine className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Aksi Relawan</span>
            </button>
          </nav>

          {/* Action Buttons & Theme */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              aria-label="Toggle Theme"
              title={isDarkMode ? "Ganti ke Light Mode" : "Ganti ke Dark Mode"}
              className="p-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all"
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>

            <button
              onClick={onOpenReport}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-500 text-white transition-all shadow-sm hover:shadow-md"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Lapor Titik Api</span>
            </button>

            <button
              onClick={() => onOpenVolunteer && onOpenVolunteer()}
              className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-sm hover:shadow-md"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Gabung Relawan</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-[#0d121a] border-t border-slate-200 dark:border-zinc-800 px-4 py-4 space-y-3 text-sm shadow-lg">
          <div className="flex flex-col gap-1.5 font-medium">
            <button
              onClick={() => scrollTo("telemetry-section")}
              className="text-left py-2.5 px-3 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-xl transition-colors flex items-center gap-2"
            >
              <CloudSun className="w-4 h-4 text-sky-500" />
              <span>Cuaca &amp; Kualitas Udara</span>
            </button>
            <button
              onClick={() => scrollTo("map-section")}
              className="text-left py-2.5 px-3 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-xl transition-colors flex items-center gap-2"
            >
              <Compass className="w-4 h-4 text-emerald-500" />
              <span>Peta Pantauan &amp; Heatmap ({hotspotsCount})</span>
            </button>
            <button
              onClick={() => scrollTo("comparison-section")}
              className="text-left py-2.5 px-3 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-xl transition-colors flex items-center gap-2"
            >
              <ShieldAlert className="w-4 h-4 text-amber-500" />
              <span>Komparasi Kerusakan vs Pemulihan</span>
            </button>
            <button
              onClick={() => scrollTo("volunteer-section")}
              className="text-left py-2.5 px-3 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-xl transition-colors flex items-center gap-2"
            >
              <TreePine className="w-4 h-4 text-emerald-500" />
              <span>Wilayah Prioritas &amp; Relawan</span>
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenChat();
              }}
              className="text-left py-2.5 px-3 bg-emerald-600 text-white rounded-xl transition-colors font-semibold"
            >
              Tanya GardaBot AI
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-zinc-800">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenReport();
              }}
              className="py-2.5 bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/60 rounded-xl font-bold text-xs hover:bg-red-100 dark:hover:bg-red-900/60"
            >
              Lapor Titik Api
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenVolunteer && onOpenVolunteer();
              }}
              className="py-2.5 bg-emerald-600 text-white rounded-xl font-bold text-xs hover:bg-emerald-500"
            >
              Gabung Relawan
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
