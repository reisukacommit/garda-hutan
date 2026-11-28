import fs from "node:fs";
import path from "node:path";

const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[k]) process.env[k] = v;
  }
}

import {
  fetchFirmsMultiDayHotspots,
  dedupeHotspotsLegacy,
  dedupeHotspots,
  aggregateHotspotMetrics,
  FIRMS_SATELLITES,
  parseFirmsCsv,
  formatSatelliteLabel,
} from "../src/lib/firms.js";
import { buildFacts } from "../src/lib/summary/facts.js";

const key = process.env.NASA_FIRMS_KEY || "5a47d06c02ae90510128797752093430";

// 1. Ambil data 1 hari (metode lama)
const raw1 = [];
for (const sat of FIRMS_SATELLITES) {
  const url = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${key}/${sat}/95,-11,141,6/1`;
  const res = await fetch(url, { headers: { "User-Agent": "GardaHutan-Command/2.0" } });
  if (res.ok) {
    const csv = await res.text();
    if (!csv.includes("Invalid API call") && csv.includes("latitude")) {
      raw1.push(...parseFirmsCsv(csv, formatSatelliteLabel(sat)));
    }
  }
}

// 2. Ambil data multi-hari (metode baru)
const multi = await fetchFirmsMultiDayHotspots(8, true);
const rawMulti = multi.data || [];

// A. Metode Lama: raw1 + dedupeHotspotsLegacy
const resLama = aggregateHotspotMetrics(dedupeHotspotsLegacy(raw1));

// B. Efek Dedupe Saja: raw1 + dedupeHotspots (lintas satelit)
const resDedupeOnDay1 = aggregateHotspotMetrics(dedupeHotspots(raw1));

// C. Efek Jendela Saja: rolling 24 jam + dedupeHotspotsLegacy
const validMulti = rawMulti.filter((h) => h.acqTimestampMs != null);
const maxTs = validMulti.reduce((m, h) => Math.max(m, h.acqTimestampMs), 0);
const rawRolling24 = rawMulti.filter((h) => h.acqTimestampMs > maxTs - 24 * 3600 * 1000 && h.acqTimestampMs <= maxTs);
const resRollingLegacy = aggregateHotspotMetrics(dedupeHotspotsLegacy(rawRolling24));

// D. Metode Baru (Unified): rawMulti + dedupeHotspots + rolling 24h
const dedupedMulti = dedupeHotspots(rawMulti);
const current24New = dedupedMulti.filter((h) => h.acqTimestampMs > maxTs - 24 * 3600 * 1000 && h.acqTimestampMs <= maxTs);
const resBaru = aggregateHotspotMetrics(current24New);

// E. Facts pada dataset yang sama
const facts = buildFacts({ hotspots: rawMulti, telemetryStations: [], nowMs: Date.now() });

console.log(JSON.stringify({
  lama: {
    total: resLama.totalCount,
    kritis: resLama.criticalCount,
    topProv: resLama.provinceBreakdown[0]?.province,
    topCount: resLama.provinceBreakdown[0]?.count,
    frpMax: resLama.maxFrp,
  },
  dedupeOnDay1: {
    total: resDedupeOnDay1.totalCount,
    kritis: resDedupeOnDay1.criticalCount,
    topProv: resDedupeOnDay1.provinceBreakdown[0]?.province,
    topCount: resDedupeOnDay1.provinceBreakdown[0]?.count,
    frpMax: resDedupeOnDay1.maxFrp,
  },
  rollingLegacy: {
    total: resRollingLegacy.totalCount,
    kritis: resRollingLegacy.criticalCount,
    topProv: resRollingLegacy.provinceBreakdown[0]?.province,
    topCount: resRollingLegacy.provinceBreakdown[0]?.count,
    frpMax: resRollingLegacy.maxFrp,
  },
  baru: {
    total: resBaru.totalCount,
    kritis: resBaru.criticalCount,
    topProv: resBaru.provinceBreakdown[0]?.province,
    topCount: resBaru.provinceBreakdown[0]?.count,
    frpMax: resBaru.maxFrp,
  },
  facts: {
    total_24h: facts.hotspot.total_24h,
    kritis_count: facts.hotspot.kritis_count,
    topProv: facts.hotspot.per_provinsi[0]?.provinsi,
    topCount: facts.hotspot.per_provinsi[0]?.jumlah,
    frpMax: facts.hotspot.frp_max,
  },
  checkMatch: {
    totalMatch: resBaru.totalCount === facts.hotspot.total_24h,
    kritisMatch: resBaru.criticalCount === facts.hotspot.kritis_count,
    topProvMatch: resBaru.provinceBreakdown[0]?.province === facts.hotspot.per_provinsi[0]?.provinsi,
    topCountMatch: resBaru.provinceBreakdown[0]?.count === facts.hotspot.per_provinsi[0]?.jumlah,
    frpMaxMatch: resBaru.maxFrp === facts.hotspot.frp_max,
  }
}, null, 2));
