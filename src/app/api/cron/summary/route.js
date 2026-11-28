import { NextResponse } from "next/server";
import { formatSummaryResponse, refreshSummary } from "@/lib/summary/service";

export const dynamic = "force-dynamic";

function isAuthorized(req) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const auth = req.headers.get("authorization") || "";
  const bearer = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const headerSecret = req.headers.get("x-cron-secret") || "";
  return bearer === secret || headerSecret === secret;
}

export async function POST(req) {
  if (!isAuthorized(req)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { record, preservedOld, reason } = await refreshSummary({ forceRefresh: true });
    return NextResponse.json({
      success: true,
      preservedOld,
      reason: reason || null,
      ...formatSummaryResponse(record),
    });
  } catch (error) {
    console.error("Cron summary route error:", error?.message || error);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui ringkasan" },
      { status: 502 }
    );
  }
}
