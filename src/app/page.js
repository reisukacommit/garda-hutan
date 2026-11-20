"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import StatsOverview from "@/components/StatsOverview";
import IndonesiaMap from "@/components/IndonesiaMap";
import DeforestationComparison from "@/components/DeforestationComparison";
import VolunteerSection from "@/components/VolunteerSection";
import VolunteerModal from "@/components/VolunteerModal";
import ReportModal from "@/components/ReportModal";
import AiChatbot from "@/components/AiChatbot";
import Footer from "@/components/Footer";

import {
  INITIAL_DEFORESTATION,
  INITIAL_REFORESTATION,
} from "@/data/mockData";

import {
  Compass,
  UserPlus,
  Flame,
  TreePine,
  Sparkles,
  ArrowRight,
} from "lucide-react";

export default function Home() {
  const [hotspots, setHotspots] = useState([]);
  const [hotspotsCount, setHotspotsCount] = useState(569);
  const [isLoading, setIsLoading] = useState(true);

  // Spasial Target untuk FlyTo
  const [mapTargetCoord, setMapTargetCoord] = useState(null);

  // Modals state
  const [volunteerModalOpen, setVolunteerModalOpen] = useState(false);
  const [volunteerPrefilledLocation, setVolunteerPrefilledLocation] = useState("");
  const [adoptedTree, setAdoptedTree] = useState(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [chatBotOpen, setChatBotOpen] = useState(false);

  // Real-time volunteer stats
  const [repairedAreaHa, setRepairedAreaHa] = useState(86320);
  const [treesPlanted, setTreesPlanted] = useState(2450800);
  const [volunteersCount, setVolunteersCount] = useState(14820);

  // FETCH REAL NASA FIRMS HOTSPOTS
  useEffect(() => {
    async function loadLiveData() {
      setIsLoading(true);
      try {
        const res = await fetch("/api/hotspots");
        if (res.ok) {
          const json = await res.json();
          if (json.data && json.data.length > 0) {
            setHotspots(json.data);
            setHotspotsCount(json.count || json.data.length);
          }
        }
      } catch (err) {
        console.error("Garda Hutan API fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    }

    loadLiveData();
  }, []);

  const handleOpenVolunteer = (loc = "") => {
    setAdoptedTree(null);
    setVolunteerPrefilledLocation(loc);
    setVolunteerModalOpen(true);
  };

  const handleOpenAdopt = (tree) => {
    setAdoptedTree(tree);
    setVolunteerPrefilledLocation(`Adopsi Bibit ${tree.name}`);
    setVolunteerModalOpen(true);
  };

  const handleVolunteerSuccess = () => {
    setVolunteersCount((v) => v + 1);
    setTreesPlanted((t) => t + 1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#080d14] text-slate-900 dark:text-zinc-100 font-sans selection:bg-emerald-600 selection:text-white transition-colors duration-150">
      {/* NAVBAR */}
      <Navbar
        onOpenReport={() => setReportModalOpen(true)}
        onOpenVolunteer={handleOpenVolunteer}
        onOpenChat={() => setChatBotOpen(true)}
        hotspotsCount={hotspotsCount}
      />

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* HERO SECTION: TRITONE, FLAT & MODERN */}
        <section className="text-center max-w-3xl mx-auto space-y-4 pt-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-500/30 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Pantauan Satelit NASA &amp; Restorasi Hutan Indonesia</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
            Pantau Kebakaran Hutan &amp;{" "}
            <span className="text-emerald-600 dark:text-emerald-400">
              Pulihkan Hutan Kita
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            Sistem pemantauan titik api real-time satelit NASA, deteksi penggundulan hutan, dan aksi nyata relawan untuk reboisasi penanaman pohon di seluruh Indonesia.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="#map-section"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm transition-all shadow-md flex items-center gap-1.5"
            >
              <Compass className="w-4 h-4" />
              <span>Buka Peta &amp; Heatmap</span>
            </a>

            <button
              onClick={() => handleOpenVolunteer()}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-800 dark:text-zinc-200 border border-slate-300 dark:border-zinc-700 font-semibold text-xs sm:text-sm transition-all flex items-center gap-1.5 shadow-sm"
            >
              <UserPlus className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Daftar Relawan Reboisasi</span>
            </button>
          </div>
        </section>

        {/* 3 CLEAN KPI STATS */}
        <StatsOverview
          hotspotsCount={hotspotsCount}
          repairedAreaHa={repairedAreaHa}
          plantedTrees={treesPlanted}
          volunteersCount={volunteersCount}
        />

        {/* THE INTERACTIVE MAP SECTION */}
        <section id="map-section" className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 dark:border-zinc-800/80 pb-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1">
                <Compass className="w-4 h-4" />
                <span>Peta Interaktif Spasial Indonesia</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Peta Titik Api &amp; Heatmap Karhutla Real-Time
              </h2>
            </div>
            <span className="text-xs text-slate-500 dark:text-zinc-400">
              *Klik penanda api untuk melihat detail dan mengirim bantuan pemulihan
            </span>
          </div>

          {/* Full Interactive Map */}
          <IndonesiaMap
            hotspots={hotspots}
            deforestation={INITIAL_DEFORESTATION}
            reforestation={INITIAL_REFORESTATION}
            selectedTarget={mapTargetCoord}
            onOpenVolunteerDispatch={handleOpenVolunteer}
          />
        </section>

        {/* SATELLITE COMPARISON (BEFORE & AFTER SLIDER) */}
        <section id="comparison-section">
          <DeforestationComparison onOpenVolunteer={handleOpenVolunteer} />
        </section>

        {/* REBOISASI & VOLUNTEER SECTION */}
        <section id="volunteer-section">
          <VolunteerSection
            onOpenVolunteerForm={handleOpenVolunteer}
            onOpenAdoptModal={handleOpenAdopt}
          />
        </section>
      </main>

      {/* FOOTER */}
      <Footer />

      {/* FRIENDLY GARDA BOT AI */}
      <AiChatbot
        isOpen={chatBotOpen}
        onToggle={() => setChatBotOpen(!chatBotOpen)}
        onClose={() => setChatBotOpen(false)}
        liveHotspotsCount={hotspotsCount}
      />

      {/* MODALS */}
      <VolunteerModal
        isOpen={volunteerModalOpen}
        onClose={() => setVolunteerModalOpen(false)}
        prefilledLocation={volunteerPrefilledLocation}
        adoptedTree={adoptedTree}
        onVolunteerSuccess={handleVolunteerSuccess}
      />

      <ReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
      />
    </div>
  );
}
