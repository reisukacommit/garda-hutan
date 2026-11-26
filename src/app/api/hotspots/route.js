import { NextResponse } from "next/server";
import { fetchFirmsHotspots } from "@/lib/firms";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const forceRefresh = searchParams.get("refresh") === "true";
  try {
    const payload = await fetchFirmsHotspots(forceRefresh);
    return NextResponse.json(payload);
  } catch (err) {
    console.error("Hotspots route error:", err && err.message);
    return NextResponse.json(
      { success: false, error: "Gagal mengambil data NASA FIRMS", count: 0, data: [] },
      { status: 502 }
    );
  }
}
