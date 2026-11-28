"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { Sparkles, AlertTriangle, Clock, RefreshCw, Info, CheckCircle2 } from "lucide-react";

const STATUS_STYLES = {
  normal: {
    label: "Normal",
    badge:
      "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70",
    dot: "bg-emerald-500",
    border: "border-slate-200 dark:border-zinc-800/80",
  },
  waspada: {
    label: "Waspada",
    badge:
      "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/70",
    dot: "bg-amber-500",
    border: "border-amber-200/80 dark:border-amber-900/50",
  },
  perlu_perhatian: {
    label: "Perlu Perhatian",
    badge:
      "bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800/70",
    dot: "bg-red-500",
    border: "border-red-200/80 dark:border-red-900/50",
  },
};

export default function AiSummaryCard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const pollTimerRef = useRef(null);
  const loadSummaryRef = useRef(null);

  const loadSummary = useCallback(async () => {
    try {
      const res = await fetch("/api/summary/latest");
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json = await res.json();
      if (!json.success) {
        throw new Error(json.error || "Ringkasan tidak tersedia");
      }

      if (json.status === "menyiapkan") {
        // Status awal sedang disiapkan di background: tetap skeleton dan polling ringan
        setLoading(true);
        if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
        pollTimerRef.current = setTimeout(() => {
          loadSummaryRef.current?.();
        }, 3000);
      } else {
        setSummary(json);
        setError(null);
        setLoading(false);
      }
    } catch (err) {
      setError(err?.message || "Gagal memuat ringkasan kondisi terkini");
      setLoading(false);
    }
  }, []);

  // Simpan referensi terkini ke dalam ref agar setTimeout bisa memanggil versi
  // paling baru tanpa menambahkan loadSummary ke deps (hindari loop).
  // Pembaruan ini terjadi di effect, bukan saat render, agar aman di React 19.
  useEffect(() => {
    loadSummaryRef.current = loadSummary;
  });

  useEffect(() => {
    // Panggilan pertama via queueMicrotask agar tidak dianggap setState sinkron di dalam effect
    queueMicrotask(() => { loadSummaryRef.current?.(); });
    return () => {
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    };
  }, []);

  if (loading) {
    return (
      <section
        aria-label="Ringkasan Kondisi Terkini"
        aria-busy="true"
        className="w-full rounded-2xl bg-white dark:bg-[#101622] border border-slate-200 dark:border-zinc-800/80 p-5 sm:p-6 shadow-sm animate-pulse space-y-4"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="h-5 w-48 rounded-md bg-slate-200 dark:bg-zinc-800" />
          <div className="h-6 w-24 rounded-full bg-slate-200 dark:bg-zinc-800" />
        </div>
        <div className="h-6 w-3/4 rounded-md bg-slate-200 dark:bg-zinc-800" />
        <div className="space-y-2">
          <div className="h-4 w-full rounded bg-slate-200 dark:bg-zinc-800" />
          <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-zinc-800" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          <div className="h-14 rounded-xl bg-slate-100 dark:bg-zinc-900" />
          <div className="h-14 rounded-xl bg-slate-100 dark:bg-zinc-900" />
          <div className="h-14 rounded-xl bg-slate-100 dark:bg-zinc-900" />
        </div>
      </section>
    );
  }

  if (error || !summary) {
    return (
      <section
        aria-label="Ringkasan Kondisi Terkini"
        role="status"
        className="w-full rounded-2xl bg-white dark:bg-[#101622] border border-slate-200 dark:border-zinc-800/80 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Ringkasan Kondisi Terkini Belum Tersedia
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              {error || "Terjadi kendala saat mengambil ringkasan."} Data real-time tetap tersedia pada kartu statistik di bawah.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setError(null);
            loadSummary();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:border-emerald-500 transition-colors self-start sm:self-center"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Coba Lagi</span>
        </button>
      </section>
    );
  }

  const statusStyle = STATUS_STYLES[summary.status_level] || STATUS_STYLES.normal;
  const isTemplate = summary.generated_by === "template";
  const sumberText = Array.isArray(summary.sumber) ? summary.sumber.join(", ") : "NASA FIRMS, Open-Meteo";

  return (
    <section
      aria-label="Ringkasan Kondisi Terkini"
      className={`w-full rounded-2xl bg-white dark:bg-[#101622] border ${statusStyle.border} p-5 sm:p-6 shadow-sm space-y-4`}
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ringkasan Kondisi Terkini</span>
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${statusStyle.badge}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
            <span>Status: {statusStyle.label}</span>
          </span>
          {isTemplate && (
            <span
              title={summary.fallback_reason ? `Alasan: ${summary.fallback_reason}` : undefined}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-[10px] font-semibold text-slate-600 dark:text-zinc-400 cursor-help"
            >
              <CheckCircle2 className="w-3 h-3" />
              <span>Template Deterministik</span>
            </span>
          )}
          {summary.stale && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/70 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
              <AlertTriangle className="w-3 h-3" />
              <span>Data Lama (Stale)</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-zinc-400">
          <Clock className="w-3.5 h-3.5 flex-shrink-0" />
          <span>
            Diperbarui {summary.generated_at_wib_jam || "--"} - data per {summary.data_as_of_wib_jam || "--"}
          </span>
        </div>
      </div>

      {/* Headline & Narrative */}
      <div className="space-y-1.5">
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-snug">
          {summary.headline}
        </h2>
        <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
          {summary.ringkasan}
        </p>
      </div>

      {/* 3 Sorotan */}
      {Array.isArray(summary.sorotan) && summary.sorotan.length > 0 && (
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-3" aria-label="Sorotan Utama">
          {summary.sorotan.slice(0, 3).map((item, idx) => (
            <li
              key={idx}
              className="rounded-xl bg-slate-50 dark:bg-zinc-900/70 border border-slate-200/80 dark:border-zinc-800 px-3.5 py-2.5 text-xs text-slate-700 dark:text-zinc-300 leading-relaxed"
            >
              {item.teks}
            </li>
          ))}
        </ul>
      )}

      {/* Disclaimer & Sources */}
      <div className="pt-2 border-t border-slate-200/80 dark:border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-zinc-400">
        <p className="flex items-start sm:items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 flex-shrink-0 mt-0.5 sm:mt-0" />
          <span>
            Dibuat otomatis oleh AI dari data satelit &amp; cuaca. Bisa keliru. Hotspot adalah indikasi, bukan kebakaran terkonfirmasi.
          </span>
        </p>
        <span className="font-medium text-slate-600 dark:text-zinc-400 whitespace-nowrap">
          Sumber: {sumberText}
        </span>
      </div>
    </section>
  );
}
