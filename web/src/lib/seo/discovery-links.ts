// Context-aware discovery-link selection. The old ViewExplore linked the SAME top-24 cities
// on every app-view, which wastes internal-link equity and reads as boilerplate. This picks a
// DETERMINISTIC, view-specific subset from a larger pool so different views surface different
// (but stable, cacheable — never per-request random) cities. Pure + generic over the pool
// element type, so it's testable without the place dataset and reusable by any link surface.
import { POPULAR_CITIES_BY_REGION, type PopularCity } from "./popular-cities";

/** Stable 32-bit-ish hash of a string (deterministic, dependency-free). */
function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Pick `limit` items from `pool`, chosen deterministically from `key` (e.g. the view name),
 *  well-spread via a per-key offset + stride. Same key → same selection; different keys →
 *  different, overlapping-but-distinct selections. Returns the whole pool if it's ≤ limit. */
export function pickForKey<T>(key: string, pool: T[], limit: number): T[] {
  if (pool.length <= limit) return pool.slice();
  const h = hashStr(key);
  const offset = h % pool.length;
  const stride = 1 + (h % 7); // 1..7, coprime-ish spread across the pool
  const out: T[] = [];
  const seen = new Set<number>();
  let idx = offset;
  // Walk the strided sequence, BOUNDED to pool.length steps. This bound is load-bearing: when
  // `stride` shares a factor with pool.length (e.g. len 72, stride 4 → gcd 4), the strided walk
  // only ever revisits pool.length/gcd = 18 distinct indices. The old
  //   while (out.length < limit && seen.size < pool.length)
  // could then satisfy NEITHER condition (out stuck at 18 < limit 24, seen stuck at 18 < 72) and
  // spun the CPU forever — blocking the whole Node event loop, so EVERY request (even static
  // /robots.txt) timed out and nginx returned a site-wide 504. A fixed step budget makes
  // non-termination impossible. (Reproduces on real app-views: longrange / history / copilot.)
  for (let step = 0; step < pool.length && out.length < limit; step++) {
    const i = ((idx % pool.length) + pool.length) % pool.length;
    if (!seen.has(i)) {
      seen.add(i);
      out.push(pool[i]);
    }
    idx += stride;
  }
  // If a non-coprime stride left the walk short of `limit`, top up deterministically in order so
  // the result still holds exactly `limit` distinct items (pool.length > limit is guaranteed above).
  for (let i = 0; out.length < limit && i < pool.length; i++) {
    if (!seen.has(i)) {
      seen.add(i);
      out.push(pool[i]);
    }
  }
  return out;
}

/** Northern-hemisphere season for a month (0–11). Used to bias seasonal discovery. */
export function seasonForMonth(month: number): "winter" | "spring" | "summer" | "autumn" {
  const m = ((month % 12) + 12) % 12;
  if (m === 11 || m <= 1) return "winter";
  if (m <= 4) return "spring";
  if (m <= 7) return "summer";
  return "autumn";
}

/** Discovery cities for an app-view: a deterministic, view-specific slice of the pool. The
 *  `salt` lets callers fold in extra context (e.g. season) without changing the API. */
export function discoveryCitiesFor<T>(view: string, pool: T[], limit: number, salt = ""): T[] {
  return pickForKey(`${view}:${salt}`, pool, limit);
}

/**
 * `perRegion` cities from EACH curated world region, deterministic per view.
 *
 * The hub grids were built purely from topWorldCities(), i.e. ranked by population — which on
 * /heat-stress meant Hyderabad, Puxi, Pudong, Hefei, Changchun, Nanjing, Qingdao, Wuhan and
 * Kolkata, and not one mid-sized European or African city in 24 slots. A visitor outside the
 * megacity belt saw a hub with no city they recognise and no way in. This adds the geographic
 * floor: every region is represented whatever the population ranking says. The pool is the same
 * curated, BUNDLED list the /hourly + /travel distributors use (≤3 cities per country, all well
 * above the 50k index floor), so it also survives a place-backend outage at build time.
 *
 * `keep` (optional) filtert die Regionen-Poole VOR der Wahl. Nachtraeglich zu filtern waere
 * das Naheliegende und waere falsch: pickForKey waehlt `perRegion` aus dem ganzen Pool, und was
 * der Filter davon wegnimmt, fehlt danach — mit dem Betreiberzuschnitt (lib/seo/suggest-scope)
 * lieferte "drei je Region" so je nach Ansicht fuenf bis neun Staedte statt der acht, die in den
 * erlaubten Regionen ueberhaupt stehen. Vorher gefiltert waehlt jede Region aus dem, was sie hat.
 */
export function regionSpreadCities(
  view: string,
  perRegion: number,
  keep?: (c: PopularCity) => boolean,
): PopularCity[] {
  return POPULAR_CITIES_BY_REGION.flatMap((r) =>
    pickForKey(`${view}:${r.region}`, keep ? r.cities.filter(keep) : r.cities, perRegion),
  );
}
