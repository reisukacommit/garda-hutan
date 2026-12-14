"use client";

import { useEffect, useState, useCallback } from "react";
import { Trophy, RefreshCw, AlertCircle, HeartHandshake } from "lucide-react";

const AUTO_REFRESH_MS = 30_000;

function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;
}

export default function DonationLeaderboard() {
  const [period, setPeriod] = useState("all");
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
    <div id="leaderboard-donasi" className="wn-card p-6 sm:p-8 space-y-6">
      {/* Header & Period Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black dark:border-[#434039] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.06em] text-[#1b6523] dark:text-[#5cb55d]">
            <Trophy className="w-4 h-4" />
            <span>Leaderboard Donasi Bibit</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
            10 Kontributor Teratas
          </h3>
          {!loading && !error && totalDonasi > 0 && (
            <p className="font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4]">
              Total terkumpul:{" "}
              <span className="font-mono font-bold text-[#1b6523] dark:text-[#5cb55d] tabular-nums">
                {formatRupiah(totalDonasi)}
              </span>
            </p>
          )}
        </div>

        <div className="inline-flex p-1 rounded-[12px] bg-[#ebe5de] dark:bg-[#141413] border border-black dark:border-[#434039] self-start sm:self-center gap-1">
          <button
            type="button"
            onClick={() => setPeriod("all")}
            className={`px-3.5 py-2 rounded-[9px] text-xs font-bold transition-colors cursor-pointer ${
              period === "all"
                ? "bg-[#5cb55d] text-black border border-black"
                : "text-black dark:text-[#f7f5ee] hover:bg-[#8dd1d3] hover:text-black"
            }`}
          >
            Semua waktu
          </button>
          <button
            type="button"
            onClick={() => setPeriod("month")}
            className={`px-3.5 py-2 rounded-[9px] text-xs font-bold transition-colors cursor-pointer ${
              period === "month"
                ? "bg-[#5cb55d] text-black border border-black"
                : "text-black dark:text-[#f7f5ee] hover:bg-[#8dd1d3] hover:text-black"
            }`}
          >
            Bulan ini
          </button>
        </div>
      </div>

      {/* Body — WasteNot alternating green/blue index table */}
      {loading ? (
        <div className="space-y-2.5 animate-pulse" aria-busy="true">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-12 rounded-[10px] bg-[#ebe5de] dark:bg-[#141413] border border-black/30 dark:border-[#434039]"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-[14px] bg-[#f3d8ec] dark:bg-[#5b3b52] border border-black dark:border-[#434039] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchLeaderboard(period)}
            className="wn-btn-paper text-xs uppercase self-start sm:self-center"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Coba lagi</span>
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[14px] bg-[#ebe5de] dark:bg-[#141413] border border-black dark:border-[#434039] p-8 text-center space-y-2">
          <HeartHandshake className="w-7 h-7 text-[#4a4740] dark:text-[#c6c0b4] mx-auto" />
          <p className="font-serif text-sm font-semibold text-[#4a4740] dark:text-[#c6c0b4]">
            Belum ada donasi tercatat untuk periode ini.
          </p>
        </div>
      ) : (
        <ol className="divide-y divide-black dark:divide-[#434039] rounded-[14px] border border-black dark:border-[#434039] overflow-hidden">
          {items.map((item, idx) => (
            <li
              key={`${item.rank}-${item.name}`}
              className={`flex items-center justify-between gap-3 px-4 py-3.5 text-xs sm:text-sm ${
                idx % 2 === 0
                  ? "bg-[#8cd08c]/40 dark:bg-[#2c5e2d]/40"
                  : "bg-[#8dd1d3]/40 dark:bg-[#356c6e]/40"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-8 h-8 rounded-[10px] border border-black dark:border-[#434039] flex items-center justify-center font-mono font-bold text-xs flex-shrink-0 tabular-nums ${
                    item.rank === 1
                      ? "bg-[#f6ef73] text-black"
                      : item.rank <= 3
                      ? "bg-[#f7f5ee] text-black"
                      : "bg-[#ebe5de] dark:bg-[#181818] text-black dark:text-[#f7f5ee]"
                  }`}
                >
                  #{item.rank}
                </span>
                <div className="min-w-0">
                  <span className="font-bold block truncate">{item.name}</span>
                  <span className="font-serif text-xs text-[#4a4740] dark:text-[#c6c0b4]">
                    {item.count} donasi
                  </span>
                </div>
              </div>
              <span className="font-mono font-bold tabular-nums whitespace-nowrap">
                {formatRupiah(item.total)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
