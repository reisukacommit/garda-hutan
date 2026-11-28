import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { buildFacts } from "../../src/lib/summary/facts.js";
import { validateSummary, parseIndonesianNumber } from "../../src/lib/summary/validate.js";
import { generateTemplateSummary } from "../../src/lib/summary/template.js";
import { narrateSummary } from "../../src/lib/summary/narrate.js";
import { createFileSummaryStore } from "../../src/lib/summary/store.js";
import { refreshSummary, getLatestSummaryWithSWR } from "../../src/lib/summary/service.js";

function makeSampleFacts() {
  const t = Date.parse("2026-11-28T06:00:00Z");
  const hotspots = Array.from({ length: 5 }, (_, i) => ({
    id: `h-${i}`,
    lat: -2.2 + i * 0.01,
    lng: 113.9,
    brightness: 330,
    frp: i === 0 ? 45.2 : 12.0,
    confidence: i < 2 ? "high" : "nominal",
    province: "Kalimantan Tengah",
    regency: "Palangka Raya",
    terrain: "Gambut",
    satellite: "VIIRS NOAA20",
    acqTimestampMs: t - i * 3600 * 1000,
  }));

  const stations = [
    {
      id: "kalteng",
      name: "Palangka Raya (Kalteng)",
      province: "Kalimantan Tengah",
      lat: -2.21,
      lng: 113.92,
      status: "ONLINE",
      temp: 32.4,
      humidity: 68,
      windSpeed: 11.5,
      precipitation: 0,
      cloudCover: 30,
      usAqi: 112,
      pm25: 38.2,
      fireRisk: "TINGGI",
      updatedAt: "2026-11-28T13:00",
    },
  ];

  return buildFacts({ hotspots, telemetryStations: stations, nowMs: t });
}

test("parseIndonesianNumber normalizes thousand separators and decimal commas", () => {
  assert.equal(parseIndonesianNumber("1.471"), 1471);
  assert.equal(parseIndonesianNumber("26,1"), 26.1);
  assert.equal(parseIndonesianNumber("1.471,5"), 1471.5);
  assert.equal(parseIndonesianNumber("-12,4"), -12.4);
});

test("validateSummary rejects hallucinated numbers, forbidden phrases, bad fact_refs, and malformed JSON", () => {
  const facts = makeSampleFacts();

  // Malformed JSON
  assert.equal(validateSummary("{bad json", facts).valid, false);

  // Valid JSON with Indonesian formatting
  const good = JSON.stringify({
    headline: "5 Titik Panas Terdeteksi di Kalimantan Tengah",
    ringkasan: "Terdeteksi 5 titik panas satelit dengan 1 titik berdaya api kritis. Suhu rata-rata 32,4 °C.",
    sorotan: [
      { teks: "Total 5 titik panas dalam 24 jam terakhir.", fact_refs: ["hotspot.total_24h"] },
      { teks: "Puncak radiasi api mencapai 45,2 MW.", fact_refs: ["hotspot.frp_max"] },
      { teks: "AQI tertinggi di Palangka Raya (Kalteng) sebesar 112.", fact_refs: ["cuaca.stasiun_aqi_tertinggi.us_aqi"] },
    ],
    catatan: "Hotspot adalah indikasi satelit, bukan kebakaran terkonfirmasi.",
  });
  assert.equal(validateSummary(good, facts).valid, true);

  // Hallucinated number 999
  const badNum = good.replace("45,2 MW", "999 MW");
  const resNum = validateSummary(badNum, facts);
  assert.equal(resNum.valid, false);
  assert.ok(resNum.errors.some((e) => e.includes("999")));

  // Forbidden phrase
  const badPhrase = good.replace("Terdeteksi", "Dibakar sengaja");
  const resPhrase = validateSummary(badPhrase, facts);
  assert.equal(resPhrase.valid, false);
  assert.ok(resPhrase.errors.some((e) => e.includes("frasa terlarang")));

  // Forbidden explicit FRP >= 40 MW
  const badFrpPhrase = good.replace("berdaya api kritis", "FRP >= 40 MW");
  assert.equal(validateSummary(badFrpPhrase, facts).valid, false);

  // Invalid fact_ref
  const badRef = good.replace("hotspot.frp_max", "hotspot.tidak_ada");
  assert.equal(validateSummary(badRef, facts).valid, false);
});

test("generateTemplateSummary produces valid output even when FIRMS and AQI are null", () => {
  const facts = makeSampleFacts();
  const tpl = generateTemplateSummary(facts);
  assert.equal(validateSummary(tpl, facts).valid, true);

  const emptyFacts = buildFacts({
    hotspots: [],
    telemetryStations: [],
    nowMs: Date.now(),
    firmsMeta: { success: false, reason: "timeout", sourcesUsed: [] },
  });
  const emptyTpl = generateTemplateSummary(emptyFacts);
  assert.equal(validateSummary(emptyTpl, emptyFacts).valid, true);
});

test("narrateSummary retries 1x on validation failure then falls back to template", async () => {
  const facts = makeSampleFacts();
  let calls = 0;

  // Retry succeeds on 2nd call
  const resRetryOk = await narrateSummary(facts, {
    generateFn: async () => {
      calls += 1;
      if (calls === 1) return "not json";
      return JSON.stringify(generateTemplateSummary(facts));
    },
  });
  assert.equal(calls, 2);
  assert.equal(resRetryOk.generated_by, "llm");

  // Both attempts fail -> template fallback
  calls = 0;
  const resFallback = await narrateSummary(facts, {
    generateFn: async () => {
      calls += 1;
      return "{invalid";
    },
  });
  assert.equal(calls, 2);
  assert.equal(resFallback.generated_by, "template");

  // LLM throws -> template fallback
  const resError = await narrateSummary(facts, {
    generateFn: async () => {
      throw new Error("LLM timeout");
    },
  });
  assert.equal(resError.generated_by, "template");
});

test("file summary store keeps last N records and refreshSummary preserves old record when all sources fail", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "garda-store-"));
  const storePath = path.join(tmpDir, "summaries.json");
  const store = createFileSummaryStore(storePath, 3);

  const facts = makeSampleFacts();
  const initialRecord = {
    ...generateTemplateSummary(facts),
    status_level: facts.meta.status_level,
    data_as_of: facts.meta.data_as_of,
    data_as_of_wib_jam: facts.meta.data_as_of_wib_jam,
    generated_at: facts.meta.generated_at,
    generated_at_wib_jam: facts.meta.generated_at_wib_jam,
    generated_by: "llm",
    sumber: ["NASA FIRMS", "Open-Meteo"],
    kualitas_data: facts.meta.kualitas_data,
    stale_reason: null,
  };

  await store.save(initialRecord);
  assert.equal((await store.getLatest()).generated_by, "llm");

  // Simulate FIRMS timeout + Open-Meteo all offline
  const failedFacts = buildFacts({
    hotspots: [],
    telemetryStations: [],
    nowMs: Date.now(),
    firmsMeta: { success: false, reason: "FIRMS timeout", sourcesUsed: [] },
  });

  const refreshRes = await refreshSummary({
    collectFn: async () => failedFacts,
    narrateFn: async () => {
      throw new Error("should not be called when all sources fail and cache exists");
    },
    storeGetLatest: store.getLatest,
    storeSave: store.save,
  });

  assert.equal(refreshRes.preservedOld, true);
  assert.equal((await store.getLatest()).headline, initialRecord.headline);

  // Verify history cap = 3
  await store.save({ ...initialRecord, headline: "r2" });
  await store.save({ ...initialRecord, headline: "r3" });
  await store.save({ ...initialRecord, headline: "r4" });
  const hist = await store.listHistory();
  assert.equal(hist.length, 3);
  assert.equal(hist[0].headline, "r4");

  // Verify SWR marks > 6 hours as stale
  const oldNow = Date.parse(initialRecord.generated_at) + 7 * 3600 * 1000;
  const swr = await getLatestSummaryWithSWR({
    storeGetLatest: async () => initialRecord,
    collectFn: async () => failedFacts,
    storeSave: async () => {},
    nowMs: oldNow,
  });
  assert.equal(swr.stale, true);

  fs.rmSync(tmpDir, { recursive: true, force: true });
});
