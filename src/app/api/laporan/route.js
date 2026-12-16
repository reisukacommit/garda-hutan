import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { checkRateLimit } from "@/lib/chat-helpers";
import { getFirestoreDb } from "@/lib/firebase-admin";
import { createReport } from "@/lib/laporan-store";

export const dynamic = "force-dynamic";

const PHONE_REGEX = /^[0-9+\-\s()]{8,20}$/;

function cleanText(raw, maxLen) {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

function generateReportCode() {
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `LP-GH-${rand}-${Date.now().toString().slice(-4)}`;
}

export async function POST(req) {
  const reqHeaders = await headers();
  const ip =
    reqHeaders.get("x-forwarded-for")?.split(",")[0].trim() ||
    reqHeaders.get("x-real-ip") ||
    "unknown";

  if (!checkRateLimit(`laporan:${ip}`)) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Mohon tunggu sebentar." },
      { status: 429 }
    );
  }

  if (!getFirestoreDb()) {
    return NextResponse.json(
      { error: "Layanan penyimpanan laporan sedang tidak tersedia." },
      { status: 503 }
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

  const type = cleanText(body?.type, 100);
  const province = cleanText(body?.province, 80);
  const latitude = cleanText(
    body?.latitude != null ? String(body.latitude) : "",
    20
  );
  const longitude = cleanText(
    body?.longitude != null ? String(body.longitude) : "",
    20
  );
  const description = cleanText(body?.description, 1000);
  const reporterName = cleanText(body?.reporterName, 80);
  const reporterPhone = cleanText(body?.reporterPhone, 20);

  if (type.length < 3 || province.length < 2) {
    return NextResponse.json(
      { error: "Jenis insiden dan provinsi wajib dipilih." },
      { status: 400 }
    );
  }

  if (latitude) {
    const latNum = Number(latitude);
    if (!Number.isFinite(latNum) || latNum < -90 || latNum > 90) {
      return NextResponse.json(
        { error: "Format latitude tidak valid." },
        { status: 400 }
      );
    }
  }

  if (longitude) {
    const lngNum = Number(longitude);
    if (!Number.isFinite(lngNum) || lngNum < -180 || lngNum > 180) {
      return NextResponse.json(
        { error: "Format longitude tidak valid." },
        { status: 400 }
      );
    }
  }

  if (description.length < 5) {
    return NextResponse.json(
      { error: "Deskripsi kondisi minimal 5 karakter." },
      { status: 400 }
    );
  }

  if (reporterName.length < 2) {
    return NextResponse.json(
      { error: "Nama pelapor minimal 2 karakter." },
      { status: 400 }
    );
  }

  if (!PHONE_REGEX.test(reporterPhone)) {
    return NextResponse.json(
      { error: "Nomor WhatsApp/HP harus 8–20 karakter angka." },
      { status: 400 }
    );
  }

  const reportCode = generateReportCode();
  const createdAt = new Date().toISOString();

  try {
    await createReport({
      reportCode,
      type,
      province,
      latitude,
      longitude,
      description,
      reporterName,
      reporterPhone,
      createdAt,
    });

    return NextResponse.json(
      { ok: true, reportCode, createdAt },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan laporan. Silakan coba lagi." },
      { status: 502 }
    );
  }
}
