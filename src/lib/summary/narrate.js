import { DEFAULT_GEMINI_MODEL } from "./config.js";
import { validateSummary } from "./validate.js";
import { generateTemplateSummary } from "./template.js";

const SYSTEM_PROMPT = `Anda adalah analis data pemantauan hutan Indonesia untuk platform Garda Hutan.
Tugas Anda: menulis ringkasan kondisi terkini dalam Bahasa Indonesia yang tenang, objektif, dan akurat berdasarkan JSON "facts" yang diberikan.

ATURAN WAJIB:
1. Gunakan HANYA angka, nama provinsi, nama stasiun, dan kategori yang tertulis di dalam "facts" JSON. Jangan menghitung ulang, jangan membulatkan ulang secara sembarangan, dan jangan mengarang angka apa pun.
2. JANGAN menyebut atau menebak penyebab, pelaku, atau niat (dilarang kata seperti "dibakar", "disengaja", "pelaku", "oknum", "perusahaan").
3. JANGAN menulis "FRP >= 40 MW" atau "FRP ≥ 40"; cukup sebut "titik berdaya api kritis" jika merujuk pada kritis_count.
4. Jangan membuat prediksi pasti. Tegaskan bahwa titik panas (hotspot) adalah indikasi anomali termal satelit, bukan kebakaran terkonfirmasi.
5. Jika hotspot.sangat_terkonsentrasi bernilai true, sebutkan bahwa sebaran terkonsentrasi di provinsi teratas tanpa menjelaskan sebabnya.
6. Abaikan metrik yang bernilai null; jangan pernah mengisinya sendiri.
7. Kembalikan HANYA JSON valid (tanpa markdown/komentar) dengan skema tepat:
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

async function defaultGenerateText({ apiKey, modelName, system, prompt }) {
  const { createGoogleGenerativeAI } = await import("@ai-sdk/google");
  const { generateText } = await import("ai");
  const google = createGoogleGenerativeAI({ apiKey });
  const result = await generateText({
    model: google(modelName),
    system,
    prompt,
    temperature: 0.2,
  });
  return result?.text || "";
}

/**
 * Menghasilkan narasi ringkasan dari facts JSON via LLM (1x + maks 1x retry koreksi),
 * lalu fallback ke template deterministik jika gagal.
 */
export async function narrateSummary(facts, { generateFn = null } = {}) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  const modelName = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;

  if (!generateFn && !apiKey) {
    return {
      ...generateTemplateSummary(facts),
      generated_by: "template",
      fallback_reason: "GEMINI_API_KEY tidak tersedia",
    };
  }

  const callLlm = generateFn || ((args) => defaultGenerateText({ apiKey, modelName, ...args }));
  const basePrompt = `Berikut adalah data facts JSON terkini:\n${JSON.stringify(facts)}`;

  try {
    const firstRaw = await callLlm({ system: SYSTEM_PROMPT, prompt: basePrompt });
    const firstCheck = validateSummary(firstRaw, facts);
    if (firstCheck.valid) {
      return {
        ...firstCheck.parsed,
        generated_by: "llm",
      };
    }

    // Retry 1x dengan pesan koreksi spesifik
    const retryPrompt = `${basePrompt}\n\nOutput sebelumnya gagal validasi dengan kesalahan:\n- ${firstCheck.errors.join("\n- ")}\n\nPerbaiki dan kembalikan HANYA JSON valid sesuai aturan.`;
    const secondRaw = await callLlm({ system: SYSTEM_PROMPT, prompt: retryPrompt });
    const secondCheck = validateSummary(secondRaw, facts);
    if (secondCheck.valid) {
      return {
        ...secondCheck.parsed,
        generated_by: "llm",
      };
    }

    return {
      ...generateTemplateSummary(facts),
      generated_by: "template",
      fallback_reason: `Validasi LLM gagal: ${secondCheck.errors.join("; ")}`,
    };
  } catch (err) {
    return {
      ...generateTemplateSummary(facts),
      generated_by: "template",
      fallback_reason: err?.message || "LLM request error",
    };
  }
}
