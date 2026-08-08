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
import { getClimate, getClimateTrend, buildTrend, mapClimate, ClimateFetchError, type Climate, type ClimateTrend } from "./climate";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch, SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS } from "@/lib/server/upstream";
import { cacheGet, cacheSet } from "@/lib/server/kv-cache";
import { climateQuery, type ClimateSet, type ArchiveResponse } from "@/lib/climate-fields";

export interface ClimateBrief extends Climate {
  /** ISO timestamp of when THIS cached brief was actually computed. */
  computedAt: string;
}

/** Phase-2 payload: just the (year-independent) warming trend + its compute time. */
export interface ClimateTrendBrief {
  trend: ClimateTrend | null;
  computedAt: string;
}

type Entry = { brief: ClimateBrief; expires: number };

/** Recompute window for the CURRENT/future reference year (its partial data still grows). ERA5
 *  reanalysis lags ~5 days AND the month-by-month NORMALS come from the immutable 10-year baseline,
 *  so the brief is stable within a day — a 30-minute window re-hit the daily-capped archive ~48×
 *  more than necessary (a big driver of the "daily limit exceeded" 429s). Default 12 h, env-tunable. */
const TTL_MS = Number(process.env.CLIMATE_CURRENT_TTL_MS) > 0 ? Number(process.env.CLIMATE_CURRENT_TTL_MS) : 12 * 60 * 60_000;
/** Past reference years are IMMUTABLE (ERA5 reanalysis of a finished year never
 *  changes), so once computed a past year is cached effectively forever — it never
 *  re-hits the rate-limited keyless archive again. Only the current/future year
 *  keeps the short recompute window. */
const PAST_TTL_MS = 365 * 24 * 60 * 60_000;
/** Bound the map so a long-lived instance serving many coordinates can't grow
 *  without limit; evict the oldest-inserted entry when full. */
const MAX_ENTRIES = 500;
const cache = new Map<string, Entry>();

// L2 SHARED cache (Redis): the in-memory Map above is L1 — fast but per-process and lost on every
// deploy/restart, so a scaled deploy re-pulled the (rate-limited, multi-decade) ERA5 archive per
// replica and after each restart. The L2 stores the computed brief in the shared Redis so ANY
// replica's warm result serves ALL replicas and survives restarts. Past years are immutable → cached
// 30 days in Redis (memory-conscious vs the 1-year L1); current/future year uses the short window.
const PAST_REDIS_TTL_S = Number(process.env.CLIMATE_PAST_REDIS_TTL_S) > 0 ? Number(process.env.CLIMATE_PAST_REDIS_TTL_S) : 30 * 24 * 60 * 60;

// Negative-cache TTL (seconds) for a TRANSIENT upstream failure (keyless-ERA5 rate-limit / 5xx).
// The climate brief streams inside a Suspense boundary and re-runs on every render, so during an
// Open-Meteo throttle EVERY streamed render of every climate/best-time/event page otherwise re-runs
// the full retry-with-backoff sequence (~2.5 s) AND re-hammers the rate-limited archive — a feedback
// loop that both slows the page and prolongs the throttle. A short negative cache makes concurrent
// renders fast-fail into the graceful-degradation UI instead. Short so recovery is picked up quickly.
const MISS_TTL_S = Number(process.env.CLIMATE_MISS_TTL_S) > 0 ? Number(process.env.CLIMATE_MISS_TTL_S) : 120;
/** Whole-operation deadline for the proxied climate brief. Next replaces the build-time global
 * fetch wrapper while installing its cache, so the signal must originate here to guarantee that
 * an unreachable SITE_URL cannot hold an SSG worker until Next's 300-second page timeout. */
const CLIMATE_BRIEF_TIMEOUT_MS = Math.max(
  2_000,
  Math.min(120_000, Number(process.env.CLIMATE_BRIEF_TIMEOUT_MS) || 15_000),
);

function climateBriefSignal(signal?: AbortSignal): AbortSignal {
  const deadline = AbortSignal.timeout(CLIMATE_BRIEF_TIMEOUT_MS);
  return signal ? AbortSignal.any([signal, deadline]) : deadline;
}

/** Abort-aware delay for the retry backoff. */
function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => { clearTimeout(t); reject(new DOMException("aborted", "AbortError")); }, { once: true });
  });
}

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
  core = false,
): Promise<ClimateBrief> {
  // `core` = the two-phase FAST brief (skips the slow 1960→ trend pull, trend null).
  // It is cached under a separate key so it never overwrites the full brief.
  const key = `${lat.toFixed(3)},${lon.toFixed(3)},${year}${core ? ":core" : ""}`;
  const now = Date.now();
  const isPast = year < new Date().getUTCFullYear();
  const ttlMs = isPast ? PAST_TTL_MS : TTL_MS;
  // `force` (user hit "recompute") skips the warm cache so the ERA5 pulls + maths
  // run fresh and the served brief carries a new `computedAt`.
  const hit = cache.get(key); // L1 (in-process)
  if (!force && hit && hit.expires > now) return hit.brief;
  // L2 (shared Redis): a warm brief from another replica / before a restart. Populate L1 from it so
  // subsequent same-process hits skip Redis too. Best-effort — cacheGet returns null on any error.
  if (!force) {
    const shared = await cacheGet<ClimateBrief>(`clim:${key}`);
    if (shared) {
      cache.set(key, { brief: shared, expires: now + ttlMs });
      return shared;
    }
    // A very recent transient upstream failure is negative-cached — fast-fail into the caller's
    // graceful-degradation path instead of re-running the retry storm on this streamed render.
    if (await cacheGet<number>(`clim-miss:${key}`)) throw new ClimateFetchError(429);
  }

  // Apply one deadline to the complete compute/retry sequence. Passing it into getClimate means
  // every underlying fetch receives a real caller signal even after Next patches global fetch.
  const fetchSignal = climateBriefSignal(signal);

  // The keyless ERA5 archive is rate-limited (each brief = 3 multi-decade pulls), so
  // a brief 429 burst would otherwise fail the view. Retry transient rate-limits /
  // 5xx with backoff before giving up; non-retriable errors (bad coords, abort)
  // propagate immediately.
  const delays = [0, 700, 1800];
  let climate: Climate | null = null;
  try {
    for (let i = 0; i < delays.length; i++) {
      if (fetchSignal.aborted) throw fetchSignal.reason;
      if (delays[i]) await sleep(delays[i], fetchSignal);
      try {
        climate = await getClimate(lat, lon, year, fetchSignal, new Date(), origin, core ? { skipTrend: true } : undefined);
        break;
      } catch (e) {
        const retriable = e instanceof ClimateFetchError && (e.status === 429 || e.status >= 500);
        if (!retriable || i === delays.length - 1) throw e;
      }
    }
  } catch (e) {
    // Negative-cache a TRANSIENT upstream failure (rate-limit / 5xx) — not a bad-coord/abort — so the
    // next streamed renders during the throttle skip this whole retry sequence (see MISS_TTL_S).
    if (e instanceof ClimateFetchError && (e.status === 429 || e.status >= 500)) {
      await cacheSet(`clim-miss:${key}`, 1, MISS_TTL_S).catch(() => {});
    }
    throw e;
  }
  const brief: ClimateBrief = { ...climate!, computedAt: new Date().toISOString() };

  if (cache.size >= MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  // L1 (in-process): past years immutable → ~1y; current/future year uses the short window.
  cache.set(key, { brief, expires: now + ttlMs });
  // L2 (shared Redis, best-effort): past years 30 days, current year the short window.
  await cacheSet(`clim:${key}`, brief, isPast ? PAST_REDIS_TTL_S : Math.floor(TTL_MS / 1000));
  return brief;
}

/** Fetch one ERA5 archive pull DIRECTLY from the upstream (bypassing the same-origin
 *  /api/climate proxy). SSR SEO pages (e.g. /best-time-to-visit) must not hop through
 *  SITE_URL — that points at the PROD origin, so in dev (or any deploy where SITE_URL
 *  ≠ the running host) the hop fails and the page renders its data-less fallback. This
 *  mirrors getForecastDirect: same OM.archive endpoint + field set the proxy uses, with
 *  Next `revalidate` doing the caching. */
async function fetchArchiveDirect(
  lat: number,
  lon: number,
  start: string,
  end: string,
  set: ClimateSet,
  revalidate: number,
  signal?: AbortSignal,
): Promise<ArchiveResponse> {
  const url = applyOpenMeteoKey(
    `${OM.archive}?latitude=${lat}&longitude=${lon}&start_date=${start}&end_date=${end}${climateQuery(set)}&timezone=auto`,
  );
  const res = await ssrFetch(url, { revalidate, signal, timeoutMs: SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS });
  if (!res.ok) throw new ClimateFetchError(res.status);
  return (await res.json()) as ArchiveResponse;
}

/**
 * Same climate brief as getClimateBrief, but fetched DIRECTLY from the ERA5 upstream
 * instead of through `${SITE_URL}/api/climate`. Use this from SSR/ISR SEO pages so the
 * brief is reliable regardless of what SITE_URL points at. Completed ranges (baseline +
 * trend) revalidate weekly; the partial reference year hourly. Warm-cached like the proxy
 * variant (separate ":d" key so the two never collide).
 */
export async function getClimateBriefDirect(
  lat: number,
  lon: number,
  year: number,
  signal?: AbortSignal,
  force = false,
  core = false,
): Promise<ClimateBrief> {
  // `core` = the two-phase FAST brief (skips the slow 1960→ trend pull, trend null), cached under a
  // separate key so it never overwrites the full brief. `force` (recompute) skips the warm caches.
  const key = `${lat.toFixed(3)},${lon.toFixed(3)},${year}:d${core ? ":core" : ""}`;
  const now = Date.now();
  const isPast = year < new Date().getUTCFullYear();
  const ttlMs = isPast ? PAST_TTL_MS : TTL_MS;
  const hit = cache.get(key); // L1 (in-process)
  if (!force && hit && hit.expires > now) return hit.brief;
  // L2 (shared Redis): a warm brief from another replica / before a restart. This is the heaviest
  // ERA5 consumer (best-time-to-visit), so sharing it across replicas + restarts matters most here.
  if (!force) {
    const shared = await cacheGet<ClimateBrief>(`clim:${key}`);
    if (shared) {
      cache.set(key, { brief: shared, expires: now + ttlMs });
      return shared;
    }
    // A very recent transient failure is negative-cached (see MISS_TTL_S): the streamed climate
    // Suspense re-runs per render, so without this every render during an Open-Meteo throttle re-runs
    // the whole retry sequence AND re-hammers the rate-limited archive. Prefer a stale brief if we have
    // one; otherwise fast-fail into the caller's graceful-degradation path instead of the retry storm.
    if (await cacheGet<number>(`clim-miss:${key}`)) {
      if (hit) return hit.brief;
      throw new ClimateFetchError(429);
    }
  }

  const currentYear = new Date().getUTCFullYear();
  const yearEnd = year < currentYear ? `${year}-12-31` : new Date().toISOString().slice(0, 10);
  const baseStart = `${year - 10}-01-01`;
  const baseEnd = `${year - 1}-12-31`;
  const trendEnd = `${currentYear - 1}-12-31`;
  const WEEK = 7 * 24 * 60 * 60;
  const HOUR = 60 * 60;
  // The REQUIRED pulls (baseline normals + reference year) are retried on transient throttling
  // (Open-Meteo minutely 429 / 5xx) with backoff, so best-time doesn't collapse to an empty page
  // over a blip. On FINAL failure — e.g. the ERA5 archive's DAILY quota is spent — serve a STALE
  // cached brief (expired but structurally valid) instead of nothing: climate normals barely move,
  // so slightly-stale beats "unavailable". Only give up when there is nothing cached at all.
  // The optional 1960→ trend pull is the single slowest fetch (~65 years of daily temp). Kick it
  // off HERE so it runs CONCURRENTLY with the required normals/yr pulls instead of sequentially
  // after them — cold time drops from (normals∥yr) + trend to max(normals, yr, trend). It's
  // fire-and-forget (own .catch) so a throttle on it never blocks the page, and an early stale
  // return below simply leaves it to settle harmlessly in the background.
  const trendP: Promise<ArchiveResponse | null> = core
    ? Promise.resolve(null)
    : fetchArchiveDirect(lat, lon, "1960-01-01", trendEnd, "temp", WEEK, signal).catch(() => null);

  const delays = [0, 600, 1500];
  let normals: ArchiveResponse | null = null;
  let yr: ArchiveResponse | null = null;
  for (let i = 0; i < delays.length; i++) {
    if (signal?.aborted) throw new DOMException("aborted", "AbortError");
    if (delays[i]) await sleep(delays[i], signal);
    try {
      [normals, yr] = await Promise.all([
        fetchArchiveDirect(lat, lon, baseStart, baseEnd, "full", WEEK, signal),
        fetchArchiveDirect(lat, lon, `${year}-01-01`, yearEnd, "full", HOUR, signal),
      ]);
      break;
    } catch (e) {
      const retriable = e instanceof ClimateFetchError && (e.status === 429 || e.status >= 500);
      if (!retriable || i === delays.length - 1) {
        if (hit) return hit.brief; // stale-but-useful beats an empty page
        // No stale to serve → negative-cache a transient failure so the next render fast-fails.
        if (e instanceof ClimateFetchError && (e.status === 429 || e.status >= 500)) {
          await cacheSet(`clim-miss:${key}`, 1, MISS_TTL_S).catch(() => {});
        }
        throw e;
      }
    }
  }
  // Trend already in flight (started above) — just await the settled result.
  const trend = await trendP;
  const brief: ClimateBrief = { ...mapClimate(normals!, yr!, trend, year), computedAt: new Date().toISOString() };

  if (cache.size >= MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, { brief, expires: now + ttlMs }); // L1
  await cacheSet(`clim:${key}`, brief, isPast ? PAST_REDIS_TTL_S : Math.floor(TTL_MS / 1000)); // L2 (best-effort)
  return brief;
}

/** Trend brief cache — keyed by coordinate only (the 1960→ trend is year-independent). */
const trendCache = new Map<string, { brief: ClimateTrendBrief; expires: number }>();
/** A computed trend stays valid a week (it only shifts when a new year completes). */
const TREND_TTL_MS = 7 * 24 * 60 * 60_000;

/**
 * Phase-2 loader for the /climate view: ONLY the long (1960→) warming-trend pull + fit,
 * so the core brief renders first and the trend chart fills in after. Coordinate-keyed
 * (year-independent) and memoized. getClimateTrend() returns null on a throttled pull, so
 * a null result is cached only briefly (retry next visit) while a real trend is kept a week.
 */
export async function getClimateTrendBrief(
  origin: string,
  lat: number,
  lon: number,
  signal?: AbortSignal,
  force = false,
): Promise<ClimateTrendBrief> {
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const now = Date.now();
  const hit = trendCache.get(key);
  if (!force && hit && hit.expires > now) return hit.brief;

  const trend = await getClimateTrend(lat, lon, signal, new Date(), origin);
  const brief: ClimateTrendBrief = { trend, computedAt: new Date().toISOString() };

  if (trendCache.size >= MAX_ENTRIES) {
    const oldest = trendCache.keys().next().value;
    if (oldest !== undefined) trendCache.delete(oldest);
  }
  trendCache.set(key, { brief, expires: now + (trend ? TREND_TTL_MS : 60_000) });
  return brief;
}

/** Phase-2 trend loader fetched DIRECTLY from the ERA5 upstream (no `${origin}/api/climate` hop).
 *  Same reliability rationale as getClimateBriefDirect: a server-side request's `url.origin` is not
 *  a routable address from inside the container, so the proxy hop fails there. Coordinate-keyed
 *  (year-independent), memoized under a ":d" key so it never collides with the hop variant. */
export async function getClimateTrendBriefDirect(
  lat: number,
  lon: number,
  signal?: AbortSignal,
  force = false,
): Promise<ClimateTrendBrief> {
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}:d`;
  const now = Date.now();
  const hit = trendCache.get(key);
  if (!force && hit && hit.expires > now) return hit.brief;

  const trendEnd = `${new Date().getUTCFullYear() - 1}-12-31`;
  const WEEK = 7 * 24 * 60 * 60;
  const raw = await fetchArchiveDirect(lat, lon, "1960-01-01", trendEnd, "temp", WEEK, signal).catch(() => null);
  const trend = buildTrend(raw);
  const brief: ClimateTrendBrief = { trend, computedAt: new Date().toISOString() };

  if (trendCache.size >= MAX_ENTRIES) {
    const oldest = trendCache.keys().next().value;
    if (oldest !== undefined) trendCache.delete(oldest);
  }
  trendCache.set(key, { brief, expires: now + (trend ? TREND_TTL_MS : 60_000) });
  return brief;
}

/** Test seam: clear the warm cache between cases. */
export function __clearClimateBriefCache(): void {
  cache.clear();
  trendCache.clear();
}
