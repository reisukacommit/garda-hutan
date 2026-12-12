"use client";

import { useEffect, useState, useCallback } from "react";
import { Trophy, RefreshCw, AlertCircle, HeartHandshake } from "lucide-react";

const AUTO_REFRESH_MS = 30_000;

function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;
}

export default function DonationLeaderboard() {
  const [period, setPeriod] = useState("all"); // "all" | "month"
  const [items, setItems] = useState([]);
  const [totalDonasi, setTotalDonasi] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLeaderboard = useCallback(async (activePeriod, { silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError("");
    }
    try {
      const res = await fetch(
        `/api/donasi/leaderboard?period=${encodeURIComponent(activePeriod)}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      setItems(Array.isArray(data?.items) ? data.items.slice(0, 10) : []);
      setTotalDonasi(Number(data?.totalDonasi) || 0);
      setError("");
    } catch {
      setError("Gagal memuat daftar donatur. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) {
        fetchLeaderboard(period);
      }
    });

    const timer = setInterval(() => {
      if (active) {
        fetchLeaderboard(period, { silent: true });
      }
    }, AUTO_REFRESH_MS);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [period, fetchLeaderboard]);

  return (
    <div
      id="leaderboard-donasi"
      className="bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800/80 rounded-3xl p-6 md:p-8 space-y-5"
    >
      {/* Header & Period Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-zinc-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
            <Trophy className="w-4 h-4" />
            <span>Leaderboard Donasi Bibit</span>
          </div>
          <h3 className="text-lg md:text-xl font-black text-slate-900 dark:text-white tracking-tight">
            10 Kontributor Teratas
          </h3>
          {!loading && !error && totalDonasi > 0 && (
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Total terkumpul:{" "}
              <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {formatRupiah(totalDonasi)}
              </span>
            </p>
          )}
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 self-start sm:self-center">
          <button
            type="button"
            onClick={() => setPeriod("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              period === "all"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200"
            }`}
          >
            Semua waktu
          </button>
          <button
            type="button"
            onClick={() => setPeriod("month")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              period === "month"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200"
            }`}
          >
            Bulan ini
          </button>
        </div>
      </div>

      {/* Body */}
      {loading ? (
        <div className="space-y-2.5 animate-pulse" aria-busy="true">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-12 rounded-xl bg-slate-100 dark:bg-zinc-950/60 border border-slate-200/70 dark:border-zinc-800/70"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-red-700 dark:text-red-300"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchLeaderboard(period)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-red-200 dark:border-red-800/70 font-semibold hover:border-emerald-500 transition-colors self-start sm:self-center"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Coba lagi</span>
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 dark:bg-zinc-950/50 border border-slate-200/80 dark:border-zinc-800 p-8 text-center space-y-2">
          <HeartHandshake className="w-7 h-7 text-slate-400 dark:text-zinc-500 mx-auto" />
          <p className="text-sm font-semibold text-slate-600 dark:text-zinc-400">
            Belum ada donasi
          </p>
        </div>
      ) : (
        <ol className="divide-y divide-slate-200/80 dark:divide-zinc-800/80 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/50 overflow-hidden">
          {items.map((item) => (
            <li
              key={`${item.rank}-${item.name}`}
              className="flex items-center justify-between gap-3 px-4 py-3 text-xs sm:text-sm"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs flex-shrink-0 tabular-nums ${
                    item.rank === 1
                      ? "bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/40"
                      : item.rank === 2
                      ? "bg-slate-300/30 text-slate-700 dark:text-zinc-200 border border-slate-400/40"
                      : item.rank === 3
                      ? "bg-orange-500/20 text-orange-600 dark:text-orange-300 border border-orange-500/40"
                      : "bg-slate-200/60 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400"
                  }`}
                >
                  {item.rank}
                </span>
                <div className="min-w-0">
                  <span className="font-bold text-slate-900 dark:text-white block truncate">
                    {item.name}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                    {item.count} donasi
                  </span>
                </div>
              </div>
              <span className="font-black text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                {formatRupiah(item.total)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
