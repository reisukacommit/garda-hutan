import fs from "node:fs";
import path from "node:path";
import {
  KB_INDEX_PATH,
  DEFAULT_EMBEDDING_MODEL,
  DEFAULT_EMBEDDING_DIMENSIONS,
} from "./config.js";

/**
 * Menyimpan data index KB ke berkas JSON dengan header model & dimensi.
 */
export function saveIndex(
  {
    model = DEFAULT_EMBEDDING_MODEL,
    dimensions = DEFAULT_EMBEDDING_DIMENSIONS,
    chunks = [],
  },
  filePath = KB_INDEX_PATH
) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });

  const payload = {
    header: {
      model,
      dimensions,
      generated_at: new Date().toISOString(),
      total_chunks: chunks.length,
      has_embeddings: chunks.some((c) => Array.isArray(c.embedding) && c.embedding.length > 0),
    },
    chunks,
  };

  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), "utf8");
  fs.renameSync(tmpPath, filePath);

  return payload;
}

/**
 * Memuat index KB dari berkas JSON dan memvalidasi kecocokan model dan dimensi.
 * Jika berkas tidak ada, atau model/dimensi berbeda dari konfigurasi saat ini,
 * flag `isOutdated` bernilai true sehingga retrieval otomatis beralih ke keyword.
 */
export function loadIndex({
  filePath = KB_INDEX_PATH,
  expectedModel = DEFAULT_EMBEDDING_MODEL,
  expectedDimensions = DEFAULT_EMBEDDING_DIMENSIONS,
} = {}) {
  try {
    if (!fs.existsSync(filePath)) {
      return { exists: false, isOutdated: true, header: null, chunks: [] };
    }

    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw);
    const header = parsed.header || {};
    const chunks = Array.isArray(parsed.chunks) ? parsed.chunks : [];

    const isModelMismatch = header.model !== expectedModel;
    const isDimensionMismatch = header.dimensions !== expectedDimensions;
    const isOutdated = isModelMismatch || isDimensionMismatch;

    return {
      exists: true,
      isOutdated,
      outdatedReason: isModelMismatch
        ? `Model berbeda (tersimpan: ${header.model}, konfigurasi: ${expectedModel})`
        : isDimensionMismatch
        ? `Dimensi berbeda (tersimpan: ${header.dimensions}, konfigurasi: ${expectedDimensions})`
        : null,
      header,
      chunks,
    };
  } catch (err) {
    return {
      exists: false,
      isOutdated: true,
      outdatedReason: `Gagal membaca index: ${err?.message || err}`,
      header: null,
      chunks: [],
    };
  }
}
