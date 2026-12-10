import type { InstansiKategori } from "@/types/formation";
import {
  CENTRAL_MINISTRY_HQS,
  KABKOTA_INDONESIA,
  PROVINSI_INDONESIA,
  type KabKotaEntry,
  type MinistryHqEntry,
  type ProvinsiEntry,
} from "./wilayah-indonesia";
import {
  INDONESIA_LANDMARKS,
  type LandmarkEntry,
} from "./landmarks-indonesia";

export interface ParsedLocation {
  isNational: boolean;
  instansiKategori: InstansiKategori;
  specificUnit: string | null;
  matchedLandmark: LandmarkEntry | null;
  matchedKabKota: KabKotaEntry | null;
  matchedProvinsi: ProvinsiEntry | null;
  matchedMinistryHq: MinistryHqEntry | null;
  isCentralHq: boolean;
  normalizedQueryKey: string;
}

const NATIONAL_PATTERNS: RegExp[] = [
  /seluruh\s+(wilayah\s+)?indonesia/i,
  /penempatan\s+nasional/i,
  /seluruh\s+(satuan\s+kerja|unit\s+pelaksana|kantor\s+wilayah|unit\s+kerja)/i,
  /kantor\s+pusat\s+dan\s+seluruh/i,
  /tersebar\s+di\s+seluruh/i,
  /^upt\s+imigrasi\s+dan\s+pemasyarakatan\s+\d+/i,
  /^kantor\s+wilayah\s+imigrasi\s+dan\s+pemasyarakatan\s+\d+/i,
  /^sekolah\s+nasional\s+terintegrasi\s+regional/i,
  /\bnasional\b/i,
];

const CENTRAL_HQ_PATTERNS: RegExp[] = [
  /sekretariat\s+jenderal/i,
  /sekretariat\s+kementerian/i,
  /direktorat\s+jenderal/i,
  /inspektorat\s+(jenderal|utama)/i,
  /kantor\s+pusat/i,
  /unit\s+pusat/i,
  /unit\s+utama/i,
  /sekretariat\s+utama/i,
  /deputi\s+bidang/i,
  /biro\s+(hukum|umum|keuangan|perencanaan|sdm|organisasi)/i,
  /pusat\s+data\s+dan/i,
];

const SPECIFIC_UNIT_PATTERNS: RegExp[] = [
  /\b(rsud|rsup|rsu|rsj|rumah\s+sakit|puskesmas|uptd|upt|klinik|labkesda)\b/i,
  /\b(kpp\s+pratama|kpp\s+madya|kppn|kpbc|bea\s+dan\s+cukai|kantor\s+pertanahan|kantor\s+imigrasi|rutan|lapas|bapas|kejaksaan\s+negeri|pengadilan\s+negeri|pengadilan\s+agama)\b/i,
  /\b(balai\s+besar|balai\s+taman\s+nasional|balai\s+konservasi|balai\s+pelaksana|balai\s+karantina|stasiun\s+meteorologi|stasiun\s+klimatologi|pelabuhan|bandar\s+udara)\b/i,
  /\b(sman|smkn|smpn|sdn|sma\s+unggul|universitas|institut|politeknik|poltekkes|uin|iain)\b/i,
  /\b(dinas\s+[a-z]|badan\s+kepegawaian|badan\s+pendapatan|badan\s+perencanaan|inspektorat\s+(daerah|kabupaten|kota|provinsi)|satuan\s+polisi\s+pamong)\b/i,
];

// ===== Pre-indexed O(1) lookup maps for fast 30k+ row geocoding =====

const PROV_BY_NAME = new Map<string, ProvinsiEntry>();
const PROV_ALIAS_MAP = new Map<string, ProvinsiEntry>();
const KAB_EXPLICIT_MAP = new Map<string, KabKotaEntry>(); // "kab bandung", "kota bandung"
const KAB_PLAIN_MAP = new Map<string, KabKotaEntry>(); // "bandung", "surabaya", "flores timur"

function normalizeSpaces(str: string): string {
  return str
    .toLowerCase()
    .replace(/[\t\r\n]+/g, " ")
    .replace(/[.,()'"/\\|–—-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Initialize maps once at module load
for (const prov of PROVINSI_INDONESIA) {
  PROV_BY_NAME.set(prov.name, prov);
  PROV_ALIAS_MAP.set(normalizeSpaces(prov.name), prov);
  for (const alias of prov.aliases) {
    PROV_ALIAS_MAP.set(normalizeSpaces(alias), prov);
  }
}

for (const entry of KABKOTA_INDONESIA) {
  const base = normalizeSpaces(entry.name.replace(/^(kota|kab\.)\s+/i, ""));
  if (entry.type === "kab") {
    KAB_EXPLICIT_MAP.set(`kab ${base}`, entry);
    KAB_EXPLICIT_MAP.set(`kabupaten ${base}`, entry);
  } else {
    KAB_EXPLICIT_MAP.set(`kota ${base}`, entry);
    KAB_EXPLICIT_MAP.set(`kota adm ${base}`, entry);
  }
  // For plain names without prefix, prefer Kota over Kab when both share a name (e.g. "Bandung" -> Kota Bandung)
  if (!KAB_PLAIN_MAP.has(base) || entry.type === "kota") {
    KAB_PLAIN_MAP.set(base, entry);
  }
  for (const alias of entry.aliases) {
    const clean = normalizeSpaces(alias);
    if (!clean || clean.length < 3) continue;
    if (
      clean.startsWith("kab ") ||
      clean.startsWith("kabupaten ") ||
      clean.startsWith("kota ")
    ) {
      KAB_EXPLICIT_MAP.set(clean, entry);
    } else if (!KAB_PLAIN_MAP.has(clean) || entry.type === "kota") {
      KAB_PLAIN_MAP.set(clean, entry);
    }
  }
}

// Ambiguous short words that shouldn't trigger false plain-name matches in generic sentences
const AMBIGUOUS_PLAIN_KEYS = new Set([
  "batu",
  "metro",
  "baru",
  "lima",
  "barat",
  "timur",
  "utara",
  "selatan",
  "tengah",
  "kota",
  "serang",
  "tulang",
  "pasir",
  "pulau",
  "muara",
]);

export function detectInstansiKategori(insNm: string): InstansiKategori {
  const lower = insNm.toLowerCase();
  if (
    lower.includes("pemerintah kab") ||
    lower.includes("pemerintah kota") ||
    lower.includes("pemerintah provinsi") ||
    lower.includes("pemprov") ||
    lower.includes("pemkab") ||
    lower.includes("pemkot")
  ) {
    return "daerah";
  }
  return "pusat";
}

function matchKabKotaFast(text: string): KabKotaEntry | null {
  const clean = normalizeSpaces(text);
  if (!clean) return null;
  const words = clean.split(" ");

  // Pass 1: Explicit "kab / kabupaten / kota + 1..4 words" (longest wins)
  let bestExplicit: { entry: KabKotaEntry; len: number } | null = null;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (w !== "kab" && w !== "kabupaten" && w !== "kota") continue;
    for (let span = Math.min(5, words.length - i); span >= 2; span--) {
      const phrase = words.slice(i, i + span).join(" ");
      const hit = KAB_EXPLICIT_MAP.get(phrase);
      if (hit && (!bestExplicit || phrase.length > bestExplicit.len)) {
        bestExplicit = { entry: hit, len: phrase.length };
        break;
      }
    }
  }
  if (bestExplicit) return bestExplicit.entry;

  // Pass 2: Plain regency/city n-gram match (1..4 words, longest wins, skipping ambiguous words)
  let bestPlain: { entry: KabKotaEntry; len: number } | null = null;
  for (let i = 0; i < words.length; i++) {
    for (let span = Math.min(4, words.length - i); span >= 1; span--) {
      const phrase = words.slice(i, i + span).join(" ");
      if (phrase.length < 4 || (span === 1 && AMBIGUOUS_PLAIN_KEYS.has(phrase))) {
        continue;
      }
      const hit = KAB_PLAIN_MAP.get(phrase);
      if (hit && (!bestPlain || phrase.length > bestPlain.len)) {
        bestPlain = { entry: hit, len: phrase.length };
        break;
      }
    }
  }

  return bestPlain?.entry ?? null;
}

function matchProvinsiFast(text: string): ProvinsiEntry | null {
  const clean = normalizeSpaces(text);
  if (!clean) return null;
  const words = clean.split(" ");
  let best: { entry: ProvinsiEntry; len: number } | null = null;

  for (let i = 0; i < words.length; i++) {
    for (let span = Math.min(4, words.length - i); span >= 1; span--) {
      const phrase = words.slice(i, i + span).join(" ");
      if (phrase.length < 3) continue;
      const hit = PROV_ALIAS_MAP.get(phrase);
      if (hit && (!best || phrase.length > best.len)) {
        best = { entry: hit, len: phrase.length };
        break;
      }
    }
  }
  return best?.entry ?? null;
}

function matchLandmarkFast(lokasiNm: string): LandmarkEntry | null {
  const lower = lokasiNm.toLowerCase();
  for (const lm of INDONESIA_LANDMARKS) {
    for (const kw of lm.keywords) {
      if (lower.includes(kw)) {
        return lm;
      }
    }
  }
  return null;
}

function matchMinistryHq(insNm: string): MinistryHqEntry | null {
  const lower = insNm.toLowerCase();
  for (const hq of CENTRAL_MINISTRY_HQS) {
    if (hq.keywords.some((kw) => lower.includes(kw))) {
      return hq;
    }
  }
  return null;
}

function extractSpecificUnit(lokasiNm: string): string | null {
  const segments = lokasiNm
    .split(/\s*(?:\||–|—|\/|>)\s*/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s.length > 2);

  for (let i = segments.length - 1; i >= 0; i--) {
    const seg = segments[i];
    if (/^pemerintah\s+(kab|kota|provinsi)/i.test(seg)) continue;
    if (SPECIFIC_UNIT_PATTERNS.some((p) => p.test(seg))) {
      return seg;
    }
  }

  return null;
}

/**
 * Fast, deterministic parser for real SSCASN 2024–2026 instansi + lokasi_formasi strings.
 */
export function parseSscasnLocation(
  insNm: string,
  lokasiNm: string
): ParsedLocation {
  const instansiKategori = detectInstansiKategori(insNm);
  const cleanLokasi = lokasiNm.replace(/[\t\r\n]+/g, " ").trim();

  // Explicitly detect nationwide/regional-unspecified placements first
  const isNational =
    NATIONAL_PATTERNS.some((pattern) => pattern.test(cleanLokasi)) &&
    !matchKabKotaFast(cleanLokasi);

  // Check curated PTN/UIN/RSUP/Taman Nasional landmarks first — highest accuracy!
  const matchedLandmark = isNational ? null : matchLandmarkFast(cleanLokasi);

  // Check explicit Kab/Kota in lokasiNm (most specific), then insNm (for Pemda)
  let matchedKabKota: KabKotaEntry | null = null;
  if (!isNational) {
    // Check leaf segments of lokasi first (e.g. "RSJ Bogor | RSUD Natuna" -> match Natuna, not Bogor!)
    const segments = cleanLokasi.split(/\s*\|\s*/).filter(Boolean);
    for (let i = segments.length - 1; i >= 0; i--) {
      const hit = matchKabKotaFast(segments[i]);
      if (hit) {
        matchedKabKota = hit;
        break;
      }
    }
    if (!matchedKabKota) {
      matchedKabKota = matchKabKotaFast(insNm);
    }
  }

  let matchedProvinsi: ProvinsiEntry | null = null;
  if (matchedKabKota) {
    matchedProvinsi = PROV_BY_NAME.get(matchedKabKota.provinsi) ?? null;
  } else if (matchedLandmark) {
    matchedProvinsi = PROV_BY_NAME.get(matchedLandmark.provinsi) ?? null;
  } else if (!isNational) {
    matchedProvinsi =
      matchProvinsiFast(cleanLokasi) ?? matchProvinsiFast(insNm);
  }

  const specificUnit = isNational ? null : extractSpecificUnit(cleanLokasi);
  const matchedMinistryHq =
    instansiKategori === "pusat" ? matchMinistryHq(insNm) : null;

  const isCentralHq =
    !isNational &&
    !matchedLandmark &&
    !matchedKabKota &&
    !matchedProvinsi &&
    instansiKategori === "pusat" &&
    (CENTRAL_HQ_PATTERNS.some((p) => p.test(cleanLokasi)) ||
      matchedMinistryHq != null);

  const normalizedQueryKey = [
    matchedLandmark?.label ?? specificUnit ?? "",
    matchedKabKota?.name ?? matchedLandmark?.kabkota ?? "",
    matchedProvinsi?.name ?? "",
    isNational
      ? "NATIONAL"
      : isCentralHq
        ? (matchedMinistryHq?.label ?? insNm)
        : "",
  ]
    .join("|")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

  return {
    isNational,
    instansiKategori,
    specificUnit,
    matchedLandmark,
    matchedKabKota,
    matchedProvinsi,
    matchedMinistryHq,
    isCentralHq,
    normalizedQueryKey,
  };
}
