import { NextResponse } from "next/server";
import { hasDokuConfig, getOrderStatus } from "@/lib/doku";
import { getDonationByInvoice, updateDonationStatus } from "@/lib/donasi-store";

export const dynamic = "force-dynamic";

const FALLBACK_MIN_AGE_MS = 20_000;
const CHECK_STATUS_COOLDOWN_MS = 15_000;

const lastCheckByInvoice = new Map();

export async function GET(req) {
  const invoice = (req.nextUrl?.searchParams.get("invoice") || "").trim();
  if (!invoice) {
    return NextResponse.json(
      { error: "Parameter invoice wajib diisi." },
      { status: 400 }
    );
  }

  let donation = await getDonationByInvoice(invoice);
  if (!donation) {
    return NextResponse.json(
      { error: "Donasi tidak ditemukan." },
      { status: 404 }
    );
  }

  const nowMs = Date.now();
  const createdMs = Date.parse(donation.createdAt);
  const ageMs = Number.isNaN(createdMs) ? 0 : nowMs - createdMs;

  if (
    donation.status === "PENDING" &&
    ageMs > FALLBACK_MIN_AGE_MS &&
    hasDokuConfig()
  ) {
    const lastChecked = lastCheckByInvoice.get(invoice) || 0;
    if (nowMs - lastChecked >= CHECK_STATUS_COOLDOWN_MS) {
      lastCheckByInvoice.set(invoice, nowMs);
      console.log("[DOKU Status] Calling getOrderStatus", {
        invoice,
        ageSec: Math.round(ageMs / 1000),
      });
      try {
        const remote = await getOrderStatus(invoice);
        console.log("[DOKU Status] getOrderStatus result", {
          invoice,
          remoteStatus: remote.status,
          remoteAmount: remote.amount,
        });
        if (
          remote.status &&
          remote.status !== "PENDING" &&
          (remote.amount == null || remote.amount === donation.amount)
        ) {
          const updated = await updateDonationStatus(invoice, remote.status, {
            paidAt:
              remote.status === "SUCCESS" ? new Date(nowMs).toISOString() : null,
          });
          if (updated) {
            donation = updated;
          }
        }
      } catch (err) {
        console.log("[DOKU Status] getOrderStatus error", {
          invoice,
          reason: err?.message || "unknown",
        });
      }
    } else {
      console.log("[DOKU Status] Skipped getOrderStatus (cooldown)", {
        invoice,
        remainingSec: Math.ceil(
          (CHECK_STATUS_COOLDOWN_MS - (nowMs - lastChecked)) / 1000
        ),
      });
    }
  } else if (donation.status === "PENDING") {
    console.log("[DOKU Status] Skipped getOrderStatus", {
      invoice,
      reason: !hasDokuConfig() ? "no_config" : "age_under_20s",
      ageSec: Math.round(ageMs / 1000),
    });
  }

  return NextResponse.json({
    status: donation.status,
    amount: donation.amount,
    isAnonymous: Boolean(donation.isAnonymous),
    province: donation.province || "AUTO",
    allocation: donation.allocation || "bibit",
  });
}
