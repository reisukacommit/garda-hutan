"use client";

import dynamic from "next/dynamic";
import { Compass } from "lucide-react";

const IndonesiaMapInner = dynamic(() => import("./IndonesiaMapInner"), {
  ssr: false,
  loading: () => (
    <div className="wn-card w-full h-[540px] flex flex-col items-center justify-center text-black dark:text-[#f7f5ee] gap-3">
      <div className="relative">
        <div className="w-14 h-14 rounded-full border-2 border-black/20 border-t-[#5cb55d] animate-spin" />
        <Compass className="w-6 h-6 text-[#1b6523] dark:text-[#5cb55d] absolute inset-0 m-auto" />
      </div>
      <p className="text-sm font-bold">
        Menghubungkan citra satelit &amp; peta spasial Indonesia...
      </p>
      <p className="font-serif text-xs text-[#4a4740] dark:text-[#c6c0b4]">
        Memuat layer heatmap titik api dan tutupan hutan
      </p>
    </div>
  ),
});

export default function IndonesiaMap(props) {
  return <IndonesiaMapInner {...props} />;
}
