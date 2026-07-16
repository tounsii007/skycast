// Map selection backed by the Java places tier (/api/v1/places/{in-view,anchors}). The worldwide
// place set lives in Postgres BEHIND the Java backend, queried server-side there — never loaded into
// the Next.js process RAM. JAVA-ONLY: no node-postgres here. SERVER-ONLY.
import { popFloor, type City, type MapBBox, type CountryAnchor } from "@/lib/map-common";
import { placesInView as placesInViewApi, countryAnchors as countryAnchorsApi } from "@/lib/api/places";

/** Top-`cap` places in view above the zoom's population floor, most-populous first.
 *  Antimeridian-aware (the Java query handles `e < w` straddling ±180°). Empty on outage. */
export async function selectPlacesInView(b: MapBBox, zoom: number, cap: number): Promise<City[]> {
  if (cap <= 0) return [];
  const floor = popFloor(zoom);
  const j = await placesInViewApi(b.s, b.n, b.w, b.e, floor, cap);
  return j
    ? j.map((p) => ({ name: p.name, countryCode: p.countryCode, lat: p.lat, lon: p.lon, pop: p.pop, region: p.region }))
    : [];
}

// Memoised per process: the anchors come from the precomputed `country_anchors` materialized view
// (served by Java as a ~200-row summary), so each instance fetches it once. A failed/empty load is
// NOT cached — `_anchors` is reset so the next call retries instead of pinning an empty result.
let _anchors: Promise<CountryAnchor[]> | null = null;

/** Per-country label anchors (population-weighted centroids), pop-sorted. */
export function countryAnchors(): Promise<CountryAnchor[]> {
  if (!_anchors) {
    _anchors = (async (): Promise<CountryAnchor[]> => {
      const j = await countryAnchorsApi();
      if (!j) {
        _anchors = null; // backend unavailable — don't cache; return empty this round, retry next
        return [];
      }
      return j.map((r) => ({ cc: r.cc, lat: r.lat, lon: r.lon, pop: r.pop }));
    })().catch((e) => {
      _anchors = null;
      throw e;
    });
  }
  return _anchors;
}
