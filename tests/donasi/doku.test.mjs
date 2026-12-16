import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  computeDigest,
  createCheckout,
  generateSignature,
  nowTimestamp,
  verifyNotification,
} from "../../src/lib/doku.js";
import {
  createFileDonationStore,
  createFirestoreDonationStore,
  getLeaderboard,
  invalidateLeaderboardCache,
} from "../../src/lib/donasi-store.js";

test("DOKU signature: POST dengan Digest cocok dengan perhitungan standar Non-SNAP", () => {
  const clientId = "MCH-0001-10791114622547";
  const secretKey = "SK-test-secret-key-123";
  const requestId = "cc682442-6c22-493e-8121-b9ef6b3fa728";
  const requestTimestamp = "2020-08-11T08:45:42Z";
  const requestTarget = "/checkout/v1/payment";
  const rawBody = JSON.stringify({
    order: { amount: 50000, invoice_number: "GH-123" },
  });

  const expectedDigest = crypto
    .createHash("sha256")
    .update(rawBody, "utf8")
    .digest("base64");
  assert.equal(computeDigest(rawBody), expectedDigest);

  const rawStringToSign = [
    `Client-Id:${clientId}`,
    `Request-Id:${requestId}`,
    `Request-Timestamp:${requestTimestamp}`,
    `Request-Target:${requestTarget}`,
    `Digest:${expectedDigest}`,
  ].join("\n");
  const expectedSig =
    "HMACSHA256=" +
    crypto
      .createHmac("sha256", secretKey)
      .update(rawStringToSign, "utf8")
      .digest("base64");

  const actualSig = generateSignature({
    clientId,
    secretKey,
    requestId,
    requestTimestamp,
    requestTarget,
    rawBody,
  });

  assert.equal(actualSig, expectedSig);
  assert.ok(actualSig.startsWith("HMACSHA256="));
});

test("DOKU signature: GET tanpa body tidak menyertakan baris Digest", () => {
  const clientId = "MCH-0001";
  const secretKey = "SK-secret";
  const requestId = "req-1";
  const requestTimestamp = "2026-12-01T02:00:00Z";
  const requestTarget = "/orders/v1/status/GH-1";

  const stringToSign = [
    `Client-Id:${clientId}`,
    `Request-Id:${requestId}`,
    `Request-Timestamp:${requestTimestamp}`,
    `Request-Target:${requestTarget}`,
  ].join("\n");
  const expected =
    "HMACSHA256=" +
    crypto
      .createHmac("sha256", secretKey)
      .update(stringToSign, "utf8")
      .digest("base64");

  const actual = generateSignature({
    clientId,
    secretKey,
    requestId,
    requestTimestamp,
    requestTarget,
  });

  assert.equal(actual, expected);
});

test("verifyNotification: valid signature lulus, signature salah & timestamp > 10 menit ditolak", () => {
  const configOverride = {
    clientId: "MCH-TEST-1",
    secretKey: "SK-TEST-SECRET",
  };
  const requestTarget = "/api/donasi/doku/notify";
  const rawBody = JSON.stringify({
    order: { invoice_number: "GH-100", amount: 50000 },
    transaction: { status: "SUCCESS" },
  });
  const nowMs = Date.parse("2026-12-01T02:00:00Z");
  const validTs = "2026-12-01T01:55:00Z"; // 5 menit lalu
  const requestId = "notif-uuid-1";

  const validSig = generateSignature({
    clientId: configOverride.clientId,
    secretKey: configOverride.secretKey,
    requestId,
    requestTimestamp: validTs,
    requestTarget,
    rawBody,
  });

  const ok = verifyNotification({
    rawBody,
    headers: {
      "Client-Id": configOverride.clientId,
      "Request-Id": requestId,
      "Request-Timestamp": validTs,
      Signature: validSig,
    },
    requestTarget,
    nowMs,
    configOverride,
  });
  assert.equal(ok.valid, true);

  const badSig = verifyNotification({
    rawBody,
    headers: {
      "Client-Id": configOverride.clientId,
      "Request-Id": requestId,
      "Request-Timestamp": validTs,
      Signature: "HMACSHA256=invalid",
    },
    requestTarget,
    nowMs,
    configOverride,
  });
  assert.equal(badSig.valid, false);

  const expiredTs = "2026-12-01T01:45:00Z"; // 15 menit lalu (> 10 menit)
  const expiredSig = generateSignature({
    clientId: configOverride.clientId,
    secretKey: configOverride.secretKey,
    requestId,
    requestTimestamp: expiredTs,
    requestTarget,
    rawBody,
  });
  const expiredRes = verifyNotification({
    rawBody,
    headers: {
      "Client-Id": configOverride.clientId,
      "Request-Id": requestId,
      "Request-Timestamp": expiredTs,
      Signature: expiredSig,
    },
    requestTarget,
    nowMs,
    configOverride,
  });
  assert.equal(expiredRes.valid, false);
  assert.equal(expiredRes.reason, "timestamp_expired");
});

test("donasi-store: transisi hanya maju dari PENDING dan idempoten", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "gh-donasi-"));
  const storePath = path.join(tmpDir, "donations.json");
  try {
    const store = createFileDonationStore(storePath);
    const created = await store.createDonation({
      invoice: "GH-TEST-1",
      amount: 50000,
      displayName: "Budi",
      isAnonymous: false,
    });
    assert.equal(created.status, "PENDING");
    assert.equal(created.type, "bibit");

    const paid = await store.updateDonationStatus("GH-TEST-1", "SUCCESS", {
      paidAt: "2026-12-01T02:05:00Z",
    });
    assert.equal(paid.status, "SUCCESS");
    assert.equal(paid.paidAt, "2026-12-01T02:05:00Z");

    // Transisi ulang ke FAILED harus diabaikan (idempoten)
    const afterDup = await store.updateDonationStatus("GH-TEST-1", "FAILED");
    assert.equal(afterDup.status, "SUCCESS");
    assert.equal(afterDup.paidAt, "2026-12-01T02:05:00Z");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("nowTimestamp: format UTC ISO8601 tanpa milidetik dan selisih < 5 detik dari Date.now()", () => {
  const ts = nowTimestamp();
  assert.match(ts, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
  const diffMs = Math.abs(Date.now() - Date.parse(ts));
  assert.ok(diffMs < 5000, `Selisih terlalu besar: ${diffMs}ms`);
});

test("createCheckout: mem-parsing respons DOKU { message: ['SUCCESS'], response: { payment: { url } } }", async () => {
  const prevId = process.env.DOKU_CLIENT_ID;
  const prevSecret = process.env.DOKU_SECRET_KEY;
  const prevEnv = process.env.DOKU_ENV;
  const prevFetch = globalThis.fetch;

  process.env.DOKU_CLIENT_ID = "MCH-TEST-OFFLINE";
  process.env.DOKU_SECRET_KEY = "SK-TEST-OFFLINE";
  process.env.DOKU_ENV = "sandbox";

  globalThis.fetch = async () => ({
    ok: true,
    status: 200,
    text: async () =>
      JSON.stringify({
        message: ["SUCCESS"],
        response: {
          order: { invoice_number: "GH-OFFLINE-1", amount: 50000 },
          payment: {
            url: "https://sandbox.doku.com/x",
            payment_due_date: 60,
            expired_date: "20261201121500",
          },
        },
      }),
  });

  try {
    const result = await createCheckout({
      invoice: "GH-OFFLINE-1",
      amount: 50000,
      callbackUrl: "https://example.test/donasi/status/GH-OFFLINE-1",
    });
    assert.equal(result.paymentUrl, "https://sandbox.doku.com/x");
    assert.equal(result.expiredDate, "20261201121500");
    assert.equal(result.paymentDueDate, 60);
    assert.ok(result.requestId);
  } finally {
    globalThis.fetch = prevFetch;
    if (prevId === undefined) delete process.env.DOKU_CLIENT_ID;
    else process.env.DOKU_CLIENT_ID = prevId;
    if (prevSecret === undefined) delete process.env.DOKU_SECRET_KEY;
    else process.env.DOKU_SECRET_KEY = prevSecret;
    if (prevEnv === undefined) delete process.env.DOKU_ENV;
    else process.env.DOKU_ENV = prevEnv;
  }
});

test("leaderboard: filter env & SUCCESS, normalisasi nama, anonim, maks 10, dan invalidasi cache", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "gh-lb-"));
  const storePath = path.join(tmpDir, "donations.json");
  try {
    invalidateLeaderboardCache();
    const store = createFileDonationStore(storePath);

    // 1. Donasi sandbox SUCCESS dengan variasi spasi & huruf besar/kecil
    await store.createDonation({
      invoice: "GH-1",
      amount: 50000,
      displayName: "  Budi   Santoso ",
      isAnonymous: false,
      env: "sandbox",
      createdAt: "2026-12-01T10:00:00Z",
    });
    await store.updateDonationStatus("GH-1", "SUCCESS", {
      paidAt: "2026-12-01T10:05:00Z",
    });

    await store.createDonation({
      invoice: "GH-2",
      amount: 25000,
      displayName: "budi santoso",
      isAnonymous: false,
      env: "sandbox",
      createdAt: "2026-12-02T10:00:00Z",
    });
    await store.updateDonationStatus("GH-2", "SUCCESS", {
      paidAt: "2026-12-02T10:05:00Z",
    });

    // 2. Donasi anonim & tanpa nama digabung ke "Anonim"
    await store.createDonation({
      invoice: "GH-3",
      amount: 30000,
      displayName: "Rahasia",
      isAnonymous: true,
      env: "sandbox",
      createdAt: "2026-12-03T10:00:00Z",
    });
    await store.updateDonationStatus("GH-3", "SUCCESS", {
      paidAt: "2026-12-03T10:05:00Z",
    });

    await store.createDonation({
      invoice: "GH-4",
      amount: 20000,
      displayName: "   ",
      isAnonymous: false,
      env: "sandbox",
      createdAt: "2026-12-04T10:00:00Z",
    });
    await store.updateDonationStatus("GH-4", "SUCCESS", {
      paidAt: "2026-12-04T10:05:00Z",
    });

    // 3. Donasi PENDING dan production tidak ikut terhitung di sandbox
    await store.createDonation({
      invoice: "GH-5",
      amount: 999000,
      displayName: "Pending User",
      isAnonymous: false,
      env: "sandbox",
    });
    await store.createDonation({
      invoice: "GH-6",
      amount: 500000,
      displayName: "Prod User",
      isAnonymous: false,
      env: "production",
    });
    await store.updateDonationStatus("GH-6", "SUCCESS", {
      paidAt: "2026-12-05T10:05:00Z",
    });

    const nowMs = Date.parse("2026-12-12T06:00:00Z");
    const lb = await getLeaderboard({
      period: "all",
      env: "sandbox",
      nowMs,
      store,
      useCache: true,
    });

    assert.equal(lb.totalDonasi, 125000);
    assert.equal(lb.items.length, 2);
    assert.deepEqual(lb.items[0], {
      rank: 1,
      name: "budi santoso",
      total: 75000,
      count: 2,
    });
    assert.deepEqual(lb.items[1], {
      rank: 2,
      name: "Anonim",
      total: 50000,
      count: 2,
    });
    // Pastikan tidak ada field invoice atau id internal
    assert.equal("invoice" in lb.items[0], false);

    // 4. Transisi PENDING -> SUCCESS harus mengosongkan cache otomatis
    await store.updateDonationStatus("GH-5", "SUCCESS", {
      paidAt: "2026-12-12T05:50:00Z",
    });
    const lbAfter = await getLeaderboard({
      period: "all",
      env: "sandbox",
      nowMs: nowMs + 1000, // Masih dalam 30 detik
      store,
      useCache: true,
    });
    assert.equal(lbAfter.items[0].name, "Pending User");
    assert.equal(lbAfter.totalDonasi, 125000 + 999000);
  } finally {
    invalidateLeaderboardCache();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("createFirestoreDonationStore: transaction menjaga transisi hanya maju dari PENDING dan idempoten", async () => {
  const docs = new Map();
  const fakeDb = {
    collection() {
      return {
        doc(id) {
          return {
            id,
            async set(data) {
              docs.set(id, { ...data });
            },
            async get() {
              const d = docs.get(id);
              return { exists: Boolean(d), data: () => (d ? { ...d } : undefined) };
            },
          };
        },
        orderBy() {
          return {
            async get() {
              const list = Array.from(docs.values()).sort((a, b) =>
                String(b.createdAt).localeCompare(String(a.createdAt))
              );
              return { docs: list.map((d) => ({ data: () => ({ ...d }) })) };
            },
          };
        },
      };
    },
    async runTransaction(fn) {
      const tx = {
        async get(ref) {
          return ref.get();
        },
        set(ref, data) {
          docs.set(ref.id, { ...data });
        },
        update(ref, partial) {
          const cur = docs.get(ref.id) || {};
          docs.set(ref.id, { ...cur, ...partial });
        },
      };
      return fn(tx);
    },
  };

  const store = createFirestoreDonationStore(() => fakeDb);
  const created = await store.createDonation({
    invoice: "GH-FS-1",
    amount: 75000,
    displayName: "Sari",
    isAnonymous: false,
    env: "sandbox",
  });
  assert.equal(created.status, "PENDING");

  const paid = await store.updateDonationStatus("GH-FS-1", "SUCCESS", {
    paidAt: "2026-12-16T03:00:00Z",
  });
  assert.equal(paid.status, "SUCCESS");

  // Transisi ulang dari webhook/polling ganda harus idempoten
  const dup = await store.updateDonationStatus("GH-FS-1", "FAILED");
  assert.equal(dup.status, "SUCCESS");
  assert.equal(dup.paidAt, "2026-12-16T03:00:00Z");

  const listed = await store.listDonations();
  assert.equal(listed.length, 1);
  assert.equal(listed[0].invoice, "GH-FS-1");
});
