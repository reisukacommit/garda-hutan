import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { checkRateLimit } from "@/lib/chat-helpers";
import { getPriorityProvinces } from "@/lib/provinsi-prioritas";

export const dynamic = "force-dynamic";

export async function GET() {
  const reqHeaders = await headers();
  const ip =
    reqHeaders.get("x-forwarded-for")?.split(",")[0].trim() ||
    reqHeaders.get("x-real-ip") ||
    "unknown";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Mohon tunggu sebentar." },
      { status: 429 }
    );
  }

  try {
    const data = await getPriorityProvinces({ limit: 5 });
    return NextResponse.json({
      provinces: data.provinces,
      asOf: data.asOf,
      windowLabel: data.windowLabel,
      degraded: data.degraded,
    });
  } catch {
    return NextResponse.json({
      provinces: [],
      asOf: null,
      windowLabel: "24 jam terakhir",
      degraded: true,
    });
  }
}
