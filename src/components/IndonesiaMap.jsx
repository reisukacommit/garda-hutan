"use client";

import dynamic from "next/dynamic";
import { Loader2, Compass } from "lucide-react";

const IndonesiaMapInner = dynamic(() => import("./IndonesiaMapInner"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[640px] rounded-2xl bg-zinc-950 border border-emerald-900/40 flex flex-col items-center justify-center text-zinc-400 gap-3 shadow-2xl">
      <div className="relative">
        <div className="w-14 h-14 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin" />
        <Compass className="w-6 h-6 text-emerald-400 absolute inset-0 m-auto" />
      </div>
      <p className="text-sm font-medium text-zinc-300">
        Menghubungkan citra satelit & peta spasial Indonesia...
      </p>
      <p className="text-xs text-zinc-500">
        Memuat layer heatmap titik api dan tutupan hutan
      </p>
    </div>
  ),
});

export default function IndonesiaMap(props) {
  return <IndonesiaMapInner {...props} />;
}
