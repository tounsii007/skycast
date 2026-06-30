// Same-origin endpoint for the map's per-country label anchors (population-
// weighted centroids), read from the `country_anchors` materialized view in
// Postgres and fetched once on map mount. A small (~200-row) summary — never the
// full dataset. Cached aggressively; a DB hiccup degrades to no country labels.
import { withApiCounter } from "@/lib/api-stats";
import { countryAnchors } from "@/lib/db/places";

const CACHE = "public, max-age=86400, s-maxage=2592000, stale-while-revalidate=2592000";

async function __GET(): Promise<Response> {
  try {
    const anchors = await countryAnchors();
    return Response.json({ anchors }, { headers: { "cache-control": CACHE } });
  } catch (err) {
    // Anchors are decorative (country labels) — never 500 the map over them; serve
    // an empty set uncached so the next request retries once the DB is back.
    console.error("[/api/map/anchors] db error:", (err as Error).message);
    return Response.json({ anchors: [] }, { headers: { "cache-control": "no-store" } });
  }
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("map/anchors", "GET", __GET);
