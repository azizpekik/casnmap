import { ensureDbReady } from "@/lib/db/ensure-seeded";
import { getFilterFacets } from "@/lib/db/repository";
import { CasnMapApp } from "@/components/CasnMapApp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await ensureDbReady();
  const baseFacets = getFilterFacets(db);
  const initialFacets = baseFacets.defaultEventId
    ? getFilterFacets(db, baseFacets.defaultEventId)
    : baseFacets;

  return <CasnMapApp initialFacets={initialFacets} />;
}
