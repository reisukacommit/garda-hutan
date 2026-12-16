"use client";

import { useState, useEffect } from "react";
import { motion } from "motion/react";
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
  HeartHandshake,
} from "lucide-react";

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
  mode = "volunteer",
  prefilledLocation = "",
  prefilledProvince = "AUTO",
}) {
  const isDonation = mode === "donasi";

  // ===== State alur donasi per provinsi =====
  const [amountInput, setAmountInput] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [allocation, setAllocation] = useState("bibit");
  const [province, setProvince] = useState(prefilledProvince || "AUTO");
  const [lokasi, setLokasi] = useState(null);
  const [lokasiLoading, setLokasiLoading] = useState(false);
  const [payLoading, setPayLoading] = useState(false);
  const [payError, setPayError] = useState("");

  // ===== State alur relawan (tidak diubah) =====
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
  const [volunteerLoading, setVolunteerLoading] = useState(false);
  const [volunteerError, setVolunteerError] = useState("");

  // Muat daftar provinsi prioritas hanya saat modal donasi dibuka
  useEffect(() => {
    if (!isOpen || !isDonation || lokasi) return;
    let active = true;
    setLokasiLoading(true);
    fetch("/api/donasi/lokasi", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        setLokasi(data || { provinces: [], asOf: null, windowLabel: "24 jam terakhir", degraded: true });
      })
      .catch(() => {
        if (active) setLokasi({ provinces: [], asOf: null, windowLabel: "24 jam terakhir", degraded: true });
      })
      .finally(() => {
        if (active) setLokasiLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, isDonation, lokasi]);

  // Sinkronkan provinsi praisi setiap kali modal dibuka
  useEffect(() => {
    if (isOpen) setProvince(prefilledProvince || "AUTO");
  }, [isOpen, prefilledProvince]);

  if (!isOpen) return null;

  const digitsOnly = amountInput.replace(/\D/g, "").slice(0, MAX_DONATION.toString().length);
  const parsedAmount = Number(digitsOnly);
  const isAmountValid =
    digitsOnly.length > 0 &&
    Number.isInteger(parsedAmount) &&
    parsedAmount >= MIN_DONATION &&
    parsedAmount <= MAX_DONATION;

  const handleDonationSubmit = async (e) => {
    e.preventDefault();
    if (payLoading) return;

    if (!isAmountValid) {
      setPayError(
        `Nominal donasi harus bilangan bulat antara Rp ${MIN_DONATION.toLocaleString("id-ID")} dan Rp ${MAX_DONATION.toLocaleString("id-ID")}.`
      );
      return;
    }

    setPayLoading(true);
    setPayError("");

    try {
      const res = await fetch("/api/donasi/doku/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parsedAmount,
          displayName: isAnonymous ? "" : displayName.trim().slice(0, 40),
          isAnonymous,
          province,
          allocation,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 429) {
        setPayError("Terlalu banyak permintaan dalam waktu singkat. Mohon tunggu sebentar sebelum mencoba lagi.");
        setPayLoading(false);
        return;
      }

      if (res.status === 503) {
        setPayError("Layanan pembayaran otomatis sedang tidak tersedia. Silakan coba lagi nanti atau gunakan opsi cadangan.");
        setPayLoading(false);
        return;
      }

      if (!res.ok) {
        setPayError(data?.error || "Gagal membuat sesi pembayaran. Silakan coba lagi.");
        setPayLoading(false);
        return;
      }

      if (!isValidDokuPaymentUrl(data?.paymentUrl)) {
        setPayError("Tautan pembayaran dari gateway tidak valid. Pengalihan dibatalkan demi keamanan.");
        setPayLoading(false);
        return;
      }

      window.location.href = data.paymentUrl;
    } catch {
      setPayError("Terjadi gangguan koneksi saat menghubungi server. Silakan coba lagi.");
      setPayLoading(false);
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (volunteerLoading) return;
    setVolunteerLoading(true);
    setVolunteerError("");

    try {
      const res = await fetch("/api/relawan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          city: formData.city,
          location: formData.location,
          role: formData.role,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.id) {
        setVolunteerError(
          data?.error || "Gagal menyimpan pendaftaran relawan. Silakan coba lagi."
        );
        setVolunteerLoading(false);
        return;
      }

      setTicketData({
        id: data.id,
        name: formData.name || "Relawan Garda Hutan",
        email: formData.email,
        phone: formData.phone,
        city: formData.city || "Indonesia",
        location: formData.location,
        role: formData.role,
        date: new Date(data.createdAt || Date.now()).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
        type: "Relawan Lapangan",
        treeCount: formData.treeCount || 1,
      });
    } catch {
      setVolunteerError("Terjadi gangguan koneksi. Silakan coba lagi.");
    } finally {
      setVolunteerLoading(false);
    }
  };

  const handleCopyTicket = () => {
    if (ticketData) {
      navigator.clipboard.writeText(
        `E-TIKET RELAWAN GARDA HUTAN\nID: ${ticketData.id}\nNama: ${ticketData.name}\nAksi: ${ticketData.location}\nPeran: ${ticketData.role}\nTanggal: ${ticketData.date}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-lg bg-[#f7f5ee] dark:bg-[#181818] border border-black dark:border-[#434039] rounded-[20px] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col text-black dark:text-[#f7f5ee]"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-black dark:border-[#434039] bg-[#8cd08c] dark:bg-[#2c5e2d]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[10px] bg-[#f7f5ee] border border-black flex items-center justify-center text-black">
              {isDonation ? (
                <HeartHandshake className="w-4 h-4" />
              ) : (
                <TreePine className="w-4 h-4" />
              )}
            </div>
            <div>
              <h3 className="text-base font-bold leading-tight">
                {ticketData
                  ? "Tiket Relawan Terkonfirmasi"
                  : isDonation
                  ? "Donasi Bibit untuk Restorasi"
                  : "Formulir Pendaftaran Relawan Reboisasi"}
              </h3>
              <p className="font-serif text-xs opacity-90">
                {ticketData
                  ? "ID Relawan resmi telah diterbitkan"
                  : isDonation
                  ? "Pilih provinsi tujuan donasi Anda"
                  : "Pendaftaran relawan aksi reboisasi"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-[10px] hover:bg-black/10 transition-colors cursor-pointer"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {isDonation ? (
            <form onSubmit={handleDonationSubmit} className="space-y-4">
              {/* Provinsi tujuan donasi */}
              <div className="space-y-1.5">
                <label htmlFor="donasi-province" className="text-xs font-bold flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#1b6523] dark:text-[#5cb55d]" /> Provinsi Tujuan Donasi
                </label>
                <select
                  id="donasi-province"
                  value={province}
                  disabled={payLoading || lokasiLoading}
                  onChange={(e) => {
                    setProvince(e.target.value);
                    setPayError("");
                  }}
                  className="w-full bg-white dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[10px] px-3.5 py-2.5 text-xs focus:outline-none disabled:opacity-50"
                >
                  <option value="AUTO">Prioritas Garda Hutan (otomatis)</option>
                  {(lokasi?.provinces || []).map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name} (±{p.hotspotCount} titik panas)
                    </option>
                  ))}
                </select>
                <p className="font-serif text-[11px] text-[#4a4740] dark:text-[#c6c0b4]">
                  {lokasiLoading
                    ? "Memuat daftar provinsi prioritas..."
                    : lokasi?.degraded
                    ? "Daftar provinsi sedang tidak tersedia; donasi akan dicatat sebagai prioritas otomatis."
                    : `Jumlah titik panas adalah perkiraan (${lokasi?.windowLabel || "24 jam terakhir"}).`}
                </p>
              </div>

              {/* Nominal bebas */}
              <div className="space-y-1.5">
                <label htmlFor="donasi-amount" className="text-xs font-bold block">
                  Nominal Donasi (Rp)
                </label>
                <input
                  id="donasi-amount"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  disabled={payLoading}
                  value={digitsOnly}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    setPayError("");
                  }}
                  placeholder="Contoh: 50000"
                  className="w-full bg-white dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[10px] px-3.5 py-2.5 text-xs font-mono tabular-nums focus:outline-none"
                />
                <p className="font-serif text-[11px] text-[#4a4740] dark:text-[#c6c0b4]">
                  Minimal Rp {MIN_DONATION.toLocaleString("id-ID")} &bull; Maksimal Rp{" "}
                  {MAX_DONATION.toLocaleString("id-ID")}
                </p>
              </div>

              {/* Alokasi donasi */}
              <fieldset className="space-y-1.5">
                <legend className="text-xs font-bold mb-1">Alokasi Donasi</legend>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={payLoading}
                    onClick={() => setAllocation("bibit")}
                    className={`py-2.5 px-3 rounded-[10px] border border-black dark:border-[#434039] text-xs font-bold transition-colors cursor-pointer ${
                      allocation === "bibit"
                        ? "bg-[#5cb55d] text-black"
                        : "bg-[#ebe5de] dark:bg-[#141413] hover:bg-[#8dd1d3] hover:text-black"
                    }`}
                  >
                    Bibit Restorasi
                  </button>
                  <button
                    type="button"
                    disabled={payLoading}
                    onClick={() => setAllocation("konsumsi")}
                    className={`py-2.5 px-3 rounded-[10px] border border-black dark:border-[#434039] text-xs font-bold transition-colors cursor-pointer ${
                      allocation === "konsumsi"
                        ? "bg-[#5cb55d] text-black"
                        : "bg-[#ebe5de] dark:bg-[#141413] hover:bg-[#8dd1d3] hover:text-black"
                    }`}
                  >
                    Konsumsi Relawan
                  </button>
                </div>
              </fieldset>

              {/* Nama tampilan + anonim */}
              <div className="space-y-1.5">
                <label
                  htmlFor="donasi-display-name"
                  className="text-xs font-bold flex items-center justify-between"
                >
                  <span className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#1b6523] dark:text-[#5cb55d]" /> Nama Tampilan (Opsional)
                  </span>
                  <span className="text-[10px] font-mono text-[#4a4740] dark:text-[#c6c0b4]">
                    {displayName.length}/40
                  </span>
                </label>
                <input
                  id="donasi-display-name"
                  type="text"
                  maxLength={40}
                  disabled={payLoading || isAnonymous}
                  placeholder={isAnonymous ? "Disembunyikan (Donasi anonim)" : "Contoh: Budi Santoso"}
                  value={isAnonymous ? "" : displayName}
                  onChange={(e) => setDisplayName(e.target.value.slice(0, 40))}
                  className="w-full bg-white dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[10px] px-3.5 py-2.5 text-xs focus:outline-none disabled:opacity-50"
                />
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  disabled={payLoading}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="w-4 h-4 accent-[#5cb55d]"
                />
                <span className="text-xs font-medium">Donasi anonim</span>
              </label>

              {payError && (
                <div
                  role="alert"
                  className="rounded-[10px] bg-[#ff2f22] text-white border border-black p-3 flex items-start gap-2.5 text-xs"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{payError}</span>
                </div>
              )}

              <p className="font-serif text-[11px] text-[#4a4740] dark:text-[#c6c0b4] border-t border-black/20 dark:border-[#434039] pt-3">
                Lokasi bersifat prioritas; Garda Hutan menentukan titik tanam dan jenis bibit
                sesuai kondisi lahan di provinsi tersebut.
              </p>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={payLoading}
                  className="wn-btn w-full text-xs uppercase disabled:opacity-50"
                >
                  {payLoading ? (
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
          ) : !ticketData ? (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#1b6523] dark:text-[#5cb55d]" /> Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Budi Santoso"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-white dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[10px] px-3.5 py-2.5 text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#1b6523] dark:text-[#5cb55d]" /> Email Aktif
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="nama@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-white dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[10px] px-3.5 py-2.5 text-xs focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#1b6523] dark:text-[#5cb55d]" /> Nomor WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="08123456789"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-white dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[10px] px-3.5 py-2.5 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#1b6523] dark:text-[#5cb55d]" /> Kota Asal / Domisili
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Palangka Raya, Pekanbaru, Jakarta, Surabaya"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full bg-white dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[10px] px-3.5 py-2.5 text-xs focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold block">
                  Pilihan Lokasi Aksi Restorasi:
                </label>
                <select
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                  className="w-full bg-white dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[10px] px-3.5 py-2.5 text-xs focus:outline-none"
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

              <div className="space-y-1.5">
                <label className="text-xs font-bold block">
                  Peran yang Anda Minati:
                </label>
                <select
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  className="w-full bg-white dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[10px] px-3.5 py-2.5 text-xs focus:outline-none"
                >
                  <option value="Relawan Lapangan (Aksi Tanam & Pembibitan)">
                    Relawan Lapangan (Aksi Tanam &amp; Pembibitan)
                  </option>
                  <option value="Tim Medis & Logistik Lapangan">
                    Tim Medis &amp; Logistik Lapangan
                  </option>
                  <option value="Tim Monitoring Drone & Pemetaan Satelit">
                    Tim Monitoring Drone &amp; Pemetaan Satelit
                  </option>
                  <option value="Edukator & Dokumentasi Publikasi">
                    Edukator &amp; Dokumentasi Publikasi
                  </option>
                </select>
              </div>

              {volunteerError && (
                <div
                  role="alert"
                  className="rounded-[10px] border border-[#ff2f22] bg-[#ff2f22]/10 p-3 flex items-start gap-2 text-xs text-[#ff2f22]"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{volunteerError}</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={volunteerLoading}
                  className="wn-btn w-full text-xs uppercase disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {volunteerLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Menyimpan Pendaftaran...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Konfirmasi &amp; Dapatkan Tiket Relawan</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="bg-[#ebe5de] dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[16px] p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-black dark:border-[#434039] pb-3">
                  <div className="flex items-center gap-2">
                    <TreePine className="w-5 h-5 text-[#1b6523] dark:text-[#5cb55d]" />
                    <div>
                      <span className="text-xs font-extrabold tracking-wider block">
                        GARDA HUTAN NUSANTARA
                      </span>
                      <span className="text-[10px] uppercase tracking-widest text-[#4a4740] dark:text-[#c6c0b4]">
                        Official Volunteer Pass
                      </span>
                    </div>
                  </div>
                  <div className="bg-[#5cb55d] text-black border border-black text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    VERIFIED
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-[#4a4740] dark:text-[#c6c0b4] block">
                    Nama Relawan
                  </span>
                  <p className="text-lg font-bold">{ticketData.name}</p>
                  <p className="font-serif text-xs text-[#4a4740] dark:text-[#c6c0b4]">
                    {ticketData.city}
                  </p>
                </div>

                <div className="bg-[#f7f5ee] dark:bg-[#181818] p-3.5 rounded-[12px] border border-black dark:border-[#434039] grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[#4a4740] dark:text-[#c6c0b4] block text-[10px]">
                      ID Tiket Relawan:
                    </span>
                    <span className="font-mono font-bold text-[#1b6523] dark:text-[#5cb55d]">
                      {ticketData.id}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#4a4740] dark:text-[#c6c0b4] block text-[10px]">
                      Tanggal Terbit:
                    </span>
                    <span className="font-medium">{ticketData.date}</span>
                  </div>
                  <div className="col-span-2 pt-2 border-t border-black/20 dark:border-[#434039]">
                    <span className="text-[#4a4740] dark:text-[#c6c0b4] block text-[10px]">
                      Penugasan Aksi:
                    </span>
                    <span className="font-semibold block truncate">{ticketData.location}</span>
                    <span className="text-[#1b6523] dark:text-[#5cb55d] text-[11px] font-medium">
                      Peran: {ticketData.role}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-[#1b6523] dark:text-[#5cb55d]" />
                    <span>Terdaftar di Posko Garda Hutan</span>
                  </div>
                  <div className="w-10 h-10 bg-white border border-black rounded-[8px] p-1 flex items-center justify-center">
                    <QrCode className="w-8 h-8 text-black" />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCopyTicket}
                  className="wn-btn-paper flex-1 text-xs uppercase"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#1b6523]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "ID Disalin!" : "Salin Kode"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    alert("Tiket digital berhasil disimpan! Tim koordinator wilayah akan menghubungi WhatsApp Anda.");
                    onClose();
                  }}
                  className="wn-btn flex-1 text-xs uppercase"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Selesai &amp; Simpan</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
