import "server-only";
import { cacheGet, cacheSet } from "@/lib/server/kv-cache";

/**
 * ── Last-known-good caching for data a PAGE'S INDEXABILITY depends on ─────────────────────
 *
 * `cachedJson`'s `shouldCache` guard already refuses to STORE an empty result. That protects the
 * cache; it does not protect the page, because the empty result is still what the caller renders.
 * For a ranking page that is the difference between a live top-30 list and a "once readings
 * arrive" placeholder — and the placeholder is what the index gate sees, so the page goes
 * `noindex` and ISR pins that answer for the whole revalidate window.
 *
 * WHAT THIS FIXES, measured. On 25.08.2026, 376 of the 384 /weather-news URLs in the sitemap
 * served `noindex`. Fetching one of them ALONE returned the full ranking (939 words); fetching six
 * of them CONCURRENTLY dropped two to the empty state (481 words) — the upstream point-fetches
 * shed load under parallelism, and Googlebot crawls in parallel. So the crawler systematically saw
 * a page no visitor sees, and every such render was cached.
 *
 * The rule here is: a value that is good is kept twice — once under the fresh key (short TTL, the
 * normal cache) and once under a LAST-GOOD key with a long TTL. When a producer comes back empty,
 * the last-good value is served instead. That trades absolute freshness for a page that keeps
 * existing, which is the right trade when the alternative is deindexing: the numbers are an hour
 * or a day old, and `at` says so, versus no numbers at all.
 *
 * It is deliberately NOT a general-purpose cache. Use it only where an empty result would change
 * whether the page may be indexed.
 */

/** A cached value together with when it was actually produced. */
export interface Stamped<T> {
  /** ISO timestamp of the producer run that made this value. */
  at: string;
  value: T;
}

/** How long a last-known-good value stays usable. A week: long enough to ride out any upstream
 *  outage worth riding out, short enough that a topic whose data source is permanently gone
 *  eventually stops claiming to have data. */
export const LAST_GOOD_TTL_S = 7 * 24 * 3600;

/**
 * Produce `key`'s value, falling back to the last good one when the fresh run is unusable.
 *
 * @param freshTtlS how long a good value counts as fresh (the normal cache TTL)
 * @param isGood    what "usable" means for this value — for a ranking, "enough rows to index"
 * @param now       injectable clock (tests; production passes nothing)
 */
export async function lastGoodJson<T>(
  key: string,
  freshTtlS: number,
  produce: () => Promise<T>,
  isGood: (v: T) => boolean,
  now: () => Date = () => new Date(),
): Promise<Stamped<T>> {
  const goodKey = `lg:${key}`;
  const hit = await cacheGet<Stamped<T>>(key);
  if (hit && isGood(hit.value)) return hit;

  let produced: T;
  try {
    produced = await produce();
  } catch {
    // A throwing producer is the same situation as an empty one, and the caller of THIS function
    // must not have to know the difference: both mean "no fresh data".
    const fallback = await cacheGet<Stamped<T>>(goodKey);
    if (fallback) return fallback;
    throw new Error(`lastGoodJson: producer failed for ${key} and no last-good value exists`);
  }

  if (isGood(produced)) {
    const stamped: Stamped<T> = { at: now().toISOString(), value: produced };
    await cacheSet(key, stamped, freshTtlS);
    await cacheSet(goodKey, stamped, LAST_GOOD_TTL_S);
    return stamped;
  }

  const fallback = await cacheGet<Stamped<T>>(goodKey);
  // No fallback either: hand back the unusable value and let the caller degrade. This is the only
  // path that can still produce an empty page, and it needs a cold cache AND a failing upstream.
  return fallback ?? { at: now().toISOString(), value: produced };
}

/** Whether a last-known-good value exists for `key` — used by the sitemap to advertise only the
 *  topics whose page can actually be indexed, without re-running any producer. */
export async function hasLastGood<T>(key: string): Promise<boolean> {
  return (await cacheGet<Stamped<T>>(`lg:${key}`)) !== null;
}
