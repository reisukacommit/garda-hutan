"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  LockKeyhole,
  LogOut,
  RefreshCw,
  AlertCircle,
  HeartHandshake,
  Sprout,
  MapPin,
  Save,
  Users,
  Flame,
} from "lucide-react";
import { TREE_SPECIES_CATALOG } from "@/data/mockData";

const SESSION_KEY = "garda_admin_key";
const SPECIES_NAMES = TREE_SPECIES_CATALOG.map((sp) => sp.name);

function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;
}

function formatWib(iso) {
  if (!iso) return "-";
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return "-";
  return new Date(ms + 7 * 3600 * 1000).toISOString().replace("T", " ").slice(0, 16) + " WIB";
}

const STATUS_TABS = {
  SUCCESS: "bg-[#8cd08c] text-black",
  PENDING: "bg-[#f6ef73] text-black",
  FAILED: "bg-[#ff2f22] text-white",
  EXPIRED: "bg-[#8dd1d3] text-black",
};

export default function AdminPage() {
  const [adminKey, setAdminKey] = useState("");
  const [authedKey, setAuthedKey] = useState("");
  const [gateError, setGateError] = useState("");

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState("");

  const [draftSpecies, setDraftSpecies] = useState({});
  const [draftNote, setDraftNote] = useState({});
  const [saveState, setSaveState] = useState({ province: "", ok: false, msg: "" });
  const [savingProvince, setSavingProvince] = useState("");

  const fetchData = useCallback(async (key, { silent = false } = {}) => {
    if (!key) return;
    if (!silent) {
      setLoading(true);
      setFetchError("");
    }
    try {
      const res = await fetch("/api/admin/overview", {
        headers: { "x-admin-key": key },
        cache: "no-store",
      });
      if (res.status === 401) {
        sessionStorage.removeItem(SESSION_KEY);
        setAuthedKey("");
        setGateError("Kunci admin tidak valid atau sudah kedaluwarsa.");
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json);
    } catch {
      setFetchError("Gagal memuat data admin. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const stored = sessionStorage.getItem(SESSION_KEY) || "";
    if (stored) {
      queueMicrotask(() => {
        setAdminKey(stored);
        setAuthedKey(stored);
        fetchData(stored);
      });
    }
  }, [fetchData]);

  useEffect(() => {
    if (!authedKey) return;
    const timer = setInterval(() => fetchData(authedKey, { silent: true }), 60_000);
    return () => clearInterval(timer);
  }, [authedKey, fetchData]);

  const allocationsByKey = useMemo(() => {
    const map = new Map();
    for (const a of data?.allocations || []) {
      const allocType = a.allocation === "konsumsi" ? "konsumsi" : "bibit";
      map.set(`${a.province}::${allocType}`, a);
    }
    return map;
  }, [data]);

  const handleGateSubmit = (e) => {
    e.preventDefault();
    const key = adminKey.trim();
    if (!key) {
      setGateError("Masukkan kunci admin terlebih dahulu.");
      return;
    }
    sessionStorage.setItem(SESSION_KEY, key);
    setAuthedKey(key);
    fetchData(key);
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setAuthedKey("");
    setAdminKey("");
    setData(null);
  };

  const handleSaveAllocation = async (province, allocation = "bibit") => {
    if (!authedKey) return;
    const allocType = allocation === "konsumsi" ? "konsumsi" : "bibit";
    const rowKey = `${province}::${allocType}`;
    const existing = allocationsByKey.get(rowKey);
    const species =
      allocType === "konsumsi" ? "" : draftSpecies[rowKey] ?? existing?.species ?? "";
    const note = draftNote[rowKey] ?? existing?.note ?? "";

    if (allocType === "bibit" && !species) {
      setSaveState({ province: rowKey, ok: false, msg: "Pilih jenis bibit terlebih dahulu." });
      return;
    }

    if (allocType === "konsumsi" && note.trim().length < 2) {
      setSaveState({ province: rowKey, ok: false, msg: "Catatan alokasi konsumsi wajib diisi." });
      return;
    }

    setSavingProvince(rowKey);
    try {
      const res = await fetch("/api/admin/alokasi", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-key": authedKey },
        body: JSON.stringify({ province, allocation: allocType, species, note }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSaveState({ province: rowKey, ok: false, msg: json?.error || "Gagal menyimpan alokasi." });
        return;
      }
      setSaveState({
        province: rowKey,
        ok: true,
        msg: allocType === "konsumsi" ? "Alokasi konsumsi tersimpan." : "Alokasi bibit tersimpan.",
      });
      fetchData(authedKey, { silent: true });
    } catch {
      setSaveState({ province: rowKey, ok: false, msg: "Gangguan koneksi saat menyimpan." });
    } finally {
      setSavingProvince("");
    }
  };

  if (!authedKey) {
    return (
      <main className="min-h-screen bg-[#ebe5de] dark:bg-[#141413] text-black dark:text-[#f7f5ee] flex items-center justify-center px-4 py-16">
        <form onSubmit={handleGateSubmit} className="wn-card w-full max-w-md p-8 space-y-5">
          <div className="space-y-1 text-center">
            <LockKeyhole className="w-8 h-8 text-[#1b6523] dark:text-[#5cb55d] mx-auto" />
            <h1 className="text-2xl font-bold tracking-[-0.02em]">Panel Admin Garda Hutan</h1>
            <p className="font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4]">
              Masukkan kunci admin untuk memantau donasi per provinsi dan menentukan alokasi bibit.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-key" className="text-xs font-bold uppercase tracking-wider block">
              Kunci Admin
            </label>
            <input
              id="admin-key"
              type="password"
              autoComplete="off"
              value={adminKey}
              onChange={(e) => {
                setAdminKey(e.target.value);
                setGateError("");
              }}
              placeholder="Masukkan ADMIN_KEY"
              className="w-full bg-white dark:bg-[#181818] border border-black dark:border-[#434039] rounded-[10px] px-3.5 py-2.5 text-sm focus:outline-none"
            />
          </div>

          {gateError && (
            <p role="alert" className="text-xs text-[#b31b12] flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" /> {gateError}
            </p>
          )}

          <button type="submit" className="wn-btn w-full text-xs uppercase">
            <LockKeyhole className="w-4 h-4" />
            <span>Masuk Panel</span>
          </button>

          <p className="font-serif text-[11px] text-[#4a4740] dark:text-[#c6c0b4] text-center">
            Kunci dibuat lewat variabel lingkungan ADMIN_KEY pada server.
          </p>
        </form>
      </main>
    );
  }

  const stats = data?.stats;
  const provinces = data?.provinceTotals || [];
  const recent = data?.recent || [];
  const priority = data?.priorityProvinces;

  return (
    <main className="min-h-screen bg-[#ebe5de] dark:bg-[#141413] text-black dark:text-[#f7f5ee]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-10 space-y-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-black dark:border-[#434039] pb-5">
          <div className="space-y-1">
            <span className="font-serif uppercase tracking-[0.08em] text-[#1b6523] dark:text-[#5cb55d] text-sm block">
              Panel Admin &bull; env {data?.env || "sandbox"}
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em]">
              Monitoring Donasi &amp; Alokasi Bibit
            </h1>
            <p className="font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4]">
              Diperbarui {formatWib(data?.generatedAt)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchData(authedKey)}
              disabled={loading}
              className="wn-btn-paper text-xs uppercase"
            >
              <RefreshCw className={"w-3.5 h-3.5 " + (loading ? "animate-spin" : "")} />
              <span>{loading ? "Memuat..." : "Refresh"}</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="wn-btn text-xs uppercase"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {fetchError && (
          <div role="alert" className="wn-card p-4 flex items-center gap-2 text-xs text-[#b31b12]">
            <AlertCircle className="w-4 h-4" />
            <span>{fetchError}</span>
          </div>
        )}

        {!data && loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 rounded-[20px] border border-black dark:border-[#434039] bg-[#f7f5ee] dark:bg-[#181818] animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* KPI strip */}
            <section className="grid grid-cols-2 lg:grid-cols-4 border border-black dark:border-[#434039] rounded-[20px] overflow-hidden bg-[#f7f5ee] dark:bg-[#181818]">
              <KpiCell label="Total Donasi Sukses" value={formatRupiah(stats?.totalSuccessAmount ?? 0)} icon={<HeartHandshake className="w-4 h-4" />} />
              <KpiCell label="Donasi Sukses" value={`${stats?.totalsByStatus?.SUCCESS ?? 0} transaksi`} icon={<Sprout className="w-4 h-4" />} />
              <KpiCell label="Menunggu Pembayaran" value={`${stats?.totalsByStatus?.PENDING ?? 0} transaksi`} icon={<RefreshCw className="w-4 h-4" />} />
              <KpiCell label="Provinsi Terdaniami" value={`${stats?.provinceCount ?? 0} provinsi`} icon={<MapPin className="w-4 h-4" />} />
            </section>

            {/* Donasi per provinsi + alokasi bibit */}
            <section className="space-y-4">
              <div className="border-b border-black dark:border-[#434039] pb-3 space-y-1">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em]">
                  Total Donasi per Provinsi
                </h2>
                <p className="font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4]">
                  Hanya donasi berstatus sukses pada environment aktif. Tentukan jenis bibit
                  per provinsi dari katalog endemik; donatur tidak memilih bibit.
                </p>
                {priority?.provinces?.length > 0 && (
                  <p className="font-serif text-xs text-[#4a4740] dark:text-[#c6c0b4]">
                    Prioritas titik panas saat ini ({priority.windowLabel}):{" "}
                    {priority.provinces.map((p) => `${p.name} (±${p.hotspotCount})`).join(", ")}
                    {priority.degraded ? " — data prioritas sedang tidak tersedia" : ""}
                  </p>
                )}
              </div>

              {provinces.length === 0 ? (
                <div className="wn-card p-8 text-center font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4]">
                  Belum ada donasi sukses yang tercatat pada environment ini.
                </div>
              ) : (
                <div className="wn-card divide-y divide-black dark:divide-[#434039] overflow-hidden">
                  {provinces.map((p) => {
                    const allocType = p.allocation === "konsumsi" ? "konsumsi" : "bibit";
                    const rowKey = `${p.province}::${allocType}`;
                    const alloc = allocationsByKey.get(rowKey);
                    const draft = draftSpecies[rowKey] ?? alloc?.species ?? "";
                    const noteDraft = draftNote[rowKey] ?? alloc?.note ?? "";
                    const state = saveState.province === rowKey ? saveState : null;
                    return (
                      <div key={rowKey} className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                        <div className="lg:col-span-4 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <MapPin className="w-4 h-4 text-[#1b6523] dark:text-[#5cb55d]" />
                            <h3 className="text-base font-bold">{p.province}</h3>
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full border border-black dark:border-[#434039] text-[10px] font-bold uppercase ${
                                allocType === "konsumsi"
                                  ? "bg-[#f6ef73] text-black"
                                  : "bg-[#8cd08c] text-black"
                              }`}
                            >
                              {allocType === "konsumsi" ? "Konsumsi Relawan" : "Bibit"}
                            </span>
                          </div>
                          <p className="font-mono text-xl font-bold tabular-nums">
                            {formatRupiah(p.total)}
                          </p>
                          <p className="font-serif text-xs text-[#4a4740] dark:text-[#c6c0b4]">
                            {p.count} donasi &bull; terakhir {formatWib(p.lastAt)}
                          </p>
                        </div>

                        <div className="lg:col-span-5 space-y-2">
                          {allocType === "bibit" ? (
                            <>
                              <label className="text-[10px] font-bold uppercase tracking-wider block">
                                Jenis Bibit untuk Provinsi Ini (Wajib)
                              </label>
                              <select
                                value={draft}
                                disabled={savingProvince === rowKey}
                                onChange={(e) =>
                                  setDraftSpecies((prev) => ({ ...prev, [rowKey]: e.target.value }))
                                }
                                className="w-full bg-white dark:bg-[#181818] border border-black dark:border-[#434039] rounded-[10px] px-3 py-2 text-xs focus:outline-none"
                              >
                                <option value="">Pilih bibit endemik...</option>
                                {SPECIES_NAMES.map((name) => (
                                  <option key={name} value={name}>
                                    {name}
                                  </option>
                                ))}
                              </select>
                              <input
                                type="text"
                                maxLength={200}
                                placeholder="Catatan alokasi (opsional)"
                                value={noteDraft}
                                disabled={savingProvince === rowKey}
                                onChange={(e) =>
                                  setDraftNote((prev) => ({ ...prev, [rowKey]: e.target.value }))
                                }
                                className="w-full bg-white dark:bg-[#181818] border border-black dark:border-[#434039] rounded-[10px] px-3 py-2 text-xs focus:outline-none"
                              />
                            </>
                          ) : (
                            <>
                              <label className="text-[10px] font-bold uppercase tracking-wider block">
                                Catatan Alokasi Konsumsi Relawan (Wajib)
                              </label>
                              <input
                                type="text"
                                maxLength={200}
                                placeholder="Contoh: Paket logistik posko Manggala Agni"
                                value={noteDraft}
                                disabled={savingProvince === rowKey}
                                onChange={(e) =>
                                  setDraftNote((prev) => ({ ...prev, [rowKey]: e.target.value }))
                                }
                                className="w-full bg-white dark:bg-[#181818] border border-black dark:border-[#434039] rounded-[10px] px-3 py-2 text-xs focus:outline-none"
                              />
                            </>
                          )}
                        </div>

                        <div className="lg:col-span-3 flex flex-col items-start lg:items-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSaveAllocation(p.province, allocType)}
                            disabled={savingProvince === rowKey}
                            className="wn-btn text-xs uppercase"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>{savingProvince === rowKey ? "Menyimpan..." : "Simpan Alokasi"}</span>
                          </button>
                          {state && (
                            <span
                              className={`font-serif text-[11px] ${state.ok ? "text-[#1b6523] dark:text-[#5cb55d]" : "text-[#b31b12]"}`}
                            >
                              {state.msg}
                            </span>
                          )}
                          {alloc?.updatedAt && !state && (
                            <span className="font-serif text-[10px] text-[#4a4740] dark:text-[#c6c0b4]">
                              Alokasi terakhir {formatWib(alloc.updatedAt)}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Donasi terbaru */}
            <section className="space-y-4">
              <div className="border-b border-black dark:border-[#434039] pb-3">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em]">
                  Donasi Terbaru
                </h2>
                <p className="font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4]">
                  25 transaksi terakhir (semua status) pada penyimpanan donasi.
                </p>
              </div>

              {recent.length === 0 ? (
                <div className="wn-card p-8 text-center font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4]">
                  Belum ada transaksi donasi.
                </div>
              ) : (
                <div className="wn-card overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-black dark:border-[#434039] text-left uppercase tracking-wider text-[10px]">
                        <th className="px-4 py-3">Invoice</th>
                        <th className="px-4 py-3">Donatur</th>
                        <th className="px-4 py-3">Provinsi</th>
                        <th className="px-4 py-3">Alokasi</th>
                        <th className="px-4 py-3 text-right">Nominal</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Waktu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/25 dark:divide-[#434039]">
                      {recent.map((d) => (
                        <tr key={d.invoice}>
                          <td className="px-4 py-3 font-mono tabular-nums">{d.invoice}</td>
                          <td className="px-4 py-3 font-semibold">{d.name}</td>
                          <td className="px-4 py-3">{d.province}</td>
                          <td className="px-4 py-3">{d.allocation === "konsumsi" ? "Konsumsi relawan" : "Bibit"}</td>
                          <td className="px-4 py-3 text-right font-mono font-bold tabular-nums">
                            {formatRupiah(d.amount)}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-block px-2 py-0.5 rounded-full border border-black dark:border-[#434039] text-[10px] font-bold uppercase ${STATUS_TABS[d.status] || ""}`}>
                              {d.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-serif">
                            {formatWib(d.paidAt || d.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Data Relawan */}
            <section className="space-y-4">
              <div className="border-b border-black dark:border-[#434039] pb-3 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] flex items-center gap-2">
                    <Users className="w-6 h-6" />
                    <span>Data Relawan</span>
                  </h2>
                  <p className="font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4]">
                    Pendaftaran relawan reboisasi yang tersimpan di Firestore (terbaru di atas).
                  </p>
                </div>
                <span className="inline-block px-3 py-1 rounded-full border border-black dark:border-[#434039] bg-[#f7f5ee] dark:bg-[#181818] font-mono text-xs font-bold tabular-nums">
                  Total: {(data?.volunteers?.items || []).length} relawan
                </span>
              </div>

              {data?.volunteers && !data.volunteers.configured ? (
                <div className="wn-card p-8 text-center font-serif text-sm text-[#b31b12]">
                  Penyimpanan Firestore belum dikonfigurasi pada server.
                </div>
              ) : data?.volunteers?.error ? (
                <div className="wn-card p-8 text-center font-serif text-sm text-[#b31b12]">
                  Gagal memuat data relawan dari server.
                </div>
              ) : (data?.volunteers?.items || []).length === 0 ? (
                <div className="wn-card p-8 text-center font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4]">
                  Belum ada pendaftaran relawan.
                </div>
              ) : (
                <div className="wn-card overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-black dark:border-[#434039] text-left uppercase tracking-wider text-[10px]">
                        <th className="px-4 py-3">Nama</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">HP</th>
                        <th className="px-4 py-3">Kota</th>
                        <th className="px-4 py-3">Lokasi</th>
                        <th className="px-4 py-3">Peran</th>
                        <th className="px-4 py-3">Tanggal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/25 dark:divide-[#434039]">
                      {(data?.volunteers?.items || []).map((v) => (
                        <tr key={v.id}>
                          <td className="px-4 py-3 font-semibold whitespace-nowrap">
                            <div>{v.name}</div>
                            <div className="font-mono text-[10px] text-[#4a4740] dark:text-[#c6c0b4]">
                              {v.ticketId}
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">{v.email}</td>
                          <td className="px-4 py-3 font-mono whitespace-nowrap">{v.phone}</td>
                          <td className="px-4 py-3 whitespace-nowrap">{v.city}</td>
                          <td className="px-4 py-3 min-w-[180px]">{v.location}</td>
                          <td className="px-4 py-3 min-w-[160px]">{v.role}</td>
                          <td className="px-4 py-3 font-serif whitespace-nowrap">
                            {formatWib(v.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Laporan Titik Api */}
            <section className="space-y-4">
              <div className="border-b border-black dark:border-[#434039] pb-3 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] flex items-center gap-2">
                    <Flame className="w-6 h-6 text-[#ff2f22]" />
                    <span>Laporan Titik Api</span>
                  </h2>
                  <p className="font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4]">
                    Laporan darurat masyarakat yang tersimpan di Firestore (terbaru di atas).
                  </p>
                </div>
                <span className="inline-block px-3 py-1 rounded-full border border-black dark:border-[#434039] bg-[#f7f5ee] dark:bg-[#181818] font-mono text-xs font-bold tabular-nums">
                  Total: {(data?.reports?.items || []).length} laporan
                </span>
              </div>

              {data?.reports && !data.reports.configured ? (
                <div className="wn-card p-8 text-center font-serif text-sm text-[#b31b12]">
                  Penyimpanan Firestore belum dikonfigurasi pada server.
                </div>
              ) : data?.reports?.error ? (
                <div className="wn-card p-8 text-center font-serif text-sm text-[#b31b12]">
                  Gagal memuat laporan titik api dari server.
                </div>
              ) : (data?.reports?.items || []).length === 0 ? (
                <div className="wn-card p-8 text-center font-serif text-sm text-[#4a4740] dark:text-[#c6c0b4]">
                  Belum ada laporan titik api.
                </div>
              ) : (
                <div className="wn-card overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-black dark:border-[#434039] text-left uppercase tracking-wider text-[10px]">
                        <th className="px-4 py-3">Kode / Jenis</th>
                        <th className="px-4 py-3">Provinsi &amp; Koordinat</th>
                        <th className="px-4 py-3">Deskripsi</th>
                        <th className="px-4 py-3">Pelapor</th>
                        <th className="px-4 py-3">Tanggal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/25 dark:divide-[#434039]">
                      {(data?.reports?.items || []).map((r) => (
                        <tr key={r.id}>
                          <td className="px-4 py-3 min-w-[180px]">
                            <div className="font-mono font-bold text-[11px]">#{r.reportCode}</div>
                            <div className="text-[#4a4740] dark:text-[#c6c0b4]">{r.type}</div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="font-semibold">{r.province}</div>
                            {(r.latitude || r.longitude) && (
                              <div className="font-mono text-[10px] text-[#4a4740] dark:text-[#c6c0b4]">
                                {r.latitude || "-"}, {r.longitude || "-"}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 min-w-[220px] max-w-xs">
                            <p className="line-clamp-3">{r.description}</p>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="font-semibold">{r.reporterName}</div>
                            <div className="font-mono text-[10px] text-[#4a4740] dark:text-[#c6c0b4]">
                              {r.reporterPhone}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-serif whitespace-nowrap">
                            {formatWib(r.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}

function KpiCell({ label, value, icon }) {
  return (
    <div className="p-5 space-y-2 border-r last:border-r-0 border-black dark:border-[#434039]">
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.06em] text-[#4a4740] dark:text-[#c6c0b4]">
        {icon}
        <span>{label}</span>
      </div>
      <p className="font-mono text-2xl font-bold tabular-nums">{value}</p>
    </div>
  );
}
