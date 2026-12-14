import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { checkRateLimit } from "@/lib/chat-helpers";
import {
  DONATION_MIN_AMOUNT,
  DONATION_MAX_AMOUNT,
  hasDokuConfig,
  createCheckout,
} from "@/lib/doku";
import {
  createDonation,
  getCurrentDokuEnv,
  updateDonationStatus,
} from "@/lib/donasi-store";
import { getPriorityProvinces } from "@/lib/provinsi-prioritas";

export const dynamic = "force-dynamic";

const MAX_DISPLAY_NAME_CHARS = 40;

const VALID_PROVINCES = new Set([
  "Aceh",
  "Sumatera Utara",
  "Sumatera Barat",
  "Riau",
  "Kepulauan Riau",
  "Jambi",
  "Sumatera Selatan",
  "Bangka Belitung",
  "Bengkulu",
  "Lampung",
  "Kalimantan Barat",
  "Kalimantan Tengah",
  "Kalimantan Selatan",
  "Kalimantan Timur",
  "Kalimantan Utara",
  "Sulawesi Utara",
  "Sulawesi Tengah",
  "Sulawesi Selatan",
  "Sulawesi Tenggara",
  "Gorontalo",
  "Sulawesi Barat",
  "Nusa Tenggara Barat",
  "Nusa Tenggara Timur",
  "Maluku",
  "Maluku Utara",
  "Papua",
  "Papua Barat",
  "Papua Barat Daya",
  "Papua Tengah",
  "Papua Pegunungan",
  "Papua Selatan",
  "Jawa Barat",
  "Jawa Tengah",
  "Jawa Timur",
  "Banten",
  "Bali",
]);

function sanitizeDisplayName(raw) {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, MAX_DISPLAY_NAME_CHARS);
}

function generateInvoice() {
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `GH-${Date.now()}${rand}`;
}

export async function POST(req) {
  if (!hasDokuConfig()) {
    return NextResponse.json(
      { error: "Layanan pembayaran sedang tidak tersedia." },
      { status: 503 }
    );
  }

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

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid." },
      { status: 400 }
    );
  }

  const amount = body?.amount;
  if (
    typeof amount !== "number" ||
    !Number.isInteger(amount) ||
    amount < DONATION_MIN_AMOUNT ||
    amount > DONATION_MAX_AMOUNT
  ) {
    return NextResponse.json(
      {
        error: `Nominal donasi harus berupa bilangan bulat antara Rp ${DONATION_MIN_AMOUNT.toLocaleString("id-ID")} dan Rp ${DONATION_MAX_AMOUNT.toLocaleString("id-ID")}.`,
      },
      { status: 400 }
    );
  }

  const isAnonymous = Boolean(body?.isAnonymous);
  const displayName = sanitizeDisplayName(body?.displayName);
  const allocation = body?.allocation === "konsumsi" ? "konsumsi" : "bibit";

  let province = "AUTO";
  let hotspotCountSnapshot = null;

  if (
    body?.province !== undefined &&
    body?.province !== null &&
    body?.province !== ""
  ) {
    if (typeof body.province !== "string") {
      return NextResponse.json(
        { error: "Pilihan provinsi tidak valid." },
        { status: 400 }
      );
    }

    const requestedProvince = body.province.trim();
    if (requestedProvince !== "AUTO") {
      const priority = await getPriorityProvinces({ limit: 10 });
      const matched = priority.provinces.find((p) => p.name === requestedProvince);
      if (matched) {
        province = matched.name;
        hotspotCountSnapshot = matched.hotspotCount;
      } else if (VALID_PROVINCES.has(requestedProvince)) {
        province = requestedProvince;
      } else {
        return NextResponse.json(
          { error: "Pilihan provinsi tidak valid." },
          { status: 400 }
        );
      }
    }
  }

  const invoice = generateInvoice();

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    req.nextUrl?.origin ||
    ""
  ).replace(/\/+$/, "");
  const callbackUrl = siteUrl ? `${siteUrl}/donasi/status/${invoice}` : undefined;

  await createDonation({
    invoice,
    amount,
    displayName,
    isAnonymous,
    env: getCurrentDokuEnv(),
    province,
    allocation,
    hotspotCountSnapshot,
  });

  try {
    const checkout = await createCheckout({
      invoice,
      amount,
      callbackUrl,
    });

    await updateDonationStatus(invoice, "PENDING", {
      dokuRequestId: checkout.requestId,
    });

    return NextResponse.json({
      invoice,
      paymentUrl: checkout.paymentUrl,
    });
  } catch (err) {
    const env =
      (process.env.DOKU_ENV || "sandbox").trim().toLowerCase() === "production"
        ? "production"
        : "sandbox";
    console.error("[DOKU Create] Checkout error", {
      error: (err?.message || "unknown").slice(0, 300),
      endpoint: "/checkout/v1/payment",
      env,
      hasClientId: Boolean((process.env.DOKU_CLIENT_ID || "").trim()),
      hasSecretKey: Boolean((process.env.DOKU_SECRET_KEY || "").trim()),
    });
    await updateDonationStatus(invoice, "FAILED");
    return NextResponse.json(
      { error: "Gagal membuat sesi pembayaran. Silakan coba lagi." },
      { status: 502 }
    );
  }
}
