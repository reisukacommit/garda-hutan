"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";

/**
 * Staggered word-by-word entrance inspired by React Bits SplitText.
 */
export function SplitTextReveal({ text, className = "" }) {
  const shouldReduceMotion = useReducedMotion();
  const words = text.split(" ");

  if (shouldReduceMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.45,
            delay: idx * 0.07,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block mr-[0.26em] last:mr-0"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}

/**
 * Animated number counter inspired by React Bits CountUp.
 */
export function CountUpNumber({
  value,
  decimals = 0,
  durationMs = 900,
  prefix = "",
  suffix = "",
  className = "",
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-20px" });
  const shouldReduceMotion = useReducedMotion();
  const numericTarget = typeof value === "number" ? value : Number(value);
  const isValid = Number.isFinite(numericTarget);
  const [display, setDisplay] = useState(isValid ? numericTarget : 0);

  useEffect(() => {
    if (!isValid) return;
    if (shouldReduceMotion || !isInView) {
      return;
    }

    let frameId = null;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Expo ease-out
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setDisplay(numericTarget * eased);
      if (t < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplay(numericTarget);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [isValid, numericTarget, durationMs, isInView, shouldReduceMotion]);

  if (!isValid) {
    return (
      <span ref={ref} className={className}>
        {value ?? "--"}
      </span>
    );
  }

  const shownValue = shouldReduceMotion || !isInView ? numericTarget : display;
  const formatted =
    decimals > 0
      ? shownValue.toFixed(decimals)
      : Math.round(shownValue).toLocaleString("id-ID");

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Scroll progress indicator bar mounted beneath fixed header.
 */
export function ScrollProgressBar() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="fixed top-16 left-0 right-0 h-[3px] bg-[#5cb55d] z-40 pointer-events-none"
    />
  );
}

/**
 * Rotating circular editorial seal (inspired by WasteNot's spinning badge).
 */
export function SpinningSeal({ label = "DATA SATELIT REAL-TIME • GARDA HUTAN • ", className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`relative w-24 h-24 sm:w-28 sm:h-28 select-none ${className}`}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full wn-spin">
        <defs>
          <path
            id="sealCirclePath"
            d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
          />
        </defs>
        <circle
          cx="60"
          cy="60"
          r="56"
          className="fill-[#f6ef73] dark:fill-[#2c5e2d] stroke-black dark:stroke-[#5cb55d]"
          strokeWidth="1.5"
        />
        <text
          className="fill-black dark:fill-[#f7f5ee] font-sans font-bold uppercase"
          fontSize="9.2"
          letterSpacing="1.6"
        >
          <textPath href="#sealCirclePath">{label}</textPath>
        </text>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="w-3.5 h-3.5 rounded-full bg-[#ff2f22] border border-black" />
      </div>
    </div>
  );
}

/**
 * Smooth tactile reveal & hover lift wrapper for editorial cards.
 */
export function InteractiveCard({ children, className = "", delay = 0 }) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <article className={className}>{children}</article>;
  }

  return (
    <motion.article
      initial={{ opacity: 0.9, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={{ y: -3 }}
      transition={{
        duration: 0.35,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.article>
  );
}

/**
 * Subtle magnetic button wrapper inspired by React Bits Magnet.
 */
export function MagneticWrap({ children, className = "", strength = 0.18 }) {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({ x: dx, y: dy });
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: "spring", stiffness: 280, damping: 20, mass: 0.3 }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Editorial continuous ticker marquee strip.
 */
export function MarqueeTicker({ items = [] }) {
  if (!items || items.length === 0) return null;

  const renderSet = (keyPrefix) =>
    items.map((item, idx) => (
      <span
        key={`${keyPrefix}-${idx}`}
        className="inline-flex items-center gap-3 px-5 text-xs font-bold uppercase tracking-[0.06em] whitespace-nowrap"
      >
        <span className="w-2 h-2 rounded-full bg-black dark:bg-[#f7f5ee] flex-shrink-0" />
        <span>{item}</span>
      </span>
    ));

  return (
    <div
      aria-label="Ringkasan data bergerak langsung"
      className="wn-marquee-wrap overflow-hidden border-b border-black dark:border-[#434039] bg-[#f6ef73] dark:bg-[#2c5e2d] text-black dark:text-[#f7f5ee] py-2.5 select-none"
    >
      <div className="wn-marquee-track">
        <div className="flex items-center">{renderSet("a")}</div>
        <div className="flex items-center" aria-hidden="true">
          {renderSet("b")}
        </div>
      </div>
    </div>
  );
}
