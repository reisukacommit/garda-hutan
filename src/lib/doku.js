import crypto from "node:crypto";

export const DONATION_MIN_AMOUNT = 10_000;
export const DONATION_MAX_AMOUNT = 10_000_000;
export const DOKU_TIMEOUT_MS = 10_000;
export const NOTIFICATION_MAX_AGE_MS = 10 * 60 * 1000;

const DOKU_BASE_URLS = {
  sandbox: "https://api-sandbox.doku.com",
  production: "https://api.doku.com",
};

/**
 * Mengambil konfigurasi DOKU dari environment variables.
 * Mengembalikan null jika kredensial utama tidak tersedia.
 */
export function getDokuConfig() {
  const clientId = (process.env.DOKU_CLIENT_ID || "").trim();
  const secretKey = (process.env.DOKU_SECRET_KEY || "").trim();
  if (!clientId || !secretKey) {
    return null;
  }

  const env = (process.env.DOKU_ENV || "sandbox").trim().toLowerCase();
  const baseUrl =
    env === "production" ? DOKU_BASE_URLS.production : DOKU_BASE_URLS.sandbox;

  return { clientId, secretKey, env, baseUrl };
}

export function hasDokuConfig() {
  return getDokuConfig() !== null;
}

/**
 * Menghitung Digest Base64(SHA256(body)) sesuai spesifikasi Non-SNAP DOKU.
 */
export function computeDigest(rawBody) {
  return crypto
    .createHash("sha256")
    .update(rawBody || "", "utf8")
    .digest("base64");
}

/**
 * Menghasilkan header Signature DOKU Non-SNAP:
 * String-to-sign:
 * Client-Id:<id>\nRequest-Id:<reqId>\nRequest-Timestamp:<ts>\nRequest-Target:<target>[\nDigest:<digest>]
 * Digest disertakan jika rawBody diberikan (POST/PUT/PATCH), dan dihilangkan untuk GET.
 */
export function generateSignature({
  clientId,
  secretKey,
  requestId,
  requestTimestamp,
  requestTarget,
  rawBody,
}) {
  const lines = [
    `Client-Id:${clientId}`,
    `Request-Id:${requestId}`,
    `Request-Timestamp:${requestTimestamp}`,
    `Request-Target:${requestTarget}`,
  ];

  if (rawBody !== undefined && rawBody !== null) {
    lines.push(`Digest:${computeDigest(rawBody)}`);
  }

  const stringToSign = lines.join("\n");
  const hmac = crypto
    .createHmac("sha256", secretKey)
    .update(stringToSign, "utf8")
    .digest("base64");

  return `HMACSHA256=${hmac}`;
}

function getHeaderCaseInsensitive(headers, name) {
  if (!headers) return null;
  if (typeof headers.get === "function") {
    return headers.get(name) || headers.get(name.toLowerCase()) || null;
  }
  const target = name.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === target) {
      return Array.isArray(v) ? v[0] : v;
    }
  }
  return null;
}

/**
 * Memverifikasi signature dan timestamp notifikasi HTTP (webhook) Non-SNAP DOKU.
 */
export function verifyNotification({
  rawBody,
  headers,
  requestTarget,
  nowMs = Date.now(),
  configOverride = null,
}) {
  const config = configOverride || getDokuConfig();
  if (!config) {
    return { valid: false, reason: "config_unavailable" };
  }

  const clientId = getHeaderCaseInsensitive(headers, "client-id");
  const requestId = getHeaderCaseInsensitive(headers, "request-id");
  const requestTimestamp = getHeaderCaseInsensitive(
    headers,
    "request-timestamp"
  );
  const signature = getHeaderCaseInsensitive(headers, "signature");

  if (!clientId || !requestId || !requestTimestamp || !signature) {
    return { valid: false, reason: "missing_headers" };
  }

  if (clientId !== config.clientId) {
    return { valid: false, reason: "client_mismatch" };
  }

  const tsMs = Date.parse(requestTimestamp);
  if (Number.isNaN(tsMs) || Math.abs(nowMs - tsMs) > NOTIFICATION_MAX_AGE_MS) {
    return { valid: false, reason: "timestamp_expired" };
  }

  const expected = generateSignature({
    clientId,
    secretKey: config.secretKey,
    requestId,
    requestTimestamp,
    requestTarget,
    rawBody: rawBody ?? "",
  });

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signature, "utf8");

  if (expectedBuf.length !== actualBuf.length) {
    return { valid: false, reason: "signature_mismatch" };
  }

  const matches = crypto.timingSafeEqual(expectedBuf, actualBuf);
  return matches
    ? { valid: true }
    : { valid: false, reason: "signature_mismatch" };
}

export function nowTimestamp() {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
}

function isValidDokuPaymentUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === "https:" &&
      (parsed.hostname === "doku.com" || parsed.hostname.endsWith(".doku.com"))
    );
  } catch {
    return false;
  }
}

function collectKeyPaths(obj, prefix = "", out = []) {
  if (!obj || typeof obj !== "object") return out;
  if (Array.isArray(obj)) {
    if (obj.length > 0 && typeof obj[0] === "object" && obj[0] !== null) {
      collectKeyPaths(obj[0], `${prefix}[]`, out);
    }
    return out;
  }
  for (const key of Object.keys(obj)) {
    const nextPath = prefix ? `${prefix}.${key}` : key;
    out.push(nextPath);
    if (obj[key] && typeof obj[key] === "object") {
      collectKeyPaths(obj[key], nextPath, out);
    }
  }
  return out;
}

function getPaymentMethodTypes() {
  const raw = process.env.DOKU_PAYMENT_METHODS;
  if (raw === undefined) {
    return ["QRIS"];
  }
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toUpperCase() === "ALL") {
    return null;
  }
  const list = trimmed
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  return list.length > 0 ? list : null;
}

/**
 * Membuat sesi pembayaran DOKU Checkout (QRIS / sesuai DOKU_PAYMENT_METHODS) via POST /checkout/v1/payment.
 */
export async function createCheckout({ invoice, amount, customer, callbackUrl }) {
  const config = getDokuConfig();
  if (!config) {
    throw new Error("Layanan pembayaran tidak tersedia");
  }

  const requestId = crypto.randomUUID();
  const requestTimestamp = nowTimestamp();
  const requestTarget = "/checkout/v1/payment";
  const paymentMethodTypes = getPaymentMethodTypes();

  const payload = {
    order: {
      amount,
      invoice_number: invoice,
      currency: "IDR",
      ...(callbackUrl ? { callback_url: callbackUrl } : {}),
    },
    payment: {
      payment_due_date: 60,
      ...(paymentMethodTypes ? { payment_method_types: paymentMethodTypes } : {}),
    },
    ...(customer ? { customer } : {}),
  };

  const rawBody = JSON.stringify(payload);
  const signature = generateSignature({
    clientId: config.clientId,
    secretKey: config.secretKey,
    requestId,
    requestTimestamp,
    requestTarget,
    rawBody,
  });

  const res = await fetch(`${config.baseUrl}${requestTarget}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Client-Id": config.clientId,
      "Request-Id": requestId,
      "Request-Timestamp": requestTimestamp,
      Signature: signature,
    },
    body: rawBody,
    signal: AbortSignal.timeout(DOKU_TIMEOUT_MS),
  });

  const rawText = await res.text().catch(() => "");
  let data = null;
  try {
    data = rawText ? JSON.parse(rawText) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const rawMsg =
      data?.error_messages ||
      data?.error_message ||
      data?.message ||
      data?.error ||
      data?.response?.message ||
      rawText;
    const dokuMessage = (
      typeof rawMsg === "string" ? rawMsg : JSON.stringify(rawMsg || "")
    ).slice(0, 300);

    console.error("[DOKU createCheckout] Request failed", {
      httpStatus: res.status,
      dokuMessage,
      requestId,
      endpoint: requestTarget,
      env: config.env,
      hasClientId: Boolean(config.clientId),
      hasSecretKey: Boolean(config.secretKey),
    });

    throw new Error(`DOKU checkout failed (${res.status})`);
  }

  const paymentObj = data?.response?.payment || data?.payment;
  const paymentUrl = paymentObj?.url;

  if (!paymentUrl) {
    console.error("[DOKU createCheckout] Missing payment URL in 2xx response", {
      httpStatus: res.status,
      requestId,
      endpoint: requestTarget,
      env: config.env,
      responseKeyPaths: collectKeyPaths(data),
    });
    throw new Error("DOKU checkout response missing payment URL");
  }

  if (!isValidDokuPaymentUrl(paymentUrl)) {
    console.error("[DOKU createCheckout] Invalid payment URL host", {
      httpStatus: res.status,
      requestId,
      endpoint: requestTarget,
      env: config.env,
    });
    throw new Error("DOKU checkout returned invalid payment URL");
  }

  return {
    paymentUrl,
    expiredDate: paymentObj.expired_date || null,
    paymentDueDate: paymentObj.payment_due_date || null,
    requestId,
  };
}

/**
 * Mengecek status order ke DOKU Checkout Check Status API (GET /orders/v1/status/{invoice}).
 * Dipakai sebagai fallback ketika webhook tidak dapat menjangkau server lokal.
 */
export async function getOrderStatus(invoice) {
  const config = getDokuConfig();
  if (!config) {
    throw new Error("Layanan pembayaran tidak tersedia");
  }

  const requestId = crypto.randomUUID();
  const requestTimestamp = nowTimestamp();
  const requestTarget = `/orders/v1/status/${encodeURIComponent(invoice)}`;

  const signature = generateSignature({
    clientId: config.clientId,
    secretKey: config.secretKey,
    requestId,
    requestTimestamp,
    requestTarget,
  });

  const res = await fetch(`${config.baseUrl}${requestTarget}`, {
    method: "GET",
    headers: {
      "Client-Id": config.clientId,
      "Request-Id": requestId,
      "Request-Timestamp": requestTimestamp,
      Signature: signature,
    },
    signal: AbortSignal.timeout(DOKU_TIMEOUT_MS),
  });

  const rawText = await res.text().catch(() => "");
  let data = null;
  try {
    data = rawText ? JSON.parse(rawText) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    console.error("[DOKU getOrderStatus] Request failed", {
      httpStatus: res.status,
      responseBody: rawText.slice(0, 500),
      invoice,
      sentTimestamp: requestTimestamp,
      serverDate: res.headers.get("date") || null,
      responseKeyPaths: collectKeyPaths(data),
    });
    throw new Error(`DOKU check status failed (${res.status})`);
  }

  const root = data?.response || data;
  const rawTxStatus = root?.transaction?.status ?? null;
  const rawOrderStatus = root?.order?.status ?? null;
  const responseKeyPaths = collectKeyPaths(data);

  console.log("[DOKU getOrderStatus] Response", {
    invoice,
    transactionStatus: rawTxStatus,
    orderStatus: rawOrderStatus,
    responseKeyPaths,
  });

  const txStatus = String(rawTxStatus || "").toUpperCase();
  const orderStatus = String(rawOrderStatus || "").toUpperCase();

  let status = "PENDING";
  if (txStatus === "SUCCESS") {
    status = "SUCCESS";
  } else if (txStatus === "FAILED") {
    status = "FAILED";
  } else if (txStatus === "EXPIRED" || orderStatus === "ORDER_EXPIRED") {
    status = "EXPIRED";
  } else if (!txStatus && !orderStatus) {
    console.error("[DOKU getOrderStatus] Status fields missing", {
      httpStatus: res.status,
      responseBody: rawText.slice(0, 500),
      invoice,
      responseKeyPaths,
    });
  }

  return {
    status,
    amount: root?.order?.amount != null ? Number(root.order.amount) : null,
  };
}
