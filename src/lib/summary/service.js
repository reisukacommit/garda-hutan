import { SUMMARY_STALE_HOURS, SUMMARY_TTL_HOURS } from "./config.js";
import { collectFacts } from "./facts.js";
import { narrateSummary } from "./narrate.js";
import { getLatest, save } from "./store.js";

const HOUR_MS = 3600 * 1000;

let inflightGeneration = null;

function parseIsoMs(iso) {
  if (!iso) return null;
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? null : ms;
}

export function isRecordExpired(record, nowMs = Date.now(), ttlHours = SUMMARY_TTL_HOURS) {
  if (!record) return true;
  const genMs = parseIsoMs(record.generated_at);
  if (genMs == null) return true;
  return nowMs - genMs >= ttlHours * HOUR_MS;
}

export function isRecordStale(record, nowMs = Date.now(), staleHours = SUMMARY_STALE_HOURS) {
  if (!record) return false;
  if (record.stale_reason) return true;
  const refMs = parseIsoMs(record.generated_at) ?? parseIsoMs(record.data_as_of);
  if (refMs == null) return true;
  return nowMs - refMs > staleHours * HOUR_MS;
}

export function formatSummaryResponse(record, nowMs = Date.now()) {
  if (!record) return null;
  return {
    headline: record.headline,
    ringkasan: record.ringkasan,
    sorotan: record.sorotan,
    catatan: record.catatan,
    status_level: record.status_level,
    data_as_of: record.data_as_of,
    data_as_of_wib_jam: record.data_as_of_wib_jam,
    generated_at: record.generated_at,
    generated_at_wib_jam: record.generated_at_wib_jam,
    generated_by: record.generated_by,
    sumber: record.sumber || ["NASA FIRMS", "Open-Meteo"],
    kualitas_data: record.kualitas_data || null,
    stale: isRecordStale(record, nowMs),
  };
}

/**
 * Menjalankan regenerasi ringkasan dengan single-flight lock dan mempertahankan cache lama jika sumber gagal.
 */
export async function refreshSummary({
  forceRefresh = false,
  collectFn = collectFacts,
  narrateFn = narrateSummary,
  storeGetLatest = getLatest,
  storeSave = save,
} = {}) {
  if (inflightGeneration) {
    return inflightGeneration;
  }

  inflightGeneration = (async () => {
    const existing = await storeGetLatest();
    const facts = await collectFn({ forceRefresh });

    const firmsFailed = facts?.meta?.kualitas_data?.firms_status !== "ok";
    const allStationsOffline = (facts?.meta?.kualitas_data?.stasiun_online ?? 0) === 0;

    // Jika kedua sumber utama gagal dan ada cache valid sebelumnya, pertahankan cache lama (jangan timpa kosong)
    if (firmsFailed && allStationsOffline && existing) {
      return {
        record: existing,
        preservedOld: true,
        reason: "NASA FIRMS dan Open-Meteo gagal; mempertahankan ringkasan valid terakhir",
      };
    }

    const narration = await narrateFn(facts);

    const record = {
      headline: narration.headline,
      ringkasan: narration.ringkasan,
      sorotan: narration.sorotan,
      catatan: narration.catatan,
      status_level: facts.meta.status_level,
      data_as_of: facts.meta.data_as_of,
      data_as_of_wib_jam: facts.meta.data_as_of_wib_jam,
      generated_at: facts.meta.generated_at,
      generated_at_wib_jam: facts.meta.generated_at_wib_jam,
      generated_by: narration.generated_by,
      sumber: facts.meta.sumber,
      kualitas_data: facts.meta.kualitas_data,
      stale_reason: firmsFailed ? "firms_unavailable" : null,
    };

    await storeSave(record);
    return { record, preservedOld: false };
  })();

  try {
    return await inflightGeneration;
  } finally {
    inflightGeneration = null;
  }
}

/**
 * Stale-while-revalidate:
 * - Jika cache ada & masih segar -> kembalikan langsung.
 * - Jika cache ada & kedaluwarsa (> TTL) -> kembalikan cache lama + picu regenerasi di background (single-flight).
 * - Jika cache kosong -> generate sinkron sekali.
 */
export async function getLatestSummaryWithSWR(deps = {}) {
  const storeGetLatest = deps.storeGetLatest || getLatest;
  const nowMs = deps.nowMs || Date.now();
  const cached = await storeGetLatest();

  if (cached) {
    if (isRecordExpired(cached, nowMs)) {
      // Trigger background regeneration without blocking response
      void refreshSummary(deps).catch((err) => {
        console.error("Background summary refresh failed:", err?.message || err);
      });
    }
    return formatSummaryResponse(cached, nowMs);
  }

  const { record } = await refreshSummary(deps);
  return formatSummaryResponse(record, nowMs);
}
