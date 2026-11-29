import {
  DEFAULT_EMBEDDING_MODEL,
  DEFAULT_EMBEDDING_DIMENSIONS,
  EMBEDDING_TIMEOUT_MS,
} from "./config.js";

/**
 * Menghasilkan vektor embedding untuk satu teks query dengan batas timeout ketat (4 detik).
 * Mengembalikan null jika gagal atau timeout agar caller dapat langsung fallback ke keyword.
 */
export async function embedQuery(
  text,
  {
    apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    modelName = DEFAULT_EMBEDDING_MODEL,
    dimensions = DEFAULT_EMBEDDING_DIMENSIONS,
    timeoutMs = EMBEDDING_TIMEOUT_MS,
  } = {}
) {
  if (!apiKey || !text || typeof text !== "string" || !text.trim()) {
    return null;
  }

  try {
    const { createGoogleGenerativeAI } = await import("@ai-sdk/google");
    const { embed } = await import("ai");
    const google = createGoogleGenerativeAI({ apiKey });
    const model = google.textEmbeddingModel(modelName);

    const result = await embed({
      model,
      value: text.slice(0, 1000), // Batas wajar untuk satu query
      dimensions,
      providerOptions: {
        google: {
          outputDimensionality: dimensions,
        },
      },
      abortSignal: AbortSignal.timeout(timeoutMs),
    });

    if (Array.isArray(result?.embedding) && result.embedding.length > 0) {
      return result.embedding;
    }
    return null;
  } catch (err) {
    // Jangan mencetak secret, cukup fallback ke keyword
    return null;
  }
}

/**
 * Menghasilkan vektor embedding untuk daftar chunk secara batch (mis. saat build-kb).
 */
export async function embedManyChunks(
  texts,
  {
    apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    modelName = DEFAULT_EMBEDDING_MODEL,
    dimensions = DEFAULT_EMBEDDING_DIMENSIONS,
    batchSize = 50,
    timeoutMs = 30000,
  } = {}
) {
  if (!apiKey || !Array.isArray(texts) || texts.length === 0) {
    return [];
  }

  const { createGoogleGenerativeAI } = await import("@ai-sdk/google");
  const { embedMany } = await import("ai");
  const google = createGoogleGenerativeAI({ apiKey });
  const model = google.textEmbeddingModel(modelName);

  const allEmbeddings = [];

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const res = await embedMany({
      model,
      values: batch,
      dimensions,
      providerOptions: {
        google: {
          outputDimensionality: dimensions,
        },
      },
      abortSignal: AbortSignal.timeout(timeoutMs),
    });

    if (Array.isArray(res?.embeddings)) {
      allEmbeddings.push(...res.embeddings);
    } else {
      throw new Error(`Batch embedding gagal pada index ${i}`);
    }
  }

  return allEmbeddings;
}
