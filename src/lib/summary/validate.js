import { FORBIDDEN_PHRASES } from "./config.js";

/**
 * Mengambil nilai dari path dot-notation / bracket pada objek facts.
 * Contoh: "hotspot.per_provinsi[0].provinsi"
 */
export function resolveFactPath(obj, pathStr) {
  if (!obj || typeof pathStr !== "string" || !pathStr.trim()) return undefined;
  const normalized = pathStr.replace(/\[(\d+)\]/g, ".$1");
  const parts = normalized.split(".").filter(Boolean);
  let cur = obj;
  for (const part of parts) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = cur[part];
  }
  return cur;
}

/**
 * Mengumpulkan seluruh angka valid yang ada di objek facts.
 */
export function collectAllowedNumbers(facts) {
  const nums = new Set([24, 7, 100]); // angka jendela/radius struktural yang baku

  function walk(val) {
    if (typeof val === "number" && Number.isFinite(val)) {
      nums.add(val);
      nums.add(Math.abs(val));
      return;
    }
    if (Array.isArray(val)) {
      for (const item of val) walk(item);
      return;
    }
    if (val && typeof val === "object") {
      for (const v of Object.values(val)) walk(v);
    }
  }

  walk(facts);
  return [...nums];
}

/**
 * Normalisasi token angka format Indonesia (1.471 / 26,1 / 1.471,5) maupun standar.
 */
export function parseIndonesianNumber(token) {
  const s = String(token).trim();
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
    return Number(s.replace(/\./g, "").replace(",", "."));
  }
  if (/^-?\d+,\d+$/.test(s)) {
    return Number(s.replace(",", "."));
  }
  return Number(s);
}

/**
 * Mengekstrak semua angka dari teks narasi setelah membersihkan token teknis (PM2.5, NOAA-20, dll.).
 */
export function extractNumbersFromText(text) {
  if (!text || typeof text !== "string") return [];
  const cleaned = text
    .replace(/\bPM\s*2[.,]5\b/gi, " ")
    .replace(/\bPM\s*10\b/gi, " ")
    .replace(/\bNOAA[-\s]*2[01]\b/gi, " ")
    .replace(/\b\d{2}[.:]\d{2}\s*WIB\b/gi, " ");

  const matches = cleaned.match(/-?\d{1,3}(?:\.\d{3})+(?:,\d+)?|-?\d+(?:[.,]\d+)?/g) || [];
  return matches
    .map(parseIndonesianNumber)
    .filter((n) => Number.isFinite(n));
}

function isNumberAllowed(num, allowedList) {
  return allowedList.some((allowed) => {
    if (Number.isInteger(allowed) && Number.isInteger(num)) {
      return num === allowed;
    }
    // Toleransi pembulatan wajar untuk angka desimal (mis. 26.4 -> 26 atau 26.4)
    return Math.abs(num - allowed) <= 0.5;
  });
}

function stripJsonFences(raw) {
  if (typeof raw !== "string") return raw;
  const trimmed = raw.trim();
  const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match ? match[1].trim() : trimmed;
}

/**
 * Memvalidasi output JSON narasi terhadap schema, angka di facts, fact_refs, dan frasa terlarang.
 */
export function validateSummary(rawOutput, facts) {
  const errors = [];
  let parsed = null;

  if (typeof rawOutput === "string") {
    try {
      parsed = JSON.parse(stripJsonFences(rawOutput));
    } catch {
      return { valid: false, errors: ["Output bukan JSON valid"], parsed: null };
    }
  } else if (rawOutput && typeof rawOutput === "object") {
    parsed = rawOutput;
  } else {
    return { valid: false, errors: ["Output kosong atau tipe tidak valid"], parsed: null };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { valid: false, errors: ["Root JSON harus berupa objek"], parsed: null };
  }

  if (typeof parsed.headline !== "string" || !parsed.headline.trim()) {
    errors.push("headline wajib berupa string non-kosong");
  } else if (parsed.headline.trim().length > 80) {
    errors.push(`headline melebihi 80 karakter (${parsed.headline.trim().length})`);
  }

  if (typeof parsed.ringkasan !== "string" || !parsed.ringkasan.trim()) {
    errors.push("ringkasan wajib berupa string non-kosong");
  } else if (parsed.ringkasan.trim().length > 400) {
    errors.push(`ringkasan melebihi 400 karakter (${parsed.ringkasan.trim().length})`);
  }

  if (!Array.isArray(parsed.sorotan) || parsed.sorotan.length !== 3) {
    errors.push("sorotan harus berisi tepat 3 item");
  } else {
    parsed.sorotan.forEach((item, idx) => {
      if (!item || typeof item !== "object") {
        errors.push(`sorotan[${idx}] harus berupa objek`);
        return;
      }
      if (typeof item.teks !== "string" || !item.teks.trim()) {
        errors.push(`sorotan[${idx}].teks wajib berupa string non-kosong`);
      }
      if (!Array.isArray(item.fact_refs) || item.fact_refs.length === 0) {
        errors.push(`sorotan[${idx}].fact_refs wajib berisi minimal 1 referensi`);
      } else {
        for (const ref of item.fact_refs) {
          const val = resolveFactPath(facts, ref);
          if (val === undefined || val === null) {
            errors.push(`fact_ref tidak valid atau bernilai null: "${ref}"`);
          }
        }
      }
    });
  }

  if (typeof parsed.catatan !== "string" || !parsed.catatan.trim()) {
    errors.push("catatan disclaimer wajib diisi");
  }

  const allTexts = [
    parsed.headline || "",
    parsed.ringkasan || "",
    ...(Array.isArray(parsed.sorotan) ? parsed.sorotan.map((s) => s?.teks || "") : []),
    parsed.catatan || "",
  ];
  const combinedLower = allTexts.join(" ").toLowerCase();

  for (const phrase of FORBIDDEN_PHRASES) {
    if (combinedLower.includes(phrase.toLowerCase())) {
      errors.push(`Mengandung frasa terlarang: "${phrase}"`);
    }
  }

  const allowedNumbers = collectAllowedNumbers(facts);
  for (const text of allTexts) {
    const nums = extractNumbersFromText(text);
    for (const n of nums) {
      if (!isNumberAllowed(n, allowedNumbers)) {
        errors.push(`Angka "${n}" tidak ditemukan di facts`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    parsed: errors.length === 0 ? parsed : null,
  };
}
