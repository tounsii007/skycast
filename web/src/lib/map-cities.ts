// SERVER-ONLY (by convention — keep out of client bundles): the map's city/anchor
// SELECTION strategy. In-view places are picked from WORLD_PLACES (GeoNames
// cities500 — every country, ~1.15 M places, pop >= 500) via a spatial grid;
// country label anchors are derived from the lighter WORLD_CITIES (pop >= 30 k).
// Both worldwide datasets are queried & optimised here on the server, so the
// browser never ships or scans them. Import ONLY from the /api/map/* route
// handlers (or other server code) — never from a "use client" module.
import { WORLD_CITIES, type City } from "@/lib/world-cities";
import { WORLD_PLACES } from "@/lib/seo/world-places";

export interface MapBBox {
  /** west / min longitude */ w: number;
  /** south / min latitude */ s: number;
  /** east / max longitude */ e: number;
  /** north / max latitude */ n: number;
}

/** One label anchor per country = the population-weighted centroid of its cities
 *  (stays on populated land, unlike a bbox centre), with the country's total pop
 *  for label priority. */
export interface CountryAnchor {
  cc: string;
  lat: number;
  lon: number;
  pop: number;
}

/** Population floor for a city to appear at a given zoom, easing down as the user
 *  zooms in (so zoomed out you see only the metropolises, zoomed in every town). */
export function popFloor(zoom: number): number {
  if (zoom <= 3) return 3_000_000;
  if (zoom <= 4) return 1_200_000;
  if (zoom <= 5) return 500_000;
  if (zoom <= 6) return 50_000;
  return 0;
}

/** bbox membership with antimeridian handling: `e < w` means the view straddles
 *  ±180°, so a longitude on EITHER side of the seam counts as in-view. */
function inBBox(lat: number, lon: number, b: MapBBox): boolean {
  if (lat < b.s || lat > b.n) return false;
  return b.e >= b.w ? lon >= b.w && lon <= b.e : lon >= b.w || lon <= b.e;
}

// Spatial index over WORLD_PLACES (1° lat/lon buckets), built once on first use
// and cached for the process lifetime. Lets the common (non-wrapping) viewport
// query scan only the handful of buckets it overlaps instead of all ~1.15 M
// places on every map pan.
const GRID_DEG = 1;
let geoGrid: Map<string, City[]> | null = null;
const bucketKey = (latB: number, lonB: number): string => `${latB},${lonB}`;
function buildGrid(): void {
  if (geoGrid) return;
  const g = new Map<string, City[]>();
  for (const c of WORLD_PLACES) {
    const k = bucketKey(Math.floor(c.lat / GRID_DEG), Math.floor(c.lon / GRID_DEG));
    const arr = g.get(k);
    if (arr) arr.push(c);
    else g.set(k, [c]);
  }
  geoGrid = g;
}

/** Drop true duplicates (same place, same spot) while keeping the most-populous
 *  first. Distinct same-name towns in view are preserved (they have different
 *  coordinates), so this only collapses an exact repeat of one place. */
function dedupe(list: City[]): City[] {
  const seen = new Set<string>();
  const out: City[] = [];
  for (const c of list) {
    const k = `${c.countryCode}|${c.name}|${c.lat}|${c.lon}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(c);
  }
  return out;
}

/** The top-`cap` places in view above the zoom's population floor, most-populous
 *  first and de-duplicated — the pill/label selection, run SERVER-SIDE over the
 *  worldwide WORLD_PLACES dataset (every country, pop >= 500). A normal viewport
 *  scans only the overlapping 1° grid buckets; an antimeridian-straddling or
 *  out-of-range bbox falls back to a precise full scan (rare, and the result set
 *  is small there since such views are zoomed out → a high population floor). */
export function selectCitiesInView(b: MapBBox, zoom: number, cap: number): City[] {
  if (cap <= 0) return [];
  const floor = popFloor(zoom);
  const hits: City[] = [];
  // Fast path: a normal, non-wrapping bbox within [-180,180] → iterate just the
  // overlapping grid buckets. The bucket range is a SUPERSET of the bbox, so the
  // precise inBBox check below yields exactly the full-scan result.
  const normal = b.e >= b.w && b.w >= -180 && b.e <= 180 && b.n >= b.s;
  if (normal) {
    buildGrid();
    const latLo = Math.floor(Math.max(-90, b.s) / GRID_DEG);
    const latHi = Math.floor(Math.min(90, b.n) / GRID_DEG);
    const lonLo = Math.floor(b.w / GRID_DEG);
    const lonHi = Math.floor(b.e / GRID_DEG);
    for (let la = latLo; la <= latHi; la++) {
      for (let lo = lonLo; lo <= lonHi; lo++) {
        const arr = geoGrid!.get(bucketKey(la, lo));
        if (arr) for (const c of arr) if (c.pop >= floor && inBBox(c.lat, c.lon, b)) hits.push(c);
      }
    }
  } else {
    // Antimeridian / wide / out-of-range bbox: precise full scan over all places.
    for (const c of WORLD_PLACES) {
      if (c.pop >= floor && inBBox(c.lat, c.lon, b)) hits.push(c);
    }
  }
  hits.sort((a, c) => c.pop - a.pop);
  return dedupe(hits).slice(0, cap);
}

let _anchors: CountryAnchor[] | null = null;

/** Every country's label anchor (population-weighted centroid), pop-sorted and
 *  limited to countries with > 400 k total city population. Computed once and
 *  cached — a small (~200-entry) derived summary, safe to hand to the client. */
export function countryAnchors(): CountryAnchor[] {
  if (_anchors) return _anchors;
  const acc = new Map<string, { lat: number; lon: number; pop: number }>();
  for (const c of WORLD_CITIES) {
    const a = acc.get(c.countryCode);
    if (a) {
      a.lat += c.lat * c.pop;
      a.lon += c.lon * c.pop;
      a.pop += c.pop;
    } else {
      acc.set(c.countryCode, { lat: c.lat * c.pop, lon: c.lon * c.pop, pop: c.pop });
    }
  }
  _anchors = [...acc.entries()]
    .map(([cc, a]) => ({ cc, lat: a.lat / a.pop, lon: a.lon / a.pop, pop: a.pop }))
    .filter((x) => x.pop > 400_000)
    .sort((a, b) => b.pop - a.pop);
  return _anchors;
}
