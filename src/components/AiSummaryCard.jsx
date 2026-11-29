"use client";

import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import {
  Sparkles,
  AlertTriangle,
  Clock,
  RefreshCw,
  Info,
  CheckCircle2,
  Flame,
  Activity,
  CloudSun,
  ArrowDown,
  ArrowUp,
} from "lucide-react";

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

const PROVINCE_KEYWORDS = [
  "Papua Selatan",
  "Papua Tengah",
  "Papua Pegunungan",
  "Papua Barat Daya",
  "Papua Barat",
  "Papua",
  "Kalimantan Barat",
  "Kalimantan Tengah",
  "Kalimantan Selatan",
  "Kalimantan Timur",
  "Kalimantan Utara",
  "Sumatera Selatan",
  "Sumatera Utara",
  "Sumatera Barat",
  "Riau",
  "Jambi",
  "Aceh",
  "Kepulauan Riau",
  "Bangka Belitung",
  "Lampung",
  "Nusa Tenggara Timur",
  "Nusa Tenggara Barat",
  "Sulawesi Tengah",
  "Sulawesi Selatan",
  "Sulawesi Tenggara",
];

function extractSummaryMetrics(summary) {
  if (!summary) return {};

  const headline = summary.headline || "";
  const ringkasan = summary.ringkasan || "";
  const sorotanTexts = Array.isArray(summary.sorotan)
    ? summary.sorotan.map((s) => s?.teks || "")
    : [];
  const allText = [headline, ringkasan, ...sorotanTexts].join(" ");

  // 1. Total Titik Panas
  let totalHotspot = null;
  const mHeadTotal = headline.match(
    /(\d{1,3}(?:\.\d{3})*|\d+)\s*(?:titik panas|titik)/i
  );
  if (mHeadTotal) {
    totalHotspot = mHeadTotal[1];
  } else {
    const mTotal = allText.match(
      /(?:mencapai|terdeteksi|pantauan|terdapat|total)\s+(\d{1,3}(?:\.\d{3})*|\d+)\s*titik/i
    );
    if (mTotal) totalHotspot = mTotal[1];
  }

  // 2. Chip Tren
  let trend = null;
  const mTrend = allText.match(
    /(naik|turun|meningkat|penurunan)\s*(?:sebesar\s*)?(\d+(?:[.,]\d+)?%)/i
  );
  if (mTrend) {
    const isDown = /turun|penurunan/i.test(mTrend[1]);
    const pct = mTrend[2].replace(".", ",");
    trend = {
      isDown,
      pct,
      label: `${isDown ? "Turun" : "Naik"} ${pct}`,
    };
  }

  // 3. Provinsi Teratas & Persentase Sebaran
  let topProvince = null;
  for (const prov of PROVINCE_KEYWORDS) {
    if (allText.includes(prov)) {
      topProvince = prov;
      break;
    }
  }

  let topProvincePct = null;
  const mPct =
    allText.match(/(\d+(?:[.,]\d+)?%)\s*(?:nasional|dari total)/i) ||
    allText.match(/(?:mencakup|mencapai)\s+(\d+(?:[.,]\d+)?%)/i);
  if (mPct) {
    topProvincePct = mPct[1].replace(".", ",");
  }

  // 4. Kartu Sorotan 1: Daya Api Kritis
  let kritisVal = null;
  const mKritis =
    allText.match(
      /(\d{1,3}(?:\.\d{3})*|\d+)\s*(?:di antaranya merupakan titik berdaya api kritis|titik berdaya api kritis)/i
    ) ||
    allText.match(
      /(?:termasuk\s*)(\d{1,3}(?:\.\d{3})*|\d+)\s*titik berdaya api kritis/i
    );
  if (mKritis) {
    kritisVal = mKritis[1];
  }

  // 5. Kartu Sorotan 2: Konsentrasi Tertinggi
  let konsentrasiVal = null;
  let konsentrasiLoc = topProvince;
  for (const s of sorotanTexts) {
    const m =
      s.match(/(?:sebanyak|mencatat|total)\s+(\d{1,3}(?:\.\d{3})*|\d+)\s*titik/i) ||
      s.match(/(\d{1,3}(?:\.\d{3})*|\d+)\s*titik/i);
    if (m && m[1] !== totalHotspot) {
      konsentrasiVal = m[1];
      break;
    }
  }
  if (!konsentrasiVal && topProvince) {
    const mRingkasan = ringkasan.match(
      new RegExp(
        `${topProvince}\\s*\\((\\d{1,3}(?:\\.\\d{3})*|\\d+)\\s*titik\\)`,
        "i"
      )
    );
    if (mRingkasan) konsentrasiVal = mRingkasan[1];
  }

  // 6. Kartu Sorotan 3: Kualitas Udara Stasiun Utama
  let aqiNum = null;
  let aqiCategory = null;
  let aqiStation = null;
  const mAqiNum = allText.match(
    /(?:AQI|\(AQI\)|US\s*AQI)[^\d]*?(\d{1,3})\b/i
  );
  if (mAqiNum) {
    aqiNum = mAqiNum[1];
  }
  const mCat = allText.match(
    /\b(BAIK|SEDANG|TIDAK SEHAT|SANGAT TIDAK SEHAT|BERBAHAYA)\b/i
  );
  if (mCat) {
    aqiCategory =
      mCat[1].charAt(0).toUpperCase() + mCat[1].slice(1).toLowerCase();
  }
  const mAqiSentence =
    sorotanTexts.find((s) => /AQI/i.test(s)) || ringkasan;
  const mSt = mAqiSentence.match(
    /(?:stasiun|tercatat di|di stasiun)\s+([A-Z][a-z]+)/i
  );
  if (mSt && !/kategori|sebesar/i.test(mSt[1])) {
    aqiStation = mSt[1];
  }

  return {
    totalHotspot,
    trend,
    topProvince,
    topProvincePct,
    kritisVal,
    konsentrasiVal,
    konsentrasiLoc,
    aqiNum,
    aqiCategory,
    aqiStation,
  };
}

export default function AiSummaryCard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cardReady, setCardReady] = useState(false);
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
        setLoading(true);
        if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
        pollTimerRef.current = setTimeout(() => {
          loadSummaryRef.current?.();
        }, 3000);
      } else {
        setSummary(json);
        setError(null);
        setLoading(false);
        // Memicu transisi fade-in
        setTimeout(() => setCardReady(true), 50);
      }
    } catch (err) {
      setError(err?.message || "Gagal memuat ringkasan kondisi terkini");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummaryRef.current = loadSummary;
  });

  useEffect(() => {
    queueMicrotask(() => {
      loadSummaryRef.current?.();
    });
    return () => {
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    };
  }, []);

  const parsed = useMemo(() => extractSummaryMetrics(summary), [summary]);

  if (loading) {
    return (
      <section
        aria-label="Ringkasan Kondisi Terkini"
        aria-busy="true"
        className="w-full rounded-2xl bg-white dark:bg-[#101622] border border-slate-200 dark:border-zinc-800/80 p-4 sm:p-6 shadow-sm animate-pulse space-y-5"
      >
        {/* Header Skeleton */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="h-5 w-44 rounded-md bg-slate-200 dark:bg-zinc-800" />
            <div className="h-5 w-24 rounded-full bg-slate-200 dark:bg-zinc-800" />
          </div>
          <div className="h-4 w-48 rounded bg-slate-200 dark:bg-zinc-800" />
        </div>

        {/* 2 Kolom Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center pt-1">
          <div className="lg:col-span-8 space-y-2">
            <div className="h-6 w-3/4 rounded-md bg-slate-200 dark:bg-zinc-800" />
            <div className="h-4 w-full rounded bg-slate-200 dark:bg-zinc-800" />
            <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-zinc-800" />
          </div>
          <div className="lg:col-span-4 flex items-center lg:justify-end gap-3 border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-zinc-800/60 pt-3 lg:pt-0 lg:pl-6">
            <div className="h-10 w-24 rounded-md bg-slate-200 dark:bg-zinc-800" />
            <div className="h-6 w-20 rounded-full bg-slate-200 dark:bg-zinc-800" />
          </div>
        </div>

        {/* Bilah Sebaran Skeleton */}
        <div className="space-y-1.5 pt-1">
          <div className="flex justify-between">
            <div className="h-3 w-28 rounded bg-slate-200 dark:bg-zinc-800" />
            <div className="h-3 w-36 rounded bg-slate-200 dark:bg-zinc-800" />
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-zinc-800" />
        </div>

        {/* 3 Kartu Sorotan Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          <div className="h-20 rounded-xl bg-slate-100 dark:bg-zinc-900/80 border border-slate-200/60 dark:border-zinc-800/60" />
          <div className="h-20 rounded-xl bg-slate-100 dark:bg-zinc-900/80 border border-slate-200/60 dark:border-zinc-800/60" />
          <div className="h-20 rounded-xl bg-slate-100 dark:bg-zinc-900/80 border border-slate-200/60 dark:border-zinc-800/60" />
        </div>

        {/* Footer Skeleton */}
        <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/60 flex justify-between">
          <div className="h-3 w-64 rounded bg-slate-200 dark:bg-zinc-800" />
          <div className="h-3 w-36 rounded bg-slate-200 dark:bg-zinc-800" />
        </div>
      </section>
    );
  }

  if (error || !summary) {
    return (
      <section
        aria-label="Ringkasan Kondisi Terkini"
        role="status"
        className="w-full rounded-2xl bg-white dark:bg-[#101622] border border-slate-200 dark:border-zinc-800/80 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-opacity duration-300"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Ringkasan Kondisi Terkini Belum Tersedia
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              {error || "Terjadi kendala saat mengambil ringkasan."} Data
              real-time tetap tersedia pada kartu statistik di bawah.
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

  const statusStyle =
    STATUS_STYLES[summary.status_level] || STATUS_STYLES.normal;
  const isTemplate = summary.generated_by === "template";
  const sumberText = Array.isArray(summary.sumber)
    ? summary.sumber.join(", ")
    : "NASA FIRMS, Open-Meteo";

  // Data lebih dari 6 jam lebih tua dari waktu sekarang (dihitung oleh server berdasarkan SUMMARY_STALE_HOURS)
  const isStale = Boolean(summary.stale);

  // Format jam WIB bersih
  const cleanWibHour = (str) =>
    str ? str.replace(/\s*wib/i, "").trim() : "--";
  const dataAsOfClock = cleanWibHour(summary.data_as_of_wib_jam);
  const generatedClock = cleanWibHour(summary.generated_at_wib_jam);

  // Perhitungan persentase bilah sebaran
  const rawPctNum = parsed.topProvincePct
    ? parseFloat(parsed.topProvincePct.replace(",", "."))
    : 0;
  const barPct = Math.min(100, Math.max(0, isNaN(rawPctNum) ? 0 : rawPctNum));

  return (
    <section
      aria-label="Ringkasan Kondisi Terkini"
      className={`w-full rounded-2xl bg-white dark:bg-[#101622] border ${
        statusStyle.border
      } p-4 sm:p-6 shadow-sm space-y-5 transition-opacity duration-300 ease-in-out ${
        cardReady ? "opacity-100" : "opacity-90"
      }`}
    >
      {/* 1. HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ringkasan kondisi terkini</span>
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${statusStyle.badge}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
            <span>{statusStyle.label}</span>
          </span>
        </div>

        <div
          className={`flex items-center gap-1.5 text-[11px] ${
            isStale
              ? "text-amber-600 dark:text-amber-400 font-semibold"
              : "text-slate-500 dark:text-zinc-400"
          }`}
          title={
            isStale
              ? "Data satelit lebih dari 6 jam lalu atau belum diperbarui"
              : undefined
          }
        >
          <Clock className="w-3.5 h-3.5 flex-shrink-0" />
          <span>
            Data per {dataAsOfClock} WIB · diperbarui {generatedClock}
          </span>
        </div>
      </div>

      {/* 2. DUA KOLOM DI DESKTOP (SATU KOLOM DI HP) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center">
        {/* Kolom Kiri: Judul & Ringkasan 2 Kalimat */}
        <div className="lg:col-span-8 space-y-1.5">
          <h2 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">
            {summary.headline}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
            {summary.ringkasan}
          </p>
        </div>

        {/* Kolom Kanan: Angka Total Titik Panas Besar & Chip Tren */}
        {parsed.totalHotspot && (
          <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-center border-t lg:border-t-0 lg:border-l border-slate-200/80 dark:border-zinc-800/80 pt-3 lg:pt-0 lg:pl-6">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 mb-0.5">
              Total Titik Panas (24 Jam)
            </span>
            <div className="flex items-center gap-3">
              <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight tabular-nums">
                {parsed.totalHotspot}
              </span>

              {parsed.trend && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-bold ${
                    parsed.trend.isDown
                      ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70"
                      : "bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800/70"
                  }`}
                  title={`Tren dibandingkan periode sebelumnya: ${parsed.trend.label}`}
                >
                  {parsed.trend.isDown ? (
                    <ArrowDown className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowUp className="w-3.5 h-3.5" />
                  )}
                  <span>{parsed.trend.pct}</span>
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 3. BILAH SEBARAN NASIONAL */}
      {parsed.topProvince && parsed.topProvincePct && (
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600 dark:text-zinc-400">
              Sebaran nasional
            </span>
            <span className="font-bold text-slate-900 dark:text-white">
              {parsed.topProvince} {parsed.topProvincePct}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-zinc-800/90 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-500 dark:bg-amber-400 transition-all duration-500"
              style={{ width: `${barPct}%` }}
              role="progressbar"
              aria-valuenow={barPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Sebaran titik panas di ${parsed.topProvince}`}
            />
          </div>
        </div>
      )}

      {/* 4. TIGA KARTU SOROTAN KECIL */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
        {/* Kartu 1: Daya Api Kritis */}
        {parsed.kritisVal && (
          <div className="rounded-xl bg-slate-50 dark:bg-zinc-900/70 border border-slate-200/80 dark:border-zinc-800 p-3.5 flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900/60 flex items-center justify-center text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5">
              <Flame className="w-4 h-4 fill-red-500 text-red-500" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
                Daya Api Kritis
              </span>
              <span className="block text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight tabular-nums truncate">
                {parsed.totalHotspot
                  ? `${parsed.kritisVal} dari ${parsed.totalHotspot}`
                  : `${parsed.kritisVal} titik`}
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                FRP ≥ 40 MW / Intensitas Tinggi
              </span>
            </div>
          </div>
        )}

        {/* Kartu 2: Konsentrasi Tertinggi */}
        {parsed.konsentrasiVal && parsed.konsentrasiLoc && (
          <div className="rounded-xl bg-slate-50 dark:bg-zinc-900/70 border border-slate-200/80 dark:border-zinc-800 p-3.5 flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/60 flex items-center justify-center text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5">
              <Activity className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
                Konsentrasi Tertinggi
              </span>
              <span className="block text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight tabular-nums truncate">
                {parsed.konsentrasiVal} {parsed.konsentrasiLoc}
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                {parsed.topProvincePct
                  ? `${parsed.topProvincePct} dari total temuan`
                  : "Wilayah terbanyak terdeteksi"}
              </span>
            </div>
          </div>
        )}

        {/* Kartu 3: Kualitas Udara Stasiun Utama */}
        {parsed.aqiNum && (
          <div className="rounded-xl bg-slate-50 dark:bg-zinc-900/70 border border-slate-200/80 dark:border-zinc-800 p-3.5 flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5">
              <CloudSun className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
                Kualitas Udara
              </span>
              <span className="block text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight tabular-nums truncate">
                AQI {parsed.aqiNum}{" "}
                {parsed.aqiCategory ? parsed.aqiCategory : ""}
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                {parsed.aqiStation
                  ? `Stasiun ${parsed.aqiStation}`
                  : "Stasiun Pantau Tertinggi"}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 5. FOOTER */}
      <div className="pt-2 border-t border-slate-200/80 dark:border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-zinc-400">
        <p className="flex items-start sm:items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 flex-shrink-0 mt-0.5 sm:mt-0" />
          <span>
            Dibuat otomatis oleh AI, bisa keliru. Hotspot adalah indikasi,
            bukan kebakaran terkonfirmasi.
          </span>
        </p>

        <div className="flex items-center gap-2 self-start sm:self-center">
          {isTemplate && (
            <span
              title={
                summary.fallback_reason
                  ? `Alasan fallback: ${summary.fallback_reason}`
                  : undefined
              }
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-[10px] font-semibold text-slate-600 dark:text-zinc-400 cursor-help whitespace-nowrap"
            >
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              <span>Template Deterministik</span>
            </span>
          )}
          <span className="font-medium text-slate-600 dark:text-zinc-400 whitespace-nowrap">
            Sumber: {sumberText}
          </span>
        </div>
      </div>
    </section>
  );
}
