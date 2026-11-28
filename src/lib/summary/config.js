// Konfigurasi deterministik untuk modul Ringkasan Kondisi Terkini

export const CRITICAL_FRP_MIN = 40;
export const CRITICAL_BRIGHTNESS_MIN = 340;

/**
 * Definisi titik berdaya api kritis (identik dengan kartu dashboard).
 * @param {{ frp?: number, brightness?: number }} h
 * @returns {boolean}
 */
export function isCriticalHotspot(h) {
  if (!h) return false;
  return (h.frp ?? 0) >= CRITICAL_FRP_MIN || (h.brightness ?? 0) >= CRITICAL_BRIGHTNESS_MIN;
}

export const DEDUPE_COORD_DECIMALS = 3;
export const DEDUPE_TIME_WINDOW_MS = 30 * 60 * 1000;

export const HIGH_CONFIDENCE_MODIS_MIN = 80;
export const LOW_CONFIDENCE_MODIS_MAX = 40;

export const DELTA_MIN_PREV_COUNT = 30;
export const CONCENTRATION_HIGH_PCT = 50;
export const CLUSTER_GRID_DEG = 0.25;
export const STATION_RADIUS_KM = 100;
export const STATIC_SOURCE_RADIUS_KM = 2;

export const SUMMARY_TTL_HOURS = Number(process.env.SUMMARY_TTL_HOURS) || 3;
export const SUMMARY_STALE_HOURS = 6;
export const SUMMARY_HISTORY_LIMIT = 30;

export const DEFAULT_GEMINI_MODEL = "gemini-3-flash-preview";
export const DEFAULT_GEMINI_FALLBACK_MODELS = ["gemini-3.8-flash"];

/**
 * Ambang batas status level ringkasan secara deterministik:
 * Berbasis perubahan tren vs rata-rata 7 hari (atau delta vs 24h sebelumnya),
 * jumlah stasiun rawan (FDRS TINGGI / EKSTREM), dan tingkat AQI tertinggi.
 * Tidak menggunakan angka absolut titik kritis agar adaptif terhadap variasi musiman.
 *
 * Aturan singkat:
 * - PERLU_PERHATIAN: Lonjakan tren >= 50% ATAU stasiun rawan >= 3 ATAU US-AQI > 150 (Tidak Sehat/Berbahaya).
 * - WASPADA: Lonjakan tren >= 20% ATAU stasiun rawan >= 1 ATAU US-AQI > 100 (Tidak Sehat Sensitif).
 * - NORMAL: Tren stabil/turun di bawah ambang waspada, 0 stasiun rawan, dan AQI <= 100.
 */
export const STATUS_LEVEL_THRESHOLDS = {
  perlu_perhatian: {
    selisihVsRata7hPersen: 50,
    stasiunRawan: 3,
    maxAqi: 150,
  },
  waspada: {
    selisihVsRata7hPersen: 20,
    stasiunRawan: 1,
    maxAqi: 100,
  },
};

/**
 * Menentukan status_level secara deterministik dari facts.
 * LLM tidak pernah menentukan level ini.
 */
export function computeStatusLevel({
  selisihVsRata7hPersen = null,
  deltaPersen = null,
  stasiunRawan = 0,
  maxAqi = null,
}) {
  // Gunakan deviasi vs rata-rata 7 hari sebagai indikator utama lonjakan tren;
  // Jika rata-rata 7 hari belum mencukupi (mis. data historis FIRMS terbatas), gunakan delta persen 24h.
  const lonjakanTren = selisihVsRata7hPersen ?? deltaPersen;

  const p = STATUS_LEVEL_THRESHOLDS.perlu_perhatian;
  if (
    (lonjakanTren != null && lonjakanTren >= p.selisihVsRata7hPersen) ||
    stasiunRawan >= p.stasiunRawan ||
    (maxAqi != null && maxAqi > p.maxAqi)
  ) {
    return "perlu_perhatian";
  }

  const w = STATUS_LEVEL_THRESHOLDS.waspada;
  if (
    (lonjakanTren != null && lonjakanTren >= w.selisihVsRata7hPersen) ||
    stasiunRawan >= w.stasiunRawan ||
    (maxAqi != null && maxAqi > w.maxAqi)
  ) {
    return "waspada";
  }

  return "normal";
}

export const FORBIDDEN_PHRASES = [
  "frp >= 40",
  "frp ≥ 40",
  "frp>=40",
  "frp≥40",
  "dibakar",
  "disengaja",
  "pembakaran sengaja",
  "pelaku",
  "tersangka",
  "oknum",
  "perusahaan",
  "korporasi",
  "dipastikan",
  "pasti terjadi",
  "sudah terkonfirmasi kebakaran",
];
