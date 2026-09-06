// The candidate WINDOW for the /surf-weather per-city corpus — a static coastal-proximity test.
//
// It used to be the whole answer; since 06.09.2026 it only bounds which cities get probed, and
// surfCoveragePaths() returns what the probe MEASURED (see the note on that function and
// scripts/gen-surf-coverage.mjs). Everything below still applies to the window, and the recall
// numbers in the table are exactly why the window is now allowed to be generous: a city it lets
// through is not thereby listed, it is merely asked.
//
// WHY. Open-Meteo's marine model only answers for sea cells, so SurfWeather noindexes any city
// whose nearest cell is dry land (hasSurfData). The sitemap, however, listed the /surf-weather
// twin of EVERY city above the secondary floor — 56,912 URLs at priority 0.7 — because the list
// was a blind rewrite of the top-city paths. Measured live on 2026-08-21: ~92% of a random
// sample rendered `noindex, follow` (Passau, Ibbenbüren, Herning, Mali/Pelengana …). That is
// ~52,000 sitemap URLs pointing at pages that can never be indexed, spent out of a crawl budget
// the indexable corpus needs — the same failure mode flood-risk avoids by listing a bounded set.
//
// It also forced a second compromise: because the list mixed indexable and noindex cities,
// /surf-weather had to be left OUT of the sitemap's hreflang families (a blanket cluster would
// advertise alternates the noindex pages never declare). So it was the one secondary vertical
// whose sitemap entries carried no hreflang at all.
//
// HOW. There is no coastline dataset in the bundle, but there IS a curated, worldwide set of
// coastal places: the 2,405 BEACHES and 308 SURF_SPOTS, each with real coordinates. Distance to
// the nearest one is a usable proxy for "the marine grid has a wet cell here". Measured against
// the LIVE robots meta of 132 sampled cities on 2026-08-21:
//
//     distance to nearest curated coastal place → share of pages that are indexable
//        0– 20 km   91%          60–100 km   32%
//       20– 40 km   77%         100–200 km   27%
//       40– 60 km   45%         200–600 km    5%
//
// 40 km is where the curve is still steep on the useful side: it keeps ~1,650 of the 56,912
// listed URLs, ~84% of which are indexable, against ~8% today. The cities it drops are not
// de-indexed — they keep their internal links from the city mesh and the surf hub, and resolve
// on demand through ISR; they simply stop consuming sitemap crawl budget on a coin flip.
//
// Shanghai is the instructive case for why "looks coastal" would NOT do: its /surf-weather page
// is noindex (the estuary cell carries no wave data), and it is 2,187 km from the nearest curated
// beach — so this test excludes it for the right reason. The recall cost is real and is pinned in
// the test file: Palermo (55 km), Makati City (87 km) and Cork (103 km) are indexable and dropped.
//
// This is a filter for a URL LIST, never an indexing decision: the page keeps gating on real
// data (hasSurfData), which remains the only authority on whether it may be indexed.
import { SURF_COVERED_PATHS } from "@/lib/seo/surf-coverage-data";
import { BEACHES } from "@/lib/travel-data";
import { SURF_SPOTS } from "@/lib/seo/surf-spots";

/** Radius around a curated coastal place within which a city is treated as coastal.
 *  Tuned on live measurement — see the table above before changing it. */
export const COASTAL_RADIUS_KM = 40;

const KM_PER_DEG_LAT = 111.32;
const RAD = Math.PI / 180;

/** Coastal reference points bucketed by whole degree of latitude, so a lookup only measures
 *  against the few hundred points that can possibly be in range (±1 band covers 111 km > 60). */
let index: Map<number, { lat: number; lon: number }[]> | null = null;

function buildIndex(): Map<number, { lat: number; lon: number }[]> {
  const map = new Map<number, { lat: number; lon: number }[]>();
  const add = (lat: number, lon: number) => {
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
    const band = Math.floor(lat);
    const bucket = map.get(band);
    if (bucket) bucket.push({ lat, lon });
    else map.set(band, [{ lat, lon }]);
  };
  for (const b of BEACHES) add(b.lat, b.lon);
  for (const s of SURF_SPOTS) add(s.lat, s.lon);
  return map;
}

/** Great-circle-ish distance in km — equirectangular, which is exact enough well under 100 km. */
function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const dLat = (aLat - bLat) * KM_PER_DEG_LAT;
  let dLon = aLon - bLon;
  if (dLon > 180) dLon -= 360;
  if (dLon < -180) dLon += 360;
  const x = dLon * KM_PER_DEG_LAT * Math.cos(((aLat + bLat) / 2) * RAD);
  return Math.hypot(dLat, x);
}

/**
 * True when a coordinate lies within COASTAL_RADIUS_KM of a curated beach or surf break — the
 * static proxy for "the marine model has a wet cell here". Use it to decide whether a
 * /surf-weather URL belongs in the SITEMAP; the page itself still gates on real data
 * (hasSurfData), which stays the authority on indexability.
 */
export function isSurfCoverage(lat?: number, lon?: number): boolean {
  if (lat == null || lon == null || !Number.isFinite(lat) || !Number.isFinite(lon)) return false;
  index ??= buildIndex();
  const band = Math.floor(lat);
  for (let b = band - 1; b <= band + 1; b++) {
    const bucket = index.get(b);
    if (!bucket) continue;
    for (const p of bucket) {
      if (distanceKm(lat, lon, p.lat, p.lon) <= COASTAL_RADIUS_KM) return true;
    }
  }
  return false;
}

/** Number of curated coastal reference points backing the test — surfaced for the test suite. */
export function coastalReferenceCount(): number {
  index ??= buildIndex();
  let n = 0;
  for (const bucket of index.values()) n += bucket.length;
  return n;
}

/**
 * The `/weather/<country>/<city>` paths of every city that HAS sea state — the key set the
 * sitemap filters its surf list through.
 *
 * ── The radius above no longer decides this ───────────────────────────────────────────────────
 *
 * It used to. Re-measured on 06.09.2026 by fetching all 1,586 URLs the 40 km rule produced, 282
 * of them (17.8%) answer `noindex` — the marine grid has no wet cell there — and no radius
 * separates them: the noindex rate runs 2% at 0–10 km, 16% at 15–20 km, 27% at 20–25 km and 43%
 * at 35–40 km, so every cut point trades away about 1.4 indexable URLs for each noindex one it
 * removes. That is not a tuning problem. Distance to a curated beach is a proxy for a question
 * the page does not ask; the page asks whether hasSurfData() is true at this coordinate.
 *
 * So it is measured instead of guessed. SURF_COVERED_PATHS is generated by
 * `scripts/gen-surf-coverage.mjs`, which probes every city in the coastal window and keeps the
 * ones that answer — 1,652 probed, 1,344 covered. `isSurfCoverage` survives as what BOUNDS that
 * probe (the candidate window), which is all a distance test was ever good for.
 *
 * Baking this is safe in a way that baking a projection result would not be: a forecast model's
 * land/sea mask is a fixed property of the model, not a per-request outcome. Regenerate when
 * BEACHES / SURF_SPOTS / NEARBY_POOL grow or Open-Meteo changes the marine model.
 *
 * Still a FILTER over the authoritative DB paths, never a source of URLs: a place whose canonical
 * DB slug differs from the one here simply fails to match and drops out of the sitemap, so this
 * can cost an entry but can never invent a URL that 404s or redirects. The page keeps gating on
 * live data, which remains the only authority on whether it may be indexed.
 */
let coveragePaths: Set<string> | null = null;

export function surfCoveragePaths(): Set<string> {
  coveragePaths ??= new Set(SURF_COVERED_PATHS);
  return coveragePaths;
}
