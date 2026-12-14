"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const SLIDES = [
  {
    src: "/images/comparison/sebangau-before.jpg",
    label: "Gambut Sebangau, Kalteng — terdegradasi pasca kebakaran",
    alt: "Lahan gambut Sebangau pasca kebakaran",
  },
  {
    src: "/images/comparison/riau-before.jpg",
    label: "Riau — hutan rusak akibat kebakaran dan pembukaan lahan",
    alt: "Hutan Riau yang terdegradasi",
  },
  {
    src: "/images/comparison/papua-before.jpg",
    label: "Papua — kantong kerusakan hutan yang dipantau satelit",
    alt: "Kerusakan hutan di Papua",
  },
];

const INTERVAL_MS = 6000;

export default function HeroFireCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % SLIDES.length);
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none select-none"
    >
      {SLIDES.map((slide, i) => (
        <Image
          key={slide.src}
          src={slide.src}
          alt={slide.alt}
          fill
          priority={i === 0}
          sizes="100vw"
          className="object-cover transition-opacity duration-[1400ms] ease-in-out dark:opacity-20"
          style={{ opacity: i === index ? 0.25 : 0 }}
        />
      ))}

      {/* Caption & dots (dekoratif, di luar alur tab) */}
      <div className="absolute bottom-4 inset-x-0 flex flex-col items-center gap-2">
        <p className="font-serif italic text-[11px] text-black/70 dark:text-[#f7f5ee]/70 bg-[#f7f5ee]/70 dark:bg-[#181818]/70 border border-black dark:border-[#434039] rounded-full px-3 py-1 max-w-[92%] text-center">
          {SLIDES[index].label}
        </p>
        <div className="flex items-center gap-1.5">
          {SLIDES.map((slide, i) => (
            <span
              key={`dot-${slide.src}`}
              className="w-2 h-2 rounded-full border border-black dark:border-[#434039] transition-colors"
              style={{ backgroundColor: i === index ? "#ff2f22" : "transparent" }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
