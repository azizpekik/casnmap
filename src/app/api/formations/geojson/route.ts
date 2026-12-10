import { NextResponse, type NextRequest } from "next/server";
import { ensureDbReady } from "@/lib/db/ensure-seeded";
import { queryFormationsGeoJson } from "@/lib/db/repository";
import { parseSearchFilters } from "@/lib/api/parse-search-params";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const db = await ensureDbReady();
    const filters = parseSearchFilters(request.nextUrl.searchParams);
    const geojson = queryFormationsGeoJson(db, filters);
    return NextResponse.json(geojson);
  } catch (err) {
    console.error("[GET /api/formations/geojson] error:", err);
    return NextResponse.json(
      { error: "Gagal memuat koordinat peta formasi." },
      { status: 500 }
    );
  }
}
