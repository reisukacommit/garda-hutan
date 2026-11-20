"use client";

import { useState } from "react";
import {
  TreePine,
  Users,
  Calendar,
  MapPin,
  Heart,
  Award,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Share2,
} from "lucide-react";
import { INITIAL_REFORESTATION, TREE_SPECIES_CATALOG } from "@/data/mockData";

export default function VolunteerSection({ onOpenVolunteerForm, onOpenAdoptModal }) {
  const [selectedFilter, setSelectedFilter] = useState("all");

  const campaigns = INITIAL_REFORESTATION.filter((item) => {
    if (selectedFilter === "all") return true;
    return item.province.toLowerCase().includes(selectedFilter.toLowerCase());
  });

  return (
    <section id="reboisasi-section" className="py-12 space-y-12">
      {/* SECTION 1: AKSI RELAWAN TANAM POHON */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400 mb-2">
              <TreePine className="w-4 h-4 fill-emerald-400" />
              <span>Gerakan Nasional Pemulihan Hutan</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Aksi Relawan Reboisasi &amp; Penanaman Pohon
            </h2>
            <p className="text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
              Bergabunglah bersama ribuan relawan di garis depan. Tanam kembali hutan bekas kebakaran, kembalikan habitat satwa liar, dan pulihkan ekosistem gambut nusantara.
            </p>
          </div>

          {/* Filter Region */}
          <div className="flex flex-wrap items-center gap-2 bg-zinc-900/80 p-1.5 rounded-2xl border border-zinc-800 text-xs">
            <button
              onClick={() => setSelectedFilter("all")}
              className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
                selectedFilter === "all"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Semua Wilayah ({INITIAL_REFORESTATION.length})
            </button>
            <button
              onClick={() => setSelectedFilter("Kalimantan")}
              className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
                selectedFilter === "Kalimantan"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Borneo / Kalimantan
            </button>
            <button
              onClick={() => setSelectedFilter("Sumatera")}
              className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
                selectedFilter === "Sumatera"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Sumatera (Riau &amp; Jambi)
            </button>
            <button
              onClick={() => setSelectedFilter("Papua")}
              className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
                selectedFilter === "Papua"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Papua
            </button>
          </div>
        </div>

        {/* Campaign Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((camp) => (
            <div
              key={camp.id}
              className="bg-zinc-900/70 hover:bg-zinc-900/90 border border-zinc-800/80 hover:border-emerald-500/40 rounded-3xl overflow-hidden transition-all duration-300 shadow-xl flex flex-col group"
            >
              {/* Card Image */}
              <div className="relative h-48 w-full overflow-hidden">
                <img
                  src={camp.image}
                  alt={camp.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
                <div className="absolute top-3 left-3 bg-zinc-950/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-zinc-700/80 text-[11px] font-semibold text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{camp.status}</span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-zinc-300">
                  <span className="flex items-center gap-1 text-[11px] font-medium bg-zinc-950/80 backdrop-blur-md px-2.5 py-1 rounded-lg">
                    <MapPin className="w-3 h-3 text-emerald-400" />
                    {camp.regency}, {camp.province}
                  </span>
                  <span className="text-emerald-400 font-bold bg-emerald-950/90 border border-emerald-800/80 px-2 py-0.5 rounded-md text-[11px]">
                    {camp.areaRestoredHa} Ha Pulih
                  </span>
                </div>
              </div>

              {/* Card Content */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors leading-snug">
                    {camp.name}
                  </h3>
                  <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                    {camp.description}
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5 bg-zinc-950/70 p-3 rounded-2xl border border-zinc-800">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400 font-medium">Progres Pohon:</span>
                    <span className="text-emerald-400 font-bold">
                      {camp.plantedTrees.toLocaleString("id-ID")} /{" "}
                      {camp.targetTrees.toLocaleString("id-ID")} ({camp.progress}%)
                    </span>
                  </div>
                  <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
                      style={{ width: `${camp.progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[11px] text-zinc-500 pt-1">
                    <span className="flex items-center gap-1 text-zinc-400">
                      <Users className="w-3 h-3 text-emerald-400" /> {camp.volunteersCount} Relawan
                    </span>
                    <span className="text-zinc-400">Target 2026</span>
                  </div>
                </div>

                {/* Next Action & CTA Button */}
                <div className="pt-1 space-y-2.5">
                  <div className="flex items-center gap-2 text-[11px] text-zinc-300 bg-zinc-950/50 p-2 rounded-xl border border-zinc-800/60">
                    <Calendar className="w-3.5 h-3.5 text-orange-400 flex-shrink-0" />
                    <div>
                      <span className="text-zinc-400 block text-[10px]">Aksi Terjadwal:</span>
                      <strong className="text-zinc-200">{camp.nextActionDate}</strong>
                    </div>
                  </div>

                  <button
                    onClick={() => onOpenVolunteerForm(camp.name)}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-zinc-950 font-bold text-xs transition-all shadow-md flex items-center justify-center gap-1.5"
                  >
                    <TreePine className="w-3.5 h-3.5" />
                    <span>Daftar Jadi Relawan Aksi Ini</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: ADOPSI POHON MANDIRI (ENDEMIC TREES) */}
      <div id="adopsi-section" className="bg-gradient-to-b from-zinc-900/80 to-zinc-950/80 border border-emerald-900/30 rounded-3xl p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400 mb-1">
              <Award className="w-4 h-4 text-emerald-400" />
              <span>Adopsi Digital &bull; Reboisasi Mandiri</span>
            </div>
            <h3 className="text-xl md:text-2xl font-black text-white tracking-tight">
              Katalog Pohon Endemik Nusantara untuk Adopsi
            </h3>
            <p className="text-xs md:text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
              Tidak sempat turun ke lapangan? Anda dapat mengadopsi bibit pohon pohon khas hutan Indonesia. Relawan kami akan menanam dan merawatnya, serta Anda akan mendapatkan E-Sertifikat Adopsi Pohon resmi!
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-300 bg-emerald-950/60 border border-emerald-800/40 px-3.5 py-2 rounded-xl">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Garansi Perawatan Bibit 3 Tahun</span>
          </div>
        </div>

        {/* Tree Species Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {TREE_SPECIES_CATALOG.map((sp) => (
            <div
              key={sp.id}
              className="bg-zinc-950/80 border border-zinc-800 hover:border-emerald-500/50 rounded-2xl p-4 flex flex-col justify-between space-y-4 group transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{sp.icon}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800/60">
                    {sp.badge}
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                    {sp.name}
                  </h4>
                  <p className="text-[11px] text-zinc-400 pt-0.5">
                    📍 {sp.habitat}
                  </p>
                </div>
                <div className="space-y-1 text-[11px] bg-zinc-900/80 p-2.5 rounded-xl border border-zinc-800/80 text-zinc-300">
                  <div>
                    <span className="text-zinc-500 block text-[10px]">Serapan Karbon:</span>
                    <span className="font-semibold text-emerald-400">{sp.carbonAbsorption}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block text-[10px]">Daya Tahan Hidup:</span>
                    <span className="text-zinc-200">{sp.lifespan}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-800/80 space-y-2">
                <div className="flex justify-between items-baseline">
                  <span className="text-[10px] text-zinc-400">Donasi Bibit:</span>
                  <span className="text-xs font-bold text-white">
                    Rp {sp.priceDonation.toLocaleString("id-ID")}
                  </span>
                </div>
                <button
                  onClick={() => onOpenAdoptModal && onOpenAdoptModal(sp)}
                  className="w-full py-2 px-3 rounded-xl bg-zinc-800 hover:bg-emerald-600 text-zinc-200 hover:text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Heart className="w-3 h-3 text-red-400 fill-red-400/30" />
                  <span>Adopsi Pohon Ini</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
