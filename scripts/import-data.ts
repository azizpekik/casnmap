import { openDatabase, getDefaultDatabasePath } from "../src/lib/db/connection";
import { importFormationsFromFile } from "../src/lib/ingestion/file-importer";

function getArgValue(name: string): string | undefined {
  const prefix = `--${name}=`;
  const direct = process.argv.find((arg) => arg.startsWith(prefix));
  if (direct) return direct.slice(prefix.length);
  const idx = process.argv.indexOf(`--${name}`);
  if (idx !== -1 && process.argv[idx + 1] && !process.argv[idx + 1].startsWith("--")) {
    return process.argv[idx + 1];
  }
  return undefined;
}

async function main() {
  const filePath = getArgValue("file");
  if (!filePath) {
    console.error("Penggunaan: npm run import:data -- --file=./path/to/sscasn.json [--geocode-osm] [--year=2024]");
    process.exit(1);
  }
  const enableOsm = process.argv.includes("--geocode-osm");
  const defaultYear = Number(getArgValue("year") ?? "2024");

  const dbPath = getDefaultDatabasePath();
  console.log(`[CASNMap] Mengimpor data dari ${filePath} (OSM geocoding=${enableOsm})...`);
  const db = openDatabase(dbPath);
  try {
    const res = await importFormationsFromFile(db, filePath, {
      enableOsm,
      defaultYear,
    });
    console.log(
      `[CASNMap] Impor selesai: dibaca=${res.totalRead}, tersimpan=${res.upserted}, exact=${res.geocodedExact}, fallback=${res.geocodedFallback}`
    );
  } finally {
    db.close();
  }
}

main().catch((err) => {
  console.error("[CASNMap] Impor gagal:", err);
  process.exit(1);
});
