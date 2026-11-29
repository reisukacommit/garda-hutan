import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { ingestDocuments, isExcludedSection, cleanChunkText } from "../../src/lib/rag/ingest.js";
import { saveIndex, loadIndex } from "../../src/lib/rag/store.js";
import {
  tokenizeIndonesian,
  cosineSimilarity,
  retrieveKeyword,
  retrieveSemantic,
  retrieveHybrid,
} from "../../src/lib/rag/retrieve.js";

test("isExcludedSection rejects guide/rule/source sections", () => {
  assert.equal(isExcludedSection("Petunjuk untuk asisten AI"), true);
  assert.equal(isExcludedSection("Pedoman menjawab untuk asisten AI"), true);
  assert.equal(isExcludedSection("0. Aturan Menjawab untuk AI (baca dulu)"), true);
  assert.equal(isExcludedSection("Daftar rujukan"), true);
  assert.equal(isExcludedSection("Daftar Sumber"), true);
  assert.equal(isExcludedSection("1. Pengertian hotspot"), false);
});

test("cleanChunkText removes citation codes like [S12] and [R3]", () => {
  const raw = "Menurut laporan [S12] dan SiPongi [R3], luas karhutla mencapai 200 ribu ha.";
  const cleaned = cleanChunkText(raw);
  assert.ok(!cleaned.includes("[S12]"));
  assert.ok(!cleaned.includes("[R3]"));
  assert.ok(cleaned.includes("Menurut laporan"));
});

test("ingestDocuments parses 7 documents and excludes _ files", () => {
  const result = ingestDocuments();
  assert.equal(result.totalDocs, 7);
  assert.ok(result.totalChunks > 50);
  assert.ok(result.docs.includes("tentang_garda_hutan"));
  assert.ok(result.docs.includes("fitur_website"));
  assert.ok(result.docs.includes("hotspot_dan_heatmap"));
  assert.ok(result.docs.includes("karhutla"));
  assert.ok(!result.docs.some((d) => d.startsWith("_")));
});

test("cosineSimilarity calculates correct angle", () => {
  const v1 = [1, 0, 0];
  const v2 = [1, 0, 0];
  const v3 = [0, 1, 0];
  assert.equal(Math.round(cosineSimilarity(v1, v2)), 1);
  assert.equal(Math.round(cosineSimilarity(v1, v3)), 0);
});

test("store: saveIndex and loadIndex preserves header and detects outdated index", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "garda-rag-"));
  const tmpFile = path.join(tmpDir, "kb-index.json");

  const sampleChunks = [
    { id: "test#1", doc: "test", heading: "H1", text: "Isi chunk", embedding: [0.1, 0.2] },
  ];

  saveIndex(
    {
      model: "gemini-embedding-001",
      dimensions: 768,
      chunks: sampleChunks,
    },
    tmpFile
  );

  const loaded = loadIndex({
    filePath: tmpFile,
    expectedModel: "gemini-embedding-001",
    expectedDimensions: 768,
  });
  assert.equal(loaded.exists, true);
  assert.equal(loaded.isOutdated, false);
  assert.equal(loaded.chunks.length, 1);

  // Model mismatch -> outdated
  const mismatch = loadIndex({
    filePath: tmpFile,
    expectedModel: "gemini-embedding-new",
    expectedDimensions: 768,
  });
  assert.equal(mismatch.isOutdated, true);
  assert.ok(mismatch.outdatedReason.includes("gemini-embedding-new"));

  // Dimension mismatch -> outdated
  const dimMismatch = loadIndex({
    filePath: tmpFile,
    expectedModel: "gemini-embedding-001",
    expectedDimensions: 1536,
  });
  assert.equal(dimMismatch.isOutdated, true);

  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test("retrieveKeyword matches query to correct chunk", () => {
  const chunks = [
    { id: "1", doc: "hotspot_dan_heatmap", heading: "Apa itu hotspot", text: "[Hotspot] Hotspot adalah indikasi anomali termal satelit." },
    { id: "2", doc: "donasi", heading: "Cara Donasi Bibit", text: "[Donasi] Panduan transfer QRIS untuk adopsi bibit pohon." },
  ];

  const resHotspot = retrieveKeyword("apa itu hotspot?", chunks, { topK: 1 });
  assert.equal(resHotspot[0].chunk.doc, "hotspot_dan_heatmap");

  const resDonasi = retrieveKeyword("bagaimana donasi bibit pohon", chunks, { topK: 1 });
  assert.equal(resDonasi[0].chunk.doc, "donasi");
});
