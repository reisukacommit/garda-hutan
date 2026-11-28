import test from "node:test";
import assert from "node:assert/strict";
import {
  aggregateHotspotMetrics,
  dedupeHotspots,
  normalizeConfidence,
  parseFirmsTimestampMs,
} from "../../src/lib/firms.js";
import { computeAqiStatus, computeFireRisk, computeWeatherSummary } from "../../src/lib/telemetry.js";
import { buildFacts, haversineKm, toWibClock, toWibIso } from "../../src/lib/summary/facts.js";
import { computeStatusLevel, isCriticalHotspot } from "../../src/lib/summary/config.js";

const HOUR = 3600 * 1000;

function makeHotspot(overrides = {}) {
  return {
    id: "h-1",
    lat: -2.21,
    lng: 113.92,
    brightness: 325,
    frp: 15,
    confidence: "nominal",
    province: "Kalimantan Tengah",
    regency: "Palangka Raya",
    terrain: "Gambut",
    satellite: "VIIRS NOAA20",
    acqTimestampMs: Date.parse("2026-11-28T06:00:00Z"),
    ...overrides,
  };
}

function makeStation(overrides = {}) {
  return {
    id: "kalteng",
    name: "Palangka Raya (Kalteng)",
    province: "Kalimantan Tengah",
    lat: -2.21,
    lng: 113.92,
    status: "ONLINE",
    temp: 32,
    humidity: 65,
    windSpeed: 12,
    precipitation: 0,
    cloudCover: 40,
    usAqi: 85,
    pm25: 28.4,
    fireRisk: "TINGGI",
    updatedAt: "2026-11-28T13:00",
    ...overrides,
  };
}

test("normalizeConfidence handles VIIRS l/n/h and MODIS 0-100", () => {
  assert.equal(normalizeConfidence("h"), "high");
  assert.equal(normalizeConfidence("l"), "low");
  assert.equal(normalizeConfidence("n"), "nominal");
  assert.equal(normalizeConfidence("80"), "high");
  assert.equal(normalizeConfidence("95"), "high");
  assert.equal(normalizeConfidence("79"), "nominal");
  assert.equal(normalizeConfidence("39"), "low");
});

test("dedupeHotspots removes cross-satellite duplicates within 30 min at ~3 decimals and keeps >30 min", () => {
  const t0 = Date.parse("2026-11-28T05:00:00Z");
  const rows = [
    makeHotspot({ id: "a", lat: -2.2104, lng: 113.9204, frp: 20, satellite: "VIIRS NOAA20", acqTimestampMs: t0 }),
    makeHotspot({ id: "b", lat: -2.2101, lng: 113.9201, frp: 45, satellite: "VIIRS NOAA21", acqTimestampMs: t0 + 15 * 60 * 1000 }),
    makeHotspot({ id: "c", lat: -2.2102, lng: 113.9202, frp: 30, satellite: "VIIRS NOAA20", acqTimestampMs: t0 + 50 * 60 * 1000 }),
  ];
  const deduped = dedupeHotspots(rows);
  assert.equal(deduped.length, 2);
  assert.equal(deduped[0].id, "b"); // higher FRP kept within 30 min window
  assert.equal(deduped[1].id, "c"); // > 30 min kept separately
});

test("rolling 24h boundary across UTC/WIB day change and delta rules", () => {
  // data_as_of = 2026-11-28 00:30 UTC (07:30 WIB)
  const dataAsOf = Date.parse("2026-11-28T00:30:00Z");
  assert.equal(toWibIso(dataAsOf), "2026-11-28T07:30:00+07:00");
  assert.equal(toWibClock(dataAsOf), "07.30 WIB");

  // 35 hotspots in current 24h (mostly previous UTC day 2026-11-27, still inside rolling 24h)
  const current = Array.from({ length: 35 }, (_, i) =>
    makeHotspot({
      id: `cur-${i}`,
      lat: -2.0 + i * 0.01,
      lng: 113.0,
      frp: i < 5 ? 45 : 10,
      confidence: i < 10 ? "high" : "nominal",
      province: i < 20 ? "Kalimantan Tengah" : "Riau",
      acqTimestampMs: dataAsOf - (i + 1) * 1800 * 1000, // within 17.5 hours
    })
  );

  // Case 1: prev24 has 20 hotspots (< 30) -> delta_persen must be null
  const prevSmall = Array.from({ length: 20 }, (_, i) =>
    makeHotspot({
      id: `prev-${i}`,
      lat: -1.0 + i * 0.01,
      lng: 114.0,
      acqTimestampMs: dataAsOf - 25 * HOUR - i * 1800 * 1000,
    })
  );

  const factsSmall = buildFacts({
    hotspots: [...current, ...prevSmall],
    telemetryStations: [makeStation()],
    nowMs: dataAsOf,
  });
  assert.equal(factsSmall.hotspot.total_24h, 35);
  assert.equal(factsSmall.hotspot.total_prev_24h, 20);
  assert.equal(factsSmall.hotspot.delta_persen, null);
  assert.equal(factsSmall.hotspot.delta_alasan, "prev_kurang_dari_30");
  assert.equal(factsSmall.hotspot.sangat_terkonsentrasi, true); // 20/35 = 57.1% >= 50%
  assert.equal(factsSmall.hotspot.top1_share_persen, 57.1);

  // Case 2: prev24 has 30 hotspots with same sensor -> delta_persen calculated
  const prev30 = Array.from({ length: 30 }, (_, i) =>
    makeHotspot({
      id: `prev30-${i}`,
      lat: -1.0 + i * 0.01,
      lng: 114.0,
      acqTimestampMs: dataAsOf - 25 * HOUR - i * 1200 * 1000,
    })
  );
  const factsDelta = buildFacts({
    hotspots: [...current, ...prev30],
    telemetryStations: [makeStation()],
    nowMs: dataAsOf,
  });
  assert.equal(factsDelta.hotspot.delta_persen, 16.7); // (35 - 30) / 30 * 100 = 16.666 -> 16.7
  assert.equal(factsDelta.hotspot.sensor_konsisten, true);

  // Case 3: sensor mismatch -> delta_persen null & sensor_konsisten false
  const prevDiffSensor = prev30.map((h) => ({ ...h, satellite: "VIIRS NOAA21" }));
  const factsMismatch = buildFacts({
    hotspots: [...current, ...prevDiffSensor],
    telemetryStations: [makeStation()],
    nowMs: dataAsOf,
  });
  assert.equal(factsMismatch.hotspot.sensor_konsisten, false);
  assert.equal(factsMismatch.hotspot.delta_persen, null);
  assert.equal(factsMismatch.hotspot.delta_alasan, "set_sensor_berbeda");
});

test("consistency test: facts.hotspot total_24h and kritis_count match dashboard aggregateHotspotMetrics and fetchFirmsHotspots", () => {
  const t = Date.parse("2026-11-28T06:00:00Z");
  const dataset = [
    makeHotspot({ id: "1", lat: -2.1, lng: 113.1, frp: 42, brightness: 330, acqTimestampMs: t }),
    makeHotspot({ id: "2", lat: -2.2, lng: 113.2, frp: 18, brightness: 345, acqTimestampMs: t - 2 * HOUR }), // brightness >= 340 -> kritis!
    makeHotspot({ id: "3", lat: -2.3, lng: 113.3, frp: 10, brightness: 320, acqTimestampMs: t - 4 * HOUR }),
  ];

  const dashMetrics = aggregateHotspotMetrics(dataset);
  const facts = buildFacts({ hotspots: dataset, telemetryStations: [makeStation()], nowMs: t });

  assert.equal(facts.hotspot.total_24h, dashMetrics.totalCount);
  assert.equal(facts.hotspot.kritis_count, dashMetrics.criticalCount);
  assert.equal(facts.hotspot.frp_max, dashMetrics.maxFrp);
  assert.equal(facts.hotspot.per_provinsi[0].provinsi, dashMetrics.provinceBreakdown[0].province);
  assert.equal(facts.hotspot.per_provinsi[0].jumlah, dashMetrics.provinceBreakdown[0].count);
  assert.equal(isCriticalHotspot(dataset[1]), true);
});

test("clusters, haversine 100km proximity, offline/null station handling, and AQI/FDRS consistency", () => {
  const t = Date.parse("2026-11-28T06:00:00Z");
  // Cluster 1 around (-2.25, 114.0), near Palangka Raya (-2.21, 113.92) -> ~10 km (< 100 km)
  // Far hotspot at (0.5, 101.5) -> > 100 km from Palangka Raya
  const hotspots = [
    makeHotspot({ id: "c1", lat: -2.21, lng: 113.92, frp: 60, acqTimestampMs: t }),
    makeHotspot({ id: "c2", lat: -2.22, lng: 113.95, frp: 25, acqTimestampMs: t - HOUR }),
    makeHotspot({ id: "far", lat: 0.51, lng: 101.45, frp: 15, province: "Riau", acqTimestampMs: t - HOUR }),
  ];

  const stations = [
    makeStation({ id: "kalteng", name: "Palangka Raya (Kalteng)", usAqi: 120, fireRisk: computeFireRisk(34, 55), temp: 34, humidity: 55 }),
    makeStation({ id: "riau", name: "Pekanbaru / Dumai (Riau)", province: "Riau", lat: 0.51, lng: 101.45, status: "OFFLINE", usAqi: null, temp: null, humidity: null, fireRisk: "N/A" }),
  ];

  assert.ok(haversineKm(-2.21, 113.92, -2.22, 113.95) < 5);

  const dashWeather = computeWeatherSummary(stations);
  const facts = buildFacts({ hotspots, telemetryStations: stations, nowMs: t });

  assert.equal(facts.cuaca.rata_suhu, dashWeather.avgTemp);
  assert.equal(facts.cuaca.jumlah_stasiun_rawan, dashWeather.highRiskCount);
  assert.equal(facts.cuaca.stasiun_aqi_tertinggi.us_aqi, dashWeather.maxAqiStation.usAqi);
  assert.equal(facts.cuaca.stasiun_aqi_tertinggi.kategori, computeAqiStatus(120));
  assert.equal(facts.meta.kualitas_data.stasiun_lengkap, false);
  assert.equal(facts.meta.kualitas_data.stasiun_online, 1);
  assert.equal(facts.meta.kualitas_data.stasiun_total, 2);

  assert.equal(facts.hotspot.klaster_teratas[0].jumlah, 2);
  assert.equal(facts.hotspot.klaster_teratas[0].frp_max, 60);

  const kaltengProx = facts.cuaca.hotspot_dekat_stasiun.find((s) => s.stasiun.includes("Palangka Raya"));
  assert.equal(kaltengProx.jumlah_hotspot_100km, 2);
});

test("computeStatusLevel and parseFirmsTimestampMs", () => {
  assert.equal(computeStatusLevel({ selisihVsRata7hPersen: 0, maxAqi: 50, stasiunRawan: 0 }), "normal");
  assert.equal(computeStatusLevel({ selisihVsRata7hPersen: 25, maxAqi: 50, stasiunRawan: 0 }), "waspada");
  assert.equal(computeStatusLevel({ selisihVsRata7hPersen: 55, maxAqi: 50, stasiunRawan: 0 }), "perlu_perhatian");
  assert.equal(computeStatusLevel({ stasiunRawan: 1 }), "waspada");
  assert.equal(computeStatusLevel({ stasiunRawan: 3 }), "perlu_perhatian");
  assert.equal(computeStatusLevel({ maxAqi: 110 }), "waspada");
  assert.equal(computeStatusLevel({ maxAqi: 160 }), "perlu_perhatian");
  assert.equal(parseFirmsTimestampMs("2026-11-28", "5"), Date.parse("2026-11-28T00:05:00Z"));
});
