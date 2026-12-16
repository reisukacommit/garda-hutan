"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
  X,
  Flame,
  MapPin,
  CheckCircle2,
  Navigation,
  Send,
  Loader2,
  AlertCircle,
} from "lucide-react";

export default function ReportModal({ isOpen, onClose }) {
  const [reportSuccess, setReportSuccess] = useState(false);
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [reportCode, setReportCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [reportData, setReportData] = useState({
    type: "Kebakaran Hutan Aktif (Titik Api)",
    province: "Kalimantan Tengah",
    locationDetail: "",
    latitude: "",
    longitude: "",
    description: "",
    reporterName: "",
    reporterPhone: "",
  });

  if (!isOpen) return null;

  const handleDetectGps = () => {
    if ("geolocation" in navigator) {
      setIsDetectingGps(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setReportData((prev) => ({
            ...prev,
            latitude: position.coords.latitude.toFixed(5),
            longitude: position.coords.longitude.toFixed(5),
          }));
          setIsDetectingGps(false);
        },
        (error) => {
          console.warn("GPS error:", error);
          setIsDetectingGps(false);
          alert("Gagal mendeteksi lokasi GPS. Izinkan akses lokasi atau isi koordinat secara manual.");
        }
      );
    } else {
      alert("Fitur GPS tidak didukung peramban Anda.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setSubmitError("");

    try {
      const res = await fetch("/api/laporan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: reportData.type,
          province: reportData.province,
          latitude: reportData.latitude,
          longitude: reportData.longitude,
          description: reportData.description,
          reporterName: reportData.reporterName,
          reporterPhone: reportData.reporterPhone,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.reportCode) {
        setSubmitError(
          data?.error || "Gagal mengirim laporan. Silakan coba lagi."
        );
        setSubmitting(false);
        return;
      }

      setReportCode(data.reportCode);
      setReportSuccess(true);
    } catch {
      setSubmitError("Terjadi gangguan koneksi. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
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
        <div className="flex items-center justify-between p-5 border-b border-black dark:border-[#434039] bg-[#ff2f22] text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[10px] bg-white text-[#ff2f22] border border-black flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold leading-tight">
                Lapor Kebakaran &amp; Deforestasi
              </h3>
              <p className="font-serif text-xs opacity-90">
                Peringatan dini masyarakat untuk verifikasi lapangan cepat
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal laporan"
            className="p-2 rounded-[10px] hover:bg-black/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          {!reportSuccess ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold block">Jenis Insiden:</label>
                <select
                  value={reportData.type}
                  onChange={(e) =>
                    setReportData({ ...reportData, type: e.target.value })
                  }
                  className="w-full bg-white dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[10px] px-3.5 py-2.5 text-xs focus:outline-none"
                >
                  <option value="Kebakaran Hutan Aktif (Titik Api)">
                    Kebakaran Hutan Aktif / Api Membakar Gambut
                  </option>
                  <option value="Kepulan Asap Tebal Tanpa Titik Api Jelas">
                    Kepulan Asap Tebal Mengancam Permukiman
                  </option>
                  <option value="Penebangan Liar / Illegal Logging">
                    Penebangan Liar / Pembukaan Hutan Tanpa Izin
                  </option>
                  <option value="Drainase / Pembuatan Kanal Gambut Ilegal">
                    Pembuatan Kanal Pengering Gambut Liar
                  </option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold block">Provinsi:</label>
                <select
                  value={reportData.province}
                  onChange={(e) =>
                    setReportData({ ...reportData, province: e.target.value })
                  }
                  className="w-full bg-white dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[10px] px-3.5 py-2.5 text-xs focus:outline-none"
                >
                  <option value="Kalimantan Tengah">Kalimantan Tengah</option>
                  <option value="Riau">Riau</option>
                  <option value="Sumatera Selatan">Sumatera Selatan</option>
                  <option value="Kalimantan Barat">Kalimantan Barat</option>
                  <option value="Jambi">Jambi</option>
                  <option value="Papua Selatan">Papua Selatan</option>
                  <option value="Kalimantan Timur">Kalimantan Timur</option>
                  <option value="Provinsi Lainnya">Provinsi Lainnya</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#ff2f22]" /> Koordinat Lokasi
                  </label>
                  <button
                    type="button"
                    onClick={handleDetectGps}
                    className="text-[11px] font-bold text-[#1b6523] dark:text-[#5cb55d] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Navigation className="w-3 h-3" />
                    <span>{isDetectingGps ? "Mencari GPS..." : "Deteksi Lokasi Saya"}</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Latitude (Contoh: -2.2152)"
                    value={reportData.latitude}
                    onChange={(e) =>
                      setReportData({ ...reportData, latitude: e.target.value })
                    }
                    className="bg-white dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[10px] px-3 py-2 text-xs font-mono focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Longitude (Contoh: 113.9168)"
                    value={reportData.longitude}
                    onChange={(e) =>
                      setReportData({ ...reportData, longitude: e.target.value })
                    }
                    className="bg-white dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[10px] px-3 py-2 text-xs font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold block">
                  Deskripsi &amp; Patokan Lokasi:
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Ceritakan detail kondisi, perkiraan luas kobaran api, arah mata angin, serta patokan jalan atau sungai terdekat..."
                  value={reportData.description}
                  onChange={(e) =>
                    setReportData({ ...reportData, description: e.target.value })
                  }
                  className="w-full bg-white dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[10px] px-3.5 py-2.5 text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold block">Nama Pelapor:</label>
                  <input
                    type="text"
                    required
                    placeholder="Nama Anda"
                    value={reportData.reporterName}
                    onChange={(e) =>
                      setReportData({ ...reportData, reporterName: e.target.value })
                    }
                    className="w-full bg-white dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[10px] px-3 py-2 text-xs focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold block">No. WhatsApp:</label>
                  <input
                    type="tel"
                    required
                    placeholder="0812345678"
                    value={reportData.reporterPhone}
                    onChange={(e) =>
                      setReportData({ ...reportData, reporterPhone: e.target.value })
                    }
                    className="w-full bg-white dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[10px] px-3 py-2 text-xs focus:outline-none"
                  />
                </div>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="rounded-[10px] border border-[#ff2f22] bg-[#ff2f22]/10 p-3 flex items-start gap-2 text-xs text-[#ff2f22]"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] py-3 px-4 rounded-[13px] border border-black bg-[#ff2f22] hover:bg-[#da5e50] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-xs uppercase tracking-[0.04em] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Mengirim Laporan...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Kirim Laporan Darurat ke Tim Reaksi Cepat</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#8cd08c] border border-black flex items-center justify-center mx-auto text-black">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-lg font-bold">Laporan Berhasil Diteruskan!</h4>
                <p className="font-serif text-xs text-[#4a4740] dark:text-[#c6c0b4] max-w-sm mx-auto leading-relaxed">
                  Laporan Anda dengan kode verifikasi{" "}
                  <strong className="font-mono text-[#1b6523] dark:text-[#5cb55d]">
                    #{reportCode}
                  </strong>{" "}
                  telah dicatat untuk verifikasi posko Manggala Agni &amp; relawan terdekat.
                </p>
              </div>

              <div className="bg-[#ebe5de] dark:bg-[#141413] p-4 rounded-[12px] border border-black dark:border-[#434039] text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#4a4740] dark:text-[#c6c0b4]">Status Tindak Lanjut:</span>
                  <span className="font-bold">Validasi Patroli Lapangan</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a4740] dark:text-[#c6c0b4]">Hotline Darurat KLHK:</span>
                  <span className="font-mono font-bold text-[#1b6523] dark:text-[#5cb55d]">
                    0811-9659-111
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="wn-btn w-full text-xs uppercase"
              >
                Tutup &amp; Kembali ke Peta
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
