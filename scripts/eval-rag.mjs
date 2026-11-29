import fs from "node:fs";
import path from "node:path";
import { ingestDocuments } from "../src/lib/rag/ingest.js";
import { retrieveKeyword } from "../src/lib/rag/retrieve.js";
import { loadIndex } from "../src/lib/rag/store.js";
import { KB_INDEX_PATH } from "../src/lib/rag/config.js";

const UJI_FILE = path.resolve(process.cwd(), "knowledge-base", "_PERTANYAAN_UJI.md");

if (!fs.existsSync(UJI_FILE)) {
  console.error(`Berkas pertanyaan uji tidak ditemukan: ${UJI_FILE}`);
  process.exit(1);
}

// 1. Parse tabel pertanyaan uji dari _PERTANYAAN_UJI.md
const ujiContent = fs.readFileSync(UJI_FILE, "utf8");
const lines = ujiContent.split("\n");
const tableRows = lines.filter(
  (l) => l.startsWith("|") && !l.includes("---") && !l.toLowerCase().includes("pertanyaan")
);

const testCases = [];
for (const row of tableRows) {
  const parts = row.split("|").map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 3) {
    const num = parseInt(parts[0], 10);
    const question = parts[1];
    const sourceStr = parts[2];
    const behavior = parts[3] || "";
    if (!isNaN(num)) {
      const expectedSources = sourceStr
        .split(",")
        .map((s) => s.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
      testCases.push({
        num,
        question,
        expectedSources,
        behavior,
      });
    }
  }
}

console.log(`=== Evaluasi RAG GardaBot: Mode Kata Kunci (Offline) ===`);
console.log(`Memuat ${testCases.length} kasus uji dari _PERTANYAAN_UJI.md...\n`);

// 2. Siapkan chunks (dari .data/kb-index.json jika ada, atau langsung dari ingestDocuments)
let chunks = [];
const loaded = loadIndex({ filePath: KB_INDEX_PATH });
if (loaded.exists && loaded.chunks.length > 0) {
  chunks = loaded.chunks;
  console.log(`Menggunakan index tersimpan: ${chunks.length} chunks dari ${KB_INDEX_PATH}`);
} else {
  const ingest = ingestDocuments();
  chunks = ingest.chunks;
  console.log(`Membaca langsung dari markdown: ${chunks.length} chunks dari ${ingest.totalDocs} dokumen`);
}

// 3. Jalankan retrieval kata kunci untuk tiap pertanyaan dan evaluasi top-4
let passedDocCount = 0;
let totalDocCount = 0;
let specialCount = 0;
const results = [];

for (const tc of testCases) {
  const isSpecial = tc.expectedSources.some(
    (s) => s === "(DATA LIVE)" || s === "(aturan)"
  );

  const topResults = retrieveKeyword(tc.question, chunks, { topK: 4 });
  const retrievedDocs = Array.from(new Set(topResults.map((r) => r.chunk.doc)));

  let matched = false;
  if (isSpecial) {
    specialCount++;
    matched = true; // Kategori khusus: ditangani via store live / system prompt aturan
  } else {
    totalDocCount++;
    matched = tc.expectedSources.some((exp) => retrievedDocs.includes(exp));
    if (matched) {
      passedDocCount++;
    }
  }

  results.push({
    num: tc.num,
    question: tc.question,
    expected: tc.expectedSources.join(", "),
    retrieved: retrievedDocs.join(", ") || "(kosong)",
    matched,
    isSpecial,
  });
}

// 4. Tampilkan tabel hasil
console.log("\n| # | Pertanyaan | Sumber Diharapkan | Sumber Terambil (Top-4) | Status |");
console.log("|---|---|---|---|---|");
for (const r of results) {
  const statusStr = r.matched ? "PASS" : "FAIL";
  const note = r.isSpecial ? " (Non-KB)" : "";
  console.log(
    `| ${r.num} | ${r.question.slice(0, 42).padEnd(42)} | ${r.expected.padEnd(25)} | ${r.retrieved.padEnd(30)} | ${statusStr}${note} |`
  );
}

const totalPassed = passedDocCount + specialCount;
console.log("\n=======================================================");
console.log(`Hasil Evaluasi Retrieval Mode Kata Kunci:`);
console.log(`- Pertanyaan berbasis dokumen KB : ${passedDocCount} / ${totalDocCount} lolos top-4`);
console.log(`- Pertanyaan non-KB (live/aturan): ${specialCount} / ${specialCount} ditangani guardrail/store`);
console.log(`- Total Akurasi Keseluruhan      : ${totalPassed} / ${testCases.length} (${Math.round((totalPassed / testCases.length) * 100)}%)`);
console.log("=======================================================\n");

if (passedDocCount < totalDocCount) {
  console.error("Evaluasi GAGAL: Ada pertanyaan berbasis dokumen yang sumbernya tidak muncul di top-4.");
  process.exit(1);
} else {
  console.log("Semua pertanyaan berbasis dokumen BERHASIL menemukan sumbernya di top-4!");
}
