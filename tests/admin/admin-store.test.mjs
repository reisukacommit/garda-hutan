import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  aggregateDonationStats,
  createAllocationStore,
  createFirestoreAllocationStore,
  sanitizeAllocationInput,
  verifyAdminKey,
  AUTO_PROVINCE_LABEL,
} from "../../src/lib/admin-store.js";

test("aggregateDonationStats: total status, jumlah sukses, dan grup provinsi termasuk label AUTO", () => {
  const donations = [
    { invoice: "A", amount: 50000, status: "SUCCESS", env: "sandbox", province: "Kalimantan Timur", paidAt: "2026-12-12T02:00:00Z" },
    { invoice: "B", amount: 25000, status: "SUCCESS", env: "sandbox", province: "Kalimantan Timur", paidAt: "2026-12-12T03:00:00Z" },
    { invoice: "C", amount: 10000, status: "SUCCESS", env: "sandbox", province: "AUTO", createdAt: "2026-12-11T01:00:00Z", paidAt: null },
    { invoice: "D", amount: 99999, status: "SUCCESS", env: "production", province: "Riau", paidAt: "2026-12-12T04:00:00Z" },
    { invoice: "E", amount: 15000, status: "PENDING", env: "sandbox", province: "Riau", createdAt: "2026-12-12T05:00:00Z" },
    { invoice: "F", amount: 7000, status: "SUCCESS", env: "sandbox", province: "Jambi", paidAt: "2026-12-12T06:00:00Z" },
    { invoice: "G", amount: 10000, status: "WEIRD", env: "sandbox", province: "Riau", paidAt: "2026-12-12T07:00:00Z" },
  ];

  const res = aggregateDonationStats(donations, { env: "sandbox" });

  assert.deepEqual(res.totalsByStatus, { PENDING: 1, SUCCESS: 5, FAILED: 0, EXPIRED: 0 });
  assert.equal(res.totalSuccessAmount, 50000 + 25000 + 10000 + 7000);
  assert.equal(res.provinceCount, 3);

  assert.deepEqual(res.provinceTotals, [
    { province: "Kalimantan Timur", allocation: "bibit", total: 75000, count: 2, lastAt: "2026-12-12T03:00:00Z" },
    { province: AUTO_PROVINCE_LABEL, allocation: "bibit", total: 10000, count: 1, lastAt: "2026-12-11T01:00:00Z" },
    { province: "Jambi", allocation: "bibit", total: 7000, count: 1, lastAt: "2026-12-12T06:00:00Z" },
  ]);
});

test("aggregateDonationStats: memisahkan total bibit dan konsumsi relawan di provinsi yang sama", () => {
  const donations = [
    { invoice: "B1", amount: 50000, status: "SUCCESS", env: "sandbox", province: "Riau", allocation: "bibit", paidAt: "2026-12-16T01:00:00Z" },
    { invoice: "K1", amount: 30000, status: "SUCCESS", env: "sandbox", province: "Riau", allocation: "konsumsi", paidAt: "2026-12-16T02:00:00Z" },
  ];
  const res = aggregateDonationStats(donations, { env: "sandbox" });
  assert.equal(res.provinceCount, 1);
  assert.equal(res.totalSuccessAmount, 80000);
  assert.deepEqual(res.provinceTotals, [
    { province: "Riau", allocation: "bibit", total: 50000, count: 1, lastAt: "2026-12-16T01:00:00Z" },
    { province: "Riau", allocation: "konsumsi", total: 30000, count: 1, lastAt: "2026-12-16T02:00:00Z" },
  ]);
});

test("aggregateDonationStats: donasi sukses production tidak tercampur ke sandbox", () => {
  const res = aggregateDonationStats(
    [{ amount: 123000, status: "SUCCESS", env: "production", province: "Riau", paidAt: "2026-12-12T00:00:00Z" }],
    { env: "sandbox" }
  );
  assert.equal(res.totalSuccessAmount, 0);
  assert.deepEqual(res.provinceTotals, []);
});

test("verifyAdminKey: benar/salah/tanpa env", () => {
  const prev = process.env.ADMIN_KEY;
  delete process.env.ADMIN_KEY;
  assert.equal(verifyAdminKey("apapun"), false);
  assert.equal(verifyAdminKey(""), false);

  process.env.ADMIN_KEY = "rahasia-admin";
  assert.equal(verifyAdminKey("rahasia-admin"), true);
  assert.equal(verifyAdminKey("  rahasia-admin  "), true);
  assert.equal(verifyAdminKey("salah"), false);

  if (prev === undefined) delete process.env.ADMIN_KEY;
  else process.env.ADMIN_KEY = prev;
});

test("sanitizeAllocationInput: pangkas, buang kontrol, dan normalisasi spasi", () => {
  const res = sanitizeAllocationInput({
    province: "  Kalimantan   Timur \n",
    species: "Ulin / Kayu Besi (Eusideroxylon zwageri)",
    note: "catatan\u0007berbahaya",
  });
  assert.equal(res.province, "Kalimantan Timur");
  assert.equal(res.species, "Ulin / Kayu Besi (Eusideroxylon zwageri)");
  assert.equal(res.note.includes("\u0007"), false);
});

test("createAllocationStore: upsert valid, tolak input kosong, dan persist ke file", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "garda-admin-"));
  const filePath = path.join(dir, "allocations.json");
  const store = createAllocationStore(filePath);

  assert.equal(store.upsertAllocation({ province: "", species: "Ulin", note: "" }), null);
  assert.equal(store.upsertAllocation({ province: "Riau", species: "", note: "" }), null);

  const saved = store.upsertAllocation({ province: "Riau", species: "Ulin / Kayu Besi (Eusideroxylon zwageri)", note: "lahan gambut" });
  assert.equal(saved.province, "Riau");
  assert.ok(saved.updatedAt);

  const updated = store.upsertAllocation({ province: " riau ", species: "Meranti Merah (Shorea leprosula)", note: "" });
  const list = store.listAllocations();
  assert.equal(list.length, 1);
  assert.equal(list[0].province, "Riau");
  assert.equal(list[0].species, updated.species);

  fs.rmSync(dir, { recursive: true, force: true });
});

test("createFirestoreAllocationStore: upsert dan list via Firestore", async () => {
  const docs = new Map();
  const fakeDb = {
    collection() {
      return {
        doc(id) {
          return {
            id,
            async get() {
              const d = docs.get(id);
              return { exists: Boolean(d), data: () => (d ? { ...d } : undefined) };
            },
          };
        },
        async get() {
          return {
            docs: Array.from(docs.values()).map((d) => ({ data: () => ({ ...d }) })),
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
      };
      return fn(tx);
    },
  };

  const store = createFirestoreAllocationStore(() => fakeDb);
  const first = await store.upsertAllocation({
    province: "Riau",
    species: "Ulin / Kayu Besi (Eusideroxylon zwageri)",
    note: "gambut",
  });
  assert.equal(first.province, "Riau");

  const second = await store.upsertAllocation({
    province: " riau ",
    species: "Meranti Merah (Shorea leprosula)",
    note: "diperbarui",
  });
  assert.equal(second.province, "Riau");

  const list = await store.listAllocations();
  assert.equal(list.length, 1);
  assert.equal(list[0].species, "Meranti Merah (Shorea leprosula)");

  // Simpan alokasi konsumsi di provinsi sama tidak boleh menimpa alokasi bibit
  const konsumsi = await store.upsertAllocation({
    province: "Riau",
    allocation: "konsumsi",
    species: "diabaikan",
    note: "Logistik posko Manggala Agni",
  });
  assert.equal(konsumsi.allocation, "konsumsi");
  assert.equal(konsumsi.species, "");
  assert.equal(konsumsi.note, "Logistik posko Manggala Agni");

  const both = await store.listAllocations();
  assert.equal(both.length, 2);
  assert.equal(both[0].allocation, "bibit");
  assert.equal(both[0].species, "Meranti Merah (Shorea leprosula)");
  assert.equal(both[1].allocation, "konsumsi");
});
