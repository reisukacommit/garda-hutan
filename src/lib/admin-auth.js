import crypto from "node:crypto";

export const ADMIN_COOKIE_NAME = "gh_admin_session";
export const ADMIN_SESSION_TTL_SEC = 8 * 60 * 60; // 8 jam

/**
 * Mengambil konfigurasi admin dari environment variables.
 * Jika salah satu kosong, mengembalikan null agar login selalu ditolak.
 */
export function getAdminConfig() {
  const password = process.env.ADMIN_PASSWORD || "";
  const sessionSecret = process.env.ADMIN_SESSION_SECRET || "";
  if (!password || !sessionSecret) {
    return null;
  }
  return { password, sessionSecret };
}

function sha256Buffer(value) {
  return crypto.createHash("sha256").update(String(value), "utf8").digest();
}

/**
 * Membandingkan password masukan dengan ADMIN_PASSWORD secara timing-safe.
 */
export function verifyAdminPassword(inputPassword) {
  const config = getAdminConfig();
  if (!config || typeof inputPassword !== "string" || !inputPassword) {
    return false;
  }
  const inputHash = sha256Buffer(inputPassword);
  const expectedHash = sha256Buffer(config.password);
  return crypto.timingSafeEqual(inputHash, expectedHash);
}

/**
 * Membuat token sesi bertanda tangan HMAC-SHA256 dengan masa berlaku 8 jam.
 */
export function createSessionToken(nowMs = Date.now()) {
  const config = getAdminConfig();
  if (!config) return null;

  const iat = Math.floor(nowMs / 1000);
  const exp = iat + ADMIN_SESSION_TTL_SEC;
  const payloadB64 = Buffer.from(
    JSON.stringify({ role: "admin", iat, exp }),
    "utf8"
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", config.sessionSecret)
    .update(payloadB64, "utf8")
    .digest("base64url");

  return `${payloadB64}.${sig}`;
}

/**
 * Memverifikasi token sesi admin (tanda tangan HMAC dan masa berlaku).
 */
export function verifySessionToken(token, nowMs = Date.now()) {
  const config = getAdminConfig();
  if (!config || typeof token !== "string" || !token) {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return false;

  const expectedSig = crypto
    .createHmac("sha256", config.sessionSecret)
    .update(payloadB64, "utf8")
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) {
    return false;
  }
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    );
    if (payload?.role !== "admin" || typeof payload?.exp !== "number") {
      return false;
    }
    const nowSec = Math.floor(nowMs / 1000);
    return nowSec < payload.exp;
  } catch {
    return false;
  }
}

export function getSessionCookieOptions(maxAge = ADMIN_SESSION_TTL_SEC) {
  return {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

/**
 * Helper server-side untuk memeriksa sesi admin dari Next.js cookies().
 */
export async function isAdminAuthenticated() {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
