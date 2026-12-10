export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS formations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  formasi_id TEXT UNIQUE NOT NULL,
  event_id TEXT,
  nama_event TEXT,
  tahun INTEGER NOT NULL DEFAULT 2026,
  jenis_pengadaan TEXT NOT NULL,
  instansi_id TEXT,
  ins_nm TEXT NOT NULL,
  instansi_kategori TEXT NOT NULL DEFAULT 'daerah',
  jabatan_nm TEXT NOT NULL,
  jenis_formasi_nm TEXT NOT NULL DEFAULT 'UMUM',
  lokasi_nm TEXT NOT NULL,
  pendidikan_json TEXT NOT NULL DEFAULT '[]',
  pendidikan_text TEXT NOT NULL DEFAULT '',
  jenjang_json TEXT NOT NULL DEFAULT '[]',
  group_pendidikan TEXT,
  jumlah_formasi INTEGER NOT NULL DEFAULT 1,
  jumlah_pelamar INTEGER,
  rasio_persaingan REAL,
  tingkat_persaingan TEXT NOT NULL DEFAULT 'belum_tersedia',
  gaji_min INTEGER,
  gaji_max INTEGER,
  usia_min INTEGER,
  usia_max INTEGER,
  is_butuh_str INTEGER NOT NULL DEFAULT 0,
  disable_allowed INTEGER NOT NULL DEFAULT 0,
  persyaratan_json TEXT NOT NULL DEFAULT '[]',
  deskripsi_jabatan TEXT,
  sscasn_url TEXT NOT NULL DEFAULT 'https://sscasn.bkn.go.id/daftar-formasi/',
  lat REAL,
  lng REAL,
  geo_precision TEXT NOT NULL DEFAULT 'unresolved',
  geo_label TEXT,
  provinsi_nm TEXT,
  kabkota_nm TEXT,
  source_type TEXT NOT NULL DEFAULT 'seed',
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_formations_jenis_pengadaan ON formations(jenis_pengadaan);
CREATE INDEX IF NOT EXISTS idx_formations_jenis_formasi ON formations(jenis_formasi_nm);
CREATE INDEX IF NOT EXISTS idx_formations_instansi_kat ON formations(instansi_kategori);
CREATE INDEX IF NOT EXISTS idx_formations_geo_precision ON formations(geo_precision);
CREATE INDEX IF NOT EXISTS idx_formations_persaingan ON formations(tingkat_persaingan, rasio_persaingan);
CREATE INDEX IF NOT EXISTS idx_formations_gaji ON formations(gaji_max, gaji_min);
CREATE INDEX IF NOT EXISTS idx_formations_prov_kab ON formations(provinsi_nm, kabkota_nm);
CREATE INDEX IF NOT EXISTS idx_formations_coords ON formations(lat, lng);

CREATE VIRTUAL TABLE IF NOT EXISTS formations_geo USING rtree(
  id, min_lat, max_lat, min_lng, max_lng
);

CREATE VIRTUAL TABLE IF NOT EXISTS formations_fts USING fts5(
  jabatan_nm,
  ins_nm,
  lokasi_nm,
  pendidikan_text,
  kabkota_nm,
  provinsi_nm,
  content='formations',
  content_rowid='id',
  tokenize='unicode61 remove_diacritics 2'
);

CREATE TRIGGER IF NOT EXISTS formations_geo_ai AFTER INSERT ON formations
WHEN NEW.lat IS NOT NULL AND NEW.lng IS NOT NULL AND NEW.geo_precision != 'national'
BEGIN
  INSERT INTO formations_geo(id, min_lat, max_lat, min_lng, max_lng)
  VALUES (NEW.id, NEW.lat, NEW.lat, NEW.lng, NEW.lng);
END;

CREATE TRIGGER IF NOT EXISTS formations_geo_ad AFTER DELETE ON formations
BEGIN
  DELETE FROM formations_geo WHERE id = OLD.id;
END;

CREATE TRIGGER IF NOT EXISTS formations_geo_au AFTER UPDATE ON formations
BEGIN
  DELETE FROM formations_geo WHERE id = OLD.id;
  INSERT INTO formations_geo(id, min_lat, max_lat, min_lng, max_lng)
  SELECT NEW.id, NEW.lat, NEW.lat, NEW.lng, NEW.lng
  WHERE NEW.lat IS NOT NULL AND NEW.lng IS NOT NULL AND NEW.geo_precision != 'national';
END;

CREATE TRIGGER IF NOT EXISTS formations_fts_ai AFTER INSERT ON formations BEGIN
  INSERT INTO formations_fts(rowid, jabatan_nm, ins_nm, lokasi_nm, pendidikan_text, kabkota_nm, provinsi_nm)
  VALUES (
    NEW.id,
    NEW.jabatan_nm,
    NEW.ins_nm,
    NEW.lokasi_nm,
    NEW.pendidikan_text,
    COALESCE(NEW.kabkota_nm, ''),
    COALESCE(NEW.provinsi_nm, '')
  );
END;

CREATE TRIGGER IF NOT EXISTS formations_fts_ad AFTER DELETE ON formations BEGIN
  INSERT INTO formations_fts(formations_fts, rowid, jabatan_nm, ins_nm, lokasi_nm, pendidikan_text, kabkota_nm, provinsi_nm)
  VALUES (
    'delete',
    OLD.id,
    OLD.jabatan_nm,
    OLD.ins_nm,
    OLD.lokasi_nm,
    OLD.pendidikan_text,
    COALESCE(OLD.kabkota_nm, ''),
    COALESCE(OLD.provinsi_nm, '')
  );
END;

CREATE TRIGGER IF NOT EXISTS formations_fts_au AFTER UPDATE ON formations BEGIN
  INSERT INTO formations_fts(formations_fts, rowid, jabatan_nm, ins_nm, lokasi_nm, pendidikan_text, kabkota_nm, provinsi_nm)
  VALUES (
    'delete',
    OLD.id,
    OLD.jabatan_nm,
    OLD.ins_nm,
    OLD.lokasi_nm,
    OLD.pendidikan_text,
    COALESCE(OLD.kabkota_nm, ''),
    COALESCE(OLD.provinsi_nm, '')
  );
  INSERT INTO formations_fts(rowid, jabatan_nm, ins_nm, lokasi_nm, pendidikan_text, kabkota_nm, provinsi_nm)
  VALUES (
    NEW.id,
    NEW.jabatan_nm,
    NEW.ins_nm,
    NEW.lokasi_nm,
    NEW.pendidikan_text,
    COALESCE(NEW.kabkota_nm, ''),
    COALESCE(NEW.provinsi_nm, '')
  );
END;

CREATE TABLE IF NOT EXISTS geocode_cache (
  query_key TEXT PRIMARY KEY,
  lat REAL,
  lng REAL,
  geo_precision TEXT NOT NULL,
  display_name TEXT,
  provider TEXT NOT NULL,
  cached_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sync_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_type TEXT NOT NULL,
  status TEXT NOT NULL,
  total_fetched INTEGER NOT NULL DEFAULT 0,
  total_upserted INTEGER NOT NULL DEFAULT 0,
  geocoded_exact INTEGER NOT NULL DEFAULT 0,
  geocoded_fallback INTEGER NOT NULL DEFAULT 0,
  started_at TEXT NOT NULL,
  finished_at TEXT,
  notes TEXT
);
`;

export const MIGRATION_COLUMNS: Array<{ name: string; definition: string }> = [
  { name: "event_id", definition: "TEXT" },
  { name: "nama_event", definition: "TEXT" },
  { name: "group_pendidikan", definition: "TEXT" },
  { name: "usia_min", definition: "INTEGER" },
  { name: "usia_max", definition: "INTEGER" },
  { name: "is_butuh_str", definition: "INTEGER NOT NULL DEFAULT 0" },
];
