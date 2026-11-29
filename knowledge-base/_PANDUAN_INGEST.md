# Panduan Ingest KB GardaBot (untuk developer/agent, JANGAN di-index)

## File dan peran

| File | Peran | Di-index? |
|---|---|---|
| tentang_garda_hutan.md | Profil, misi, fitur, program relawan Garda Hutan | Ya |
| hotspot_dan_heatmap.md | Cara membaca hotspot, confidence, heatmap, FIRMS | Ya |
| karhutla.md | Data dan konteks karhutla nasional (bertanggal) | Ya |
| relawan.md | Relawan karhutla nasional (MPA, PMI/KSR, dll). Ada catatan cakupan | Ya |
| donasi.md | Donasi bibit, tenaga, makanan | Ya |
| pemulihan_hutan.md | Restorasi dan pemulihan hutan | Ya |
| fitur_website.md | Fitur dan tampilan website (DRAF, tim perlu verifikasi) | Ya |
| _ATURAN_GARDABOT.md | Aturan perilaku AI. Masukkan utuh ke system prompt | Tidak |
| _PERTANYAAN_UJI.md | 28 pertanyaan uji untuk scripts/eval-rag.mjs | Tidak |
| _PANDUAN_INGEST.md | File ini | Tidak |

Aturan umum: semua file berawalan `_` dikecualikan dari index.

## Aturan chunking
- Pecah per heading `##`/`###`; di bagian FAQ, satu pertanyaan = satu chunk.
- Awali tiap chunk dengan `[judul dokumen > heading]`.
- Buang kode sitasi seperti `[S12]` atau `[R3]` dari teks chunk.
- Lewati chunk yang berisi placeholder `[ISI`.

## Bagian yang TIDAK di-index
Bagian berjudul "Petunjuk untuk asisten AI", "Pedoman menjawab untuk asisten AI", "0. Aturan Menjawab untuk AI", serta "Daftar rujukan" / "Daftar Sumber". Guardrail AI diambil dari `_ATURAN_GARDABOT.md`.

## Catatan
- Angka di karhutla.md bersifat bertanggal; jawaban harus menyebut tanggal/periodenya. Angka "terkini" hanya dari data live.
- relawan.md membahas relawan karhutla nasional, sedangkan program relawan Garda Hutan ada di tentang_garda_hutan.md dan donasi.md. Lihat aturan §6.
- fitur_website.md berstatus draf: tim harus memeriksa, terutama menu Komparasi dan Lapor Titik Api (sengaja belum dijelaskan).
- Jalankan `_PERTANYAAN_UJI.md` setelah ingest: retrieval harus mengembalikan sumber yang benar di top-4.
