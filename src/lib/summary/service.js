import { after } from "next/server.js";
import { SUMMARY_STALE_HOURS, SUMMARY_TTL_HOURS } from "./config.js";
import { collectFacts } from "./facts.js";
import { narrateSummary } from "./narrate.js";
import { getLatest, save } from "./store.js";

const HOUR_MS = 3600 * 1000;
const LOCK_EXPIRATION_MS = 2 * 60 * 1000; // 2 menit batas kedaluwarsa lock
const PIPELINE_TIMEOUT_MS = 60 * 1000; // 60 detik batas total pipeline

let inflightGeneration = null;
let inflightStartedAt = 0;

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
    model_used: record.model_used || null,
    fallback_reason: record.fallback_reason || null,
    sumber: record.sumber || ["NASA FIRMS", "Open-Meteo"],
    kualitas_data: record.kualitas_data || null,
    stale: isRecordStale(record, nowMs),
  };
}

/**
 * Menjalankan regenerasi ringkasan dengan single-flight lock berkedaluwarsa 2 menit,
 * batas total pipeline 60 detik, dan mempertahankan cache lama jika sumber gagal.
 */
export async function refreshSummary({
  forceRefresh = false,
  collectFn = collectFacts,
  narrateFn = narrateSummary,
  storeGetLatest = getLatest,
  storeSave = save,
} = {}) {
  const now = Date.now();
  if (inflightGeneration && now - inflightStartedAt < LOCK_EXPIRATION_MS) {
    return inflightGeneration;
  }

  inflightStartedAt = now;

  const pipelinePromise = (async () => {
    const existing = await storeGetLatest();
    const facts = await collectFn({ forceRefresh });

    const firmsFailed = facts?.meta?.kualitas_data?.firms_status !== "ok";
    const allStationsOffline = (facts?.meta?.kualitas_data?.stasiun_online ?? 0) === 0;

    // Jika kedua sumber utama gagal dan ada cache valid sebelumnya, pertahankan cache lama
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
      model_used: narration.model_used || null,
      fallback_reason: narration.fallback_reason || null,
      sumber: facts.meta.sumber,
      kualitas_data: facts.meta.kualitas_data,
      stale_reason: firmsFailed ? "firms_unavailable" : null,
    };

    await storeSave(record);
    return { record, preservedOld: false };
  })();

  let timerId = null;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => {
      reject(new Error("Total pipeline timeout melebihi 60 detik"));
    }, PIPELINE_TIMEOUT_MS);
    if (timerId?.unref) timerId.unref();
  });

  inflightGeneration = Promise.race([pipelinePromise, timeoutPromise]);

  try {
    return await inflightGeneration;
  } finally {
    if (timerId) clearTimeout(timerId);
    inflightGeneration = null;
    inflightStartedAt = 0;
  }
}

/**
 * Stale-while-revalidate non-blocking:
 * - Jika cache ada & masih segar -> kembalikan langsung.
 * - Jika cache ada & kedaluwarsa (> TTL) -> kembalikan cache lama + picu regenerasi di background.
 * - Jika cache belum ada -> picu pembuatan di background dan LANGSUNG respons status "menyiapkan"
 *   sehingga halaman pengunjung tidak pernah diblokir.
 */
function scheduleBackgroundRefresh(taskFn) {
  try {
    after(taskFn);
  } catch {
    // Fallback di luar Next.js request scope (mis. pengujian node --test)
    void taskFn();
  }
}

export async function getLatestSummaryWithSWR(deps = {}) {
  const storeGetLatest = deps.storeGetLatest || getLatest;
  const nowMs = deps.nowMs || Date.now();
  const cached = await storeGetLatest();

  if (cached) {
    if (isRecordExpired(cached, nowMs)) {
      scheduleBackgroundRefresh(() =>
        refreshSummary(deps).catch((err) => {
          console.error("Background summary refresh failed:", err?.message || err);
        })
      );
    }
    return formatSummaryResponse(cached, nowMs);
  }

  // Cache belum tersedia: picu background refresh non-blocking dan respon status menyiapkan
  scheduleBackgroundRefresh(() =>
    refreshSummary(deps).catch((err) => {
      console.error("Initial background summary refresh failed:", err?.message || err);
    })
  );

  return {
    status: "menyiapkan",
    message: "Sedang menyiapkan ringkasan awal...",
  };
}
