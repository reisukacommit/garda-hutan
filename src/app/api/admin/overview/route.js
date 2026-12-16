import { NextResponse } from "next/server";
import { headers } from "next/headers";
import {
  listDonations,
  getCurrentDokuEnv,
} from "@/lib/donasi-store";
import {
  aggregateDonationStats,
  verifyAdminKey,
  listAllocations,
} from "@/lib/admin-store";
import { getPriorityProvinces } from "@/lib/provinsi-prioritas";
import { listVolunteers } from "@/lib/relawan-store";
import { listReports } from "@/lib/laporan-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const reqHeaders = await headers();
  const adminKey = reqHeaders.get("x-admin-key") || "";

  if (!verifyAdminKey(adminKey)) {
    return NextResponse.json(
      { error: "Kunci admin tidak valid." },
      { status: 401 }
    );
  }

  const env = getCurrentDokuEnv();
  const donations = await listDonations();
  const stats = aggregateDonationStats(donations, { env });

  const recent = donations.slice(0, 25).map((d) => ({
    invoice: d?.invoice || "",
    amount: Number(d?.amount) || 0,
    status: d?.status || "",
    province:
      d?.province && d.province !== "AUTO" ? d.province : "Prioritas Otomatis",
    allocation: d?.allocation === "konsumsi" ? "konsumsi" : "bibit",
    name: d?.isAnonymous || !d?.displayName ? "Anonim" : d.displayName,
    createdAt: d?.createdAt || null,
    paidAt: d?.paidAt || null,
    env: d?.env === "production" ? "production" : "sandbox",
  }));

  const priority = await getPriorityProvinces({ limit: 5 });

  let volunteers = { configured: true, items: [], error: false };
  try {
    const res = await listVolunteers();
    volunteers = {
      configured: res.configured,
      items: res.items,
      error: false,
    };
  } catch {
    volunteers = { configured: true, items: [], error: true };
  }

  let reports = { configured: true, items: [], error: false };
  try {
    const res = await listReports();
    reports = {
      configured: res.configured,
      items: res.items,
      error: false,
    };
  } catch {
    reports = { configured: true, items: [], error: true };
  }

  return NextResponse.json({
    env,
    generatedAt: new Date().toISOString(),
    stats,
    provinceTotals: stats.provinceTotals,
    allocations: await listAllocations(),
    priorityProvinces: {
      provinces: priority.provinces,
      asOf: priority.asOf,
      windowLabel: priority.windowLabel,
      degraded: priority.degraded,
    },
    recent,
    volunteers,
    reports,
  });
}
