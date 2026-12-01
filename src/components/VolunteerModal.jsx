"use client";

import { useState } from "react";
import {
  X,
  TreePine,
  User,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  Sparkles,
  QrCode,
  Download,
  Copy,
  Check,
  Loader2,
  AlertCircle,
} from "lucide-react";

const PRESET_AMOUNTS = [10000, 25000, 50000, 100000, 250000, 500000];
const MIN_DONATION = 10000;
const MAX_DONATION = 10000000;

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

export default function VolunteerModal({
  isOpen,
  onClose,
  prefilledLocation = "",
  adoptedTree = null,
  onVolunteerSuccess,
}) {
  const [paymentMode, setPaymentMode] = useState("qris"); // "qris" | "manual"
  const [amountInput, setAmountInput] = useState("50000");
  const [displayName, setDisplayName] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [qrisLoading, setQrisLoading] = useState(false);
  const [qrisError, setQrisError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    location: prefilledLocation || "Restorasi Gambut Sebangau - Kalteng",
    role: "Relawan Lapangan (Aksi Tanam & Pembibitan)",
    treeCount: 1,
  });

  const [ticketData, setTicketData] = useState(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const parsedAmount = Number(amountInput);
  const isAmountValid =
    Number.isInteger(parsedAmount) &&
    parsedAmount >= MIN_DONATION &&
    parsedAmount <= MAX_DONATION;

  const handleQrisSubmit = async (e) => {
    e.preventDefault();
    if (qrisLoading) return;

    if (!isAmountValid) {
      setQrisError(
        `Nominal donasi harus bilangan bulat antara Rp ${MIN_DONATION.toLocaleString("id-ID")} dan Rp ${MAX_DONATION.toLocaleString("id-ID")}.`
      );
      return;
    }

    setQrisLoading(true);
    setQrisError("");

    try {
      const res = await fetch("/api/donasi/doku/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parsedAmount,
          displayName: isAnonymous ? "" : displayName.trim().slice(0, 40),
          isAnonymous,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 429) {
        setQrisError(
          "Terlalu banyak permintaan dalam waktu singkat. Mohon tunggu sebentar sebelum mencoba lagi."
        );
        setQrisLoading(false);
        return;
      }

      if (res.status === 503) {
        setQrisError(
          "Layanan pembayaran otomatis sedang tidak tersedia. Silakan coba lagi nanti atau gunakan opsi cadangan."
        );
        setQrisLoading(false);
        return;
      }

      if (!res.ok) {
        setQrisError(
          data?.error || "Gagal membuat sesi pembayaran. Silakan coba lagi."
        );
        setQrisLoading(false);
        return;
      }

      if (!isValidDokuPaymentUrl(data?.paymentUrl)) {
        setQrisError(
          "Tautan pembayaran dari gateway tidak valid. Pengalihan dibatalkan demi keamanan."
        );
        setQrisLoading(false);
        return;
      }

      window.location.href = data.paymentUrl;
    } catch {
      setQrisError(
        "Terjadi gangguan koneksi saat menghubungi server. Silakan coba lagi."
      );
      setQrisLoading(false);
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const id = `GH-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-4)}`;
    const result = {
      id,
      name: formData.name || "Relawan Garda Hutan",
      email: formData.email,
      phone: formData.phone,
      city: formData.city || "Indonesia",
      location: adoptedTree ? `Adopsi Pohon ${adoptedTree.name}` : formData.location,
      role: adoptedTree ? "Adopter Pohon Endemik Nusantara" : formData.role,
      date: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      type: adoptedTree ? "Adopsi Pohon" : "Relawan Lapangan",
      treeCount: formData.treeCount || 1,
      treeSpecies: adoptedTree?.name || "Jelutung & Ulin",
    };

    setTicketData(result);
    if (onVolunteerSuccess) {
      onVolunteerSuccess();
    }
  };

  const handleCopyTicket = () => {
    if (ticketData) {
      navigator.clipboard.writeText(
        `🌿 E-TIKET RELAWAN GARDA HUTAN\nID: ${ticketData.id}\nNama: ${ticketData.name}\nAksi: ${ticketData.location}\nPeran: ${ticketData.role}\nTanggal: ${ticketData.date}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-zinc-950 border border-emerald-500/30 rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800 bg-zinc-900/60">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <TreePine className="w-4 h-4 fill-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                {ticketData
                  ? "Tiket Relawan Terkonfirmasi 🎉"
                  : adoptedTree
                  ? `Donasi Bibit: ${adoptedTree.name}`
                  : "Formulir Pendaftaran Relawan Reboisasi"}
              </h3>
              <p className="text-[11px] text-zinc-400">
                {ticketData
                  ? "ID Relawan resmi telah diterbitkan"
                  : adoptedTree
                  ? "Dukung penanaman bibit pohon endemik Nusantara"
                  : "Pendaftaran relawan aksi reboisasi"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Container */}
        <div className="p-6 overflow-y-auto space-y-4">
          {!ticketData ? (
            <>
              {adoptedTree && (
                <div className="bg-emerald-950/40 border border-emerald-800/60 p-3.5 rounded-2xl flex items-center gap-3">
                  <span className="text-3xl">{adoptedTree.icon}</span>
                  <div className="flex-1 text-xs">
                    <span className="font-bold text-emerald-300 block">
                      {adoptedTree.name}
                    </span>
                    <span className="text-zinc-400">
                      {adoptedTree.habitat} &bull; {adoptedTree.idealFor}
                    </span>
                  </div>
                </div>
              )}

              {/* Mode Selector untuk Donasi Bibit */}
              {adoptedTree && (
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-zinc-900 border border-zinc-800">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMode("qris");
                      setQrisError("");
                    }}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                      paymentMode === "qris"
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Bayar Otomatis</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMode("manual");
                      setQrisError("");
                    }}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                      paymentMode === "manual"
                        ? "bg-zinc-800 text-white border border-zinc-700"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Alur Manual (Cadangan)
                  </button>
                </div>
              )}

              {adoptedTree && paymentMode === "qris" ? (
                /* FORM BAYAR QRIS OTOMATIS (DOKU CHECKOUT) */
                <form onSubmit={handleQrisSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-zinc-300 block">
                      Pilih Nominal Donasi Bibit
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {PRESET_AMOUNTS.map((amt) => {
                        const selected = Number(amountInput) === amt;
                        return (
                          <button
                            key={amt}
                            type="button"
                            disabled={qrisLoading}
                            onClick={() => {
                              setAmountInput(String(amt));
                              setQrisError("");
                            }}
                            className={`py-2 px-2.5 rounded-xl border text-xs font-bold transition-colors tabular-nums ${
                              selected
                                ? "bg-emerald-600/20 border-emerald-500 text-emerald-300"
                                : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700"
                            }`}
                          >
                            Rp {amt.toLocaleString("id-ID")}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="qris-custom-amount"
                      className="text-xs font-semibold text-zinc-300 block"
                    >
                      Atau Nominal Bebas (Rp)
                    </label>
                    <input
                      id="qris-custom-amount"
                      type="number"
                      min={MIN_DONATION}
                      max={MAX_DONATION}
                      step={1}
                      required
                      disabled={qrisLoading}
                      value={amountInput}
                      onChange={(e) => {
                        setAmountInput(e.target.value);
                        setQrisError("");
                      }}
                      placeholder="Contoh: 50000"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors tabular-nums"
                    />
                    <p className="text-[11px] text-zinc-500">
                      Minimal Rp {MIN_DONATION.toLocaleString("id-ID")} &bull; Maksimal Rp{" "}
                      {MAX_DONATION.toLocaleString("id-ID")}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="qris-display-name"
                      className="text-xs font-semibold text-zinc-300 flex items-center justify-between"
                    >
                      <span className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-emerald-400" /> Nama Tampilan (Opsional)
                      </span>
                      <span className="text-[10px] text-zinc-500 font-normal">
                        {displayName.length}/40
                      </span>
                    </label>
                    <input
                      id="qris-display-name"
                      type="text"
                      maxLength={40}
                      disabled={qrisLoading || isAnonymous}
                      placeholder={isAnonymous ? "Disembunyikan (Donasi anonim)" : "Contoh: Budi Santoso"}
                      value={isAnonymous ? "" : displayName}
                      onChange={(e) => setDisplayName(e.target.value.slice(0, 40))}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors disabled:opacity-50"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      disabled={qrisLoading}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="text-xs text-zinc-300">Donasi anonim</span>
                  </label>

                  {qrisError && (
                    <div
                      role="alert"
                      className="rounded-xl bg-red-950/50 border border-red-800/70 p-3 flex items-start gap-2.5 text-xs text-red-200"
                    >
                      <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                      <span>{qrisError}</span>
                    </div>
                  )}

                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={qrisLoading}
                      className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 disabled:cursor-not-allowed text-white font-bold text-sm transition-all flex items-center justify-center gap-2"
                    >
                      {qrisLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Menyiapkan Pembayaran...</span>
                        </>
                      ) : (
                        <>
                          <QrCode className="w-4 h-4" />
                          <span>
                            Bayar Otomatis
                            {isAmountValid ? ` (Rp ${parsedAmount.toLocaleString("id-ID")})` : ""}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                /* ALUR LAMA / MANUAL / PENDAFTARAN RELAWAN */
                <form onSubmit={handleManualSubmit} className="space-y-4">
                  {/* Nama Lengkap */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-emerald-400" /> Nama Lengkap
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Budi Santoso"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  {/* Email & Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-emerald-400" /> Email Aktif
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="nama@email.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-emerald-400" /> Nomor WhatsApp
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="08123456789"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Kota Domisili */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Kota Asal / Domisili
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Palangka Raya, Pekanbaru, Jakarta, Surabaya"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  {/* Pilihan Lokasi Aksi (jika relawan) */}
                  {!adoptedTree && (
                    <>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-zinc-300">
                          Pilihan Lokasi Aksi Restorasi:
                        </label>
                        <select
                          value={formData.location}
                          onChange={(e) =>
                            setFormData({ ...formData, location: e.target.value })
                          }
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
                        >
                          <option value="Restorasi Gambut Sebangau - Kalteng">
                            Restorasi Gambut Sebangau (Palangka Raya, Kalteng)
                          </option>
                          <option value="Penyelamatan Koridor Bukit Tigapuluh - Jambi">
                            Penyelamatan Koridor Satwa Bukit Tigapuluh (Jambi/Riau)
                          </option>
                          <option value="Sabuk Hijau Hutan Lindung Sungai Wain - Kaltim">
                            Sabuk Hijau Hutan Lindung Sungai Wain (Balikpapan, Kaltim)
                          </option>
                          <option value="Benteng Sabuk Hijau Pesisir Merauke - Papua">
                            Benteng Sabuk Hijau Pesisir Merauke (Papua Selatan)
                          </option>
                          <option value="Rehabilitasi Gambut Riau Hijau - Siak/Bengkalis">
                            Rehabilitasi Gambut Riau Hijau (Siak, Riau)
                          </option>
                          <option value="Restorasi Sabuk Hutan Cycloop - Papua">
                            Restorasi Hutan Pegunungan Cycloop (Jayapura, Papua)
                          </option>
                        </select>
                      </div>

                      {/* Pilihan Peran */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-zinc-300">
                          Peran yang Anda Minati:
                        </label>
                        <select
                          value={formData.role}
                          onChange={(e) =>
                            setFormData({ ...formData, role: e.target.value })
                          }
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
                        >
                          <option value="Relawan Lapangan (Aksi Tanam & Pembibitan)">
                            🌱 Relawan Lapangan (Aksi Tanam &amp; Pembibitan)
                          </option>
                          <option value="Tim Medis & Logistik Lapangan">
                            🚑 Tim Medis &amp; Logistik Lapangan
                          </option>
                          <option value="Tim Monitoring Drone & Pemetaan Satelit">
                            🚁 Tim Monitoring Drone &amp; Pemetaan Satelit
                          </option>
                          <option value="Edukator & Dokumentasi Publikasi">
                            📸 Edukator &amp; Dokumentasi Publikasi
                          </option>
                        </select>
                      </div>
                    </>
                  )}

                  {/* Submit CTA */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all flex items-center justify-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>
                        {adoptedTree
                          ? "Konfirmasi Adopsi & Cetak Sertifikat"
                          : "Konfirmasi & Dapatkan Tiket Relawan"}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </>
          ) : (
            /* E-TICKET / E-CERTIFICATE DISPLAY */
            <div className="space-y-4">
              <div className="relative bg-zinc-950 border-2 border-emerald-500/50 rounded-3xl p-5 shadow-2xl space-y-4 overflow-hidden">
                {/* Hologram Corner */}
                <div className="absolute top-0 right-0 w-28 h-28 bg-emerald-500/10 rounded-full blur-xl" />

                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <div className="flex items-center gap-2">
                    <TreePine className="w-5 h-5 text-emerald-400" />
                    <div>
                      <span className="text-xs font-black tracking-wider text-emerald-300 block">
                        GARDA HUTAN NUSANTARA
                      </span>
                      <span className="text-[10px] text-zinc-400 uppercase tracking-widest">
                        Official Volunteer Pass
                      </span>
                    </div>
                  </div>
                  <div className="bg-emerald-950 border border-emerald-800 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    VERIFIED
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">
                    Nama Relawan
                  </span>
                  <p className="text-lg font-black text-white">{ticketData.name}</p>
                  <p className="text-xs text-zinc-400">{ticketData.city}</p>
                </div>

                <div className="bg-zinc-950/80 p-3.5 rounded-2xl border border-zinc-800 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-zinc-500 block text-[10px]">ID Tiket Relawan:</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {ticketData.id}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block text-[10px]">Tanggal Terbit:</span>
                    <span className="text-zinc-300 font-medium">{ticketData.date}</span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-zinc-800/80">
                    <span className="text-zinc-500 block text-[10px]">Penugasan Aksi:</span>
                    <span className="font-semibold text-zinc-200 block truncate">
                      {ticketData.location}
                    </span>
                    <span className="text-emerald-400 text-[11px] font-medium">
                      Peran: {ticketData.role}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2 text-zinc-400 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Terdaftar di Posko Garda Hutan</span>
                  </div>
                  <div className="w-10 h-10 bg-white rounded-lg p-1 flex items-center justify-center">
                    <QrCode className="w-8 h-8 text-black" />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={handleCopyTicket}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "ID Disalin!" : "Salin Kode Tiket"}</span>
                </button>
                <button
                  onClick={() => {
                    alert("Tiket digital berhasil disimpan ke perangkat Anda! Tim koordinator wilayah akan menghubungi WhatsApp Anda.");
                    onClose();
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Selesai &amp; Simpan</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
