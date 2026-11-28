import { NextResponse } from "next/server";
import { getLatestSummaryWithSWR } from "@/lib/summary/service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const summary = await getLatestSummaryWithSWR();
    if (!summary) {
      return NextResponse.json(
        { success: false, error: "Ringkasan belum tersedia" },
        { status: 503 }
      );
    }
    if (summary.status === "menyiapkan") {
      return NextResponse.json({ success: true, status: "menyiapkan", message: summary.message });
    }
    return NextResponse.json({ success: true, ...summary });
  } catch (error) {
    console.error("Summary latest route error:", error?.message || error);
    return NextResponse.json(
      { success: false, error: "Gagal memuat ringkasan kondisi terkini" },
      { status: 502 }
    );
  }
}
