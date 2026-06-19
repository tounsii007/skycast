import { CITIES, HISTORIC, LAKE, MOUNTAINS, TOWNS, type Destination } from "./travel-data";
import { distanceKm } from "./travel";
import { WORLD_CITIES } from "./world-cities";

// NOTE ON BUNDLING: this module pulls in WORLD_CITIES (~19k entries). It is
// imported ONLY by the Travel explorer (/travel route), never by travel-data /
// travel (which the dashboard shares), so the large dataset stays code-split to
// the one route that needs worldwide proximity.

// 2-letter country code → English name, cached. The travel card localises the
// country from the code at render time (localizedCountry), so this only seeds a
// readable Destination.country fallback and the value stored when a card becomes
// the active place.
const codeToCountry = (() => {
  let names: Intl.DisplayNames | null = null;
  try {
    names = new Intl.DisplayNames(["en"], { type: "region" });
  } catch {
    names = null;
  }
  const cache = new Map<string, string>();
  return (cc: string): string => {
    const key = (cc || "").toUpperCase();
    const hit = cache.get(key);
    if (hit !== undefined) return hit;
    let name = key;
    try {
      name = names?.of(key) ?? key;
    } catch {
      name = key;
    }
    cache.set(key, name);
    return name;
  };
})();

// Every GeoNames city (population ≥ 30k) as a travel Destination — the worldwide
// backbone for the "Nearby" tab so a user ANYWHERE sees the real towns around
// them, not only the Euro-centric curated lists. Israel (IL) is excluded to
// match the rest of the travel catalogue (see travel-data.test.ts); Palestinian
// (PS) cities are intentionally kept — they are real Arab-world places and the
// only documented exclusion is IL.
const WORLD_DESTINATIONS: Destination[] = WORLD_CITIES
  .filter((c) => c.countryCode !== "IL")
  .map((c) => ({
    name: c.name,
    country: codeToCountry(c.countryCode),
    countryCode: c.countryCode,
    lat: c.lat,
    lon: c.lon,
  }));

// Curated lists first (nice blurbs + some sub-30k towns for covered areas), then
// the worldwide cities. The curated-first order means a curated entry wins the
// coordinate-dedupe tie below, so its blurb/label survives.
const NEARBY_POOL: Destination[] = [
  ...CITIES,
  ...TOWNS,
  ...MOUNTAINS,
  ...HISTORIC,
  ...LAKE,
  ...WORLD_DESTINATIONS,
];

const SELF_KM = 1.5; // anything closer than this IS the query location → dropped
const RELAX_COUNT = 6; // when nothing is in-radius, surface this many nearest
const KEEP = 240; // candidates retained per location (≫ any display cap)

// A city SUB-unit ("Stadtkreis"/arrondissement/borough) rather than a standalone
// city — GeoNames lists these as separate entries (e.g. "Paris 19 Buttes-Chaumont",
// "Marseille 13e Arrondissement", "Wien 01"). We keep them, but rank them AFTER
// real cities so a user near Paris sees Versailles/Reims first and the city's own
// districts only as fill / fallback. Heuristic: a standalone 1–2 digit number in
// the name, or an explicit district word.
const DISTRICT_RE =
  /(?:^|[\s,-])\d{1,2}(?:e|er|ère|ème|º|st|nd|rd|th)?(?:[\s,.-]|$)|arrondissement|\bbezirk\b|\bdistrict\b|\bborough\b|\bdistrito\b|\bdzielnica\b/i;
export function isDistrict(name: string): boolean {
  return DISTRICT_RE.test(name);
}

export interface NearbyCandidate {
  dest: Destination;
  km: number;
}

/**
 * The nearest real places to a coordinate, distance-sorted and de-duplicated —
 * the EXPENSIVE pass (a full scan of the worldwide pool). Compute it ONCE per
 * location (it is independent of the chosen radius), then slice it cheaply with
 * {@link sliceNearby} for each radius. De-dupes by name AND by ~1 km coordinate
 * cell, so a world-city twin of a curated place ("Carthage" vs curated
 * "Carthage (Tunis)") collapses to one card — preferring the entry that carries
 * a curated blurb. The query location itself is dropped.
 */
export function nearbyCandidates(lat: number, lon: number, keep = KEEP): NearbyCandidate[] {
  const sorted = NEARBY_POOL.map((d) => ({ dest: d, km: distanceKm(lat, lon, d.lat, d.lon) }))
    .filter((x) => x.km >= SELF_KM)
    .sort((a, b) => a.km - b.km);

  const byName = new Set<string>();
  const cellAt = new Map<string, number>(); // ~1 km cell → index into `out`
  const out: NearbyCandidate[] = [];
  for (const x of sorted) {
    const nameKey = x.dest.name.toLowerCase();
    if (byName.has(nameKey)) continue;
    const cell = `${x.dest.lat.toFixed(2)},${x.dest.lon.toFixed(2)}`;
    const at = cellAt.get(cell);
    if (at !== undefined) {
      // Same ~1 km spot already taken. If this twin has a curated blurb and the
      // kept one does not, swap it in so the nicer label/blurb wins; else skip.
      if (x.dest.blurb && !out[at].dest.blurb) {
        byName.delete(out[at].dest.name.toLowerCase());
        out[at] = x;
        byName.add(nameKey);
      }
      continue;
    }
    byName.add(nameKey);
    cellAt.set(cell, out.length);
    out.push(x);
    if (out.length >= keep) break;
  }
  return out;
}

/**
 * Distance-RING slice of a candidate list — the CHEAP pass (no distance maths,
 * just a filter). The selected step is the ring `(minKm, radiusKm]`, where
 * `minKm` is the PREVIOUS step (0 for the smallest), so each distance chip
 * reveals DIFFERENT cities at that range instead of repeating the nearest set
 * every time the radius grows (50→0–50 km, 100→50–100 km, …). Works for any
 * location worldwide.
 *
 * Fallbacks keep the tab honest and never blank: if the ring is empty
 * (sparse/remote) it widens to everything within `radiusKm`, then — only if that
 * too is empty — to the nearest {@link RELAX_COUNT} places. A city beyond the
 * radius is never labelled as "within" it. Capped at `max`.
 *
 * `minKm` defaults to 0, so a bare `sliceNearby(cands, r)` is the legacy
 * "within r km" behaviour.
 */
export function sliceNearby(
  candidates: NearbyCandidate[],
  radiusKm: number,
  opts: { minKm?: number; max?: number } = {},
): Destination[] {
  const { minKm = 0, max = 24 } = opts;
  const inRing = candidates.filter((c) => c.km > minKm && c.km <= radiusKm);
  const within = inRing.length > 0 ? inRing : candidates.filter((c) => c.km <= radiusKm);
  const base = within.length > 0 ? within : candidates.slice(0, RELAX_COUNT);
  // Cities first, then city sub-units ("umkreise"). Within each group the distance
  // order is preserved, so real cities lead and the query city's own districts
  // fill in afterwards (or stand in entirely when no full city is in range).
  const cities = base.filter((c) => !isDistrict(c.dest.name));
  const districts = base.filter((c) => isDistrict(c.dest.name));
  return [...cities, ...districts].slice(0, max).map((c) => c.dest);
}

/**
 * Convenience one-shot: the closest real places to a coordinate within a radius,
 * anywhere on Earth. Prefer the two-step {@link nearbyCandidates} +
 * {@link sliceNearby} in UI so the costly scan runs once per location, not once
 * per radius change.
 */
export function nearbyPlaces(
  lat: number,
  lon: number,
  opts: { radiusKm: number; max?: number },
): Destination[] {
  return sliceNearby(nearbyCandidates(lat, lon), opts.radiusKm, { max: opts.max });
}
