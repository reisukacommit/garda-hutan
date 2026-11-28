import { NextResponse } from "next/server";
import { fetchTelemetryStations } from "@/lib/telemetry";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const payload = await fetchTelemetryStations({ includePastDays: false });
    return NextResponse.json(payload);
  } catch (error) {
    console.error("Telemetry API failed:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch telemetry" },
      { status: 500 }
    );
  }
}
