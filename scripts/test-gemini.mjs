import fs from "node:fs";
import path from "node:path";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";
import { sanitizeErrorMessage, verifyGeminiModel } from "../src/lib/summary/narrate.js";

// Baca .env.local tanpa mengekspos secret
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

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
const configuredModel = process.env.GEMINI_MODEL || "gemini-3.8-flash";

console.log("=== DIAGNOSIS GEMINI API ===");
console.log(`API Key terdeteksi : ${apiKey ? "Ya (tersedia)" : "TIDAK TERSEDIA"}`);
console.log(`Model dari env     : ${configuredModel}`);
console.log("--------------------------------------------");

if (!apiKey) {
  console.error("ERROR: GEMINI_API_KEY tidak ditemukan di .env.local");
  process.exit(1);
}

const google = createGoogleGenerativeAI({ apiKey });

async function testInvocation(label, modelInstance) {
  const start = Date.now();
  try {
    const res = await generateText({
      model: modelInstance,
      prompt: "Balas: OK",
      maxRetries: 1,
      abortSignal: AbortSignal.timeout(20000),
    });
    const duration = Date.now() - start;
    console.log(`[PASS] ${label}`);
    console.log(`       Durasi : ${duration} ms`);
    console.log(`       Respon : ${JSON.stringify(res.text.trim())}`);
    return { ok: true, duration, error: null };
  } catch (err) {
    const duration = Date.now() - start;
    const cleanErr = sanitizeErrorMessage(err?.message || String(err), apiKey);
    console.log(`[FAIL] ${label}`);
    console.log(`       Durasi : ${duration} ms`);
    console.log(`       Error  : ${cleanErr}`);
    return { ok: false, duration, error: cleanErr };
  }
}

// 1. Uji model terkonfigurasi (default)
console.log("\n1. Menguji Model Terkonfigurasi (Default):");
await testInvocation(`${configuredModel} (Default)`, google(configuredModel));

// 2. Uji setelan thinking minimal
console.log("\n2. Menguji Setelan Thinking Minimal:");
await testInvocation(
  `${configuredModel} (thinkingLevel: 'minimal')`,
  google(configuredModel, { thinkingConfig: { thinkingLevel: "minimal" } })
);

// 3. Uji setelan tanpa thinking (thinkingBudget: 0)
console.log("\n3. Menguji Setelan Tanpa Thinking (thinkingBudget: 0):");
await testInvocation(
  `${configuredModel} (thinkingBudget: 0)`,
  google(configuredModel, { thinkingConfig: { thinkingBudget: 0 } })
);

// 4. Verifikasi dan uji model lain yang tersedia dari verifyGeminiModel
console.log("\n4. Verifikasi Model Lain yang Tersedia:");
const candidateModels = [
  "gemini-3.8-flash",
  "gemini-3-flash-preview",
  "gemini-2.5-flash", // verifikasi apakah ditolak
];

for (const m of candidateModels) {
  const check = await verifyGeminiModel(m, apiKey);
  console.log(`\nVerifikasi ${m}: ok=${check.ok}, reason=${check.reason || "tersedia"}`);
  if (check.ok) {
    await testInvocation(`Model Alternatif: ${m}`, google(m, { thinkingConfig: { thinkingBudget: 0 } }));
  }
}

console.log("\n=== DIAGNOSIS SELESAI ===");
