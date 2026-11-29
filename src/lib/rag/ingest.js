import fs from "node:fs";
import path from "node:path";
import { KB_DIR, EXCLUDE_TITLES } from "./config.js";

/**
 * Memeriksa apakah judul heading termasuk bagian yang harus dikecualikan dari index.
 */
export function isExcludedSection(heading) {
  if (!heading || typeof heading !== "string") return false;
  const lower = heading.toLowerCase().trim();
  return EXCLUDE_TITLES.some((ex) => lower.includes(ex));
}

/**
 * Membersihkan teks chunk dari kode sitasi seperti [S12], [R3], serta placeholder [ISI.
 */
export function cleanChunkText(text) {
  if (!text || typeof text !== "string") return "";
  return text
    .replace(/\[[A-Za-z]\d+\]/g, "")
    .trim();
}

/**
 * Membaca dan memecah 7 dokumen knowledge-base (tanpa awalan _) menjadi chunk terstruktur.
 */
export function ingestDocuments({ kbDir = KB_DIR } = {}) {
  if (!fs.existsSync(kbDir)) {
    throw new Error(`Knowledge base directory not found: ${kbDir}`);
  }

  const files = fs
    .readdirSync(kbDir)
    .filter((f) => !f.startsWith("_") && f.endsWith(".md"))
    .sort();

  const allChunks = [];

  for (const file of files) {
    const filePath = path.join(kbDir, file);
    const rawContent = fs.readFileSync(filePath, "utf8");

    // Bersihkan frontmatter YAML jika ada
    const cleanContent = rawContent.replace(/^---[\s\S]*?---\s*/, "");
    const docBase = file.replace(/\.md$/, "");

    // Ambil judul utama dokumen dari # Heading
    const titleMatch = cleanContent.match(/^#\s+(.+)$/m);
    const docTitle = titleMatch ? titleMatch[1].trim() : docBase;

    const lines = cleanContent.split("\n");
    let currentH2 = "";
    let currentH3 = "";
    let currentBuffer = [];

    const flush = () => {
      const rawText = currentBuffer.join("\n").trim();
      currentBuffer = [];
      if (!rawText) return;

      const text = cleanChunkText(rawText);
      if (!text || text.includes("[ISI")) return;

      if (isExcludedSection(currentH2) || isExcludedSection(currentH3)) {
        return;
      }

      const headingPath = currentH3 ? `${currentH2} > ${currentH3}` : currentH2;

      // Jika bagian FAQ memiliki format pertanyaan-jawaban tersendiri (**Q: ...**),
      // pecah setiap pertanyaan menjadi 1 chunk tersendiri
      if (currentH2.toLowerCase().includes("faq") && text.includes("**Q:")) {
        const qBlocks = text.split(/(?=\*\*Q:)/g);
        for (const qb of qBlocks) {
          const qTrim = qb.trim();
          if (!qTrim) continue;
          const qMatch = qTrim.match(/^\*\*Q:\s*([^*]+)\*\*/);
          const qTitle = qMatch ? qMatch[1].trim() : "FAQ";
          const fullHeading = `${docTitle} > ${headingPath} > ${qTitle}`;
          allChunks.push({
            id: `${docBase}#${allChunks.length + 1}`,
            doc: docBase,
            heading: fullHeading,
            text: `[${fullHeading}]\n${qTrim}`,
          });
        }
        return;
      }

      const fullHeading = docTitle + (headingPath ? ` > ${headingPath}` : "");
      allChunks.push({
        id: `${docBase}#${allChunks.length + 1}`,
        doc: docBase,
        heading: fullHeading,
        text: `[${fullHeading}]\n${text}`,
      });
    };

    for (const line of lines) {
      if (line.startsWith("## ")) {
        flush();
        currentH2 = line.replace(/^##\s+/, "").trim();
        currentH3 = "";
      } else if (line.startsWith("### ")) {
        flush();
        currentH3 = line.replace(/^###\s+/, "").trim();
      } else {
        currentBuffer.push(line);
      }
    }
    flush();
  }

  return {
    totalDocs: files.length,
    docs: files.map((f) => f.replace(/\.md$/, "")),
    totalChunks: allChunks.length,
    chunks: allChunks,
  };
}
