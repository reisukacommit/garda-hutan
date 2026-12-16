import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { checkRateLimit } from "@/lib/chat-helpers";
import { createVolunteer } from "@/lib/relawan-store";
import { getFirestoreDb } from "@/lib/firebase-admin";

export const dynamic = "force-dynamic";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{8,20}$/;

function cleanText(raw, maxLen) {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

function generateTicketId() {
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `GH-${rand}-${Date.now().toString().slice(-4)}`;
}

export async function POST(req) {
  const reqHeaders = await headers();
  const ip =
    reqHeaders.get("x-forwarded-for")?.split(",")[0].trim() ||
    reqHeaders.get("x-real-ip") ||
    "unknown";

  if (!checkRateLimit(`relawan:${ip}`)) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Mohon tunggu sebentar." },
      { status: 429 }
    );
  }

  if (!getFirestoreDb()) {
    return NextResponse.json(
      { error: "Layanan pendaftaran relawan sedang tidak tersedia." },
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

  const name = cleanText(body?.name, 80);
  const email = cleanText(body?.email, 120).toLowerCase();
  const phone = cleanText(body?.phone, 20);
  const city = cleanText(body?.city, 80);
  const location = cleanText(body?.location, 120);
  const role = cleanText(body?.role, 100);

  if (name.length < 2) {
    return NextResponse.json(
      { error: "Nama lengkap minimal 2 karakter." },
      { status: 400 }
    );
  }
  if (!EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { error: "Format email tidak valid." },
      { status: 400 }
    );
  }
  if (!PHONE_REGEX.test(phone)) {
    return NextResponse.json(
      { error: "Nomor WhatsApp/HP harus 8–20 karakter angka." },
      { status: 400 }
    );
  }
  if (city.length < 2) {
    return NextResponse.json(
      { error: "Kota asal/domisili wajib diisi." },
      { status: 400 }
    );
  }
  if (location.length < 2 || role.length < 2) {
    return NextResponse.json(
      { error: "Lokasi aksi dan peran relawan wajib dipilih." },
      { status: 400 }
    );
  }

  const ticketId = generateTicketId();
  const createdAt = new Date().toISOString();

  try {
    await createVolunteer({
      ticketId,
      name,
      email,
      phone,
      city,
      location,
      role,
      createdAt,
    });

    return NextResponse.json(
      { ok: true, id: ticketId, createdAt },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan pendaftaran relawan. Silakan coba lagi." },
      { status: 502 }
    );
  }
}
