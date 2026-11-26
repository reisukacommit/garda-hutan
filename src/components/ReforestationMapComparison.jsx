"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { ShieldAlert, MapPin, Flame, Loader2, Info } from "lucide-react";

const ReforestationMapSliderInner = dynamic(() => import("./ReforestationMapSliderInner"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[400px] md:h-[460px] rounded-2xl bg-slate-100 dark:bg-zinc-950 border border-slate-200 dark:border-emerald-900/40 flex flex-col items-center justify-center text-slate-400 dark:text-zinc-400 gap-3">
      <Loader2 className="w-7 h-7 text-emerald-500 animate-spin" />
      <p className="text-sm font-medium">Memuat citra satelit lokasi...</p>
    </div>
  ),
});

// Lokasi nyata (kawasan lindung/restorasi yang benar-benar ada) — fakta geografis stabil,
// BUKAN data real-time. Angka penanaman sengaja TIDAK ditampilkan (tidak ada API publik real-time).
const SITES = [
  {
    id: "sebangau",
    name: "Taman Nasional Sebangau",
    location: "Palangka Raya, Kalimantan Tengah",
    coords: "-2.35° S, 113.82° E",
    lat: -2.35,
    lng: 113.82,
    note: "Taman nasional berupa kubah gambut tropis; habitat orangutan Kalimantan. Rawan karhutla di musim kemarau.",
  },
  {
    id: "tessonilo",
    name: "Taman Nasional Tesso Nilo",
    location: "Pelalawan, Riau",
    coords: "0.15° N, 101.62° E",
    lat: 0.15,
    lng: 101.62,
    note: "Hutan dataran rendah dengan keanekaragaman hayati tinggi; habitat gajah & harimau Sumatera.",
  },
  {
    id: "sungaiwain",
    name: "Hutan Lindung Sungai Wain",
    location: "Balikpapan, Kalimantan Timur",
    coords: "-1.11° N, 116.84° E",
    lat: -1.11,
    lng: 116.84,
    note: "Hutan lindung penyangga sumber air kota Balikpapan dan IKN.",
  },
  {
    id: "merauke",
    name: "Pesisir Mangrove Merauke",
    location: "Merauke, Papua Selatan",
    coords: "-8.12° S, 140.13° E",
    lat: -8.12,
    lng: 140.13,
    note: "Hutan mangrove pesisir penting untuk karbon biru & penahan intrusi air laut.",
  },
  {
    id: "siak",
    name: "Koridor Gambut Riau",
    location: "Siak / Bengkalis, Riau",
    coords: "0.78° N, 102.05° E",
    lat: 0.78,
    lng: 102.05,
    note: "Lanskap gambut yang rawan terbakar berulang; butuh rewetting & revegetasi.",
  },
  {
    id: "cycloop",
    name: "Cagar Alam Cycloop",
    location: "Jayapura, Papua",
    coords: "-2.51° S, 140.54° E",
    lat: -2.51,
    lng: 140.54,
    note: "Cagar alam pegunungan penjaga mata air Danau Sentani.",
  },
];

function distanceKm(a, b) {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((a[0] * Math.PI) / 180) * Math.cos((b[0] * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export default function ReforestationMapComparison({ onOpenVolunteer, hotspots = [] }) {
  const [activeId, setActiveId] = useState(SITES[0].id);
  const site = SITES.find((s) => s.id === activeId) || SITES[0];

  // Jumlah titik panas NYATA di radius 80 km dari lokasi (data NASA FIRMS real-time)
  const nearbyFireCount = useMemo(() => {
    const c = [site.lat, site.lng];
    return hotspots.filter((h) => distanceKm([h.lat, h.lng], c) <= 80).length;
  }, [hotspots, site]);

  return (
    <section id="deforestasi-section" className="py-12 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2">
            <ShieldAlert className="w-4 h-4" />
            <span>Komparasi Peta Satelit &middot; Ancaman vs Kawasan Restorasi</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Geser Peta di Lokasi Restorasi Nyata
          </h2>
          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1 max-w-2xl leading-relaxed">
            Sisi kiri menampilkan <strong className="text-slate-800 dark:text-zinc-200">titik panas nyata NASA FIRMS</strong> di sekitar lokasi (bukti tekanan kebakaran). Sisi kanan menampilkan <strong className="text-slate-800 dark:text-zinc-200">batas kawasan lindung/restorasi</strong> yang sama. Lokasi adalah kawasan konservasi yang benar-benar ada.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 bg-slate-100 dark:bg-zinc-900/80 p-1.5 rounded-2xl border border-slate-200 dark:border-zinc-800 max-w-full overflow-x-auto no-scrollbar">
          {SITES.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveId(s.id)}
              className={"px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap " + (activeId === s.id ? "bg-emerald-600 text-white shadow-md" : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-zinc-800")}
            >
              {s.location.split(",")[1]?.trim() || s.location}
            </button>
          ))}
        </div>
      </div>

      {/* Honest disclaimer */}
      <div className="flex items-start gap-2.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 rounded-2xl p-3.5 text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
        <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
        <span>
          Jujur soal batasan: citra satelit di kedua sisi adalah <strong>citral terkini</strong>, bukan rekam jejak historis "sebelum/sesudah penanaman" &mdash; tidak tersedia API publik gratis untuk citra historis sembarang tanggal. Perbandingan ini memperlihatkan <strong>ancaman titik panas saat ini</strong> berdampingan dengan <strong>batas kawasan restorasi</strong>. Angka penanaman sengaja tidak ditampilkan karena tidak ada sumber real-time yang valid.
        </span>
      </div>

      <div className="bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800/80 rounded-3xl p-4 md:p-6 shadow-lg dark:shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 w-full">
            <ReforestationMapSliderInner site={site} hotspots={hotspots} />
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                <MapPin className="w-3.5 h-3.5" />
                <span>{site.location}</span>
                <span className="text-slate-400 dark:text-zinc-600">&bull;</span>
                <span className="text-slate-500 dark:text-zinc-400">{site.coords}</span>
              </div>
              <h3 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white leading-tight">
                {site.name}
              </h3>
            </div>

            <p className="text-xs md:text-sm text-slate-700 dark:text-zinc-300 leading-relaxed bg-slate-50 dark:bg-zinc-950/60 p-4 rounded-2xl border border-slate-200 dark:border-zinc-800/80">
              {site.note}
            </p>

            {/* Satu metrik NYATA: jumlah titik panas di radius 80 km */}
            <div className="bg-slate-50 dark:bg-zinc-950/70 p-4 rounded-2xl border border-slate-200 dark:border-zinc-800">
              <div className="flex items-center gap-2 mb-1">
                <Flame className="w-4 h-4 text-red-500" />
                <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Titik panas aktif (radius 80 km, NASA FIRMS live)</span>
              </div>
              <span className="text-3xl font-black text-slate-900 dark:text-white tabular-nums">{nearbyFireCount}</span>
              <span className="text-xs text-slate-500 dark:text-zinc-400 ml-2">deteksi di sekitar kawasan ini</span>
            </div>

            <button
              onClick={() => onOpenVolunteer && onOpenVolunteer(`Aksi pemulihan ${site.name}`)}
              className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs md:text-sm transition-all"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Daftar Aksi Pemulihan di {site.name}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
