"use client";

import { TreePine, Flame, ShieldAlert, Heart, ExternalLink, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-zinc-950 border-t border-zinc-900 pt-12 pb-8 text-zinc-400 text-xs">
      <div className="container mx-auto px-4 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand & Mission */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-zinc-950 font-bold shadow-md">
                <TreePine className="w-4 h-4 fill-zinc-950" />
              </div>
              <span className="text-base font-black text-white tracking-tight">
                GARDA HUTAN
              </span>
            </div>
            <p className="text-zinc-400 text-xs leading-relaxed">
              Platform spasial terbuka untuk memantau kebakaran hutan (karhutla), mendeteksi laju deforestasi, memobilisasi relawan reboisasi pohon, serta asisten AI konservasi Indonesia.
            </p>
            <div className="pt-1 flex items-center gap-1.5 text-emerald-400 text-[11px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Sistem Pemantauan Aktif 24/7</span>
            </div>
          </div>

          {/* Col 2: Sumber Data & Satelit */}
          <div className="space-y-3">
            <h4 className="text-zinc-200 font-bold text-xs uppercase tracking-wider">
              Sumber Data &amp; Satelit
            </h4>
            <ul className="space-y-2 text-zinc-400">
              <li className="hover:text-emerald-400 transition-colors">
                &bull; NASA FIRMS (VIIRS NOAA-20 &amp; SNPP)
              </li>
              <li className="hover:text-emerald-400 transition-colors">
                &bull; MODIS Terra &amp; Aqua Hotspots
              </li>
              <li className="hover:text-emerald-400 transition-colors">
                &bull; Sipongi KLHK Republik Indonesia
              </li>
              <li className="hover:text-emerald-400 transition-colors">
                &bull; Global Forest Watch &amp; GLAD Alerts
              </li>
              <li className="hover:text-emerald-400 transition-colors">
                &bull; Badan Meteorologi, Klimatologi, dan Geofisika (BMKG)
              </li>
            </ul>
          </div>

          {/* Col 3: Posko & Hotline Darurat */}
          <div className="space-y-3">
            <h4 className="text-zinc-200 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 text-red-400">
              <Phone className="w-3.5 h-3.5" /> Hotline Tanggap Darurat
            </h4>
            <div className="space-y-2 text-xs">
              <div className="bg-zinc-900/80 p-2.5 rounded-xl border border-zinc-800 space-y-1">
                <span className="text-zinc-500 block text-[10px]">Manggala Agni KLHK:</span>
                <span className="font-bold text-zinc-200">0811-9659-111 / (021) 573-0144</span>
              </div>
              <div className="bg-zinc-900/80 p-2.5 rounded-xl border border-zinc-800 space-y-1">
                <span className="text-zinc-500 block text-[10px]">Pusdalops BNPB:</span>
                <span className="font-bold text-zinc-200">117 / (021) 29827793</span>
              </div>
              <div className="bg-zinc-900/80 p-2.5 rounded-xl border border-zinc-800 space-y-1">
                <span className="text-zinc-500 block text-[10px]">Pemadam Kebakaran RI:</span>
                <span className="font-bold text-red-400">113</span>
              </div>
            </div>
          </div>

          {/* Col 4: Aksi Konservasi */}
          <div className="space-y-3">
            <h4 className="text-zinc-200 font-bold text-xs uppercase tracking-wider text-emerald-400">
              Aksi Nyata Pemulihan
            </h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Hutan Indonesia adalah paru-paru dunia. Bersama masyarakat adat dan ribuan relawan muda, kita kembalikan hijau zamrud khatulistiwa.
            </p>
            <div className="bg-emerald-950/40 border border-emerald-900/60 p-3 rounded-2xl space-y-1">
              <span className="text-emerald-300 font-bold block text-[11px]">
                86.320 Hektar Hutan Telah Dipulihkan
              </span>
              <span className="text-zinc-400 text-[10px]">
                Melalui 2,45 Juta Bibit Pohon &amp; 428 Sekat Kanal Gambut
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-3 text-zinc-500 text-[11px]">
          <div>
            &copy; 2026 <strong>Garda Hutan Indonesia</strong> &mdash; Inisiatif Restorasi Terbuka.
          </div>
          <div className="flex items-center gap-1 text-zinc-400">
            Didedikasikan untuk kelestarian hutan hujan tropis &amp; masyarakat adat Nusantara.
          </div>
        </div>
      </div>
    </footer>
  );
}
