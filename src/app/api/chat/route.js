import { NextResponse } from "next/server";
import { headers } from "next/headers";
import {
  checkRateLimit,
  validateMessages,
  sanitizeMessages,
  buildFireContext,
  generateHonestResponse,
  CHAT_TIMEOUT_MS,
} from "@/lib/chat-helpers";

export const dynamic = "force-dynamic";

export async function POST(req) {
  // Rate limit per IP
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

    // Validasi panjang pesan — tolak dengan 400 jika ada yang melebihi batas
    const validation = validateMessages(messages);
    if (!validation.ok) {
      return NextResponse.json(
        { error: validation.message, role: "assistant", isAiGenerated: false },
        { status: 400 }
      );
    }

    // Ambil 10 pesan terakhir, normalkan role, filter kosong
    const cleanMessages = sanitizeMessages(messages);
    const lastUser = cleanMessages.filter((m) => m.role === "user").pop();
    const query = lastUser?.content || "";

    // Ambil data dari store (satu sumber kebenaran, tidak memanggil FIRMS per pesan)
    const { getLatest } = await import("@/lib/summary/store");
    const record = await getLatest().catch(() => null);
    const fireContext = buildFireContext(record);

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    if (apiKey) {
      try {
        const { callGeminiWithFallback } = await import("@/lib/summary/narrate");
        const systemPrompt = `Anda "GardaBot AI", asisten pemantauan Garda Hutan Indonesia. Jawab dengan Markdown, ramah, dan jujur. Anda HANYA boleh memberi angka yang berasal dari data berikut. Untuk hal di luar jangkauan data, akui keterbatasan dengan jelas.\n\n${fireContext}`;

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

    const reply = generateHonestResponse(query, record);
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
