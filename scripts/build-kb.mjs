import fs from "node:fs";
import { ingestDocuments } from "../src/lib/rag/ingest.js";
import { saveIndex } from "../src/lib/rag/store.js";
import { embedManyChunks } from "../src/lib/rag/embed.js";
import {
  DEFAULT_EMBEDDING_MODEL,
  DEFAULT_EMBEDDING_DIMENSIONS,
  KB_INDEX_PATH,
} from "../src/lib/rag/config.js";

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

console.log("=== Membangun Index Knowledge Base Garda Hutan ===");
const ingestResult = ingestDocuments();
console.log(`Dokumen di-ingest: ${ingestResult.totalDocs} file (${ingestResult.docs.join(", ")})`);
console.log(`Total chunk dihasilkan: ${ingestResult.totalChunks} chunk`);

let chunks = ingestResult.chunks.map((c) => ({ ...c, embedding: null }));
let hasEmbeddings = false;

if (apiKey) {
  try {
    console.log(`Menghasilkan embedding dengan model ${DEFAULT_EMBEDDING_MODEL} (dimensi ${DEFAULT_EMBEDDING_DIMENSIONS})...`);
    const textsToEmbed = chunks.map((c) => `${c.heading}\n${c.text}`);
    const embeddings = await embedManyChunks(textsToEmbed, {
      apiKey,
      modelName: DEFAULT_EMBEDDING_MODEL,
      dimensions: DEFAULT_EMBEDDING_DIMENSIONS,
      batchSize: 50,
      timeoutMs: 30000,
    });

    if (embeddings.length === chunks.length) {
      chunks = chunks.map((c, idx) => ({
        ...c,
        embedding: embeddings[idx],
      }));
      hasEmbeddings = true;
      console.log(`Berhasil menghasilkan ${embeddings.length} vektor embedding.`);
    } else {
      console.warn("Peringatan: Jumlah embedding tidak cocok, menyimpan tanpa embedding.");
    }
  } catch (err) {
    console.warn(`Peringatan: Gagal memproses embedding (${err?.message || err}). Menyimpan index mode kata kunci.`);
  }
} else {
  console.log("Tidak ada API key ditemukan. Menyimpan index mode kata kunci (offline).");
}

saveIndex(
  {
    model: DEFAULT_EMBEDDING_MODEL,
    dimensions: DEFAULT_EMBEDDING_DIMENSIONS,
    chunks,
  },
  KB_INDEX_PATH
);

console.log(`Index berhasil disimpan ke: ${KB_INDEX_PATH}`);
console.log(`Status index: ${hasEmbeddings ? "Vektor + Kata Kunci" : "Kata Kunci Saja (Offline)"}`);
console.log("=== Selesai ===");
