"use client";

import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  AlertTriangle,
  Clock,
  RefreshCw,
  Info,
  CheckCircle2,
  ArrowDown,
  ArrowUp,
  ChevronDown,
} from "lucide-react";
import { CountUpNumber } from "./MotionPrimitives";

const STATUS_STYLES = {
  normal: {
    label: "Normal",
    tab: "bg-[#8cd08c] text-black dark:bg-[#2c5e2d] dark:text-[#f7f5ee]",
    dot: "bg-black dark:bg-[#5cb55d]",
  },
  waspada: {
    label: "Waspada",
    tab: "bg-[#f6ef73] text-black dark:bg-[#8c8116] dark:text-[#f7f5ee]",
    dot: "bg-black dark:bg-[#f6ef73]",
  },
  perlu_perhatian: {
    label: "Perlu Perhatian",
    tab: "bg-[#ff2f22] text-white",
    dot: "bg-white",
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

  let totalHotspot = null;
  const mHeadTotal = headline.match(/(\d{1,3}(?:\.\d{3})*|\d+)\s*(?:titik panas|titik)/i);
  if (mHeadTotal) {
    totalHotspot = mHeadTotal[1];
  } else {
    const mTotal = allText.match(/(?:mencapai|terdeteksi|pantauan|terdapat|total)\s+(\d{1,3}(?:\.\d{3})*|\d+)\s*titik/i);
    if (mTotal) totalHotspot = mTotal[1];
  }

  let trend = null;
  const mTrend = allText.match(/(naik|turun|meningkat|penurunan)\s*(?:sebesar\s*)?(\d+(?:[.,]\d+)?%)/i);
  if (mTrend) {
    const isDown = /turun|penurunan/i.test(mTrend[1]);
    const pct = mTrend[2].replace(".", ",");
    trend = { isDown, pct, label: `${isDown ? "Turun" : "Naik"} ${pct}` };
  }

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
  if (mPct) topProvincePct = mPct[1].replace(".", ",");

  let kritisVal = null;
  const mKritis =
    allText.match(/(\d{1,3}(?:\.\d{3})*|\d+)\s*(?:di antaranya merupakan titik berdaya api kritis|titik berdaya api kritis)/i) ||
    allText.match(/(?:termasuk\s*)(\d{1,3}(?:\.\d{3})*|\d+)\s*titik berdaya api kritis/i);
  if (mKritis) kritisVal = mKritis[1];

  let konsentrasiVal = null;
  const konsentrasiLoc = topProvince;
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
      new RegExp(`${topProvince}\\s*\\((\\d{1,3}(?:\\.\\d{3})*|\\d+)\\s*titik\\)`, "i")
    );
    if (mRingkasan) konsentrasiVal = mRingkasan[1];
  }

  let aqiNum = null;
  let aqiCategory = null;
  let aqiStation = null;
  const mAqiNum = allText.match(/(?:AQI|\(AQI\)|US\s*AQI)[^\d]*?(\d{1,3})\b/i);
  if (mAqiNum) aqiNum = mAqiNum[1];
  const mCat = allText.match(/\b(BAIK|SEDANG|TIDAK SEHAT|SANGAT TIDAK SEHAT|BERBAHAYA)\b/i);
  if (mCat) aqiCategory = mCat[1].charAt(0).toUpperCase() + mCat[1].slice(1).toLowerCase();
  const mAqiSentence = sorotanTexts.find((s) => /AQI/i.test(s)) || ringkasan;
  const mSt = mAqiSentence.match(/(?:stasiun|tercatat di|di stasiun)\s+([A-Z][a-z]+)/i);
  if (mSt && !/kategori|sebesar/i.test(mSt[1])) aqiStation = mSt[1];

  const totalHotspotNum = totalHotspot ? Number(totalHotspot.replace(/\./g, "")) : null;

  return {
    totalHotspot,
    totalHotspotNum: Number.isFinite(totalHotspotNum) ? totalHotspotNum : null,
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
  const [expanded, setExpanded] = useState(false);
  const pollTimerRef = useRef(null);
  const loadSummaryRef = useRef(null);

  const loadSummary = useCallback(async () => {
    try {
      const res = await fetch("/api/summary/latest");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Ringkasan tidak tersedia");

      if (json.status === "menyiapkan") {
        setLoading(true);
        if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
        pollTimerRef.current = setTimeout(() => loadSummaryRef.current?.(), 3000);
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

  useEffect(() => {
    loadSummaryRef.current = loadSummary;
  });

  useEffect(() => {
    queueMicrotask(() => loadSummaryRef.current?.());
    return () => {
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    };
  }, []);

  const parsed = useMemo(() => extractSummaryMetrics(summary), [summary]);

  if (loading) {
    return (
      <section aria-label="Ringkasan Kondisi Terkini" aria-busy="true" className="wn-card w-full animate-pulse">
        <div className="border-b border-black dark:border-[#434039] px-5 py-3 flex items-center justify-between">
          <div className="h-4 w-36 bg-black/15 dark:bg-white/10 rounded" />
          <div className="h-6 w-20 bg-black/15 dark:bg-white/10 rounded" />
        </div>
        <div className="p-6 space-y-4">
          <div className="h-7 w-4/5 bg-black/15 dark:bg-white/10 rounded" />
          <div className="h-4 w-full bg-black/10 dark:bg-white/10 rounded" />
          <div className="h-10 w-full bg-black/10 dark:bg-white/10 rounded" />
        </div>
      </section>
    );
  }

  if (error || !summary) {
    return (
      <section
        aria-label="Ringkasan Kondisi Terkini"
        role="status"
        className="wn-card w-full p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#ff2f22] flex-shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-bold">Ringkasan Belum Tersedia</h2>
            <p className="font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4] mt-0.5">
              {error || "Kendala memuat ringkasan."}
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
          className="wn-btn-paper text-xs uppercase self-start sm:self-center"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Coba Lagi</span>
        </button>
      </section>
    );
  }

  const statusStyle = STATUS_STYLES[summary.status_level] || STATUS_STYLES.normal;
  const isTemplate = summary.generated_by === "template";
  const sumberText = Array.isArray(summary.sumber)
    ? summary.sumber.join(", ")
    : "NASA FIRMS, Open-Meteo";
  const isStale = Boolean(summary.stale);
  const cleanWibHour = (str) => (str ? str.replace(/\s*wib/i, "").trim() : "--");
  const formatWibDateTime = (iso, fallbackClock) => {
    if (iso) {
      const d = new Date(iso);
      if (!Number.isNaN(d.getTime())) {
        const datePart = d.toLocaleDateString("id-ID", {
          timeZone: "Asia/Jakarta",
          day: "numeric",
          month: "short",
          year: "numeric",
        });
        const timePart = d
          .toLocaleTimeString("id-ID", {
            timeZone: "Asia/Jakarta",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })
          .replace(":", ".");
        return `${datePart}, ${timePart} WIB`;
      }
    }
    return `${cleanWibHour(fallbackClock)} WIB`;
  };
  const dataAsOfText = formatWibDateTime(
    summary.data_as_of,
    summary.data_as_of_wib_jam
  );
  const generatedText = formatWibDateTime(
    summary.generated_at,
    summary.generated_at_wib_jam
  );

  const rawPctNum = parsed.topProvincePct
    ? parseFloat(parsed.topProvincePct.replace(",", "."))
    : 0;
  const barPct = Math.min(100, Math.max(0, isNaN(rawPctNum) ? 0 : rawPctNum));

  return (
    <section aria-label="Ringkasan Kondisi Terkini" className="wn-card w-full text-black dark:text-[#f7f5ee]">
      {/* Header Bar */}
      <div className="border-b border-black dark:border-[#434039] flex items-stretch justify-between gap-2">
        <div className="px-5 py-3 flex flex-wrap items-center gap-2 min-w-0">
          <span className="text-xs font-bold uppercase tracking-[0.06em] text-[#1b6523] dark:text-[#5cb55d]">
            Ringkasan AI
          </span>
          <span
            className={`inline-flex items-start sm:items-center gap-1 text-[11px] font-mono leading-snug ${
              isStale ? "text-[#b31b12] dark:text-[#ff6b61] font-semibold" : "text-[#4a4740] dark:text-[#c6c0b4]"
            }`}
          >
            <Clock className="w-3 h-3 flex-shrink-0 mt-0.5 sm:mt-0" />
            <span>
              Data per {dataAsOfText} &middot; diperbarui {generatedText}
            </span>
          </span>
        </div>

        <div
          className={`px-4 py-2.5 border-l border-black dark:border-[#434039] rounded-tl-[20px] flex items-center gap-2 text-xs font-bold uppercase tracking-[0.05em] flex-shrink-0 ${statusStyle.tab}`}
        >
          <span className={`w-2 h-2 rounded-full ${statusStyle.dot}`} />
          <span>{statusStyle.label}</span>
        </div>
      </div>

      {/* Concise Main Body */}
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5 flex-1">
            <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] leading-snug">
              {summary.headline}
            </h2>
            <p className="font-serif text-[15px] text-[#4a4740] dark:text-[#d8d3c8] leading-relaxed line-clamp-2">
              {summary.ringkasan}
            </p>
          </div>

          {parsed.totalHotspot && (
            <div className="sm:border-l border-black dark:border-[#434039] sm:pl-5 flex flex-row sm:flex-col items-baseline sm:items-end justify-between gap-2 flex-shrink-0">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#4a4740] dark:text-[#c6c0b4]">
                Titik Panas 24J
              </span>
              <div className="flex items-center gap-2">
                <CountUpNumber
                  value={parsed.totalHotspotNum ?? parsed.totalHotspot}
                  className="font-mono text-3xl sm:text-4xl font-bold tabular-nums tracking-tight"
                />
                {parsed.trend && (
                  <span
                    className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full border border-black text-[11px] font-bold ${
                      parsed.trend.isDown ? "bg-[#8cd08c] text-black" : "bg-[#ff2f22] text-white"
                    }`}
                  >
                    {parsed.trend.isDown ? <ArrowDown className="w-3 h-3" /> : <ArrowUp className="w-3 h-3" />}
                    <span>{parsed.trend.pct}</span>
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* National Spread Bar (animated fill) */}
        {parsed.topProvince && parsed.topProvincePct && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="uppercase tracking-[0.05em] text-[#4a4740] dark:text-[#c6c0b4]">
                Sebaran Tertinggi
              </span>
              <span className="font-mono tabular-nums">
                {parsed.topProvince} &mdash; {parsed.topProvincePct}
              </span>
            </div>
            <div className="w-full h-3 rounded-full border border-black dark:border-[#434039] bg-[#ebe5de] dark:bg-[#141413] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${barPct}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="h-full bg-[#5cb55d] border-r border-black"
                role="progressbar"
                aria-valuenow={barPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Sebaran titik panas di ${parsed.topProvince}`}
              />
            </div>
          </div>
        )}

        {/* Expandable Breakdown & Source Note */}
        <div>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="w-full py-2 px-3 rounded-[10px] border border-black dark:border-[#434039] bg-[#ebe5de] dark:bg-[#141413] hover:bg-[#f6ef73] hover:text-black transition-colors flex items-center justify-between text-xs font-bold uppercase tracking-[0.04em] cursor-pointer"
          >
            <span>{expanded ? "Tutup Rincian" : "Lihat Rincian & Sumber"}</span>
            <motion.span
              animate={{ rotate: expanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="w-4 h-4" />
            </motion.span>
          </button>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="pt-3 space-y-3">
                  <div className="border-t border-b border-black dark:border-[#434039] divide-y divide-black/25 dark:divide-[#434039] text-sm">
                    {parsed.kritisVal && (
                      <div className="py-2 flex items-center justify-between gap-4">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#4a4740] dark:text-[#c6c0b4]">
                          Daya Api Kritis (&ge; 40 MW)
                        </span>
                        <span className="font-mono font-bold tabular-nums">
                          {parsed.kritisVal} titik
                        </span>
                      </div>
                    )}
                    {parsed.konsentrasiVal && parsed.konsentrasiLoc && (
                      <div className="py-2 flex items-center justify-between gap-4">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#4a4740] dark:text-[#c6c0b4]">
                          Konsentrasi Puncak
                        </span>
                        <span className="font-mono font-bold tabular-nums">
                          {parsed.konsentrasiVal} &middot; {parsed.konsentrasiLoc}
                        </span>
                      </div>
                    )}
                    {parsed.aqiNum && (
                      <div className="py-2 flex items-center justify-between gap-4">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#4a4740] dark:text-[#c6c0b4]">
                          Udara Stasiun Utama
                        </span>
                        <span className="font-mono font-bold tabular-nums">
                          AQI {parsed.aqiNum} {parsed.aqiStation ? `(${parsed.aqiStation})` : ""}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4a4740] dark:text-[#c6c0b4]">
                    <span className="font-serif italic flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>Hotspot adalah indikasi termal satelit, bukan kebakaran terkonfirmasi.</span>
                    </span>
                    <div className="flex items-center gap-2">
                      {isTemplate && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-black dark:border-[#434039] bg-[#ebe5de] dark:bg-[#141413] text-[10px] font-semibold">
                          <CheckCircle2 className="w-3 h-3 text-[#1b6523] dark:text-[#5cb55d]" />
                          <span>Deterministik</span>
                        </span>
                      )}
                      <span className="font-mono text-[10px] uppercase">{sumberText}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
