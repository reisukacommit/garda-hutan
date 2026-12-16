import test from "node:test";
import assert from "node:assert/strict";

import {
  ADMIN_SESSION_TTL_SEC,
  createSessionToken,
  getAdminConfig,
  getSessionCookieOptions,
  verifyAdminPassword,
  verifySessionToken,
} from "../../src/lib/admin-auth.js";

function withAdminEnv(password, secret, fn) {
  const prevPass = process.env.ADMIN_PASSWORD;
  const prevSecret = process.env.ADMIN_SESSION_SECRET;
  if (password === undefined) delete process.env.ADMIN_PASSWORD;
  else process.env.ADMIN_PASSWORD = password;
  if (secret === undefined) delete process.env.ADMIN_SESSION_SECRET;
  else process.env.ADMIN_SESSION_SECRET = secret;

  try {
    return fn();
  } finally {
    if (prevPass === undefined) delete process.env.ADMIN_PASSWORD;
    else process.env.ADMIN_PASSWORD = prevPass;
    if (prevSecret === undefined) delete process.env.ADMIN_SESSION_SECRET;
    else process.env.ADMIN_SESSION_SECRET = prevSecret;
  }
}

test("admin-auth: menolak login jika salah satu env kosong", () => {
  withAdminEnv("", "secret", () => {
    assert.equal(getAdminConfig(), null);
    assert.equal(verifyAdminPassword("anything"), false);
    assert.equal(createSessionToken(), null);
  });

  withAdminEnv("pass123", "", () => {
    assert.equal(getAdminConfig(), null);
    assert.equal(verifyAdminPassword("pass123"), false);
    assert.equal(createSessionToken(), null);
  });
});

test("admin-auth: verifyAdminPassword timing-safe cocok dan menolak yang salah", () => {
  withAdminEnv("rahasia-admin-123", "hmac-secret-xyz", () => {
    assert.equal(verifyAdminPassword("rahasia-admin-123"), true);
    assert.equal(verifyAdminPassword("rahasia-admin-124"), false);
    assert.equal(verifyAdminPassword(""), false);
    assert.equal(verifyAdminPassword(null), false);
  });
});

test("admin-auth: token HMAC berlaku 8 jam dan menolak token rusak/kedaluwarsa", () => {
  withAdminEnv("rahasia-admin-123", "hmac-secret-xyz", () => {
    const t0 = Date.parse("2026-12-16T02:00:00Z");
    const token = createSessionToken(t0);
    assert.ok(token && token.includes("."));

    // Valid dalam 8 jam
    assert.equal(
      verifySessionToken(token, t0 + (ADMIN_SESSION_TTL_SEC - 60) * 1000),
      true
    );

    // Kedaluwarsa setelah 8 jam
    assert.equal(
      verifySessionToken(token, t0 + (ADMIN_SESSION_TTL_SEC + 1) * 1000),
      false
    );

    // Token dimodifikasi ditolak
    const [payload] = token.split(".");
    assert.equal(verifySessionToken(`${payload}.tampered`, t0), false);
    assert.equal(verifySessionToken("invalid-token", t0), false);

    // Opsi cookie
    const opts = getSessionCookieOptions();
    assert.equal(opts.httpOnly, true);
    assert.equal(opts.sameSite, "strict");
    assert.equal(opts.maxAge, 8 * 60 * 60);
  });
});
