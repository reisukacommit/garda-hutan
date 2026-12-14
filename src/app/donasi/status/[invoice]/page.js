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
  const [province, setProvince] = useState("AUTO");
  const [allocation, setAllocation] = useState("bibit");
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
          scheduleNext();
          return;
        }

        const data = await res.json();
        if (!active) return;

        if (data?.amount != null) {
          setAmount(data.amount);
        }
        if (typeof data?.province === "string") {
          setProvince(data.province);
        }
        if (typeof data?.allocation === "string") {
          setAllocation(data.allocation);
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
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#ebe5de] dark:bg-[#141413] text-black dark:text-[#f7f5ee] px-4 py-12">
      <div className="wn-card w-full max-w-md overflow-hidden">
        <div className="border-b border-black dark:border-[#434039] px-5 py-3 flex items-center justify-between bg-[#8cd08c] dark:bg-[#2c5e2d]">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black dark:text-[#f7f5ee]">
            <TreePine className="w-4 h-4" />
            <span>Donasi Daerah Garda Hutan</span>
          </div>
          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border border-black bg-[#f7f5ee] text-black">
            {status}
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-6 text-center">
          {isPending && (
            <div className="space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#f6ef73] border border-black flex items-center justify-center text-black">
                <Loader2 className="w-8 h-8 animate-spin" />
              </div>
              <h1 className="text-xl font-bold tracking-tight">
                Menunggu Konfirmasi Pembayaran
              </h1>
              <p className="font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4] leading-relaxed">
                Kami sedang memverifikasi status pembayaran Anda secara otomatis. Proses konfirmasi dapat memakan waktu beberapa saat.
              </p>
            </div>
          )}

          {isSuccess && (
            <div className="space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#5cb55d] border border-black flex items-center justify-center text-black">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h1 className="text-xl font-bold tracking-tight">
                Donasi Berhasil Diterima!
              </h1>
              <p className="font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4] leading-relaxed">
                {!isAnonymous
                  ? "Terima kasih! Donasimu tercatat di leaderboard."
                  : "Terima kasih atas kontribusi Anda untuk penanaman bibit dan pemulihan hutan Indonesia."}
              </p>
              {!isAnonymous && (
                <Link
                  href="/#leaderboard-donasi"
                  className="inline-flex items-center justify-center text-xs font-bold text-[#1b6523] dark:text-[#5cb55d] underline underline-offset-4"
                >
                  Lihat Leaderboard Donasi &rarr;
                </Link>
              )}
            </div>
          )}

          {isFailure && (
            <div className="space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#ff2f22] border border-black flex items-center justify-center text-white">
                {status === "EXPIRED" || status === "TIMEOUT" ? (
                  <Clock className="w-8 h-8" />
                ) : (
                  <XCircle className="w-8 h-8" />
                )}
              </div>
              <h1 className="text-xl font-bold tracking-tight">
                {status === "EXPIRED"
                  ? "Pembayaran Kedaluwarsa"
                  : status === "FAILED"
                  ? "Pembayaran Gagal"
                  : "Status Tidak Tersedia"}
              </h1>
              <p className="font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4] leading-relaxed">
                {errorMsg ||
                  (status === "EXPIRED"
                    ? "Batas waktu pembayaran telah berakhir sebelum transaksi diselesaikan."
                    : "Transaksi tidak dapat diselesaikan. Silakan coba kembali.")}
              </p>
            </div>
          )}

            <div className="rounded-[14px] bg-[#ebe5de] dark:bg-[#141413] border border-black dark:border-[#434039] divide-y divide-black/25 dark:divide-[#434039] text-xs">
              <div className="px-4 py-3 flex items-center justify-between gap-2">
                <span className="font-bold uppercase tracking-wider text-[10px] text-[#4a4740] dark:text-[#c6c0b4]">
                  Nomor Invoice
                </span>
                <span className="font-mono font-bold">{rawInvoice}</span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-2">
                <span className="font-bold uppercase tracking-wider text-[10px] text-[#4a4740] dark:text-[#c6c0b4]">
                  Provinsi Tujuan
                </span>
                <span className="font-bold">
                  {province === "AUTO" ? "Prioritas Tertinggi" : province}
                </span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-2">
                <span className="font-bold uppercase tracking-wider text-[10px] text-[#4a4740] dark:text-[#c6c0b4]">
                  Alokasi Materi
                </span>
                <span className="font-bold">
                  {allocation === "konsumsi"
                    ? "Konsumsi Relawan"
                    : "Bibit Pohon (Diatur Admin)"}
                </span>
              </div>
              {amount != null && (
                <div className="px-4 py-3 flex items-center justify-between gap-2">
                  <span className="font-bold uppercase tracking-wider text-[10px] text-[#4a4740] dark:text-[#c6c0b4]">
                    Nominal Donasi
                  </span>
                  <span className="font-mono font-bold text-[#1b6523] dark:text-[#5cb55d] tabular-nums">
                    Rp {Number(amount).toLocaleString("id-ID")}
                  </span>
                </div>
              )}
            </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            {isFailure && (
              <Link href="/#adopsi-section" className="wn-btn flex-1 text-xs uppercase">
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Coba lagi</span>
              </Link>
            )}
            <Link href="/" className="wn-btn-paper flex-1 text-xs uppercase">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Beranda</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
