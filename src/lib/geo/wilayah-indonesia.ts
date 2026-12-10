import type { GeocodePlaceSuggestion } from "@/types/formation";
import kabkota514 from "./kabkota-514.json";

export interface ProvinsiEntry {
  name: string;
  lat: number;
  lng: number;
  aliases: string[];
}

export interface KabKotaEntry {
  name: string;
  provinsi: string;
  type: "kota" | "kab";
  lat: number;
  lng: number;
  aliases: string[];
}

export interface MinistryHqEntry {
  keywords: string[];
  label: string;
  kabkota: string;
  provinsi: string;
  lat: number;
  lng: number;
}

export const PROVINSI_INDONESIA: ProvinsiEntry[] = [
  { name: "Aceh", lat: 4.6951, lng: 96.7494, aliases: ["nad", "nanggroe aceh darussalam", "provinsi aceh", "prov. aceh", "polda aceh"] },
  { name: "Sumatera Utara", lat: 2.1154, lng: 99.5451, aliases: ["sumut", "sumatra utara", "prov. sumatera utara", "polda sumut"] },
  { name: "Sumatera Barat", lat: -0.7399, lng: 100.8, aliases: ["sumbar", "sumatra barat", "prov. sumatera barat", "polda sumbar"] },
  { name: "Riau", lat: 0.2933, lng: 101.7068, aliases: ["provinsi riau", "prov. riau", "polda riau"] },
  { name: "Kepulauan Riau", lat: 0.9186, lng: 104.4584, aliases: ["kepri", "kep. riau", "prov. kepulauan riau", "polda kepri"] },
  { name: "Jambi", lat: -1.6101, lng: 103.6131, aliases: ["provinsi jambi", "prov. jambi", "polda jambi"] },
  { name: "Sumatera Selatan", lat: -3.3194, lng: 103.9144, aliases: ["sumsel", "sumatra selatan", "prov. sumatera selatan", "polda sumsel"] },
  { name: "Kepulauan Bangka Belitung", lat: -2.7411, lng: 106.4406, aliases: ["babel", "bangka belitung", "kep. bangka belitung", "polda babel"] },
  { name: "Bengkulu", lat: -3.5778, lng: 102.3464, aliases: ["provinsi bengkulu", "prov. bengkulu", "polda bengkulu"] },
  { name: "Lampung", lat: -4.5586, lng: 105.4068, aliases: ["provinsi lampung", "prov. lampung", "polda lampung"] },
  { name: "DKI Jakarta", lat: -6.2088, lng: 106.8456, aliases: ["jakarta", "prov. dki jakarta", "daerah khusus ibukota jakarta", "daerah khusus jakarta", "dkj", "polda metro jaya"] },
  { name: "Banten", lat: -6.4058, lng: 106.064, aliases: ["provinsi banten", "prov. banten", "polda banten"] },
  { name: "Jawa Barat", lat: -6.9175, lng: 107.6191, aliases: ["jabar", "provinsi jawa barat", "prov. jawa barat", "polda jabar"] },
  { name: "Jawa Tengah", lat: -7.151, lng: 110.1403, aliases: ["jateng", "provinsi jawa tengah", "prov. jawa tengah", "polda jateng"] },
  { name: "DI Yogyakarta", lat: -7.7956, lng: 110.3695, aliases: ["diy", "d.i. yogyakarta", "prov. di yogyakarta", "daerah istimewa yogyakarta", "jogja", "jogjakarta", "polda diy"] },
  { name: "Jawa Timur", lat: -7.5361, lng: 112.2384, aliases: ["jatim", "provinsi jawa timur", "prov. jawa timur", "polda jatim"] },
  { name: "Bali", lat: -8.4095, lng: 115.1889, aliases: ["provinsi bali", "prov. bali", "polda bali"] },
  { name: "Nusa Tenggara Barat", lat: -8.6529, lng: 117.3616, aliases: ["ntb", "prov. ntb", "polda ntb"] },
  { name: "Nusa Tenggara Timur", lat: -8.6574, lng: 121.0794, aliases: ["ntt", "prov. ntt", "polda ntt"] },
  { name: "Kalimantan Barat", lat: -0.2788, lng: 111.4753, aliases: ["kalbar", "polda kalbar"] },
  { name: "Kalimantan Tengah", lat: -1.6815, lng: 113.3824, aliases: ["kalteng", "polda kalteng"] },
  { name: "Kalimantan Selatan", lat: -3.0926, lng: 115.2838, aliases: ["kalsel", "polda kalsel"] },
  { name: "Kalimantan Timur", lat: 0.5387, lng: 116.4194, aliases: ["kaltim", "polda kaltim"] },
  { name: "Kalimantan Utara", lat: 3.0731, lng: 116.0414, aliases: ["kaltara", "polda kaltara"] },
  { name: "Sulawesi Utara", lat: 0.6247, lng: 123.975, aliases: ["sulut", "polda sulut"] },
  { name: "Gorontalo", lat: 0.6999, lng: 122.4467, aliases: ["provinsi gorontalo", "prov. gorontalo", "polda gorontalo"] },
  { name: "Sulawesi Tengah", lat: -1.43, lng: 121.4456, aliases: ["sulteng", "polda sulteng"] },
  { name: "Sulawesi Barat", lat: -2.8441, lng: 119.2321, aliases: ["sulbar", "polda sulbar"] },
  { name: "Sulawesi Selatan", lat: -3.6688, lng: 119.9741, aliases: ["sulsel", "polda sulsel"] },
  { name: "Sulawesi Tenggara", lat: -4.1449, lng: 122.1746, aliases: ["sultra", "polda sultra"] },
  { name: "Maluku", lat: -3.2385, lng: 130.1453, aliases: ["provinsi maluku", "prov. maluku", "polda maluku"] },
  { name: "Maluku Utara", lat: 1.571, lng: 127.8088, aliases: ["malut", "polda malut"] },
  { name: "Papua Barat Daya", lat: -0.8762, lng: 131.2558, aliases: ["provinsi papua barat daya", "polda papua barat daya"] },
  { name: "Papua Barat", lat: -1.3361, lng: 133.1747, aliases: ["provinsi papua barat", "polda papua barat"] },
  { name: "Papua Tengah", lat: -3.3688, lng: 135.496, aliases: ["provinsi papua tengah", "polda papua tengah"] },
  { name: "Papua Pegunungan", lat: -4.0837, lng: 138.9472, aliases: ["provinsi papua pegunungan", "polda papua pegunungan"] },
  { name: "Papua Selatan", lat: -8.4932, lng: 140.4018, aliases: ["provinsi papua selatan", "polda papua selatan"] },
  { name: "Papua", lat: -2.5916, lng: 140.669, aliases: ["provinsi papua", "polda papua"] },
];

export const KABKOTA_INDONESIA: KabKotaEntry[] = kabkota514 as KabKotaEntry[];

export const CENTRAL_MINISTRY_HQS: MinistryHqEntry[] = [
  { keywords: ["kementerian keuangan", "kemenkeu", "bea dan cukai"], label: "Kantor Pusat Kementerian Keuangan, Jakarta Pusat", kabkota: "Kota Jakarta Pusat", provinsi: "DKI Jakarta", lat: -6.1714, lng: 106.8376 },
  { keywords: ["kementerian kesehatan", "kemenkes"], label: "Kantor Pusat Kementerian Kesehatan, Jakarta Selatan", kabkota: "Kota Jakarta Selatan", provinsi: "DKI Jakarta", lat: -6.2323, lng: 106.8327 },
  { keywords: ["kementerian hukum", "kemenkumham", "imigrasi dan pemasyarakatan"], label: "Kantor Pusat Kemenkum / Kemenimipas, Jakarta Selatan", kabkota: "Kota Jakarta Selatan", provinsi: "DKI Jakarta", lat: -6.2216, lng: 106.8331 },
  { keywords: ["kementerian pendidikan", "kemendikbud", "kemendikdasmen", "pendidikan tinggi, sains"], label: "Kompleks Kementerian Pendidikan, Senayan, Jakarta Pusat", kabkota: "Kota Jakarta Pusat", provinsi: "DKI Jakarta", lat: -6.2248, lng: 106.8017 },
  { keywords: ["kementerian kehutanan", "lingkungan hidup"], label: "Gedung Manggala Wanabakti (Kementerian Kehutanan), Jakarta Pusat", kabkota: "Kota Jakarta Pusat", provinsi: "DKI Jakarta", lat: -6.2066, lng: 106.7989 },
  { keywords: ["kementerian agama"], label: "Kantor Pusat Kementerian Agama, Jakarta Pusat", kabkota: "Kota Jakarta Pusat", provinsi: "DKI Jakarta", lat: -6.1707, lng: 106.8342 },
  { keywords: ["kementerian pertanian"], label: "Kantor Pusat Kementerian Pertanian, Jakarta Selatan", kabkota: "Kota Jakarta Selatan", provinsi: "DKI Jakarta", lat: -6.2923, lng: 106.8213 },
  { keywords: ["kementerian kelautan dan perikanan"], label: "Kantor Pusat Kementerian Kelautan dan Perikanan, Jakarta Pusat", kabkota: "Kota Jakarta Pusat", provinsi: "DKI Jakarta", lat: -6.1795, lng: 106.8348 },
  { keywords: ["badan gizi nasional"], label: "Kantor Pusat Badan Gizi Nasional, Jakarta Pusat", kabkota: "Kota Jakarta Pusat", provinsi: "DKI Jakarta", lat: -6.1838, lng: 106.8295 },
  { keywords: ["kementerian koperasi"], label: "Kantor Pusat Kementerian Koperasi, Jakarta Selatan", kabkota: "Kota Jakarta Selatan", provinsi: "DKI Jakarta", lat: -6.2255, lng: 106.8323 },
  { keywords: ["kementerian sosial"], label: "Kantor Pusat Kementerian Sosial, Jakarta Pusat", kabkota: "Kota Jakarta Pusat", provinsi: "DKI Jakarta", lat: -6.1999, lng: 106.8517 },
  { keywords: ["kepolisian negara", "lemdiklat polri", "mabes polri"], label: "Mabes Polri / Lemdiklat Polri, Jakarta Selatan", kabkota: "Kota Jakarta Selatan", provinsi: "DKI Jakarta", lat: -6.2398, lng: 106.8018 },
  { keywords: ["badan intelijen negara"], label: "Kantor Pusat Badan Intelijen Negara, Jakarta Selatan", kabkota: "Kota Jakarta Selatan", provinsi: "DKI Jakarta", lat: -6.2655, lng: 106.8471 },
  { keywords: ["kependudukan", "bkkbn"], label: "Kantor Pusat Kemendukbangga / BKKBN, Jakarta Timur", kabkota: "Kota Jakarta Timur", provinsi: "DKI Jakarta", lat: -6.2498, lng: 106.8781 },
  { keywords: ["kementerian luar negeri"], label: "Kantor Pusat Kementerian Luar Negeri, Jakarta Pusat", kabkota: "Kota Jakarta Pusat", provinsi: "DKI Jakarta", lat: -6.1743, lng: 106.8327 },
  { keywords: ["pengawasan keuangan dan pembangunan", "bpkp"], label: "Kantor Pusat BPKP, Jakarta Timur", kabkota: "Kota Jakarta Timur", provinsi: "DKI Jakarta", lat: -6.1951, lng: 106.8703 },
  { keywords: ["badan kepegawaian negara", "bkn"], label: "Kantor Pusat BKN, Jakarta Timur", kabkota: "Kota Jakarta Timur", provinsi: "DKI Jakarta", lat: -6.2564, lng: 106.8669 },
  { keywords: ["badan pusat statistik", "bps"], label: "Kantor Pusat BPS, Jakarta Pusat", kabkota: "Kota Jakarta Pusat", provinsi: "DKI Jakarta", lat: -6.1645, lng: 106.8371 },
  { keywords: ["kejaksaan"], label: "Kejaksaan Agung RI, Jakarta Selatan", kabkota: "Kota Jakarta Selatan", provinsi: "DKI Jakarta", lat: -6.2422, lng: 106.7988 },
  { keywords: ["kementerian komunikasi", "kominfo", "komdigi"], label: "Kantor Pusat Kementerian Komdigi, Jakarta Pusat", kabkota: "Kota Jakarta Pusat", provinsi: "DKI Jakarta", lat: -6.1759, lng: 106.8226 },
  { keywords: ["otorita ibu kota nusantara", "oikn"], label: "Otorita Ibu Kota Nusantara (IKN), Kalimantan Timur", kabkota: "Kab. Penajam Paser Utara", provinsi: "Kalimantan Timur", lat: -0.9633, lng: 116.7094 },
  { keywords: ["badan riset dan inovasi", "brin"], label: "Kantor Pusat BRIN, Jakarta Pusat", kabkota: "Kota Jakarta Pusat", provinsi: "DKI Jakarta", lat: -6.1859, lng: 106.8235 },
  { keywords: ["bmkg", "meteorologi"], label: "Kantor Pusat BMKG, Jakarta Pusat", kabkota: "Kota Jakarta Pusat", provinsi: "DKI Jakarta", lat: -6.1558, lng: 106.8414 },
  { keywords: ["kementerian pekerjaan umum", "pupr"], label: "Kantor Pusat Kementerian PUPR, Jakarta Selatan", kabkota: "Kota Jakarta Selatan", provinsi: "DKI Jakarta", lat: -6.2356, lng: 106.7998 },
  { keywords: ["kementerian agraria", "atr/bpn", "bpn"], label: "Kantor Pusat Kementerian ATR/BPN, Jakarta Selatan", kabkota: "Kota Jakarta Selatan", provinsi: "DKI Jakarta", lat: -6.2392, lng: 106.8013 },
  { keywords: ["kementerian perhubungan", "kemenhub"], label: "Kantor Pusat Kementerian Perhubungan, Jakarta Pusat", kabkota: "Kota Jakarta Pusat", provinsi: "DKI Jakarta", lat: -6.1763, lng: 106.8229 },
  { keywords: ["mahkamah agung"], label: "Mahkamah Agung RI, Jakarta Pusat", kabkota: "Kota Jakarta Pusat", provinsi: "DKI Jakarta", lat: -6.1704, lng: 106.8245 },
];

/**
 * Instant local search over Indonesia's 514 cities/regencies and 38 provinces.
 */
export function searchIndonesianPlaces(
  query: string,
  limit = 8
): GeocodePlaceSuggestion[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  const scored: Array<{ score: number; item: GeocodePlaceSuggestion }> = [];

  for (const kab of KABKOTA_INDONESIA) {
    const nameLower = kab.name.toLowerCase();
    const provLower = kab.provinsi.toLowerCase();
    let score = 0;
    if (nameLower === q || kab.aliases.some((a) => a === q)) {
      score = 100;
    } else if (
      nameLower.startsWith(q) ||
      kab.aliases.some((a) => a.startsWith(q))
    ) {
      score = 85;
    } else if (
      nameLower.includes(q) ||
      kab.aliases.some((a) => a.includes(q))
    ) {
      score = 70;
    } else if (provLower.includes(q)) {
      score = 40;
    }

    if (score > 0) {
      scored.push({
        score,
        item: {
          label: kab.name,
          subtitle: kab.provinsi,
          lat: kab.lat,
          lng: kab.lng,
          type: "kabkota",
        },
      });
    }
  }

  for (const prov of PROVINSI_INDONESIA) {
    const nameLower = prov.name.toLowerCase();
    let score = 0;
    if (nameLower === q || prov.aliases.some((a) => a === q)) {
      score = 90;
    } else if (
      nameLower.startsWith(q) ||
      prov.aliases.some((a) => a.startsWith(q))
    ) {
      score = 75;
    } else if (
      nameLower.includes(q) ||
      prov.aliases.some((a) => a.includes(q))
    ) {
      score = 55;
    }

    if (score > 0) {
      scored.push({
        score,
        item: {
          label: `Provinsi ${prov.name}`,
          subtitle: "Indonesia",
          lat: prov.lat,
          lng: prov.lng,
          type: "provinsi",
        },
      });
    }
  }

  scored.sort(
    (a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label)
  );
  return scored.slice(0, limit).map((s) => s.item);
}
