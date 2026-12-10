export type GeoPrecision =
  | "exact_unit"
  | "regency_centroid"
  | "province_centroid"
  | "national"
  | "unresolved";

export type CompetitionTier =
  | "sepi"
  | "sedang"
  | "ketat"
  | "sangat_ketat"
  | "belum_tersedia";

export type InstansiKategori = "pusat" | "daerah";

export type SortOption =
  | "nearest"
  | "lowest_competition"
  | "highest_salary"
  | "most_slots";

export type SourceType = "sscasn_api" | "import_file" | "seed";

export interface EventSummary {
  event_id: string;
  nama_event: string;
  count: number;
  total_slots: number;
}

export interface FormationRecord {
  id?: number;
  formasi_id: string;
  event_id: string | null;
  nama_event: string | null;
  tahun: number;
  jenis_pengadaan: string;
  instansi_id: string | null;
  ins_nm: string;
  instansi_kategori: InstansiKategori;
  jabatan_nm: string;
  jenis_formasi_nm: string;
  lokasi_nm: string;
  pendidikan: string[];
  jenjang: string[];
  group_pendidikan: string | null;
  jumlah_formasi: number;
  jumlah_pelamar: number | null;
  rasio_persaingan: number | null;
  tingkat_persaingan: CompetitionTier;
  gaji_min: number | null;
  gaji_max: number | null;
  usia_min: number | null;
  usia_max: number | null;
  is_butuh_str: boolean;
  disable_allowed: boolean;
  persyaratan: string[];
  deskripsi_jabatan: string | null;
  sscasn_url: string;
  lat: number | null;
  lng: number | null;
  geo_precision: GeoPrecision;
  geo_label: string | null;
  provinsi_nm: string | null;
  kabkota_nm: string | null;
  source_type: SourceType;
  updated_at: string;
}

export interface FormationSummary extends FormationRecord {
  id: number;
  distance_km: number | null;
}

export interface FormationDetail extends FormationSummary {
  same_location_formations: Array<{
    id: number;
    formasi_id: string;
    jabatan_nm: string;
    jenis_pengadaan: string;
    jenis_formasi_nm: string;
    jumlah_formasi: number;
    rasio_persaingan: number | null;
    tingkat_persaingan: CompetitionTier;
    gaji_min: number | null;
    gaji_max: number | null;
  }>;
}

export interface SyncMetadata {
  source_type: string;
  status: string;
  total_upserted: number;
  geocoded_exact: number;
  geocoded_fallback: number;
  finished_at: string | null;
  notes: string | null;
}

export interface SearchFilters {
  eventId?: string;
  q?: string;
  jenjang?: string;
  pendidikan?: string;
  jenisPengadaan?: string;
  jenisFormasi?: string;
  instansiKategori?: InstansiKategori;
  insNm?: string;
  gajiMin?: number;
  persaingan?: CompetitionTier;
  disableOnly?: boolean;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  includeNational?: boolean;
  bbox?: [number, number, number, number]; // [west, south, east, north]
  sort?: SortOption;
  page?: number;
  limit?: number;
}

export interface PaginatedFormationsResponse {
  items: FormationSummary[];
  total: number;
  totalSlots: number;
  page: number;
  limit: number;
  totalPages: number;
  nationalCount: number;
  syncMeta: SyncMetadata | null;
}

export interface FormationGeoFeatureProperties {
  id: number;
  formasi_id: string;
  jabatan_nm: string;
  ins_nm: string;
  lokasi_nm: string;
  jenis_pengadaan: string;
  jenis_formasi_nm: string;
  jumlah_formasi: number;
  jumlah_pelamar: number | null;
  rasio_persaingan: number | null;
  tingkat_persaingan: CompetitionTier;
  gaji_min: number | null;
  gaji_max: number | null;
  geo_precision: GeoPrecision;
  geo_label: string | null;
  kabkota_nm: string | null;
  provinsi_nm: string | null;
  distance_km: number | null;
  /** Number of formations aggregated at this exact coordinate when > 1 */
  site_count?: number;
}

export interface FormationGeoJsonResponse {
  type: "FeatureCollection";
  features: Array<{
    type: "Feature";
    geometry: {
      type: "Point";
      coordinates: [number, number];
    };
    properties: FormationGeoFeatureProperties;
  }>;
  meta: {
    totalPoints: number;
    totalFormationsOnMap: number;
    nationalCount: number;
    aggregated: boolean;
  };
}

export interface FilterFacetsResponse {
  events: EventSummary[];
  defaultEventId: string | null;
  jenjang: string[];
  pendidikan: string[];
  jenisPengadaan: string[];
  jenisFormasi: string[];
  instansi: string[];
  provinsi: string[];
  totalFormations: number;
  totalSlots: number;
  syncMeta: SyncMetadata | null;
}

export interface GeocodePlaceSuggestion {
  label: string;
  subtitle: string;
  lat: number;
  lng: number;
  type: "kabkota" | "provinsi" | "osm";
}
