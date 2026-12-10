import { NextResponse, type NextRequest } from "next/server";
import { searchIndonesianPlaces } from "@/lib/geo/wilayah-indonesia";
import { isWithinIndonesia } from "@/lib/geo/distance";
import type { GeocodePlaceSuggestion } from "@/types/formation";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim();
  if (q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  // 1. Instant local match across Indonesia's cities, regencies, and provinces
  const localMatches = searchIndonesianPlaces(q, 8);
  if (localMatches.length >= 4 || q.length < 4) {
    return NextResponse.json({ results: localMatches });
  }

  // 2. Polite Nominatim fallback for specific kecamatan/addresses in Indonesia
  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", `${q}, Indonesia`);
    url.searchParams.set("format", "json");
    url.searchParams.set("countrycodes", "id");
    url.searchParams.set("limit", "4");

    const res = await fetch(url.toString(), {
      headers: {
        "User-Agent": "CASNMap/1.0 (+https://sscasn.bkn.go.id)",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(4500),
    });

    if (res.ok) {
      const osmItems = (await res.json()) as Array<{
        lat?: string;
        lon?: string;
        display_name?: string;
      }>;

      const extra: GeocodePlaceSuggestion[] = [];
      for (const item of osmItems) {
        const lat = Number(item.lat);
        const lng = Number(item.lon);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
        if (!isWithinIndonesia(lat, lng)) continue;
        const parts = (item.display_name ?? "").split(",").map((p) => p.trim());
        extra.push({
          label: parts[0] || q,
          subtitle: parts.slice(1, 3).join(", ") || "Indonesia",
          lat,
          lng,
          type: "osm",
        });
      }

      return NextResponse.json({
        results: [...localMatches, ...extra].slice(0, 8),
      });
    }
  } catch {
    // Gracefully return local matches if Nominatim times out or is unreachable
  }

  return NextResponse.json({ results: localMatches });
}
