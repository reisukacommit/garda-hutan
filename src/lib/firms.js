import dns from "dns";
import {
  isCriticalHotspot,
  DEDUPE_COORD_DECIMALS,
  DEDUPE_TIME_WINDOW_MS,
  HIGH_CONFIDENCE_MODIS_MIN,
  LOW_CONFIDENCE_MODIS_MAX,
} from "./summary/config.js";

try {
  dns.setDefaultResultOrder("ipv4first");
} catch (e) {}

export const FIRMS_SATELLITES = ["VIIRS_NOAA20_NRT", "VIIRS_NOAA21_NRT"];
export { isCriticalHotspot };

// Cache bersama untuk semua rute (hotspots + chat) agar tidak fetch ganda & tidak divergen
let cachedPayload = null;
let lastCacheTime = 0;
const CACHE_TTL_MS = 3 * 60 * 1000;

// Cache terpisah untuk fetch multi-hari (facts.js) agar tidak memanggil FIRMS berulang
const multiDayCache = new Map();

export function formatSatelliteLabel(sat) {
  return sat.replace("_NRT", "").replace(/_/g, " ");
}

export function parseFirmsTimestampMs(acqDate, acqTimeRaw) {
  if (!acqDate) return null;
  const padded = String(acqTimeRaw || "0000").trim().padStart(4, "0");
  const hh = padded.slice(0, 2);
  const mm = padded.slice(2, 4);
  const ms = Date.parse(`${acqDate}T${hh}:${mm}:00Z`);
  return Number.isNaN(ms) ? null : ms;
}

export function normalizeConfidence(rawConf) {
  const val = String(rawConf ?? "n").trim().toLowerCase();
  if (val === "h" || val === "high") return "high";
  if (val === "l" || val === "low") return "low";
  if (val === "n" || val === "nominal") return "nominal";
  const num = Number(val);
  if (!Number.isNaN(num)) {
    if (num >= HIGH_CONFIDENCE_MODIS_MIN) return "high";
    if (num < LOW_CONFIDENCE_MODIS_MAX) return "low";
    return "nominal";
  }
  return "nominal";
}

/**
 * Deduplikasi klasik (koordinat ~3 desimal saja) untuk mempertahankan perilaku lama dashboard.
 */
export function dedupeHotspotsLegacy(combined) {
  const seen = new Set();
  const unique = [];
  for (const h of combined) {
    const key = `${h.lat.toFixed(DEDUPE_COORD_DECIMALS)}_${h.lng.toFixed(DEDUPE_COORD_DECIMALS)}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(h);
    }
  }
  return unique;
}

/**
 * Deduplikasi lintas satelit berbasis koordinat (~3 desimal) dan selisih waktu <= 30 menit.
 * Jika duplikat ditemukan dalam jendela waktu, pertahankan titik dengan FRP lebih tinggi.
 */
export function dedupeHotspots(
  rows,
  { coordDecimals = DEDUPE_COORD_DECIMALS, timeWindowMs = DEDUPE_TIME_WINDOW_MS } = {}
) {
  const sorted = [...rows].sort((a, b) => (a.acqTimestampMs ?? 0) - (b.acqTimestampMs ?? 0));
  const buckets = new Map();
  const unique = [];

  for (const h of sorted) {
    const key = `${h.lat.toFixed(coordDecimals)}_${h.lng.toFixed(coordDecimals)}`;
    const ts = h.acqTimestampMs ?? 0;
    const list = buckets.get(key) || [];
    const dupIdx = list.findIndex((entry) => Math.abs(ts - (entry.item.acqTimestampMs ?? 0)) <= timeWindowMs);

    if (dupIdx === -1) {
      const outIdx = unique.length;
      unique.push(h);
      list.push({ item: h, outIdx });
      buckets.set(key, list);
    } else {
      const existing = list[dupIdx];
      if ((h.frp || 0) > (existing.item.frp || 0)) {
        unique[existing.outIdx] = h;
        list[dupIdx] = { item: h, outIdx: existing.outIdx };
      }
    }
  }

  return unique;
}

/**
 * Agregasi metrik inti hotspot — satu sumber kebenaran untuk dashboard dan facts.js.
 */
export function aggregateHotspotMetrics(uniqueRows) {
  const sorted = [...uniqueRows].sort((a, b) => (b.frp || 0) - (a.frp || 0));
  const totalCount = sorted.length;
  const criticalCount = sorted.filter(isCriticalHotspot).length;
  const maxFrp = sorted.reduce((max, h) => Math.max(max, h.frp || 0), 0);
  const avgBrightness = totalCount > 0 ? sorted.reduce((acc, h) => acc + (h.brightness || 0), 0) / totalCount : 0;

  const provMap = {};
  for (const h of sorted) {
    provMap[h.province] = (provMap[h.province] || 0) + 1;
  }
  const provinceBreakdown = Object.entries(provMap)
    .map(([province, count]) => ({ province, count }))
    .sort((a, b) => b.count - a.count);

  return {
    sorted,
    totalCount,
    criticalCount,
    maxFrp: Math.round(maxFrp * 10) / 10,
    avgBrightness: Math.round(avgBrightness * 10) / 10,
    provinceBreakdown,
  };
}

export async function fetchFirmsHotspots(forceRefresh = false) {
  const multiDayRes = await fetchFirmsMultiDayHotspots(8, forceRefresh);
  if (!multiDayRes.success && (!multiDayRes.data || multiDayRes.data.length === 0)) {
    return {
      success: false,
      source: `NASA FIRMS Earthdata Live (${multiDayRes.sourcesUsed?.join(" + ") || "None"})`,
      count: 0,
      timestamp: multiDayRes.timestamp || new Date().toISOString(),
      metrics: {
        totalHotspots: 0,
        criticalFires: 0,
        peakFrpMw: 0,
        avgBrightnessKelvin: 0,
        activeSatellites: multiDayRes.sourcesUsed || [],
      },
      provinceBreakdown: [],
      data: [],
      fromCache: multiDayRes.fromCache || false,
    };
  }

  // Deduplikasi lintas satelit (selisih waktu <= 30 menit)
  const dedupedAll = dedupeHotspots(multiDayRes.data);
  const validTimed = dedupedAll.filter((h) => h.acqTimestampMs != null);
  const dataAsOfMs = validTimed.length
    ? validTimed.reduce((max, h) => Math.max(max, h.acqTimestampMs), 0)
    : Date.now();

  // Jendela rolling 24 jam tepat [data_as_of - 24 jam, data_as_of]
  const window24Start = dataAsOfMs - 24 * 3600 * 1000;
  const current24 = dedupedAll.filter(
    (h) => h.acqTimestampMs != null && h.acqTimestampMs > window24Start && h.acqTimestampMs <= dataAsOfMs
  );

  const { sorted, totalCount, criticalCount, maxFrp, avgBrightness, provinceBreakdown } =
    aggregateHotspotMetrics(current24);

  const payload = {
    success: true,
    source: `NASA FIRMS Earthdata Live (${multiDayRes.sourcesUsed.join(" + ")})`,
    count: totalCount,
    timestamp: new Date(dataAsOfMs).toISOString(),
    metrics: {
      totalHotspots: totalCount,
      criticalFires: criticalCount,
      peakFrpMw: maxFrp,
      avgBrightnessKelvin: avgBrightness,
      activeSatellites: multiDayRes.sourcesUsed,
    },
    provinceBreakdown,
    data: sorted,
  };

  return { ...payload, fromCache: multiDayRes.fromCache || false };
}

/**
 * Mengambil data FIRMS multi-hari (maks 5 hari per panggilan API FIRMS; untuk > 5 hari digabung 2 window)
 * dengan cache pendek bersama agar tidak memanggil FIRMS berulang.
 */
export async function fetchFirmsMultiDayHotspots(days = 8, forceRefresh = false) {
  const now = Date.now();
  const cached = multiDayCache.get(days);
  if (!forceRefresh && cached && now - cached.fetchedAt < CACHE_TTL_MS) {
    return { ...cached.payload, fromCache: true };
  }

  const firmsKey = process.env.NASA_FIRMS_KEY;
  if (!firmsKey) {
    return {
      success: false,
      reason: "NASA_FIRMS_KEY tidak tersedia di environment",
      sourcesUsed: [],
      failedSources: [...FIRMS_SATELLITES],
      data: [],
      fromCache: false,
    };
  }

  const combined = [];
  const sourcesUsed = [];
  const failedSources = [];

  const firstWindowDays = Math.min(5, Math.max(1, days));
  const extraDays = Math.max(0, days - 5);
  const olderDate = extraDays > 0 ? new Date(now - 5 * 86400000).toISOString().slice(0, 10) : null;

  for (const sat of FIRMS_SATELLITES) {
    const label = formatSatelliteLabel(sat);
    let satOk = false;
    try {
      const urls = [`https://firms.modaps.eosdis.nasa.gov/api/area/csv/${firmsKey}/${sat}/95,-11,141,6/${firstWindowDays}`];
      if (extraDays > 0 && olderDate) {
        urls.push(
          `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${firmsKey}/${sat}/95,-11,141,6/${Math.min(5, extraDays)}/${olderDate}`
        );
      }

      for (const url of urls) {
        const res = await fetch(url, {
          headers: { "User-Agent": "GardaHutan-Command/2.0" },
          signal: AbortSignal.timeout(15000),
        });
        if (!res.ok) continue;
        const csv = await res.text();
        if (csv.includes("Invalid API call") || !csv.includes("latitude")) continue;
        const parsed = parseFirmsCsv(csv, label);
        combined.push(...parsed);
        satOk = true;
      }

      if (satOk) {
        sourcesUsed.push(label);
      } else {
        failedSources.push(label);
      }
    } catch (err) {
      failedSources.push(label);
      console.error(`FIRMS multi-day fetch error (${sat}):`, err && err.message);
    }
  }

  const payload = {
    success: sourcesUsed.length > 0,
    reason: sourcesUsed.length > 0 ? null : "Semua sumber NASA FIRMS gagal diakses",
    sourcesUsed,
    failedSources,
    data: combined,
    timestamp: new Date().toISOString(),
  };

  if (payload.success) {
    multiDayCache.set(days, { payload, fetchedAt: now });
  }

  return { ...payload, fromCache: false };
}

// Ringkasan ringkas untuk AI (tidak fetch ulang — pakai cache bersama)
export async function getFirmsSummary() {
  const data = await fetchFirmsHotspots();
  return {
    count: data.count,
    critical: data.metrics.criticalFires,
    top: data.provinceBreakdown.slice(0, 5),
    satellites: data.metrics.activeSatellites,
    at: data.timestamp,
  };
}

export function parseFirmsCsv(csv, satelliteLabel) {
  const lines = csv.trim().split(/\r?\n/);
  if (lines.length <= 1) return [];
  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const latIdx = headers.indexOf("latitude");
  const lngIdx = headers.indexOf("longitude");
  const brightIdx = headers.indexOf("bright_ti4") !== -1 ? headers.indexOf("bright_ti4") : headers.indexOf("brightness");
  const frpIdx = headers.indexOf("frp");
  const confIdx = headers.indexOf("confidence");
  const dateIdx = headers.indexOf("acq_date");
  const timeIdx = headers.indexOf("acq_time");
  const dayNightIdx = headers.indexOf("daynight");

  const results = [];
  for (let i = 1; i < lines.length; i++) {
    const row = lines[i].split(",").map((c) => c.trim());
    if (row.length < 4) continue;
    const lat = parseFloat(row[latIdx]);
    const lng = parseFloat(row[lngIdx]);
    if (isNaN(lat) || isNaN(lng)) continue;

    const frp = parseFloat(row[frpIdx]) || 1.2;
    const brightness = parseFloat(row[brightIdx]) || 320.0;
    const confidence = normalizeConfidence(row[confIdx]);
    const acqDate = row[dateIdx] || new Date().toISOString().slice(0, 10);
    const acqTimeRaw = row[timeIdx] || "";
    const acqTimestampMs = parseFirmsTimestampMs(acqDate, acqTimeRaw);

    const { province, regency, terrain } = resolveIndonesianGeography(lat, lng);

    results.push({
      id: `firms-${satelliteLabel.toLowerCase().replace(/[^a-z0-9]/g, "")}-${i}-${Math.round(lat * 100)}`,
      lat,
      lng,
      brightness: Math.round(brightness * 10) / 10,
      frp: Math.round(frp * 10) / 10,
      confidence,
      province,
      regency,
      terrain,
      satellite: satelliteLabel,
      acqDate,
      acqTime: acqTimeRaw ? `${acqTimeRaw.padStart(4, "0")} UTC` : "NRT",
      acqTimestampMs,
      dayNight: row[dayNightIdx] === "D" ? "Siang" : "Malam",
      severity: frp >= 50 || brightness >= 345 ? "KRITIS" : frp >= 20 ? "TINGGI" : "SEDANG",
    });
  }
  return results;
}

export function resolveIndonesianGeography(lat, lng) {
  if (lat >= -6.0 && lat <= 6.0 && lng >= 95.0 && lng <= 106.0) {
    if (lat >= 1.5 && lng <= 98.5) return { province: "Aceh", regency: "Aceh Barat / Rawa Tripa", terrain: "Gambut Dalam & Lindung" };
    if (lat >= 0.0 && lat <= 3.5 && lng <= 100.0) return { province: "Sumatera Utara", regency: "Langkat / Labuhanbatu", terrain: "Perbukitan Hutan Lindung" };
    if (lat >= -0.5 && lat <= 2.5 && lng >= 100.0 && lng <= 104.0) return { province: "Riau", regency: "Dumai / Bengkalis / Siak", terrain: "Kubah Gambut KHG" };
    if (lat >= -2.5 && lat <= 0.0 && lng >= 101.0 && lng <= 104.5) return { province: "Jambi", regency: "Tanjung Jabung / Muaro Jambi", terrain: "Gambut Sekunder" };
    if (lat >= -4.5 && lat <= -1.5 && lng >= 103.0 && lng <= 106.0) return { province: "Sumatera Selatan", regency: "Ogan Komering Ilir / Banyuasin", terrain: "Gambut Rawa KHG" };
    return { province: "Sumatera", regency: "Lintas Sumatera", terrain: "Hutan Dataran Rendah" };
  }
  if (lat >= -4.5 && lat <= 4.5 && lng >= 108.5 && lng <= 119.5) {
    if (lng <= 111.5) return { province: "Kalimantan Barat", regency: "Ketapang / Kubu Raya / Sambas", terrain: "Lahan Gambut & Semak" };
    if (lng <= 115.5 && lat <= -0.5) return { province: "Kalimantan Tengah", regency: "Pulang Pisau / Palangka Raya", terrain: "Kubah Gambut Sebangau" };
    if (lat <= -2.5 && lng >= 114.5 && lng <= 116.5) return { province: "Kalimantan Selatan", regency: "Banjarbaru / Tanah Laut", terrain: "Rawa Gambut" };
    if (lat > -2.0 && lng > 115.5) return { province: "Kalimantan Timur", regency: "Kutai Kartanegara / Berau", terrain: "Hutan Sekunder" };
    return { province: "Kalimantan Utara", regency: "Nunukan / Malinau", terrain: "Hutan Dataran Tinggi" };
  }
  if (lat >= -9.5 && lat <= 0.5 && lng >= 130.0 && lng <= 141.5) {
    if (lat <= -6.0 && lng >= 138.0) return { province: "Papua Selatan", regency: "Merauke / Mappi / Boven Digoel", terrain: "Sabana & Rawa Gambut" };
    if (lat <= -3.0 && lng <= 136.0) return { province: "Papua Tengah", regency: "Mimika / Nabire", terrain: "Hutan Rawa" };
    return { province: "Papua", regency: "Jayapura / Keerom", terrain: "Hutan Primer Papua" };
  }
  if (lat >= -6.0 && lat <= 2.0 && lng >= 118.5 && lng <= 125.5) {
    if (lat >= -3.5 && lat <= 0.5 && lng >= 120.0) return { province: "Sulawesi Tengah", regency: "Morowali / Luwu Timur", terrain: "Perbukitan Karst" };
    return { province: "Sulawesi Selatan", regency: "Wajo / Bone / Gowa", terrain: "Lahan Terbuka Kering" };
  }
  if (lat <= -7.5 && lng >= 114.0 && lng <= 126.0) return { province: "Nusa Tenggara Timur", regency: "Kupang / Sumba", terrain: "Sabana Kering" };
  if (lng >= 126.0 && lng <= 132.0) return { province: "Maluku", regency: "Seram / Buru / Aru", terrain: "Hutan Kepulauan Tropis" };
  return { province: "Indonesia", regency: "Sektor Pemantauan Satelit", terrain: "Tutupan Vegetasi Tropis" };
}
