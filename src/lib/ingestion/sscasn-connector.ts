import type { SqliteDatabase } from "@/lib/db/connection";
import { upsertFormationsBatch } from "@/lib/db/repository";
import type { GeocodeResult } from "@/lib/geo/geocoder";
import {
  normalizeAndGeocodeFormation,
  type RawSscasnFormation,
} from "./normalizer";

export const OFFICIAL_SSCASN_API_ORIGIN = "https://api-rekrutmen.bkn.go.id";

export interface SscasnEventInfo {
  event_id: string;
  nama_event: string;
}

export interface SscasnSyncOptions {
  apiOrigin?: string;
  eventId?: string; // Optional: sync a single event; default syncs ALL active events
  enableOsm?: boolean;
  replaceAll?: boolean;
  fetchImpl?: typeof fetch;
}

export interface SscasnSyncResult {
  events: Array<SscasnEventInfo & { fetched: number }>;
  fetched: number;
  upserted: number;
  geocodedExact: number;
  geocodedFallback: number;
  nationalCount: number;
  durationMs: number;
  endpointUsed: string;
}

async function fetchJsonWithRetry<T>(
  url: string,
  fetchImpl: typeof fetch,
  retries = 2
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetchImpl(url, {
        headers: {
          Accept: "application/json, text/plain, */*",
          Origin: "https://sscasn.bkn.go.id",
          Referer: "https://sscasn.bkn.go.id/",
          "User-Agent": "CASNMapSync/1.0 (+https://sscasn.bkn.go.id)",
        },
        signal: AbortSignal.timeout(45000),
      });
      if (res.status >= 500 && attempt < retries) {
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
        continue;
      }
      if (!res.ok) {
        throw new Error(
          `API SSCASN mengembalikan HTTP ${res.status} (${res.statusText}) pada ${url}`
        );
      }
      return (await res.json()) as T;
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

/**
 * Fetches live recruitment events and full formation datasets directly from
 * the official public BKN SSCASN gateway (https://api-rekrutmen.bkn.go.id/portal/api/*).
 */
export async function syncFromSscasnApi(
  db: SqliteDatabase,
  options: SscasnSyncOptions = {}
): Promise<SscasnSyncResult> {
  const startedMs = Date.now();
  const origin = (
    options.apiOrigin ??
    process.env.SSCASN_API_ORIGIN ??
    OFFICIAL_SSCASN_API_ORIGIN
  ).replace(/\/$/, "");
  const fetchImpl = options.fetchImpl ?? fetch;

  // 1. Fetch active recruitment events
  const eventEndpoint = `${origin}/portal/api/event`;
  const eventPayload = await fetchJsonWithRetry<{
    status?: number;
    data?: SscasnEventInfo[];
  }>(eventEndpoint, fetchImpl);

  let events: SscasnEventInfo[] = Array.isArray(eventPayload?.data)
    ? eventPayload.data
    : [];

  if (options.eventId) {
    events = events.filter((e) => e.event_id === options.eventId);
    if (events.length === 0) {
      events = [{ event_id: options.eventId, nama_event: "Seleksi CASN" }];
    }
  }

  if (events.length === 0) {
    throw new Error(
      `Tidak ditemukan event seleksi aktif pada ${eventEndpoint}.`
    );
  }

  // 2. Fetch full SPF datasets for every active event
  const collected: RawSscasnFormation[] = [];
  const eventStats: Array<SscasnEventInfo & { fetched: number }> = [];

  for (const ev of events) {
    const spfUrl = `${origin}/portal/api/spf/${encodeURIComponent(ev.event_id)}`;
    const spfPayload = await fetchJsonWithRetry<{
      status?: number;
      data?: RawSscasnFormation[];
    }>(spfUrl, fetchImpl);

    const rows = Array.isArray(spfPayload?.data) ? spfPayload.data : [];
    eventStats.push({ ...ev, fetched: rows.length });

    for (const row of rows) {
      collected.push({
        ...row,
        event_id: row.event_id ?? ev.event_id,
        nama_event: row.nama_event ?? ev.nama_event,
      });
    }
  }

  // 3. Fast in-memory memoized multi-level geocoding & normalization across all rows
  const memoryCache = new Map<string, GeocodeResult>();
  const normalized = [];
  let nationalCount = 0;

  for (const raw of collected) {
    const rec = await normalizeAndGeocodeFormation(raw, "sscasn_api", {
      db,
      enableOsm: options.enableOsm ?? false,
      memoryCache,
      skipDbCacheWrite: !(options.enableOsm ?? false),
    });
    if (rec.geo_precision === "national") nationalCount++;
    normalized.push(rec);
  }

  // 4. Atomic SQLite upsert (replaceAll=true by default on full sync so counts match official SSCASN 1:1)
  const replaceAll = options.replaceAll ?? !options.eventId;
  const eventSummaryText = eventStats
    .map((e) => `${e.nama_event} (${e.fetched.toLocaleString("id-ID")})`)
    .join(" · ");

  const { upserted, geocodedExact, geocodedFallback } = upsertFormationsBatch(
    db,
    normalized,
    {
      sourceType: "sscasn_api",
      totalFetched: collected.length,
      notes: `Live SSCASN BKN: ${eventSummaryText}`,
      replaceAll,
    }
  );

  return {
    events: eventStats,
    fetched: collected.length,
    upserted,
    geocodedExact,
    geocodedFallback,
    nationalCount,
    durationMs: Date.now() - startedMs,
    endpointUsed: `${origin}/portal/api/spf/*`,
  };
}
