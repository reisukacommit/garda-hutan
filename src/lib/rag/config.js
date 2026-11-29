import path from "node:path";

export const DEFAULT_EMBEDDING_MODEL = process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001";
export const DEFAULT_EMBEDDING_DIMENSIONS = 768;
export const EMBEDDING_TIMEOUT_MS = 4000; // 4 detik batas timeout embedding query saat chat
export const TOP_K_CHUNKS = 4;

export const KB_DIR = path.resolve(process.cwd(), "knowledge-base");
export const KB_INDEX_PATH = path.resolve(process.cwd(), ".data", "kb-index.json");

export const EXCLUDE_TITLES = [
  "petunjuk untuk asisten ai",
  "pedoman menjawab untuk asisten ai",
  "0. aturan menjawab untuk ai",
  "daftar rujukan",
  "daftar sumber",
];

export const STOPWORDS = new Set([
  "yang", "di", "dan", "ke", "dari", "ini", "itu", "untuk", "pada", "adalah", "sebagai",
  "dengan", "atau", "oleh", "karena", "juga", "akan", "bisa", "ada", "saya", "kamu", "dia",
  "mereka", "kita", "apakah", "apa", "bagaimana", "berapa", "siapa", "mengapa", "kenapa",
  "dimana", "kapan", "saat", "oleh", "tentang", "agar", "supaya", "dalam", "serta"
]);
