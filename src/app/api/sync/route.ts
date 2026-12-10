import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/connection";
import {
  isSyncInProgress,
  triggerLiveSscasnSync,
} from "@/lib/db/ensure-seeded";
import { getFilterFacets, getLatestSyncMeta } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDb();
  return NextResponse.json({
    syncing: isSyncInProgress(),
    syncMeta: getLatestSyncMeta(db),
  });
}

export async function POST() {
  try {
    const db = getDb();
    const result = await triggerLiveSscasnSync(db);
    const facets = getFilterFacets(db);
    return NextResponse.json({
      ok: true,
      result,
      facets,
    });
  } catch (err) {
    console.error("[POST /api/sync] Live SSCASN sync error:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Gagal menyinkronkan data live dari SSCASN BKN.",
      },
      { status: 502 }
    );
  }
}
