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

export const STATUS_LEVEL_THRESHOLDS = {
  perlu_perhatian: {
    kritisCount: 100,
    maxAqi: 150,
    stasiunRawan: 3,
    deltaPersen: 50,
  },
  waspada: {
    kritisCount: 10,
    maxAqi: 100,
    stasiunRawan: 1,
    deltaPersen: 20,
  },
};

/**
 * Menentukan status_level secara deterministik dari facts.
 * LLM tidak pernah menentukan level ini.
 */
export function computeStatusLevel({ kritisCount = 0, maxAqi = null, stasiunRawan = 0, deltaPersen = null }) {
  const p = STATUS_LEVEL_THRESHOLDS.perlu_perhatian;
  if (
    kritisCount >= p.kritisCount ||
    (maxAqi != null && maxAqi > p.maxAqi) ||
    stasiunRawan >= p.stasiunRawan ||
    (deltaPersen != null && deltaPersen >= p.deltaPersen)
  ) {
    return "perlu_perhatian";
  }

  const w = STATUS_LEVEL_THRESHOLDS.waspada;
  if (
    kritisCount >= w.kritisCount ||
    (maxAqi != null && maxAqi > w.maxAqi) ||
    stasiunRawan >= w.stasiunRawan ||
    (deltaPersen != null && deltaPersen >= w.deltaPersen)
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
