import { fetchFirmsHotspots } from "./firms.js";

export const PRIORITY_PROVINCE_LIMIT = 5;
export const PRIORITY_CACHE_TTL_MS = 10 * 60 * 1000;
export const PRIORITY_WINDOW_LABEL = "24 jam terakhir";

// Nilai cadangan resolveIndonesianGeography yang bukan nama provinsi resmi
export const NON_PROVINCE_FALLBACKS = new Set(["indonesia", "sumatera"]);

const priorityCache = new Map();

export function invalidatePriorityProvincesCache() {
  priorityCache.clear();
}

/**
 * Mengambil daftar provinsi prioritas dari provinceBreakdown fetchFirmsHotspots().
 * Menggunakan cache memori 10 menit dan mode degraded aman jika sumber gagal.
 */
export async function getPriorityProvinces({
  limit = PRIORITY_PROVINCE_LIMIT,
  fetchHotspotsFn = fetchFirmsHotspots,
  nowMs = Date.now(),
  useCache = true,
} = {}) {
  const safeLimit =
    Number.isInteger(limit) && limit > 0 ? limit : PRIORITY_PROVINCE_LIMIT;

  if (useCache) {
    const cached = priorityCache.get(safeLimit);
    if (cached && nowMs - cached.cachedAt < PRIORITY_CACHE_TTL_MS) {
      return cached.data;
    }
  }

  try {
    const payload = await fetchHotspotsFn(false);
    if (!payload || payload.success === false) {
      return {
        provinces: [],
        asOf: null,
        windowLabel: PRIORITY_WINDOW_LABEL,
        degraded: true,
      };
    }

    const breakdown = Array.isArray(payload.provinceBreakdown)
      ? payload.provinceBreakdown
      : [];

    let unmappedFallbackCount = 0;
    const validItems = [];

    for (const item of breakdown) {
      if (!item || typeof item.province !== "string") continue;
      const name = item.province.trim();
      const count = Number(item.count);
      if (!name || count < 1) continue;

      if (NON_PROVINCE_FALLBACKS.has(name.toLowerCase())) {
        unmappedFallbackCount += Math.round(count);
        continue;
      }

      validItems.push({
        name,
        hotspotCount: Math.round(count),
      });
    }

    const provinces = validItems
      .sort((a, b) => b.hotspotCount - a.hotspotCount)
      .slice(0, safeLimit);

    const parsedTs = payload.timestamp ? Date.parse(payload.timestamp) : NaN;
    const asOf = !Number.isNaN(parsedTs)
      ? new Date(parsedTs).toISOString()
      : new Date(nowMs).toISOString();

    const result = {
      provinces,
      asOf,
      windowLabel: PRIORITY_WINDOW_LABEL,
      degraded: false,
      ...(unmappedFallbackCount > 0 ? { _unmappedFallbackCount: unmappedFallbackCount } : {}),
    };

    if (useCache) {
      priorityCache.set(safeLimit, { cachedAt: nowMs, data: result });
    }

    return result;
  } catch {
    return {
      provinces: [],
      asOf: null,
      windowLabel: PRIORITY_WINDOW_LABEL,
      degraded: true,
    };
  }
}
