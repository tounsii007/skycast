// Server-side climate-brief loader + warm cache. The /climate view's analysis
// (three ERA5 archive pulls + the buildClimate maths) is heavy; running it in the
// browser makes opening the view slow. This computes it on the server instead and
// memoizes the RESULT per (coordinate, reference year) so the client just fetches
// a ready brief.
//
// Two cache layers stack: this module-level Map keeps the brief warm across
// requests on a live server instance (and for the whole dev session), and the
// route additionally sets `s-maxage` so a CDN caches the response. `computedAt`
// is stamped once per entry and frozen, so the client can show "calculated N
// minutes ago" — the freshness of the last real computation.
import { getClimate, type Climate } from "./climate";

export interface ClimateBrief extends Climate {
  /** ISO timestamp of when THIS cached brief was actually computed. */
  computedAt: string;
}

type Entry = { brief: ClimateBrief; expires: number };

/** Recompute window — the recent decade moves slowly (ERA5 lags ~5 days), so a
 *  brief stays valid for a while; after this it is recomputed on next access. */
const TTL_MS = 30 * 60_000;
/** Bound the map so a long-lived instance serving many coordinates can't grow
 *  without limit; evict the oldest-inserted entry when full. */
const MAX_ENTRIES = 200;
const cache = new Map<string, Entry>();

/**
 * Return the climate brief for a coordinate + reference year, computing it
 * server-side (reusing the cached /api/climate proxy via `origin`) and caching
 * the result. `computedAt` reflects when the cached entry was built.
 */
export async function getClimateBrief(
  origin: string,
  lat: number,
  lon: number,
  year: number,
  signal?: AbortSignal,
  force = false,
): Promise<ClimateBrief> {
  const key = `${lat.toFixed(3)},${lon.toFixed(3)},${year}`;
  const now = Date.now();
  // `force` (user hit "recompute") skips the warm cache so the ERA5 pulls + maths
  // run fresh and the served brief carries a new `computedAt`.
  const hit = cache.get(key);
  if (!force && hit && hit.expires > now) return hit.brief;

  const climate: Climate = await getClimate(lat, lon, year, signal, new Date(), origin);
  const brief: ClimateBrief = { ...climate, computedAt: new Date().toISOString() };

  if (cache.size >= MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, { brief, expires: now + TTL_MS });
  return brief;
}

/** Test seam: clear the warm cache between cases. */
export function __clearClimateBriefCache(): void {
  cache.clear();
}
