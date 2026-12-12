import test from "node:test";
import assert from "node:assert/strict";

import {
  getPriorityProvinces,
  invalidatePriorityProvincesCache,
} from "../../src/lib/provinsi-prioritas.js";

test("getPriorityProvinces: urut menurun, batas limit, dan saring hotspotCount <= 0", async () => {
  invalidatePriorityProvincesCache();
  const stubFetch = async () => ({
    success: true,
    timestamp: "2026-12-12T07:00:00Z",
    provinceBreakdown: [
      { province: "Riau", count: 12 },
      { province: "Papua Selatan", count: 45 },
      { province: "Aceh", count: 0 },
      { province: "Jambi", count: 5 },
      { province: "Kalimantan Barat", count: 28 },
      { province: "Kalimantan Tengah", count: 19 },
      { province: "Sumatera Selatan", count: 8 },
    ],
  });

  const res = await getPriorityProvinces({
    limit: 5,
    fetchHotspotsFn: stubFetch,
    nowMs: Date.parse("2026-12-12T07:05:00Z"),
    useCache: false,
  });

  assert.equal(res.degraded, false);
  assert.equal(res.asOf, "2026-12-12T07:00:00.000Z");
  assert.equal(res.windowLabel, "24 jam terakhir");
  assert.equal(res.provinces.length, 5);
  assert.deepEqual(res.provinces, [
    { name: "Papua Selatan", hotspotCount: 45 },
    { name: "Kalimantan Barat", hotspotCount: 28 },
    { name: "Kalimantan Tengah", hotspotCount: 19 },
    { name: "Riau", hotspotCount: 12 },
    { name: "Sumatera Selatan", hotspotCount: 8 },
  ]);
  assert.equal(
    res.provinces.some((p) => p.name === "Aceh" || p.hotspotCount <= 0),
    false
  );
});

test("getPriorityProvinces: cache 10 menit mencegah pemanggilan ulang", async () => {
  invalidatePriorityProvincesCache();
  let calls = 0;
  const stubFetch = async () => {
    calls += 1;
    return {
      success: true,
      timestamp: "2026-12-12T07:00:00Z",
      provinceBreakdown: [{ province: "Papua Selatan", count: 10 }],
    };
  };

  const t0 = Date.parse("2026-12-12T07:00:00Z");
  await getPriorityProvinces({ limit: 5, fetchHotspotsFn: stubFetch, nowMs: t0 });
  await getPriorityProvinces({
    limit: 5,
    fetchHotspotsFn: stubFetch,
    nowMs: t0 + 5 * 60 * 1000,
  });
  assert.equal(calls, 1);

  await getPriorityProvinces({
    limit: 5,
    fetchHotspotsFn: stubFetch,
    nowMs: t0 + 11 * 60 * 1000,
  });
  assert.equal(calls, 2);
});

test("getPriorityProvinces: mode degraded saat sumber gagal atau melempar error", async () => {
  invalidatePriorityProvincesCache();

  const resThrow = await getPriorityProvinces({
    limit: 5,
    fetchHotspotsFn: async () => {
      throw new Error("Network failure");
    },
    useCache: false,
  });
  assert.equal(resThrow.degraded, true);
  assert.deepEqual(resThrow.provinces, []);

  const resFail = await getPriorityProvinces({
    limit: 5,
    fetchHotspotsFn: async () => ({
      success: false,
      provinceBreakdown: [],
    }),
    useCache: false,
  });
  assert.equal(resFail.degraded, true);
  assert.deepEqual(resFail.provinces, []);
});

test("getPriorityProvinces: mengecualikan entri fallback non-provinsi seperti Indonesia dan Sumatera", async () => {
  invalidatePriorityProvincesCache();
  const stubFetch = async () => ({
    success: true,
    timestamp: "2026-12-12T07:00:00Z",
    provinceBreakdown: [
      { province: "Indonesia", count: 120 },
      { province: "Sumatera", count: 80 },
      { province: "Papua Selatan", count: 45 },
      { province: "Riau", count: 12 },
    ],
  });

  const res = await getPriorityProvinces({
    limit: 5,
    fetchHotspotsFn: stubFetch,
    useCache: false,
  });

  assert.equal(res.degraded, false);
  assert.deepEqual(res.provinces, [
    { name: "Papua Selatan", hotspotCount: 45 },
    { name: "Riau", hotspotCount: 12 },
  ]);
  assert.equal(res._unmappedFallbackCount, 200);
});

test("getPriorityProvinces: pencocokan persis tidak menyaring Sumatera Selatan/Utara/Barat atau Riau", async () => {
  invalidatePriorityProvincesCache();
  const stubFetch = async () => ({
    success: true,
    timestamp: "2026-12-12T07:00:00Z",
    provinceBreakdown: [
      { province: "  sumatera  ", count: 50 },
      { province: "INDONESIA", count: 40 },
      { province: "Sumatera Selatan", count: 30 },
      { province: "Sumatera Utara", count: 25 },
      { province: "Sumatera Barat", count: 20 },
      { province: "Riau", count: 15 },
    ],
  });

  const res = await getPriorityProvinces({
    limit: 10,
    fetchHotspotsFn: stubFetch,
    useCache: false,
  });

  assert.equal(res.degraded, false);
  assert.deepEqual(res.provinces, [
    { name: "Sumatera Selatan", hotspotCount: 30 },
    { name: "Sumatera Utara", hotspotCount: 25 },
    { name: "Sumatera Barat", hotspotCount: 20 },
    { name: "Riau", hotspotCount: 15 },
  ]);
});
