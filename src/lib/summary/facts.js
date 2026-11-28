import fs from "node:fs";
import path from "node:path";
import {
  dedupeHotspots,
  aggregateHotspotMetrics,
  fetchFirmsMultiDayHotspots,
  resolveIndonesianGeography,
} from "../firms.js";
import {
  AQI_CATEGORIES,
  FIRE_RISK_LEVELS,
  STATIONS,
  computeAqiStatus,
  computeFireRisk,
  computeWeatherSummary,
  fetchTelemetryStations,
  isHighRiskStation,
} from "../telemetry.js";
import {
  CLUSTER_GRID_DEG,
  CONCENTRATION_HIGH_PCT,
  DELTA_MIN_PREV_COUNT,
  STATIC_SOURCE_RADIUS_KM,
  STATION_RADIUS_KM,
  computeStatusLevel,
} from "./config.js";

const HOUR_MS = 3600 * 1000;
const DAY_MS = 24 * HOUR_MS;
const WIB_OFFSET_MS = 7 * HOUR_MS;

function round1(val) {
  return Math.round(val * 10) / 10;
}

export function toWibIso(ms) {
  if (ms == null || Number.isNaN(ms)) return null;
  const shifted = new Date(ms + WIB_OFFSET_MS);
  return shifted.toISOString().replace(/\.\d{3}Z$/, "+07:00");
}

export function toWibClock(ms) {
  if (ms == null || Number.isNaN(ms)) return null;
  const d = new Date(ms + WIB_OFFSET_MS);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}.${mm} WIB`;
}

/**
 * Jarak Haversine dalam kilometer antara dua koordinat.
 */
export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function percentile(values, p) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return round1(sorted[idx]);
}

function setsEqual(arrA, arrB) {
  if (arrA.length !== arrB.length) return false;
  return arrA.every((v, i) => v === arrB[i]);
}

function loadOptionalStaticSources() {
  const filePath = path.resolve(process.cwd(), "src", "data", "static_sources.json");
  if (!fs.existsSync(filePath)) return null;
  try {
    const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return Array.isArray(raw) ? raw : null;
  } catch {
    return null;
  }
}

function isNearStaticSource(hotspot, staticSources) {
  if (!staticSources || !staticSources.length) return false;
  return staticSources.some((src) => {
    if (src?.lat == null || src?.lng == null) return false;
    return haversineKm(hotspot.lat, hotspot.lng, src.lat, src.lng) <= STATIC_SOURCE_RADIUS_KM;
  });
}

function computeClusters(rows, gridDeg = CLUSTER_GRID_DEG) {
  if (!rows.length) return [];
  const cells = new Map();
  for (const h of rows) {
    const cLat = Number((Math.round(h.lat / gridDeg) * gridDeg).toFixed(2));
    const cLng = Number((Math.round(h.lng / gridDeg) * gridDeg).toFixed(2));
    const key = `${cLat}_${cLng}`;
    let cell = cells.get(key);
    if (!cell) {
      cell = { lat: cLat, lng: cLng, count: 0, frpMax: 0, provCounts: {} };
      cells.set(key, cell);
    }
    cell.count += 1;
    cell.frpMax = Math.max(cell.frpMax, h.frp || 0);
    const prov = h.province || resolveIndonesianGeography(cLat, cLng).province;
    cell.provCounts[prov] = (cell.provCounts[prov] || 0) + 1;
  }

  return [...cells.values()]
    .sort((a, b) => b.count - a.count || b.frpMax - a.frpMax)
    .slice(0, 3)
    .map((c) => {
      const topProv = Object.entries(c.provCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "Indonesia";
      return {
        pusat: { lat: c.lat, lng: c.lng },
        jumlah: c.count,
        frp_max: round1(c.frpMax),
        provinsi: topProv,
      };
    });
}

function computePreviousTelemetrySnapshot(stations, hoursBack = 3) {
  const online = stations.filter((s) => s.status === "ONLINE");
  const prevSnapshots = [];
  let refTime = null;

  for (const st of online) {
    const wTimes = st.hourlyWeather?.time || [];
    const aTimes = st.hourlyAqi?.time || [];
    if (!wTimes.length && !aTimes.length) continue;

    // Cari indeks jam terdekat sebelum atau sama dengan updatedAt lalu mundur hoursBack jam
    const currentLabel = String(st.updatedAt || "").slice(0, 13);
    const findIdx = (times) => {
      if (!times.length) return -1;
      let idx = times.findIndex((t) => t.startsWith(currentLabel));
      if (idx === -1) idx = times.length - 1;
      const targetIdx = idx - hoursBack;
      return targetIdx >= 0 ? targetIdx : -1;
    };

    const wIdx = findIdx(wTimes);
    const aIdx = findIdx(aTimes);
    if (wIdx === -1 && aIdx === -1) continue;

    const temp = wIdx !== -1 ? st.hourlyWeather.temperature_2m?.[wIdx] ?? null : null;
    const humidity = wIdx !== -1 ? st.hourlyWeather.relative_humidity_2m?.[wIdx] ?? null : null;
    const usAqi = aIdx !== -1 ? st.hourlyAqi.us_aqi?.[aIdx] ?? null : null;
    const fireRisk = computeFireRisk(temp, humidity);

    if (!refTime) {
      refTime = (wIdx !== -1 ? wTimes[wIdx] : aTimes[aIdx]) || null;
    }

    prevSnapshots.push({
      status: "ONLINE",
      temp,
      humidity,
      usAqi,
      fireRisk,
    });
  }

  if (!prevSnapshots.length) return null;

  const prevTemps = prevSnapshots.map((s) => s.temp).filter((v) => v != null);
  const prevHums = prevSnapshots.map((s) => s.humidity).filter((v) => v != null);
  const prevAqis = prevSnapshots.map((s) => s.usAqi).filter((v) => v != null);

  return {
    avgTemp: prevTemps.length ? round1(prevTemps.reduce((a, b) => a + b, 0) / prevTemps.length) : null,
    avgHumidity: prevHums.length ? round1(prevHums.reduce((a, b) => a + b, 0) / prevHums.length) : null,
    maxAqi: prevAqis.length ? Math.max(...prevAqis) : null,
    stasiunRawan: prevSnapshots.filter(isHighRiskStation).length,
    refTime,
  };
}

/**
 * Fungsi murni untuk menghitung seluruh facts JSON deterministik dari data mentah.
 * Dapat diuji langsung dengan fixture tanpa panggilan jaringan.
 */
export function buildFacts({
  hotspots = [],
  telemetryStations = [],
  nowMs = Date.now(),
  firmsMeta = { success: true, reason: null, sourcesUsed: [] },
  staticSources = null,
} = {}) {
  const dedupedAll = dedupeHotspots(hotspots);
  const validTimed = dedupedAll.filter((h) => h.acqTimestampMs != null);
  const dataAsOfMs = validTimed.length
    ? validTimed.reduce((max, h) => Math.max(max, h.acqTimestampMs), 0)
    : nowMs;

  const window24Start = dataAsOfMs - DAY_MS;
  const windowPrev24Start = dataAsOfMs - 2 * DAY_MS;
  const window7dStart = dataAsOfMs - 7 * DAY_MS;

  const current24 = dedupedAll.filter(
    (h) => h.acqTimestampMs != null && h.acqTimestampMs > window24Start && h.acqTimestampMs <= dataAsOfMs
  );
  const prev24 = dedupedAll.filter(
    (h) => h.acqTimestampMs != null && h.acqTimestampMs > windowPrev24Start && h.acqTimestampMs <= window24Start
  );
  const window7d = dedupedAll.filter(
    (h) => h.acqTimestampMs != null && h.acqTimestampMs > window7dStart && h.acqTimestampMs <= dataAsOfMs
  );

  const sensors24 = [...new Set(current24.map((h) => h.satellite).filter(Boolean))].sort();
  const sensorsPrev24 = [...new Set(prev24.map((h) => h.satellite).filter(Boolean))].sort();
  const sensorKonsisten =
    sensors24.length === 0 || sensorsPrev24.length === 0 ? true : setsEqual(sensors24, sensorsPrev24);

  const metrics24 = aggregateHotspotMetrics(current24);
  const total24h = metrics24.totalCount;
  const totalPrev24h = prev24.length;

  let deltaPersen = null;
  let deltaAlasan = null;
  if (!firmsMeta.success && total24h === 0) {
    deltaAlasan = firmsMeta.reason || "data_firms_tidak_tersedia";
  } else if (!sensorKonsisten) {
    deltaAlasan = "set_sensor_berbeda";
  } else if (totalPrev24h < DELTA_MIN_PREV_COUNT) {
    deltaAlasan = "prev_kurang_dari_30";
  } else {
    deltaPersen = round1(((total24h - totalPrev24h) / totalPrev24h) * 100);
  }

  const rataHarian7h = firmsMeta.success ? round1(window7d.length / 7) : null;
  const selisihVsRata7hPersen =
    rataHarian7h != null && rataHarian7h >= DELTA_MIN_PREV_COUNT
      ? round1(((total24h - rataHarian7h) / rataHarian7h) * 100)
      : null;

  const highConfCount = current24.filter((h) => h.confidence === "high").length;
  const highConfPct = total24h > 0 ? round1((highConfCount / total24h) * 100) : 0;

  // Agregasi per provinsi untuk prev24 agar delta per provinsi akurat
  const prevProvCounts = {};
  for (const h of prev24) {
    prevProvCounts[h.province] = (prevProvCounts[h.province] || 0) + 1;
  }

  const perProvinsi = metrics24.provinceBreakdown.slice(0, 5).map(({ province, count }) => {
    const provRows = current24.filter((h) => h.province === province);
    const provHigh = provRows.filter((h) => h.confidence === "high").length;
    const provFrpMax = provRows.reduce((m, h) => Math.max(m, h.frp || 0), 0);
    const prevCount = prevProvCounts[province] || 0;
    const provDelta =
      sensorKonsisten && prevCount >= DELTA_MIN_PREV_COUNT
        ? round1(((count - prevCount) / prevCount) * 100)
        : null;

    return {
      provinsi: province,
      jumlah: count,
      share_nasional_persen: total24h > 0 ? round1((count / total24h) * 100) : 0,
      confidence_tinggi: provHigh,
      frp_max: round1(provFrpMax),
      delta: provDelta,
    };
  });

  const top1Share = perProvinsi[0]?.share_nasional_persen ?? 0;
  const staticCount = staticSources
    ? current24.filter((h) => isNearStaticSource(h, staticSources)).length
    : null;

  // --- CUACA & AQI ---
  const stations = telemetryStations.length ? telemetryStations : [];
  const onlineStations = stations.filter((s) => s.status === "ONLINE");
  const weatherSummary = computeWeatherSummary(stations);

  const avgField = (field) => {
    const vals = onlineStations.map((s) => s[field]).filter((v) => v != null);
    return vals.length ? round1(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
  };

  const windStations = onlineStations.filter((s) => s.windSpeed != null);
  const maxWindSt = windStations.length
    ? windStations.reduce((m, s) => (s.windSpeed > m.windSpeed ? s : m), windStations[0])
    : null;

  const kategoriAqi = Object.fromEntries(AQI_CATEGORIES.map((c) => [c, 0]));
  const levelRisiko = Object.fromEntries(FIRE_RISK_LEVELS.map((r) => [r, 0]));

  for (const s of stations) {
    const aqiCat = s.status === "ONLINE" ? computeAqiStatus(s.usAqi) : "N/A";
    kategoriAqi[aqiCat] = (kategoriAqi[aqiCat] || 0) + 1;
    const riskCat = s.status === "ONLINE" ? s.fireRisk || "RENDAH" : "N/A";
    levelRisiko[riskCat] = (levelRisiko[riskCat] || 0) + 1;
  }

  const maxAqiSt = weatherSummary?.maxAqiStation || null;
  const stasiunAqiTertinggi = maxAqiSt
    ? {
        nama: maxAqiSt.name,
        provinsi: maxAqiSt.province,
        us_aqi: Math.round(maxAqiSt.usAqi),
        pm25: maxAqiSt.pm25 != null ? round1(maxAqiSt.pm25) : null,
        kategori: computeAqiStatus(maxAqiSt.usAqi),
      }
    : null;

  const rataKelembaban = avgField("humidity");
  const prevWeather = computePreviousTelemetrySnapshot(stations, 3);
  const deltaVsSebelumnya = prevWeather
    ? {
        rata_suhu_delta:
          weatherSummary?.avgTemp != null && prevWeather.avgTemp != null
            ? round1(weatherSummary.avgTemp - prevWeather.avgTemp)
            : null,
        rata_kelembaban_delta:
          rataKelembaban != null && prevWeather.avgHumidity != null
            ? round1(rataKelembaban - prevWeather.avgHumidity)
            : null,
        max_aqi_delta:
          stasiunAqiTertinggi?.us_aqi != null && prevWeather.maxAqi != null
            ? Math.round(stasiunAqiTertinggi.us_aqi - prevWeather.maxAqi)
            : null,
        stasiun_rawan_delta:
          weatherSummary != null ? weatherSummary.highRiskCount - prevWeather.stasiunRawan : null,
        pembanding_waktu: prevWeather.refTime,
      }
    : null;

  const stationListForProximity = stations.length ? stations : STATIONS;
  const hotspotDekatStasiun = stationListForProximity.map((st) => {
    const count = current24.filter((h) => haversineKm(st.lat, st.lng, h.lat, h.lng) <= STATION_RADIUS_KM).length;
    return {
      stasiun: st.name,
      provinsi: st.province,
      jumlah_hotspot_100km: count,
    };
  });

  const stasiunTotal = stations.length || STATIONS.length;
  const stasiunOnline = onlineStations.length;
  const statusLevel = computeStatusLevel({
    kritisCount: metrics24.criticalCount,
    maxAqi: stasiunAqiTertinggi?.us_aqi ?? null,
    stasiunRawan: weatherSummary?.highRiskCount ?? 0,
    deltaPersen,
  });

  return {
    hotspot: {
      total_24h: firmsMeta.success ? total24h : null,
      total_prev_24h: firmsMeta.success ? totalPrev24h : null,
      delta_persen: deltaPersen,
      delta_alasan: deltaAlasan,
      sensor_konsisten: sensorKonsisten,
      rata_harian_7h: rataHarian7h,
      selisih_vs_rata_7h_persen: selisihVsRata7hPersen,
      confidence_tinggi: {
        jumlah: firmsMeta.success ? highConfCount : null,
        persen: firmsMeta.success ? highConfPct : null,
      },
      kritis_count: firmsMeta.success ? metrics24.criticalCount : null,
      frp_max: firmsMeta.success && total24h > 0 ? metrics24.maxFrp : null,
      frp_p95: firmsMeta.success && total24h > 0 ? percentile(current24.map((h) => h.frp || 0), 95) : null,
      per_provinsi: perProvinsi,
      top1_share_persen: firmsMeta.success ? top1Share : null,
      sangat_terkonsentrasi: firmsMeta.success ? top1Share >= CONCENTRATION_HIGH_PCT : false,
      klaster_teratas: computeClusters(current24),
      kemungkinan_sumber_statis_count: staticCount,
    },
    cuaca: {
      rata_suhu: weatherSummary?.avgTemp ?? null,
      rata_kelembaban: rataKelembaban,
      angin_maks: maxWindSt
        ? { kecepatan_kmh: round1(maxWindSt.windSpeed), stasiun: maxWindSt.name }
        : null,
      hujan_rata: avgField("precipitation"),
      awan_rata: avgField("cloudCover"),
      stasiun_aqi_tertinggi: stasiunAqiTertinggi,
      kategori_aqi: kategoriAqi,
      level_risiko: levelRisiko,
      jumlah_stasiun_rawan: weatherSummary?.highRiskCount ?? null,
      delta_vs_sebelumnya: deltaVsSebelumnya,
      hotspot_dekat_stasiun: hotspotDekatStasiun,
    },
    meta: {
      data_as_of: toWibIso(dataAsOfMs),
      data_as_of_wib_jam: toWibClock(dataAsOfMs),
      generated_at: toWibIso(nowMs),
      generated_at_wib_jam: toWibClock(nowMs),
      sumber: ["NASA FIRMS", "Open-Meteo"],
      sensor: sensors24.length ? sensors24 : firmsMeta.sourcesUsed || [],
      kualitas_data: {
        stasiun_online: stasiunOnline,
        stasiun_total: stasiunTotal,
        stasiun_lengkap: stasiunOnline === stasiunTotal && stasiunTotal > 0,
        firms_status: firmsMeta.success ? "ok" : "gagal",
        firms_catatan: firmsMeta.reason || null,
      },
      status_level: statusLevel,
    },
  };
}

/**
 * Mengambil data live NASA FIRMS (8 hari) + Open-Meteo (dengan past_days=1) dan menghasilkan facts.
 */
export async function collectFacts({ forceRefresh = false } = {}) {
  const [firmsRes, telemetryRes] = await Promise.all([
    fetchFirmsMultiDayHotspots(8, forceRefresh).catch((err) => ({
      success: false,
      reason: err?.message || "FIRMS fetch error",
      sourcesUsed: [],
      data: [],
    })),
    fetchTelemetryStations({ includePastDays: true }).catch(() => ({
      success: false,
      stations: [],
    })),
  ]);

  const staticSources = loadOptionalStaticSources();

  return buildFacts({
    hotspots: firmsRes.data || [],
    telemetryStations: telemetryRes.stations || [],
    nowMs: Date.now(),
    firmsMeta: {
      success: Boolean(firmsRes.success),
      reason: firmsRes.reason || null,
      sourcesUsed: firmsRes.sourcesUsed || [],
    },
    staticSources,
  });
}
