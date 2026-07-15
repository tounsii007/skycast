// Postgres-backed map selection — replaces the in-memory lib/map-cities.ts. Each
// query hits the indexed `places` table, so the worldwide dataset lives in the DB
// (not the server's RAM) and scales to ~5M places across many app instances.
// SERVER-ONLY: imports the pg pool.
import { query } from "./pool";
import { popFloor, type City, type MapBBox, type CountryAnchor } from "@/lib/map-common";
import { placesApiConfigured, placesInView as placesInViewApi, countryAnchors as countryAnchorsApi } from "@/lib/api/places";

interface PlaceRow {
  name: string;
  country_code: string;
  latitude: number;
  longitude: number;
  population: string | number; // BIGINT arrives as a string from pg
  region_slug: string | null;
}

const toCity = (r: PlaceRow): City => ({
  name: r.name,
  countryCode: r.country_code,
  lat: Number(r.latitude),
  lon: Number(r.longitude),
  pop: Number(r.population),
  region: r.region_slug || undefined,
});

/** Top-`cap` places in view above the zoom's population floor, most-populous first.
 *  Antimeridian-aware: `e < w` means the view straddles ±180°, so either side counts.
 *  Served by the (latitude, longitude) + population indexes. */
export async function selectPlacesInView(b: MapBBox, zoom: number, cap: number): Promise<City[]> {
  if (cap <= 0) return [];
  const floor = popFloor(zoom);
  if (placesApiConfigured()) {
    const j = await placesInViewApi(b.s, b.n, b.w, b.e, floor, cap);
    if (j) return j.map((p) => ({ name: p.name, countryCode: p.countryCode, lat: p.lat, lon: p.lon, pop: p.pop, region: p.region }));
  }
  const lonCond =
    b.e < b.w
      ? "(longitude >= $3 OR longitude <= $4)" // straddles the antimeridian
      : "(longitude >= $3 AND longitude <= $4)";
  const rows = await query<PlaceRow>(
    `SELECT name, country_code, latitude, longitude, population, region_slug
       FROM places
      WHERE latitude >= $1 AND latitude <= $2 AND ${lonCond} AND population >= $5
      ORDER BY population DESC
      LIMIT $6`,
    [b.s, b.n, b.w, b.e, floor, cap],
  );
  return rows.map(toCity);
}

interface AnchorRow {
  cc: string;
  lat: number;
  lon: number;
  pop: string | number;
}

// Memoised per process: the anchors come from the precomputed `country_anchors`
// materialized view, so each instance fetches the ~200-row summary once instead of
// aggregating millions of rows. A failed load is NOT cached (the next call retries).
let _anchors: Promise<CountryAnchor[]> | null = null;

/** Per-country label anchors (population-weighted centroids), pop-sorted. */
export function countryAnchors(): Promise<CountryAnchor[]> {
  if (!_anchors) {
    _anchors = (async (): Promise<CountryAnchor[]> => {
      if (placesApiConfigured()) {
        const j = await countryAnchorsApi();
        if (j) return j.map((r) => ({ cc: r.cc, lat: r.lat, lon: r.lon, pop: r.pop }));
      }
      const rows = await query<AnchorRow>(`SELECT cc, lat, lon, pop FROM country_anchors ORDER BY pop DESC`);
      return rows.map((r) => ({ cc: r.cc, lat: Number(r.lat), lon: Number(r.lon), pop: Number(r.pop) }));
    })().catch((e) => {
      _anchors = null;
      throw e;
    });
  }
  return _anchors;
}
