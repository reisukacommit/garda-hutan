import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { checkRateLimit } from "@/lib/chat-helpers";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getAdminConfig,
  getSessionCookieOptions,
  verifyAdminPassword,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const reqHeaders = await headers();
  const ip =
    reqHeaders.get("x-forwarded-for")?.split(",")[0].trim() ||
    reqHeaders.get("x-real-ip") ||
    "unknown";

  if (!checkRateLimit(`admin-login:${ip}`)) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan login. Mohon tunggu sebentar." },
      { status: 429 }
    );
  }

  if (!getAdminConfig()) {
    return NextResponse.json(
      { error: "Login admin tidak tersedia." },
      { status: 401 }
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

  const password = body?.password;
  if (!verifyAdminPassword(password)) {
    return NextResponse.json(
      { error: "Kata sandi salah." },
      { status: 401 }
    );
  }

  const token = createSessionToken();
  if (!token) {
    return NextResponse.json(
      { error: "Login admin tidak tersedia." },
      { status: 401 }
    );
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, token, getSessionCookieOptions());
  return res;
}
