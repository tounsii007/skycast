import "server-only";
import { CITIES, HISTORIC, LAKE, MOUNTAINS, TOWNS, type Destination } from "./travel-data";
import { distanceKm } from "./travel";
import { NEARBY_POOL as WORLD_POOL } from "./nearby-pool";
import { isDistrict, sliceNearby, type NearbyCandidate } from "./nearby-slice";

// SERVER-ONLY: this module pulls in WORLD_CITIES (the multi-MB worldwide dataset),
// so it must NEVER enter a client bundle. The Travel explorer (a "use client"
// component) reaches the worldwide proximity scan through /api/travel/nearby and
// slices the result with lib/nearby-slice (which carries no dataset). The cheap
// slice helpers are re-exported here so server callers + tests keep one import.
export { isDistrict, sliceNearby, type NearbyCandidate };
import { pinnedEnglishRegionName } from "@/lib/region-names";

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
    // Pinned for the four codes Node and the browser spell differently — this value is
    // stored on the active place and slugged into links (lib/region-names.ts).
    let name = pinnedEnglishRegionName(key) ?? key;
    if (name === key) {
      try {
        name = names?.of(key) ?? key;
      } catch {
        name = key;
      }
    }
    cache.set(key, name);
    return name;
  };
})();

// The "Nearby" worldwide pool is the compact lib/nearby-pool.ts (worldwide pop ≥ 30k,
// ~1 MB), generated alongside world-cities — NOT the full ~5M-place set (that lives in
// Postgres now). Keeping the pool at "real towns" (pop ≥ 30k) also stops the deep-tier
// hamlets from burying real towns / overrunning the KEEP cap so the 50–200 km rings
// collapse. The long tail is reachable via the map + city pages.
//
// Every pool city as a travel Destination — the worldwide backbone for the "Nearby"
// tab so a user ANYWHERE sees the real towns around them, not only the Euro-centric
// curated lists. Israel (IL) is excluded to match the rest of the travel catalogue
// (see travel-data.test.ts); Palestinian (PS) cities are intentionally kept — they are
// real Arab-world places and the only documented exclusion is IL.
const WORLD_DESTINATIONS: Destination[] = WORLD_POOL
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
const KEEP = 240; // candidates retained per location (≫ any display cap)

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
