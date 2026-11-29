import { NextResponse } from "next/server";
import { headers } from "next/headers";
import {
  checkRateLimit,
  validateMessages,
  sanitizeMessages,
  isCurrentConditionIntent,
  getCachedKbChunks,
  buildSystemPrompt,
  generateHonestResponse,
  MAX_MSG_CHARS,
  CHAT_TIMEOUT_MS,
} from "@/lib/chat-helpers";
import { embedQuery } from "@/lib/rag/embed";
import { retrieveKeyword, retrieveHybrid } from "@/lib/rag/retrieve";

export const dynamic = "force-dynamic";

export async function POST(req) {
  // 1. Rate limit per IP (15 req/menit in-memory)
  const reqHeaders = await headers();
  const ip =
    reqHeaders.get("x-forwarded-for")?.split(",")[0].trim() ||
    reqHeaders.get("x-real-ip") ||
    "unknown";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      {
        role: "assistant",
        content: "Terlalu banyak permintaan. Mohon tunggu sebentar sebelum mengirim pesan lagi.",
        isAiGenerated: false,
      },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    // customApiKey sengaja tidak dibaca — hanya gunakan key dari env
    const { messages = [] } = body;

    // 2. Validasi panjang pesan pengguna (maks 500 karakter) -> tolak 400 jika melebihi
    const validation = validateMessages(messages);
    if (!validation.ok) {
      return NextResponse.json(
        { error: validation.message, role: "assistant", isAiGenerated: false },
        { status: 400 }
      );
    }

    // 3. Ambil 10 pesan terakhir, normalkan role, filter kosong
    const cleanMessages = sanitizeMessages(messages);
    const lastUser = cleanMessages.filter((m) => m.role === "user").pop();
    const query = lastUser?.content || "";

    // 4. Retrieve top-4 chunk dari pesan user terakhir (timeout embedding 4 detik, gagal -> keyword)
    let retrievedChunks = [];
    try {
      const chunks = getCachedKbChunks();
      const queryTrimmed = query.slice(0, MAX_MSG_CHARS);
      const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;

      let queryEmbedding = null;
      if (apiKey) {
        queryEmbedding = await embedQuery(queryTrimmed, { apiKey, timeoutMs: 4000 });
      }

      if (queryEmbedding) {
        const results = retrieveHybrid(queryTrimmed, chunks, { queryEmbedding, topK: 4 });
        retrievedChunks = results.map((r) => r.chunk);
      } else {
        const results = retrieveKeyword(queryTrimmed, chunks, { topK: 4 });
        retrievedChunks = results.map((r) => r.chunk);
      }
    } catch (ragErr) {
      console.warn("RAG retrieval error (fallback to empty):", ragErr?.message);
      retrievedChunks = [];
    }

    // 5. Ambil data store hanya jika pertanyaan bertema kondisi terkini
    let record = null;
    if (isCurrentConditionIntent(query)) {
      const { getLatest } = await import("@/lib/summary/store");
      record = await getLatest().catch(() => null);
    }

    // 6. Bangun system prompt lengkap (_ATURAN_GARDABOT.md + DATA LIVE kondisional + DOKUMEN)
    const systemPrompt = buildSystemPrompt({ query, record, retrievedChunks });

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    if (apiKey) {
      try {
        const { callGeminiWithFallback } = await import("@/lib/summary/narrate");
        const result = await callGeminiWithFallback({
          apiKey,
          system: systemPrompt,
          messages: cleanMessages,
          timeoutMs: CHAT_TIMEOUT_MS,
        });
        if (result?.text) {
          return NextResponse.json({ role: "assistant", content: result.text, isAiGenerated: true });
        }
      } catch (sdkError) {
        console.warn("Gemini gagal, pakai mesin lokal:", sdkError?.message);
      }
    }

    // 7. Fallback lokal deterministik jika Gemini gagal atau API key tidak tersedia
    const reply = generateHonestResponse(query, record, retrievedChunks);
    return NextResponse.json({ role: "assistant", content: reply, isAiGenerated: false });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      {
        role: "assistant",
        content:
          "Halo! Saya GardaBot AI. Terjadi kendala koneksi sebentar. Data titik panas bisa Anda lihat langsung di peta dan panel telemetri. Ada yang ingin Anda tanyakan?",
      },
      { status: 200 }
    );
  }
}
