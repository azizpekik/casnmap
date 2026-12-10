import { getDb, type SqliteDatabase } from "./connection";
import {
  countFormations,
  getLatestSyncMeta,
  upsertFormationsBatch,
} from "./repository";
import { buildRealisticSeedFormations } from "@/lib/ingestion/seed-data";
import { normalizeAndGeocodeFormation } from "@/lib/ingestion/normalizer";
import {
  syncFromSscasnApi,
  type SscasnSyncResult,
} from "@/lib/ingestion/sscasn-connector";

const AUTO_REFRESH_TTL_MS =
  Number(process.env.SSCASN_AUTO_REFRESH_MINUTES ?? "15") * 60 * 1000;

export async function seedDatabase(
  db: SqliteDatabase,
  options: { force?: boolean } = {}
): Promise<{ skipped: boolean; upserted: number }> {
  const existing = countFormations(db);
  if (existing > 0 && !options.force) {
    return { skipped: true, upserted: 0 };
  }

  const rawRows = buildRealisticSeedFormations();
  const normalized = [];
  for (const raw of rawRows) {
    normalized.push(
      await normalizeAndGeocodeFormation(raw, "seed", {
        db,
        enableOsm: false,
      })
    );
  }

  const { upserted } = upsertFormationsBatch(db, normalized, {
    sourceType: "seed",
    totalFetched: rawRows.length,
    notes:
      "Dataset snapshot sampel CASN Indonesia (fallback saat portal SSCASN offline)",
    replaceAll: Boolean(options.force),
  });

  return { skipped: false, upserted };
}

const globalForSync = globalThis as unknown as {
  __casnmapInFlightSync?: Promise<SscasnSyncResult> | null;
  __casnmapLastAttemptMs?: number;
};

/**
 * Triggers a deduplicated live sync from https://api-rekrutmen.bkn.go.id.
 * Concurrent callers share the same in-flight promise.
 */
export function triggerLiveSscasnSync(
  db: SqliteDatabase = getDb()
): Promise<SscasnSyncResult> {
  if (!globalForSync.__casnmapInFlightSync) {
    globalForSync.__casnmapLastAttemptMs = Date.now();
    globalForSync.__casnmapInFlightSync = syncFromSscasnApi(db, {
      replaceAll: true,
    }).finally(() => {
      globalForSync.__casnmapInFlightSync = null;
    });
  }
  return globalForSync.__casnmapInFlightSync;
}

export function isSyncInProgress(): boolean {
  return Boolean(globalForSync.__casnmapInFlightSync);
}

/**
 * Ensures SQLite is ready:
 * 1. If empty, tries live sync from SSCASN BKN first, falling back to seed if offline.
 * 2. Mirrors SSCASN's own 15-minute TTL: if data is older than 15 minutes (or still seed),
 *    triggers a non-blocking background refresh (Stale-While-Revalidate) so data stays real-time.
 */
export async function ensureDbReady(): Promise<SqliteDatabase> {
  const db = getDb();
  const total = countFormations(db);

  if (total === 0) {
    try {
      await triggerLiveSscasnSync(db);
    } catch (err) {
      console.warn(
        "[CASNMap] Live SSCASN sync awal gagal, menggunakan fallback seed:",
        err instanceof Error ? err.message : err
      );
      await seedDatabase(db);
    }
    return db;
  }

  // Non-blocking stale-while-revalidate refresh (skip in test env)
  if (
    process.env.NODE_ENV !== "test" &&
    process.env.SSCASN_DISABLE_AUTO_REFRESH !== "true" &&
    !globalForSync.__casnmapInFlightSync
  ) {
    const meta = getLatestSyncMeta(db);
    const lastAttempt = globalForSync.__casnmapLastAttemptMs ?? 0;
    const cooledDown = Date.now() - lastAttempt > 60_000;

    if (cooledDown) {
      const lastFinishedMs = meta?.finished_at
        ? new Date(meta.finished_at).getTime()
        : 0;
      const isStale =
        meta?.source_type !== "sscasn_api" ||
        !lastFinishedMs ||
        Date.now() - lastFinishedMs > AUTO_REFRESH_TTL_MS;

      if (isStale) {
        triggerLiveSscasnSync(db).catch((err) => {
          console.warn(
            "[CASNMap] Background auto-refresh SSCASN gagal:",
            err instanceof Error ? err.message : err
          );
        });
      }
    }
  }

  return db;
}
