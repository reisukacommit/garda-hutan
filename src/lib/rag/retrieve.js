import { STOPWORDS, TOP_K_CHUNKS } from "./config.js";

/**
 * Tokenizer kata bahasa Indonesia untuk pencarian kata kunci.
 */
export function tokenizeIndonesian(text) {
  if (!text || typeof text !== "string") return [];
  return text
    .toLowerCase()
    .replace(/[^\w\d\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

/**
 * Menghitung cosine similarity antara dua vektor float.
 */
export function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length || vecA.length === 0) {
    return 0;
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA <= 0 || normB <= 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Retrieval mode kata kunci (BM25 + heading & phrase boost) — berjalan tanpa jaringan.
 */
export function retrieveKeyword(query, chunks = [], { topK = TOP_K_CHUNKS } = {}) {
  if (!query || typeof query !== "string" || !chunks.length) {
    return [];
  }

  const qTokens = tokenizeIndonesian(query);
  if (!qTokens.length) {
    return chunks.slice(0, topK).map((c) => ({ chunk: c, score: 0 }));
  }

  const N = chunks.length;
  const docTokensList = chunks.map((c) =>
    tokenizeIndonesian(`${c.heading} ${c.heading} ${c.text}`)
  );
  const docLens = docTokensList.map((t) => t.length);
  const avgdl = docLens.reduce((a, b) => a + b, 0) / (N || 1);

  // Document frequency untuk tiap kata
  const df = new Map();
  for (const tokens of docTokensList) {
    const seen = new Set(tokens);
    for (const t of seen) {
      df.set(t, (df.get(t) || 0) + 1);
    }
  }

  const k1 = 1.2;
  const b = 0.75;
  const lowerQuery = query.toLowerCase().trim();
  const scores = [];

  for (let i = 0; i < N; i++) {
    const tokens = docTokensList[i];
    const len = docLens[i];
    let score = 0;

    const tf = new Map();
    for (const t of tokens) {
      tf.set(t, (tf.get(t) || 0) + 1);
    }

    for (const qt of qTokens) {
      if (!tf.has(qt)) continue;
      const docFreq = df.get(qt) || 1;
      const idf = Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));
      const termFreq = tf.get(qt);
      const tfWeight =
        (termFreq * (k1 + 1)) / (termFreq + k1 * (1 - b + b * (len / (avgdl || 1))));
      score += idf * tfWeight;
    }

    // Boost jika kata query muncul pada heading/judul
    const headingLower = (chunks[i].heading || "").toLowerCase();
    for (const qt of qTokens) {
      if (headingLower.includes(qt)) {
        score += 2.0;
      }
    }

    // Boost frase utuh jika query ada di teks dokumen
    const textLower = (chunks[i].text || "").toLowerCase();
    if (lowerQuery.length > 5 && textLower.includes(lowerQuery)) {
      score += 10.0;
    }

    scores.push({ chunk: chunks[i], score });
  }

  scores.sort((a, b) => b.score - a.score);
  return scores.slice(0, topK);
}

/**
 * Retrieval mode semantik (cosine similarity pada vektor embedding).
 */
export function retrieveSemantic(queryEmbedding, chunks = [], { topK = TOP_K_CHUNKS } = {}) {
  if (!Array.isArray(queryEmbedding) || !chunks.length) {
    return [];
  }

  const scored = [];
  for (const chunk of chunks) {
    if (!Array.isArray(chunk.embedding) || chunk.embedding.length !== queryEmbedding.length) {
      continue;
    }
    const sim = cosineSimilarity(queryEmbedding, chunk.embedding);
    scored.push({ chunk, score: sim });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

/**
 * Retrieval adaptif / hybrid:
 * - Jika vektor embedding tersedia pada query dan chunk, gabungkan skor (Reciprocal Rank Fusion)
 *   atau gunakan semantik.
 * - Jika tidak ada vektor (mode offline / timeout 4s), fallback penuh ke retrieval kata kunci.
 */
export function retrieveHybrid(
  query,
  chunks = [],
  { queryEmbedding = null, topK = TOP_K_CHUNKS } = {}
) {
  if (!queryEmbedding) {
    return retrieveKeyword(query, chunks, { topK });
  }

  const hasEmbeddings = chunks.some((c) => Array.isArray(c.embedding) && c.embedding.length > 0);
  if (!hasEmbeddings) {
    return retrieveKeyword(query, chunks, { topK });
  }

  // Reciprocal Rank Fusion (RRF) antara semantik dan kata kunci
  const semanticResults = retrieveSemantic(queryEmbedding, chunks, { topK: topK * 2 });
  const keywordResults = retrieveKeyword(query, chunks, { topK: topK * 2 });

  const rrfMap = new Map();
  const kConst = 60;

  semanticResults.forEach((item, rank) => {
    const chunkId = item.chunk.id;
    const rrfScore = 1 / (kConst + rank + 1);
    rrfMap.set(chunkId, { chunk: item.chunk, score: rrfScore });
  });

  keywordResults.forEach((item, rank) => {
    const chunkId = item.chunk.id;
    const rrfScore = 1 / (kConst + rank + 1);
    if (rrfMap.has(chunkId)) {
      rrfMap.get(chunkId).score += rrfScore;
    } else {
      rrfMap.set(chunkId, { chunk: item.chunk, score: rrfScore });
    }
  });

  const merged = Array.from(rrfMap.values());
  merged.sort((a, b) => b.score - a.score);
  return merged.slice(0, topK);
}
