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
  Award,
  Sparkles,
  QrCode,
  Share2,
  Download,
  Copy,
  Check,
} from "lucide-react";

export default function VolunteerModal({
  isOpen,
  onClose,
  prefilledLocation = "",
  adoptedTree = null,
  onVolunteerSuccess,
}) {
  const [formType, setFormType] = useState(adoptedTree ? "adopt" : "volunteer");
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

  const handleSubmit = (e) => {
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
                  ? `Adopsi Bibit: ${adoptedTree.name}`
                  : "Formulir Pendaftaran Relawan Reboisasi"}
              </h3>
              <p className="text-[11px] text-zinc-400">
                {ticketData
                  ? "ID Relawan resmi telah diterbitkan"
                  : "Bergabung bersama 14.800+ penjaga hutan Indonesia"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Container */}
        <div className="p-6 overflow-y-auto space-y-4">
          {!ticketData ? (
            /* REGISTRATION FORM */
            <form onSubmit={handleSubmit} className="space-y-4">
              {adoptedTree && (
                <div className="bg-emerald-950/40 border border-emerald-800/60 p-3.5 rounded-2xl flex items-center gap-3">
                  <span className="text-3xl">{adoptedTree.icon}</span>
                  <div className="flex-1 text-xs">
                    <span className="font-bold text-emerald-300 block">
                      {adoptedTree.name}
                    </span>
                    <span className="text-zinc-400">
                      Donasi bibit: Rp {adoptedTree.priceDonation.toLocaleString("id-ID")}/pohon &bull; Garansi rawat 3 tahun
                    </span>
                  </div>
                </div>
              )}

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
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-zinc-950 font-bold text-sm transition-all shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {adoptedTree ? "Konfirmasi Adopsi & Cetak Sertifikat" : "Konfirmasi & Dapatkan Tiket Relawan"}
                  </span>
                </button>
              </div>
            </form>
          ) : (
            /* E-TICKET / E-CERTIFICATE DISPLAY */
            <div className="space-y-4">
              <div className="relative bg-gradient-to-br from-zinc-900 via-zinc-950 to-emerald-950/80 border-2 border-emerald-500/50 rounded-3xl p-5 shadow-2xl space-y-4 overflow-hidden">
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
