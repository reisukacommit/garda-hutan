import fs from "node:fs";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { embedMany } from "ai";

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

const google = createGoogleGenerativeAI({ apiKey });

// 1. List available embedding models from Gemini API
const listRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
const listData = await listRes.json();
const embedModels = (listData.models || []).filter((m) =>
  m.supportedGenerationMethods?.includes("embedContent")
);
console.log("Supported embed models from API:");
for (const m of embedModels) {
  console.log(` - ${m.name} (${m.displayName}) [inputTokenLimit: ${m.inputTokenLimit}]`);
}

// 2. Check if outputDimensionality works with gemini-embedding-001
try {
  const m1 = google.textEmbeddingModel("gemini-embedding-001", { outputDimensionality: 768 });
  const r1 = await embedMany({
    model: m1,
    values: ["halo test"],
  });
  console.log("Config outputDimensionality 768 dim:", r1.embeddings[0].length);
} catch (e) {
  console.log("Config outputDimensionality error:", e.message);
}

// 3. Test with providerOptions
try {
  const m2 = google.textEmbeddingModel("gemini-embedding-001");
  const r2 = await embedMany({
    model: m2,
    values: ["halo test"],
    providerOptions: {
      google: {
        outputDimensionality: 768,
      },
    },
  });
  console.log("providerOptions outputDimensionality 768 dim:", r2.embeddings[0].length);
} catch (e) {
  console.log("providerOptions error:", e.message);
}

// 4. Test with ai sdk dimensions
try {
  const m3 = google.textEmbeddingModel("gemini-embedding-001");
  const r3 = await embedMany({
    model: m3,
    values: ["halo test"],
    dimensions: 768,
  });
  console.log("ai sdk dimensions 768 dim:", r3.embeddings[0].length);
} catch (e) {
  console.log("dimensions error:", e.message);
}
