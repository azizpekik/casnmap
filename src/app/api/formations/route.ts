import { NextResponse, type NextRequest } from "next/server";
import { ensureDbReady } from "@/lib/db/ensure-seeded";
import { queryFormations } from "@/lib/db/repository";
import { parseSearchFilters } from "@/lib/api/parse-search-params";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const db = await ensureDbReady();
    const filters = parseSearchFilters(request.nextUrl.searchParams);
    const result = queryFormations(db, filters);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[GET /api/formations] error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar formasi CASN." },
      { status: 500 }
    );
  }
}
