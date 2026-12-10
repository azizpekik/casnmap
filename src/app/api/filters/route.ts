import { NextResponse, type NextRequest } from "next/server";
import { ensureDbReady } from "@/lib/db/ensure-seeded";
import { getFilterFacets, searchPendidikanOptions } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const db = await ensureDbReady();
    const sp = request.nextUrl.searchParams;
    const eventId = sp.get("eventId") ?? undefined;
    const eduQ = sp.get("eduQ");
    const jenjang = sp.get("jenjang") ?? undefined;

    if (eduQ != null) {
      const majors = searchPendidikanOptions(db, eduQ, eventId, jenjang, 40);
      return NextResponse.json({ pendidikan: majors });
    }

    const facets = getFilterFacets(db, eventId);
    return NextResponse.json(facets);
  } catch (err) {
    console.error("[GET /api/filters] error:", err);
    return NextResponse.json(
      { error: "Gagal memuat opsi filter." },
      { status: 500 }
    );
  }
}
