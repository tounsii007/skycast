// Monthly TRAVEL normals the shared climate brief does not carry: the average daily maximum wind,
// sunshine hours per day and mean relative humidity — the "what is it like to be there" figures a
// month-by-month travel table needs beyond temperature and rain.
//
// DELIBERATELY A SEPARATE ARCHIVE REQUEST, not three more fields in CLIMATE_DAILY_FULL. That field
// set is part of the URL every /climate and best-time brief is cached under (Java Caffeine + the
// Postgres L2 `om_immutable_cache`), so widening it would turn every cached city into a miss at
// once and re-pull the full ten-year baseline for all of them. This request is its own URL, made
// only by the best-time page, and cached like the brief: in-process, then Redis, then (for free) the
// Java tier's immutable-archive cache, because the window ends in the past.
//
// OPTIONAL BY CONTRACT: any failure resolves to null and the page hides the three columns. A missing
// wind figure must never cost the page its temperature and rainfall.
import { cache } from "react";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch, SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS } from "@/lib/server/upstream";
import { cacheGet, cacheSet } from "@/lib/server/kv-cache";
import { monthlyMeans } from "@/lib/climate";

/** The daily ERA5 fields this request asks for (verified against the archive API, 13.09.2026). */
export const TRAVEL_DAILY = ["wind_speed_10m_max", "sunshine_duration", "relative_humidity_2m_mean"] as const;
type TravelField = (typeof TRAVEL_DAILY)[number];

export interface TravelNormals {
  /** Mean of the daily MAXIMUM 10-m wind speed, km/h — the breezy part of the day, not the calm. */
  windMax: Array<number | null>;
  /** Mean sunshine per day, hours (ERA5 `sunshine_duration`, delivered in seconds). */
  sunHours: Array<number | null>;
  /** Mean relative humidity, %. */
  humidity: Array<number | null>;
}

interface TravelArchive {
  daily?: { time?: string[] } & Partial<Record<TravelField, Array<number | null>>>;
}

/** Pure mapper (unit-tested). null when the response carries no usable month at all. */
export function mapTravelNormals(raw: TravelArchive | null | undefined): TravelNormals | null {
  const d = raw?.daily;
  const time = d?.time ?? [];
  if (!time.length) return null;
  const sunH = (d?.sunshine_duration ?? []).map((s) =>
    s == null || !Number.isFinite(Number(s)) ? null : Number(s) / 3600,
  );
  const out: TravelNormals = {
    windMax: monthlyMeans(time, d?.wind_speed_10m_max ?? []),
    sunHours: monthlyMeans(time, sunH),
    humidity: monthlyMeans(time, d?.relative_humidity_2m_mean ?? []),
  };
  return [...out.windMax, ...out.sunHours, ...out.humidity].some((v) => v != null) ? out : null;
}

// The window is the same ten complete years the climate brief uses, and it is immutable until New
// Year changes the key — so a long TTL costs nothing in freshness.
const TTL_MS = 30 * 24 * 60 * 60_000;
const REDIS_TTL_S = 30 * 24 * 60 * 60;
const WEEK_S = 7 * 24 * 60 * 60;
const MAX_ENTRIES = 500;
const l1 = new Map<string, { data: TravelNormals; expires: number }>();

// ── LOAD SHEDDING — this pull must never be the reason the page's other weather fails ─────────
// Where the failures come from (api logs, 14.09.2026 00:07–06:15 UTC): 193 travel pulls failed, 99
// after the Java tier's 10-s socket timeout and 85 in under 100 ms. NOT a breaker — the Java breaker
// never opened on 13.09 or 14.09 (open answers 503, and not one was logged). The fast ones are
// nginx 502 pages from Open-Meteo's commercial archive host itself, transient (the same URLs answer
// 200 in 0.2 s later); the slow ones are that host's tail latency, which for exactly these three
// fields is 2–5× the free host's (3.5 / 7.3 / 17 s against 1–2.3 s, measured from the VPS). The
// Java tier therefore gives the archive its own breaker (`open-meteo-archive`, no retry) and a
// 30-s socket budget, so a slow pull still lands in its immutable L2 after this page gave up at
// SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS. On this side, a pull that is merely nice to have may not
// compete with the pulls the page cannot do without:
//   • at most MAX_INFLIGHT travel pulls per replica; when that is full, SKIP (the page renders
//     without the three columns) instead of queueing behind a slow upstream,
//   • a failed place is negative-cached for MISS_TTL_S, so an upstream outage costs one attempt per
//     place per 15 minutes rather than one per render, and
//   • its own ssrFetch breaker bucket (TRAVEL_BREAKER): the climate brief — this page's
//     temperatures and rainfall — calls the same /archive endpoint, and a run of failed travel
//     pulls must not open the breaker that brief goes through.
// None of it affects the steady state: a successful pull is cached for 30 days here and forever in
// the Java L2 (the window is immutable ERA5), so only first visits ever reach the upstream.
export const MAX_INFLIGHT = 2;
const MISS_TTL_S = 15 * 60;
export const TRAVEL_BREAKER = "travel";
let inflight = 0;

function remember(key: string, data: TravelNormals): void {
  if (l1.size >= MAX_ENTRIES) l1.delete(l1.keys().next().value as string);
  l1.set(key, { data, expires: Date.now() + TTL_MS });
}

/** Exported for the load-shedding tests; pages use getTravelNormalsCached. Never throws. */
export async function loadTravelNormals(lat: number, lon: number, year: number): Promise<TravelNormals | null> {
  const key = `clim-travel:${lat.toFixed(3)},${lon.toFixed(3)},${year}`;
  const hit = l1.get(key);
  if (hit && hit.expires > Date.now()) return hit.data;
  const shared = await cacheGet<TravelNormals>(key).catch(() => null);
  if (shared) {
    remember(key, shared);
    return shared;
  }
  if (await cacheGet<number>(`${key}:miss`).catch(() => null)) return null;
  if (inflight >= MAX_INFLIGHT) return null; // shed — do NOT negative-cache, nothing failed
  const miss = () => cacheSet(`${key}:miss`, 1, MISS_TTL_S).catch(() => {});
  const url = applyOpenMeteoKey(
    `${OM.archive}?latitude=${lat}&longitude=${lon}&start_date=${year - 10}-01-01&end_date=${year - 1}-12-31` +
      `&daily=${TRAVEL_DAILY.join(",")}&timezone=auto`,
  );
  inflight++;
  try {
    const res = await ssrFetch(url, {
      revalidate: WEEK_S,
      timeoutMs: SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS,
      breakerKey: TRAVEL_BREAKER,
    });
    if (!res.ok) {
      await miss();
      return null;
    }
    const data = mapTravelNormals((await res.json()) as TravelArchive);
    if (!data) return null;
    remember(key, data);
    await cacheSet(key, data, REDIS_TTL_S).catch(() => {});
    return data;
  } catch {
    await miss();
    return null;
  } finally {
    inflight--;
  }
}

/** Per-request de-duplicated loader for the best-time page. Never throws. */
export const getTravelNormalsCached = cache((lat: number, lon: number, year: number) =>
  loadTravelNormals(lat, lon, year),
);
