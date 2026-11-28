import { DEFAULT_GEMINI_MODEL, DEFAULT_GEMINI_FALLBACK_MODELS } from "./config.js";
import { validateSummary } from "./validate.js";
import { generateTemplateSummary } from "./template.js";

const SYSTEM_PROMPT = `Anda adalah analis data pemantauan hutan Indonesia untuk platform Garda Hutan.
Tugas Anda: menulis ringkasan kondisi terkini dalam Bahasa Indonesia yang tenang, objektif, dan akurat berdasarkan JSON "facts" yang diberikan.

ATURAN WAJIB:
1. Gunakan HANYA angka, nama provinsi, nama stasiun, dan kategori yang tertulis di dalam "facts" JSON. Jangan menghitung ulang, jangan membulatkan ulang secara sembarangan, dan jangan mengarang angka apa pun.
2. Format angka desimal wajib menggunakan tanda koma sesuai gaya bahasa Indonesia (contoh: tulis 20,2% dan 67,8%, bukan 20.2% atau 67.8%).
3. JANGAN menyebut atau menebak penyebab, pelaku, atau niat (dilarang kata seperti "dibakar", "disengaja", "pelaku", "oknum", "perusahaan").
4. JANGAN menulis "FRP >= 40 MW" atau "FRP ≥ 40"; cukup sebut "titik berdaya api kritis" jika merujuk pada kritis_count.
5. Jangan membuat prediksi pasti. Tegaskan bahwa titik panas (hotspot) adalah indikasi anomali termal satelit, bukan kebakaran terkonfirmasi.
6. Jika hotspot.sangat_terkonsentrasi bernilai true, sebutkan bahwa sebaran terkonsentrasi di provinsi teratas tanpa menjelaskan sebabnya.
7. Abaikan metrik yang bernilai null; jangan pernah mengisinya sendiri.
8. Kembalikan HANYA JSON valid (tanpa markdown/komentar) dengan skema tepat:
{
  "headline": "maksimal 80 karakter",
  "ringkasan": "2-3 kalimat, maksimal 400 karakter",
  "sorotan": [
    { "teks": "poin ringkas 1", "fact_refs": ["hotspot.total_24h"] },
    { "teks": "poin ringkas 2", "fact_refs": ["hotspot.per_provinsi[0].provinsi"] },
    { "teks": "poin ringkas 3", "fact_refs": ["cuaca.stasiun_aqi_tertinggi.us_aqi"] }
  ],
  "catatan": "1 kalimat disclaimer bahwa hotspot adalah indikasi satelit"
}
Setiap item sorotan wajib memiliki minimal 1 fact_refs berupa path valid di facts yang nilainya bukan null.`;

// Known deprecated models that are retired by the API
const DEPRECATED_MODELS = new Set(["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-1.5-flash", "gemini-1.5-pro"]);

/**
 * Membersihkan pesan error dari kemungkinan bocoran API key atau token rahasia.
 */
export function sanitizeErrorMessage(rawMessage, apiKey = null) {
  if (!rawMessage || typeof rawMessage !== "string") return "unknown_error";
  let cleaned = rawMessage
    .replace(/[?&]key=[^&\s]+/gi, "?key=[REDACTED]")
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, "Bearer [REDACTED]");
  if (apiKey && typeof apiKey === "string" && apiKey.length > 5) {
    cleaned = cleaned.replaceAll(apiKey, "[REDACTED]");
  }
  return cleaned.slice(0, 200).trim();
}

/**
 * Mengambil daftar model (model utama + daftar cadangan) berurutan.
 */
export function getModelList() {
  const primary = (process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim();
  const rawFallbacks = process.env.GEMINI_FALLBACK_MODELS !== undefined
    ? process.env.GEMINI_FALLBACK_MODELS
    : DEFAULT_GEMINI_FALLBACK_MODELS.join(",");
  const fallbacks = rawFallbacks
    .split(",")
    .map((m) => m.trim())
    .filter((m) => Boolean(m) && m !== primary);
  return [primary, ...fallbacks];
}

/**
 * Memverifikasi ketersediaan model Gemini sebelum pemanggilan.
 */
export async function verifyGeminiModel(modelName, apiKey) {
  if (!apiKey) {
    return { ok: false, reason: "key_tidak_tersedia" };
  }
  if (!modelName) {
    return { ok: false, reason: "model_tidak_tersedia: nama model kosong" };
  }
  if (DEPRECATED_MODELS.has(modelName)) {
    return { ok: false, reason: `model_tidak_tersedia: ${modelName} telah dipensiunkan oleh Google` };
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}?key=${apiKey}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (res.status === 404) {
      return { ok: false, reason: `model_tidak_tersedia: ${modelName} (404 tidak ditemukan)` };
    }
    if (!res.ok) {
      return { ok: false, reason: `model_tidak_tersedia: HTTP ${res.status}` };
    }
    return { ok: true, reason: null };
  } catch (err) {
    // Jika verifikasi jaringan timeout, jangan memblokir jika model standar yang valid
    if (modelName === "gemini-3.8-flash" || modelName === "gemini-3-flash-preview") {
      return { ok: true, reason: null };
    }
    return { ok: false, reason: `model_tidak_tersedia: ${sanitizeErrorMessage(err?.message, apiKey)}` };
  }
}

/**
 * Memanggil Gemini dengan daftar model cadangan secara cascading.
 * Digunakan bersama oleh narrateSummary dan GardaBot chat route.
 */
export async function callGeminiWithFallback({
  apiKey,
  system,
  prompt,
  messages,
  temperature = 0.2,
  models = null,
  timeoutMs = 20000,
  verifyFn = verifyGeminiModel,
}) {
  const modelList = models || getModelList();
  const failures = [];
  const { createGoogleGenerativeAI } = await import("@ai-sdk/google");
  const { generateText } = await import("ai");
  const google = createGoogleGenerativeAI({ apiKey });

  for (const modelName of modelList) {
    if (verifyFn) {
      const check = await verifyFn(modelName, apiKey);
      if (!check.ok) {
        failures.push(`${modelName}: ${check.reason}`);
        continue;
      }
    }

    try {
      const callParams = {
        model: google(modelName, { thinkingConfig: { thinkingBudget: 0 } }),
        temperature,
        maxRetries: 0,
        abortSignal: AbortSignal.timeout(timeoutMs),
      };
      if (system) callParams.system = system;
      if (prompt) callParams.prompt = prompt;
      if (messages) callParams.messages = messages;

      const result = await generateText(callParams);
      if (result && typeof result.text === "string" && result.text.trim()) {
        return {
          text: result.text.trim(),
          modelUsed: modelName,
          failures,
        };
      }
      failures.push(`${modelName}: respon kosong`);
    } catch (err) {
      const cleanErr = sanitizeErrorMessage(err?.message || String(err), apiKey);
      failures.push(`${modelName}: ${cleanErr}`);
    }
  }

  return {
    text: null,
    modelUsed: null,
    failures,
  };
}

/**
 * Menghasilkan narasi ringkasan dari facts JSON via LLM dengan cascade model cadangan,
 * retry 1x jika validasi skema gagal, dan fallback ke template jika semua model gagal.
 */
export async function narrateSummary(facts, { generateFn = null, verifyFn = null, models = null } = {}) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  const modelList = models || getModelList();

  if (!generateFn && !apiKey) {
    return {
      ...generateTemplateSummary(facts),
      generated_by: "template",
      model_used: null,
      fallback_reason: "key_tidak_tersedia",
    };
  }

  const basePrompt = `Berikut adalah data facts JSON terkini:\n${JSON.stringify(facts)}`;
  const failures = [];

  // Jika generateFn diberikan (mis. untuk mock testing)
  if (generateFn) {
    for (const modelName of modelList) {
      if (verifyFn) {
        const check = await verifyFn(modelName, apiKey);
        if (!check.ok) {
          failures.push(`${modelName}: ${check.reason}`);
          continue;
        }
      }

      try {
        const firstRaw = await generateFn({ modelName, system: SYSTEM_PROMPT, prompt: basePrompt });
        const firstCheck = validateSummary(firstRaw, facts);
        if (firstCheck.valid) {
          return {
            ...firstCheck.parsed,
            generated_by: "llm",
            model_used: modelName,
            fallback_reason: failures.length ? failures.join("; ") : null,
          };
        }

        // Retry 1x untuk model yang sama dengan instruksi koreksi
        const retryPrompt = `${basePrompt}\n\nOutput sebelumnya gagal validasi dengan kesalahan:\n- ${firstCheck.errors.join("\n- ")}\n\nPerbaiki dan kembalikan HANYA JSON valid sesuai aturan.`;
        const secondRaw = await generateFn({ modelName, system: SYSTEM_PROMPT, prompt: retryPrompt });
        const secondCheck = validateSummary(secondRaw, facts);
        if (secondCheck.valid) {
          return {
            ...secondCheck.parsed,
            generated_by: "llm",
            model_used: modelName,
            fallback_reason: failures.length ? failures.join("; ") : null,
          };
        }

        failures.push(`${modelName}: validasi_gagal (${secondCheck.errors.join(", ")})`);
      } catch (err) {
        const cleanErr = sanitizeErrorMessage(err?.message || String(err), apiKey);
        failures.push(`${modelName}: ${cleanErr}`);
      }
    }

    return {
      ...generateTemplateSummary(facts),
      generated_by: "template",
      model_used: null,
      fallback_reason: failures.join("; ") || "semua_model_gagal",
    };
  }

  // Pemanggilan real via Google AI SDK dengan cascade model cadangan
  const { createGoogleGenerativeAI } = await import("@ai-sdk/google");
  const { generateText } = await import("ai");
  const google = createGoogleGenerativeAI({ apiKey });

  for (const modelName of modelList) {
    const check = verifyFn ? await verifyFn(modelName, apiKey) : await verifyGeminiModel(modelName, apiKey);
    if (!check.ok) {
      failures.push(`${modelName}: ${check.reason}`);
      continue;
    }

    try {
      const firstResult = await generateText({
        model: google(modelName, { thinkingConfig: { thinkingBudget: 0 } }),
        system: SYSTEM_PROMPT,
        prompt: basePrompt,
        temperature: 0.2,
        maxRetries: 0,
        abortSignal: AbortSignal.timeout(20000),
      });

      const firstRaw = firstResult?.text || "";
      const firstCheck = validateSummary(firstRaw, facts);
      if (firstCheck.valid) {
        return {
          ...firstCheck.parsed,
          generated_by: "llm",
          model_used: modelName,
          fallback_reason: failures.length ? failures.join("; ") : null,
        };
      }

      // Retry 1x jika validasi skema/angka gagal
      const retryPrompt = `${basePrompt}\n\nOutput sebelumnya gagal validasi dengan kesalahan:\n- ${firstCheck.errors.join("\n- ")}\n\nPerbaiki dan kembalikan HANYA JSON valid sesuai aturan.`;
      const secondResult = await generateText({
        model: google(modelName, { thinkingConfig: { thinkingBudget: 0 } }),
        system: SYSTEM_PROMPT,
        prompt: retryPrompt,
        temperature: 0.2,
        maxRetries: 0,
        abortSignal: AbortSignal.timeout(20000),
      });

      const secondRaw = secondResult?.text || "";
      const secondCheck = validateSummary(secondRaw, facts);
      if (secondCheck.valid) {
        return {
          ...secondCheck.parsed,
          generated_by: "llm",
          model_used: modelName,
          fallback_reason: failures.length ? failures.join("; ") : null,
        };
      }

      failures.push(`${modelName}: validasi_gagal (${secondCheck.errors.join(", ")})`);
    } catch (err) {
      const cleanErr = sanitizeErrorMessage(err?.message || String(err), apiKey);
      failures.push(`${modelName}: ${cleanErr}`);
    }
  }

  return {
    ...generateTemplateSummary(facts),
    generated_by: "template",
    model_used: null,
    fallback_reason: failures.join("; ") || "semua_model_gagal",
  };
}
