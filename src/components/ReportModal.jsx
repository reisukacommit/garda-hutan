"use client";

import { useState } from "react";
import {
  X,
  Flame,
  AlertTriangle,
  MapPin,
  Camera,
  CheckCircle2,
  Navigation,
  Phone,
  Send,
} from "lucide-react";

export default function ReportModal({ isOpen, onClose }) {
  const [reportSuccess, setReportSuccess] = useState(false);
  const [isDetectingGps, setIsDetectingGps] = useState(false);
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
          // Fallback coordinate contoh Palangka Raya
          setReportData((prev) => ({
            ...prev,
            latitude: "-2.2152",
            longitude: "113.9168",
          }));
          setIsDetectingGps(false);
        }
      );
    } else {
      alert("Fitur GPS tidak didukung peramban Anda.");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setReportSuccess(true);
  };

  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-zinc-950 border border-red-500/40 rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800 bg-red-950/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-red-600/20 border border-red-600/40 flex items-center justify-center text-red-400">
              <Flame className="w-4 h-4 fill-orange-400 text-orange-400" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                Lapor Karhutla &amp; Deforestasi
              </h3>
              <p className="text-[11px] text-zinc-400">
                Peringatan dini masyarakat untuk verifikasi lapangan cepat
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

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          {!reportSuccess ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Jenis Insiden */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300">
                  Jenis Insiden:
                </label>
                <select
                  value={reportData.type}
                  onChange={(e) =>
                    setReportData({ ...reportData, type: e.target.value })
                  }
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 focus:outline-none focus:border-red-500"
                >
                  <option value="Kebakaran Hutan Aktif (Titik Api)">
                    🔥 Kebakaran Hutan Aktif / Api Membakar Gambut
                  </option>
                  <option value="Kepulan Asap Tebal Tanpa Titik Api Jelas">
                    💨 Kepulan Asap Tebal Mengancam Permukiman
                  </option>
                  <option value="Penebangan Liar / Illegal Logging">
                    🪓 Penebangan Liar / Pembukaan Hutan Tanpa Izin
                  </option>
                  <option value="Drainase / Pembuatan Kanal Gambut Ilegal">
                    🌊 Pembuatan Kanal Pengering Gambut Liar
                  </option>
                </select>
              </div>

              {/* Provinsi */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300">
                  Provinsi:
                </label>
                <select
                  value={reportData.province}
                  onChange={(e) =>
                    setReportData({ ...reportData, province: e.target.value })
                  }
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 focus:outline-none focus:border-red-500"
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

              {/* Koordinat GPS */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-red-400" /> Koordinat Lokasi
                  </label>
                  <button
                    type="button"
                    onClick={handleDetectGps}
                    className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-medium"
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
                    className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-red-500"
                  />
                  <input
                    type="text"
                    placeholder="Longitude (Contoh: 113.9168)"
                    value={reportData.longitude}
                    onChange={(e) =>
                      setReportData({ ...reportData, longitude: e.target.value })
                    }
                    className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              {/* Deskripsi & Patokan */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300">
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
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>

              {/* Pelapor Contact */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400">Nama Pelapor:</label>
                  <input
                    type="text"
                    required
                    placeholder="Nama Anda"
                    value={reportData.reporterName}
                    onChange={(e) =>
                      setReportData({ ...reportData, reporterName: e.target.value })
                    }
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400">No. WhatsApp:</label>
                  <input
                    type="tel"
                    required
                    placeholder="0812345678"
                    value={reportData.reporterPhone}
                    onChange={(e) =>
                      setReportData({ ...reportData, reporterPhone: e.target.value })
                    }
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs md:text-sm transition-all shadow-lg shadow-red-950/60 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Kirim Laporan Darurat ke Tim Reaksi Cepat</span>
                </button>
              </div>
            </form>
          ) : (
            /* SUCCESS STATE */
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center mx-auto text-emerald-400">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-lg font-black text-white">
                  Laporan Berhasil Diteruskan!
                </h4>
                <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
                  Laporan Anda dengan kode verifikasi{" "}
                  <strong className="text-emerald-400">#LP-GH-{Math.floor(1000 + Math.random() * 9000)}</strong>{" "}
                  telah dipetakan ke sistem dan diteruskan ke posko Manggala Agni &amp; relawan terdekat.
                </p>
              </div>

              <div className="bg-zinc-900/80 p-4 rounded-2xl border border-zinc-800 text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Status Tindak Lanjut:</span>
                  <span className="text-orange-400 font-semibold">Validasi Patroli Drone</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Hotline Darurat KLHK:</span>
                  <span className="text-emerald-400 font-bold">0811-9659-111</span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
              >
                Tutup &amp; Kembali ke Peta
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
