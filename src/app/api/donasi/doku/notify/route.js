import { NextResponse } from "next/server";
import { hasDokuConfig, verifyNotification } from "@/lib/doku";
import { getDonationByInvoice, updateDonationStatus } from "@/lib/donasi-store";

export const dynamic = "force-dynamic";

const NOTIFY_REQUEST_TARGET = "/api/donasi/doku/notify";

function mapDokuStatus(payload) {
  const txStatus = String(payload?.transaction?.status || "").toUpperCase();
  const orderStatus = String(payload?.order?.status || "").toUpperCase();

  if (txStatus === "SUCCESS") return "SUCCESS";
  if (txStatus === "FAILED") return "FAILED";
  if (txStatus === "EXPIRED" || orderStatus === "ORDER_EXPIRED") return "EXPIRED";
  return null;
}

export async function POST(req) {
  if (!hasDokuConfig()) {
    return NextResponse.json(
      { error: "Layanan pembayaran sedang tidak tersedia." },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  const verification = verifyNotification({
    rawBody,
    headers: req.headers,
    requestTarget: NOTIFY_REQUEST_TARGET,
  });

  if (!verification.valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const invoice =
    typeof payload?.order?.invoice_number === "string"
      ? payload.order.invoice_number.trim()
      : "";
  const nextStatus = mapDokuStatus(payload);

  if (!invoice) {
    return NextResponse.json({ received: true });
  }

  console.info("[DOKU Notify]", {
    invoice,
    status: nextStatus || payload?.transaction?.status || "UNKNOWN",
  });

  const existing = await getDonationByInvoice(invoice);
  if (!existing) {
    // Invoice tidak dikenal: 200 tanpa efek samping
    return NextResponse.json({ received: true });
  }

  if (existing.status !== "PENDING") {
    // Idempoten: sudah final, tidak mengubah apa pun
    return NextResponse.json({ received: true });
  }

  const notifAmount = Number(payload?.order?.amount);
  if (!Number.isFinite(notifAmount) || notifAmount !== existing.amount) {
    console.warn("[DOKU Notify] Amount mismatch", { invoice });
    return NextResponse.json({ received: true });
  }

  if (nextStatus) {
    await updateDonationStatus(invoice, nextStatus, {
      paidAt:
        nextStatus === "SUCCESS"
          ? payload?.transaction?.date || new Date().toISOString()
          : null,
    });
  }

  return NextResponse.json({ received: true });
}
