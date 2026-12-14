"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import Navbar from "@/components/Navbar";
import HeroFireCarousel from "@/components/HeroFireCarousel";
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
import {
  SplitTextReveal,
  ScrollProgressBar,
  SpinningSeal,
  MagneticWrap,
  MarqueeTicker,
} from "@/components/MotionPrimitives";

import { Compass, UserPlus, ChevronDown, Flame, HeartHandshake } from "lucide-react";

export default function Home() {
  const [hotspots, setHotspots] = useState([]);
  const [hotspotsCount, setHotspotsCount] = useState(null);
  const [hotspotMetrics, setHotspotMetrics] = useState(null);
  const [priorityRegions, setPriorityRegions] = useState([]);
  const [isLoadingHotspots, setIsLoadingHotspots] = useState(true);

  const [telemetryData, setTelemetryData] = useState(null);
  const [isLoadingTelemetry, setIsLoadingTelemetry] = useState(true);

  const [mapTargetCoord] = useState(null);
  const [activePopover, setActivePopover] = useState(null);
  const [heroSelectValue, setHeroSelectValue] = useState("");

  // Modals state
  const [volunteerModalOpen, setVolunteerModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("volunteer");
  const [modalPrefilledLocation, setModalPrefilledLocation] = useState("");
  const [modalProvince, setModalProvince] = useState("AUTO");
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

  const tickerItems = useMemo(() => {
    const items = [];
    if (hotspotsCount != null) {
      items.push(`${hotspotsCount.toLocaleString("id-ID")} Titik Panas Aktif (24 Jam)`);
    } else {
      items.push("NASA FIRMS VIIRS Live");
    }
    if (priorityRegions[0]) {
      items.push(`Tertinggi: ${priorityRegions[0].province} (${priorityRegions[0].count} titik)`);
    }
    if (weatherSummary?.avgTemp) {
      items.push(`Suhu Rata-Rata 8 Stasiun: ${weatherSummary.avgTemp}°C`);
    }
    if (weatherSummary?.maxAqiStation) {
      items.push(
        `US-AQI Puncak: ${weatherSummary.maxAqiStation.usAqi} (${weatherSummary.maxAqiStation.province})`
      );
    }
    items.push("Portal Data Terbuka & Aksi Reboisasi Indonesia");
    return items;
  }, [hotspotsCount, priorityRegions, weatherSummary]);

  const handleOpenVolunteer = (loc = "") => {
    setModalMode("volunteer");
    setModalPrefilledLocation(loc);
    setVolunteerModalOpen(true);
  };

  const handleOpenDonation = (province = "AUTO") => {
    setModalMode("donasi");
    setModalProvince(province || "AUTO");
    setVolunteerModalOpen(true);
  };

  const handleHeroJump = (value) => {
    setHeroSelectValue(value);
    if (!value) return;
    if (value === "__report__") {
      setReportModalOpen(true);
      return;
    }
    if (value === "__chat__") {
      setChatBotOpen(true);
      return;
    }
    if (value === "__donasi__") {
      handleOpenDonation("AUTO");
      return;
    }
    const el = document.getElementById(value);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#ebe5de] dark:bg-[#141413] text-black dark:text-[#f7f5ee] font-sans transition-colors duration-150">
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>

      {/* NAVBAR & SCROLL BAR */}
      <Navbar
        onOpenReport={() => setReportModalOpen(true)}
        onOpenChat={() => setChatBotOpen(true)}
        hotspotsCount={hotspotsCount ?? 0}
      />
      <ScrollProgressBar />

      {/* HERO SECTION */}
      <section
        id="hero-section"
        className="relative overflow-hidden border-b border-black dark:border-[#434039] pt-16 min-h-[560px] flex items-center justify-center bg-[#f7f5ee] dark:bg-[#181818]"
      >
        <HeroFireCarousel />

        {/* Rotating WasteNot-style Editorial Seal */}
        <div className="hidden md:block absolute top-24 right-8 z-10">
          <SpinningSeal />
        </div>

        <div className="relative z-10 max-w-4xl w-full mx-auto px-5 sm:px-8 py-14 sm:py-20 text-center space-y-5">
          <h1 className="text-4xl sm:text-6xl md:text-[72px] font-bold tracking-[-0.035em] leading-[0.98] text-[#1b6523] dark:text-[#5cb55d]">
            <SplitTextReveal text="Pantau Hutan. Pulihkan Negeri." />
          </h1>

          <p className="font-serif text-lg sm:text-2xl text-black dark:text-[#f7f5ee] max-w-xl mx-auto leading-relaxed">
            Portal terbuka titik panas satelit, kualitas udara, dan aksi reboisasi Indonesia.
          </p>

          {/* Hero Quick-Jump Dropdown */}
          <div className="max-w-[520px] mx-auto pt-1">
            <label htmlFor="hero-jump-select" className="sr-only">
              Pilih fitur atau bagian pantauan
            </label>
            <div className="relative">
              <select
                id="hero-jump-select"
                value={heroSelectValue}
                onChange={(e) => handleHeroJump(e.target.value)}
                className="w-full appearance-none min-h-[60px] px-5 pr-12 bg-[#f7f5ee] dark:bg-[#181818] border border-black dark:border-[#434039] rounded-[6px] text-base font-medium text-black dark:text-[#f7f5ee] cursor-pointer focus:outline-none hover:bg-[#efeadd] dark:hover:bg-[#222220] transition-colors"
              >
                <option value="">Lompat ke Pantauan atau Aksi...</option>
                <option value="map-section">Peta Titik Api &amp; Heatmap</option>
                <option value="telemetry-section">Cuaca &amp; US-AQI (8 Stasiun)</option>
                <option value="comparison-section">Komparasi Kerusakan Hutan</option>
                <option value="volunteer-section">Wilayah Prioritas Pemulihan</option>
                <option value="adopsi-section">Referensi Bibit Endemik</option>
                <option value="leaderboard-donasi">Leaderboard Donasi Bibit</option>
                <option value="__donasi__">Donasi Bibit untuk Provinsi</option>
                <option value="__report__">Lapor Kebakaran Darurat</option>
                <option value="__chat__">Tanya GardaBot AI</option>
              </select>
              <ChevronDown
                aria-hidden="true"
                className="w-5 h-5 text-black dark:text-[#f7f5ee] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <MagneticWrap>
              <a href="#map-section" className="wn-btn-paper text-xs sm:text-sm uppercase">
                <Compass className="w-4 h-4 text-[#1b6523] dark:text-[#5cb55d]" />
                <span>Buka Peta</span>
              </a>
            </MagneticWrap>
            <MagneticWrap>
              <button
                type="button"
                onClick={() => handleOpenDonation("AUTO")}
                className="wn-btn text-xs sm:text-sm uppercase"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>Donasi Bibit Provinsi</span>
              </button>
            </MagneticWrap>
            <MagneticWrap>
              <button
                type="button"
                onClick={() => handleOpenVolunteer()}
                className="wn-btn-paper text-xs sm:text-sm uppercase"
              >
                <UserPlus className="w-4 h-4 text-[#1b6523] dark:text-[#5cb55d]" />
                <span>Daftar Relawan</span>
              </button>
            </MagneticWrap>
            <MagneticWrap>
              <button
                type="button"
                onClick={() => setReportModalOpen(true)}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-[13px] border border-black dark:border-[#434039] bg-[#ff2f22] hover:bg-[#da5e50] text-white font-semibold text-xs sm:text-sm uppercase tracking-[0.04em] transition-colors cursor-pointer"
              >
                <Flame className="w-4 h-4" />
                <span>Lapor Titik Api</span>
              </button>
            </MagneticWrap>
          </div>
        </div>
      </section>

      {/* LIVE MARQUEE TICKER */}
      <MarqueeTicker items={tickerItems} />

      <main id="main-content" className="flex-1">
        {/* 50/50 SPLIT MANIFESTO + LIVE AI SUMMARY */}
        <section
          aria-label="Misi dan Ringkasan Kondisi Terkini"
          className="grid grid-cols-1 lg:grid-cols-2 border-b border-black dark:border-[#434039] bg-[#f7f5ee] dark:bg-[#181818]"
        >
          <div className="p-8 sm:p-12 lg:p-14 lg:border-r border-black dark:border-[#434039] flex flex-col justify-center gap-5">
            <p className="text-2xl sm:text-4xl font-semibold tracking-[-0.025em] leading-[1.2]">
              <button
                type="button"
                onClick={() =>
                  setActivePopover(activePopover === "satelit" ? null : "satelit")
                }
                className="text-[#1b6523] dark:text-[#5cb55d] underline decoration-2 underline-offset-4 cursor-pointer hover:text-black dark:hover:text-white transition-colors text-left"
              >
                Pantauan terbuka
              </button>{" "}
              untuk{" "}
              <button
                type="button"
                onClick={() =>
                  setActivePopover(activePopover === "aksi" ? null : "aksi")
                }
                className="text-[#1b6523] dark:text-[#5cb55d] underline decoration-2 underline-offset-4 cursor-pointer hover:text-black dark:hover:text-white transition-colors text-left"
              >
                aksi pemulihan
              </button>{" "}
              hutan Indonesia yang terarah.
            </p>

            <AnimatePresence initial={false}>
              {activePopover && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="p-4 rounded-[12px] border border-black dark:border-[#434039] bg-[#8cd08c] dark:bg-[#2c5e2d] text-black dark:text-[#f7f5ee] text-sm font-serif flex items-start justify-between gap-3"
                >
                  <p>
                    {activePopover === "satelit"
                      ? "Data titik panas langsung dari NASA FIRMS (VIIRS) dan cuaca dari Open-Meteo tanpa simulasi."
                      : "Relawan dan donasi diarahkan ke provinsi dengan titik api tertinggi."}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActivePopover(null)}
                    aria-label="Tutup catatan"
                    className="font-sans font-bold text-base leading-none px-1 cursor-pointer"
                  >
                    &times;
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <button
                type="button"
                onClick={() => setChatBotOpen(true)}
                className="wn-btn-paper text-xs uppercase"
              >
                Tanya GardaBot AI
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-10 bg-[#ebe5de] dark:bg-[#141413] flex items-center">
            <AiSummaryCard />
          </div>
        </section>

        {/* COMPACT 3-COLUMN STAT STRIP */}
        <StatsOverview
          hotspotsCount={hotspotsCount}
          criticalFires={hotspotMetrics?.criticalFires ?? null}
          peakFrpMw={hotspotMetrics?.peakFrpMw ?? null}
          topProvince={priorityRegions[0] || null}
          weatherSummary={weatherSummary}
          isLoading={isLoadingHotspots}
        />

        {/* REAL-TIME WEATHER & AIR QUALITY TELEMETRY */}
        <div className="bg-[#ebe5de] dark:bg-[#141413] border-b border-black dark:border-[#434039] py-12 sm:py-16">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-8">
            <TelemetryPanel
              externalData={telemetryData}
              externalLoading={isLoadingTelemetry}
              onExternalRefresh={loadLiveTelemetry}
            />
          </div>
        </div>

        {/* INTERACTIVE SPATIAL MAP SECTION */}
        <section
          id="map-section"
          className="bg-[#f7f5ee] dark:bg-[#181818] border-b border-black dark:border-[#434039] py-12 sm:py-16"
        >
          <div className="max-w-[1400px] mx-auto px-4 sm:px-8 space-y-6">
            <div className="border-b border-black dark:border-[#434039] pb-4 space-y-1">
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em]">
                Peta Titik Api &amp; Sebaran Panas
              </h2>
              <p className="font-serif text-base text-[#4a4740] dark:text-[#c6c0b4]">
                Klik penanda api untuk detail dan aksi pemulihan.
              </p>
            </div>

            <IndonesiaMap
              hotspots={hotspots}
              selectedTarget={mapTargetCoord}
              onOpenVolunteerDispatch={handleOpenVolunteer}
            />
          </div>
        </section>

        {/* BEFORE & AFTER COMPARISON SLIDER */}
        <section
          id="comparison-section"
          className="bg-[#ebe5de] dark:bg-[#141413] border-b border-black dark:border-[#434039] py-12 sm:py-16"
        >
          <div className="max-w-[1400px] mx-auto px-4 sm:px-8">
            <DeforestationComparison onOpenVolunteer={handleOpenVolunteer} />
          </div>
        </section>

        {/* REBOISASI, KATALOG BIBIT & LEADERBOARD SECTION */}
        <section
          id="volunteer-section"
          className="bg-[#f7f5ee] dark:bg-[#181818] py-12 sm:py-16"
        >
          <div className="max-w-[1400px] mx-auto px-4 sm:px-8">
            <VolunteerSection
              onOpenVolunteerForm={handleOpenVolunteer}
              onOpenDonationForm={handleOpenDonation}
              priorityRegions={priorityRegions}
              hotspotsCount={hotspotsCount ?? 0}
            />
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <Footer
        onOpenReport={() => setReportModalOpen(true)}
        onOpenVolunteer={handleOpenVolunteer}
      />

      {/* GARDA BOT AI */}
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
        mode={modalMode}
        prefilledLocation={modalPrefilledLocation}
        prefilledProvince={modalProvince}
      />

      <ReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
      />
    </div>
  );
}
