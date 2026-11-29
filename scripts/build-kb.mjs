import fs from "node:fs";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { embedMany } from "ai";
import { ingestDocuments } from "../src/lib/rag/ingest.js";
import { saveIndex, loadIndex } from "../src/lib/rag/store.js";
import {
  DEFAULT_EMBEDDING_MODEL,
  DEFAULT_EMBEDDING_DIMENSIONS,
  KB_INDEX_PATH,
} from "../src/lib/rag/config.js";

const BATCH_SIZE = 40;
const INTER_BATCH_DELAY_MS = 65000;
const MAX_RETRIES = 5;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function getRetryDelaySec(errMessage) {
  const match = errMessage?.match(/retry in ([\d.]+)s/i);
  if (match) {
    return Math.ceil(parseFloat(match[1])) + 2;
  }
  return 65;
}

// Ambil API key dari env atau .env.local tanpa mencetak secret
let apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
if (!apiKey && fs.existsSync(".env.local")) {
  const content = fs.readFileSync(".env.local", "utf8");
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.startsWith("#")) continue;
    const parts = trimmed.split("=");
    const k = parts[0]?.trim();
    const v = parts.slice(1).join("=").trim().replace(/^["']|["']$/g, "");
    if (k === "GEMINI_API_KEY" || k === "GOOGLE_GENERATIVE_AI_API_KEY") {
      apiKey = v;
      break;
    }
  }
}

if (!apiKey) {
  console.error("Error: GEMINI_API_KEY tidak ditemukan di env atau .env.local");
  process.exit(1);
}

console.log("=== Membangun Index Knowledge Base Garda Hutan ===");
const ingestResult = ingestDocuments();
console.log(`Dokumen di-ingest: ${ingestResult.totalDocs} file (${ingestResult.docs.join(", ")})`);
console.log(`Total chunk dihasilkan: ${ingestResult.totalChunks} chunk`);

// Muat index yang sudah ada untuk melanjutkan progres tanpa mulai dari awal
const existing = loadIndex({ filePath: KB_INDEX_PATH });
const existingEmbeddingsMap = new Map();
if (existing.exists && Array.isArray(existing.chunks)) {
  for (const c of existing.chunks) {
    if (
      c.id &&
      Array.isArray(c.embedding) &&
      c.embedding.length === DEFAULT_EMBEDDING_DIMENSIONS
    ) {
      existingEmbeddingsMap.set(c.id, c.embedding);
    }
  }
}

let chunks = ingestResult.chunks.map((c) => ({
  ...c,
  embedding: existingEmbeddingsMap.get(c.id) || null,
}));

const alreadyDone = chunks.filter((c) => c.embedding).length;
console.log(`Embedding yang sudah tersedia: ${alreadyDone} / ${chunks.length}`);

// Temukan chunk yang belum memiliki embedding
const pendingIndices = [];
for (let i = 0; i < chunks.length; i++) {
  if (!chunks[i].embedding) {
    pendingIndices.push(i);
  }
}

if (pendingIndices.length === 0) {
  console.log("Semua chunk sudah memiliki embedding! Menyimpan verifikasi index...");
  saveIndex(
    {
      model: DEFAULT_EMBEDDING_MODEL,
      dimensions: DEFAULT_EMBEDDING_DIMENSIONS,
      chunks,
    },
    KB_INDEX_PATH
  );
  console.log(`Index tersimpan: ${KB_INDEX_PATH}`);
  console.log("Status index: Vektor + Kata Kunci (100% lengkap)");
  console.log("=== Selesai ===");
  process.exit(0);
}

console.log(`Memulai proses embedding untuk ${pendingIndices.length} chunk tersisa...`);
console.log(`Model: ${DEFAULT_EMBEDDING_MODEL} (dimensi ${DEFAULT_EMBEDDING_DIMENSIONS}), Batch size: ${BATCH_SIZE}`);

const google = createGoogleGenerativeAI({ apiKey });
const model = google.textEmbeddingModel(DEFAULT_EMBEDDING_MODEL);

// Bagi pending indices ke dalam batch
const batches = [];
for (let i = 0; i < pendingIndices.length; i += BATCH_SIZE) {
  batches.push(pendingIndices.slice(i, i + BATCH_SIZE));
}

for (let b = 0; b < batches.length; b++) {
  const batchIndices = batches[b];
  const batchChunks = batchIndices.map((idx) => chunks[idx]);
  const texts = batchChunks.map((c) => `${c.heading}\n${c.text}`);

  console.log(`\n[Batch ${b + 1}/${batches.length}] Memproses ${batchChunks.length} chunk (chunk #${batchIndices[0] + 1} s/d #${batchIndices[batchIndices.length - 1] + 1})...`);

  let success = false;
  let attempts = 0;

  while (!success && attempts < MAX_RETRIES) {
    attempts++;
    try {
      const res = await embedMany({
        model,
        values: texts,
        dimensions: DEFAULT_EMBEDDING_DIMENSIONS,
        providerOptions: {
          google: {
            outputDimensionality: DEFAULT_EMBEDDING_DIMENSIONS,
          },
        },
        abortSignal: AbortSignal.timeout(45000),
      });

      if (Array.isArray(res?.embeddings) && res.embeddings.length === batchChunks.length) {
        for (let j = 0; j < batchChunks.length; j++) {
          const originalIdx = batchIndices[j];
          chunks[originalIdx].embedding = res.embeddings[j];
        }
        success = true;

        // Simpan hasil sementara (checkpoint)
        saveIndex(
          {
            model: DEFAULT_EMBEDDING_MODEL,
            dimensions: DEFAULT_EMBEDDING_DIMENSIONS,
            chunks,
          },
          KB_INDEX_PATH
        );

        const currentDone = chunks.filter((c) => c.embedding).length;
        console.log(`[Batch ${b + 1}/${batches.length}] SUKSES. Progres: ${currentDone}/${chunks.length} chunk (${Math.round((currentDone / chunks.length) * 100)}%). Checkpoint disimpan.`);
      } else {
        throw new Error("Format respons embedding tidak valid atau panjang tidak sesuai.");
      }
    } catch (err) {
      const errMsg = err?.message || String(err);
      const waitSec = getRetryDelaySec(errMsg);

      console.warn(`[Batch ${b + 1}/${batches.length}] Percobaan ${attempts}/${MAX_RETRIES} gagal: ${errMsg.slice(0, 150)}`);

      if (attempts < MAX_RETRIES) {
        console.log(`Menunggu ${waitSec} detik sebelum mencoba ulang batch ini...`);
        await sleep(waitSec * 1000);
      } else {
        console.error(`[Batch ${b + 1}/${batches.length}] GAGAL setelah ${MAX_RETRIES} percobaan.`);
        throw err;
      }
    }
  }

  // Jika masih ada batch berikutnya, beri jeda ~65 detik untuk me-reset kuota per menit Free Tier
  if (b < batches.length - 1) {
    console.log(`Menunggu ${INTER_BATCH_DELAY_MS / 1000} detik sebelum batch berikutnya untuk menjaga kuota 100 req/menit Free Tier...`);
    await sleep(INTER_BATCH_DELAY_MS);
  }
}

// Verifikasi akhir
const finalDone = chunks.filter((c) => Array.isArray(c.embedding) && c.embedding.length === DEFAULT_EMBEDDING_DIMENSIONS).length;
console.log(`\n=== Verifikasi Akhir ===`);
console.log(`Total chunk: ${chunks.length}`);
console.log(`Chunk ber-embedding: ${finalDone} / ${chunks.length}`);

saveIndex(
  {
    model: DEFAULT_EMBEDDING_MODEL,
    dimensions: DEFAULT_EMBEDDING_DIMENSIONS,
    chunks,
  },
  KB_INDEX_PATH
);

console.log(`Index berhasil disimpan ke: ${KB_INDEX_PATH}`);
console.log(`Status index: Vektor + Kata Kunci (${finalDone === chunks.length ? "Lengkap 100%" : "Sebagian"})`);
console.log("=== Selesai ===");
