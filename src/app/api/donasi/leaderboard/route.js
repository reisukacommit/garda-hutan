import { NextResponse } from "next/server";
import { getLeaderboard } from "@/lib/donasi-store";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const rawPeriod = (req.nextUrl?.searchParams.get("period") || "all")
      .trim()
      .toLowerCase();
    const period = rawPeriod === "month" ? "month" : "all";

    const data = await getLeaderboard({ period });
    return NextResponse.json(data);
  } catch (err) {
    console.error("[Donasi Leaderboard] Error:", err?.message || "unknown");
    return NextResponse.json(
      { error: "Gagal memuat leaderboard donasi." },
      { status: 500 }
    );
  }
}
