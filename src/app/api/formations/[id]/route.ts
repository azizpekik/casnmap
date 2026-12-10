import { NextResponse, type NextRequest } from "next/server";
import { ensureDbReady } from "@/lib/db/ensure-seeded";
import { getFormationDetail } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const db = await ensureDbReady();
    const latRaw = request.nextUrl.searchParams.get("lat");
    const lngRaw = request.nextUrl.searchParams.get("lng");
    const lat = latRaw != null && latRaw !== "" ? Number(latRaw) : undefined;
    const lng = lngRaw != null && lngRaw !== "" ? Number(lngRaw) : undefined;

    const detail = getFormationDetail(
      db,
      id,
      Number.isFinite(lat) ? lat : undefined,
      Number.isFinite(lng) ? lng : undefined
    );

    if (!detail) {
      return NextResponse.json(
        { error: "Formasi tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json(detail);
  } catch (err) {
    console.error("[GET /api/formations/[id]] error:", err);
    return NextResponse.json(
      { error: "Gagal memuat detail formasi." },
      { status: 500 }
    );
  }
}
