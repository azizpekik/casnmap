import { openDatabase, getDefaultDatabasePath } from "../src/lib/db/connection";
import { syncFromSscasnApi } from "../src/lib/ingestion/sscasn-connector";

function getArgValue(name: string): string | undefined {
  const prefix = `--${name}=`;
  const direct = process.argv.find((arg) => arg.startsWith(prefix));
  if (direct) return direct.slice(prefix.length);
  const idx = process.argv.indexOf(`--${name}`);
  if (
    idx !== -1 &&
    process.argv[idx + 1] &&
    !process.argv[idx + 1].startsWith("--")
  ) {
    return process.argv[idx + 1];
  }
  return undefined;
}

async function main() {
  const apiOrigin = getArgValue("api-origin");
  const eventId = getArgValue("event-id");
  const enableOsm = process.argv.includes("--geocode-osm");
  const keepOld = process.argv.includes("--keep-old");

  const dbPath = getDefaultDatabasePath();
  console.log(
    `[CASNMap] Memulai sinkronisasi LIVE dari SSCASN BKN (OSM=${enableOsm})...`
  );
  const db = openDatabase(dbPath);
  try {
    const res = await syncFromSscasnApi(db, {
      apiOrigin,
      eventId,
      enableOsm,
      replaceAll: !keepOld && !eventId,
    });
    console.log(
      `[CASNMap] Sinkronisasi LIVE selesai dalam ${(res.durationMs / 1000).toFixed(2)}s!`
    );
    for (const ev of res.events) {
      console.log(
        `  - ${ev.nama_event}: ${ev.fetched.toLocaleString("id-ID")} formasi (${ev.event_id})`
      );
    }
    console.log(
      `[CASNMap] Total tersimpan: ${res.upserted.toLocaleString("id-ID")} | Titik Unit: ${res.geocodedExact.toLocaleString("id-ID")} | Area Kab/Kota/Prov: ${res.geocodedFallback.toLocaleString("id-ID")} | Nasional: ${res.nationalCount.toLocaleString("id-ID")}`
    );
  } finally {
    db.close();
  }
}

main().catch((err) => {
  console.error(
    "[CASNMap] Sinkronisasi SSCASN gagal:",
    err instanceof Error ? err.message : err
  );
  process.exit(1);
});
