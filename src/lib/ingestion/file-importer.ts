import fs from "node:fs";
import path from "node:path";
import type { SqliteDatabase } from "@/lib/db/connection";
import { upsertFormationsBatch } from "@/lib/db/repository";
import {
  normalizeAndGeocodeFormation,
  type RawSscasnFormation,
} from "./normalizer";

/**
 * Lightweight RFC 4180 CSV parser supporting quoted fields & escaped quotes.
 */
export function parseCsvRecords(content: string): RawSscasnFormation[] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < content.length; i++) {
    const ch = content[i];
    const next = content[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        currentRow.push(field.trim());
        field = "";
      } else if (ch === "\r" && next === "\n") {
        currentRow.push(field.trim());
        rows.push(currentRow);
        currentRow = [];
        field = "";
        i++;
      } else if (ch === "\n") {
        currentRow.push(field.trim());
        rows.push(currentRow);
        currentRow = [];
        field = "";
      } else {
        field += ch;
      }
    }
  }

  if (field.length > 0 || currentRow.length > 0) {
    currentRow.push(field.trim());
    rows.push(currentRow);
  }

  const nonEmpty = rows.filter((r) => r.some((cell) => cell.length > 0));
  if (nonEmpty.length < 2) return [];

  const headers = nonEmpty[0].map((h) => h.replace(/^\uFEFF/, "").trim());
  const records: RawSscasnFormation[] = [];

  for (let r = 1; r < nonEmpty.length; r++) {
    const obj: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      const key = headers[c];
      if (!key) continue;
      obj[key] = nonEmpty[r][c] ?? "";
    }
    records.push(obj as RawSscasnFormation);
  }

  return records;
}

export function parseJsonRecords(content: string): RawSscasnFormation[] {
  const parsed = JSON.parse(content) as unknown;
  if (Array.isArray(parsed)) return parsed as RawSscasnFormation[];
  if (parsed && typeof parsed === "object") {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as RawSscasnFormation[];
    if (obj.data && typeof obj.data === "object") {
      const inner = obj.data as Record<string, unknown>;
      if (Array.isArray(inner.data)) return inner.data as RawSscasnFormation[];
      if (Array.isArray(inner.items)) return inner.items as RawSscasnFormation[];
    }
    if (Array.isArray(obj.items)) return obj.items as RawSscasnFormation[];
  }
  throw new Error(
    "Format JSON tidak dikenali. Gunakan array objek atau struktur { data: [...] }."
  );
}

export interface ImportFileOptions {
  enableOsm?: boolean;
  defaultYear?: number;
}

export async function importFormationsFromFile(
  db: SqliteDatabase,
  filePath: string,
  options: ImportFileOptions = {}
): Promise<{
  totalRead: number;
  upserted: number;
  geocodedExact: number;
  geocodedFallback: number;
}> {
  const resolved = path.resolve(filePath);
  const content = fs.readFileSync(resolved, "utf-8");
  const ext = path.extname(resolved).toLowerCase();

  const rawRows =
    ext === ".csv" ? parseCsvRecords(content) : parseJsonRecords(content);

  const normalized = [];
  for (const raw of rawRows) {
    normalized.push(
      await normalizeAndGeocodeFormation(
        { ...raw, tahun: raw.tahun ?? options.defaultYear ?? 2024 },
        "import_file",
        {
          db,
          enableOsm: options.enableOsm ?? false,
        }
      )
    );
  }

  const { upserted, geocodedExact, geocodedFallback } = upsertFormationsBatch(
    db,
    normalized,
    {
      sourceType: "import_file",
      totalFetched: rawRows.length,
      notes: `Impor file ${path.basename(resolved)}`,
    }
  );

  return {
    totalRead: rawRows.length,
    upserted,
    geocodedExact,
    geocodedFallback,
  };
}
