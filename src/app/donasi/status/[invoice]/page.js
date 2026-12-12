"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  XCircle,
  ArrowLeft,
  RotateCcw,
  TreePine,
  Loader2,
} from "lucide-react";

const INVOICE_PATTERN = /^GH-[A-Za-z0-9]+$/;
const POLL_INTERVAL_MS = 5_000;
const MAX_POLL_DURATION_MS = 10 * 60 * 1000;

export default function DonationStatusPage() {
  const params = useParams();
  const rawInvoice = typeof params?.invoice === "string" ? params.invoice.trim() : "";
  const isValidFormat = INVOICE_PATTERN.test(rawInvoice);

  const [status, setStatus] = useState(isValidFormat ? "PENDING" : "INVALID");
  const [amount, setAmount] = useState(null);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [errorMsg, setErrorMsg] = useState(
    isValidFormat ? "" : "Format nomor invoice tidak valid."
  );

  useEffect(() => {
    if (!isValidFormat) return;

    let active = true;
    let timerId = null;
    const startedAt = Date.now();

    async function pollStatus() {
      if (!active) return;

      try {
        const res = await fetch(
          `/api/donasi/doku/status?invoice=${encodeURIComponent(rawInvoice)}`,
          { cache: "no-store" }
        );

        if (!active) return;

        if (res.status === 404) {
          setStatus("NOT_FOUND");
          setErrorMsg("Data transaksi donasi tidak ditemukan.");
          return;
        }

        if (!res.ok) {
          // Gangguan sementara: lanjutkan polling hingga batas waktu 10 menit
          scheduleNext();
          return;
        }

        const data = await res.json();
        if (!active) return;

        if (data?.amount != null) {
          setAmount(data.amount);
        }
        if (typeof data?.isAnonymous === "boolean") {
          setIsAnonymous(data.isAnonymous);
        }

        const nextStatus = data?.status || "PENDING";
        if (
          nextStatus === "SUCCESS" ||
          nextStatus === "FAILED" ||
          nextStatus === "EXPIRED"
        ) {
          setStatus(nextStatus);
          return;
        }

        setStatus("PENDING");
        scheduleNext();
      } catch {
        if (active) {
          scheduleNext();
        }
      }
    }

    function scheduleNext() {
      if (!active) return;
      if (Date.now() - startedAt >= MAX_POLL_DURATION_MS) {
        setStatus("TIMEOUT");
        setErrorMsg(
          "Batas waktu pemantauan otomatis (10 menit) telah tercapai. Silakan periksa kembali atau coba lagi."
        );
        return;
      }
      timerId = setTimeout(pollStatus, POLL_INTERVAL_MS);
    }

    pollStatus();

    return () => {
      active = false;
      if (timerId) clearTimeout(timerId);
    };
  }, [rawInvoice, isValidFormat]);

  const isPending = status === "PENDING";
  const isSuccess = status === "SUCCESS";
  const isFailure = !isPending && !isSuccess;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-[#090d12] text-slate-900 dark:text-slate-100 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#101622] border border-slate-200 dark:border-zinc-800/80 shadow-xl p-6 sm:p-8 space-y-6 text-center">
        {/* Brand Header */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 text-xs font-bold text-emerald-700 dark:text-emerald-300">
          <TreePine className="w-3.5 h-3.5" />
          <span>Donasi Bibit Garda Hutan</span>
        </div>

        {/* State Icon & Title */}
        {isPending && (
          <div className="space-y-3">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white">
              Menunggu Konfirmasi Pembayaran
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
              Kami sedang memverifikasi status pembayaran Anda secara otomatis.
              Proses konfirmasi dapat memakan waktu beberapa saat.
            </p>
          </div>
        )}

        {isSuccess && (
          <div className="space-y-3">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white">
              Donasi Berhasil Diterima!
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
              {!isAnonymous
                ? "Terima kasih! Donasimu tercatat di leaderboard."
                : "Terima kasih atas kontribusi Anda untuk penanaman bibit dan pemulihan hutan Indonesia."}
            </p>
            {!isAnonymous && (
              <Link
                href="/#leaderboard-donasi"
                className="inline-flex items-center justify-center text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Lihat Leaderboard Donasi &rarr;
              </Link>
            )}
          </div>
        )}

        {isFailure && (
          <div className="space-y-3">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/60 flex items-center justify-center text-red-600 dark:text-red-400">
              {status === "EXPIRED" || status === "TIMEOUT" ? (
                <Clock className="w-8 h-8" />
              ) : (
                <XCircle className="w-8 h-8" />
              )}
            </div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white">
              {status === "EXPIRED"
                ? "Pembayaran Kedaluwarsa"
                : status === "FAILED"
                ? "Pembayaran Gagal"
                : "Status Tidak Tersedia"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
              {errorMsg ||
                (status === "EXPIRED"
                  ? "Batas waktu pembayaran telah berakhir sebelum transaksi diselesaikan."
                  : "Transaksi tidak dapat diselesaikan. Silakan coba kembali.")}
            </p>
          </div>
        )}

        {/* Invoice & Amount Details */}
        {isValidFormat && (
          <div className="rounded-2xl bg-slate-50 dark:bg-zinc-900/70 border border-slate-200/80 dark:border-zinc-800 p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 dark:text-zinc-400">Nomor Invoice</span>
              <span className="font-mono font-bold text-slate-900 dark:text-zinc-100">
                {rawInvoice}
              </span>
            </div>
            {amount != null && (
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-zinc-800/80">
                <span className="text-slate-500 dark:text-zinc-400">Nominal Donasi</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  Rp {Number(amount).toLocaleString("id-ID")}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          {isFailure && (
            <Link
              href="/#adopsi-section"
              className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors inline-flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Coba lagi</span>
            </Link>
          )}
          <Link
            href="/"
            className="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-zinc-900 hover:bg-slate-200 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-800 dark:text-zinc-200 font-semibold text-xs transition-colors inline-flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
