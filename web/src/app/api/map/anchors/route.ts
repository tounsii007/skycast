// Same-origin endpoint for the map's per-country label anchors (population-
// weighted centroids). A small (~200-entry) derived summary computed SERVER-SIDE
// from the worldwide dataset (lib/map-cities) and fetched once on map mount, so
// the client gets just the anchors — never the full dataset. Fully static.
import { countryAnchors } from "@/lib/map-cities";

// Derived from the build-time dataset and identical for every caller — cache
// aggressively (long edge TTL, day-long browser TTL).
const CACHE = "public, max-age=86400, s-maxage=2592000, stale-while-revalidate=2592000";

export async function GET(): Promise<Response> {
  return Response.json({ anchors: countryAnchors() }, { headers: { "cache-control": CACHE } });
}
