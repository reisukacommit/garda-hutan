"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Navbar from "@/components/Navbar";
import AiSummaryCard from "@/components/AiSummaryCard";
import StatsOverview from "@/components/StatsOverview";
import TelemetryPanel from "@/components/TelemetryPanel";
import IndonesiaMap from "@/components/IndonesiaMap";
import DeforestationComparison from "@/components/DeforestationComparison";
import VolunteerSection from "@/components/VolunteerSection";
import VolunteerModal from "@/components/VolunteerModal";
import ReportModal from "@/components/ReportModal";
import AiChatbot from "@/components/AiChatbot";
import Footer from "@/components/Footer";

import { Compass, UserPlus } from "lucide-react";

export default function Home() {
  const [hotspots, setHotspots] = useState([]);
  const [hotspotsCount, setHotspotsCount] = useState(null);
  const [hotspotMetrics, setHotspotMetrics] = useState(null);
  const [priorityRegions, setPriorityRegions] = useState([]);
  const [isLoadingHotspots, setIsLoadingHotspots] = useState(true);

  const [telemetryData, setTelemetryData] = useState(null);
  const [isLoadingTelemetry, setIsLoadingTelemetry] = useState(true);

  const [mapTargetCoord] = useState(null);

  // Modals state
  const [volunteerModalOpen, setVolunteerModalOpen] = useState(false);
  const [volunteerPrefilledLocation, setVolunteerPrefilledLocation] = useState("");
  const [adoptedTree, setAdoptedTree] = useState(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [chatBotOpen, setChatBotOpen] = useState(false);

  // Fetch real NASA FIRMS hotspots
  useEffect(() => {
    async function loadLiveHotspots() {
      setIsLoadingHotspots(true);
      try {
        const res = await fetch("/api/hotspots");
        if (res.ok) {
          const json = await res.json();
          setHotspots(json.data || []);
          setHotspotsCount(json.count ?? (json.data ? json.data.length : 0));
          setHotspotMetrics(json.metrics || null);
          setPriorityRegions((json.provinceBreakdown || []).slice(0, 6));
        }
      } catch (err) {
        console.error("Garda Hutan hotspots fetch error:", err);
      } finally {
        setIsLoadingHotspots(false);
      }
    }

    loadLiveHotspots();
  }, []);

  // Fetch real Open-Meteo weather & air quality telemetry
  const loadLiveTelemetry = useCallback(async () => {
    try {
      const res = await fetch("/api/telemetry");
      if (res.ok) {
        const json = await res.json();
        setTelemetryData(json);
      }
    } catch (err) {
      console.error("Garda Hutan telemetry fetch error:", err);
    } finally {
      setIsLoadingTelemetry(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/telemetry");
        if (res.ok && active) {
          const json = await res.json();
          setTelemetryData(json);
        }
      } catch (err) {
        console.error("Garda Hutan telemetry fetch error:", err);
      } finally {
        if (active) setIsLoadingTelemetry(false);
      }
    })();
    const timer = setInterval(loadLiveTelemetry, 10 * 60 * 1000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [loadLiveTelemetry]);

  const weatherSummary = useMemo(() => {
    const stations = telemetryData?.stations?.filter((s) => s.status === "ONLINE") || [];
    if (stations.length === 0) return null;

    const temps = stations.map((s) => s.temp).filter((t) => t != null);
    const avgTemp = temps.length
      ? (temps.reduce((acc, t) => acc + t, 0) / temps.length).toFixed(1)
      : null;

    const aqiStations = stations.filter((s) => s.usAqi != null);
    const maxAqiStation = aqiStations.length
      ? aqiStations.reduce((max, s) => (s.usAqi > max.usAqi ? s : max), aqiStations[0])
      : null;

    const highRiskCount = stations.filter(
      (s) => s.fireRisk === "TINGGI" || s.fireRisk === "EKSTREM"
    ).length;

    return { avgTemp, maxAqiStation, highRiskCount };
  }, [telemetryData]);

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

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#090d12] text-slate-900 dark:text-slate-100 font-sans selection:bg-emerald-600 selection:text-white transition-colors duration-150">
      {/* NAVBAR */}
      <Navbar
        onOpenReport={() => setReportModalOpen(true)}
        onOpenVolunteer={handleOpenVolunteer}
        onOpenChat={() => setChatBotOpen(true)}
        hotspotsCount={hotspotsCount ?? 0}
      />

      {/* HERO SECTION */}
      <section
        id="hero-section"
        className="relative overflow-hidden bg-gradient-to-b from-emerald-50/70 via-slate-50 to-slate-50 dark:from-emerald-950/20 dark:via-[#090d12] dark:to-[#090d12] border-b border-slate-200/70 dark:border-zinc-800/60"
      >
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 sm:pt-28 sm:pb-16 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/80 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800/70 text-xs font-semibold text-emerald-800 dark:text-emerald-300 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Pantauan Satelit &amp; Cuaca Real-Time</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight max-w-4xl mx-auto">
            Pantau Kebakaran Hutan &amp;{" "}
            <span className="text-emerald-600 dark:text-emerald-400">
              Pulihkan Hutan Kita
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed">
            Pantau kondisi hutan Indonesia, titik api, cuaca &amp; kualitas udara, serta aksi relawan reboisasi secara real-time.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="#map-section"
              className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all shadow-md hover:shadow-lg flex items-center gap-2"
            >
              <Compass className="w-4 h-4" />
              <span>Buka Peta &amp; Heatmap</span>
            </a>
            <button
              onClick={() => handleOpenVolunteer()}
              className="px-6 py-3 rounded-xl bg-white dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 border border-slate-300 dark:border-zinc-700 text-slate-800 dark:text-zinc-100 font-semibold text-sm transition-all flex items-center gap-2 shadow-sm"
            >
              <UserPlus className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Daftar Relawan Reboisasi</span>
            </button>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT CONTAINER (Consistent padding & max-width across all sections) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14 sm:space-y-20">
        {/* AI SUMMARY & 3 REAL-TIME KPI STATS */}
        <div className="space-y-5">
          <AiSummaryCard />
          <StatsOverview
            hotspotsCount={hotspotsCount}
            criticalFires={hotspotMetrics?.criticalFires ?? null}
            peakFrpMw={hotspotMetrics?.peakFrpMw ?? null}
            topProvince={priorityRegions[0] || null}
            weatherSummary={weatherSummary}
            isLoading={isLoadingHotspots}
          />
        </div>

        {/* REAL-TIME WEATHER & AIR QUALITY TELEMETRY */}
        <TelemetryPanel
          externalData={telemetryData}
          externalLoading={isLoadingTelemetry}
          onExternalRefresh={loadLiveTelemetry}
        />

        {/* THE INTERACTIVE MAP SECTION */}
        <section id="map-section" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 dark:border-zinc-800/80 pb-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1">
                <Compass className="w-4 h-4" />
                <span>Peta Interaktif Spasial Indonesia</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Peta Titik Api &amp; Sebaran Panas Real-Time
              </h2>
            </div>
            <span className="text-xs text-slate-500 dark:text-zinc-400">
              *Klik penanda api untuk melihat detail dan mengirim bantuan pemulihan
            </span>
          </div>

          <IndonesiaMap
            hotspots={hotspots}
            selectedTarget={mapTargetCoord}
            onOpenVolunteerDispatch={handleOpenVolunteer}
          />
        </section>

        {/* REAL BEFORE & AFTER COMPARISON SLIDER */}
        <section id="comparison-section">
          <DeforestationComparison onOpenVolunteer={handleOpenVolunteer} />
        </section>

        {/* REBOISASI & VOLUNTEER SECTION */}
        <section id="volunteer-section">
          <VolunteerSection
            onOpenVolunteerForm={handleOpenVolunteer}
            onOpenAdoptModal={handleOpenAdopt}
            priorityRegions={priorityRegions}
            hotspotsCount={hotspotsCount ?? 0}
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
        liveHotspotsCount={hotspotsCount ?? 0}
      />

      {/* MODALS */}
      <VolunteerModal
        isOpen={volunteerModalOpen}
        onClose={() => setVolunteerModalOpen(false)}
        prefilledLocation={volunteerPrefilledLocation}
        adoptedTree={adoptedTree}
      />

      <ReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
      />
    </div>
  );
}
