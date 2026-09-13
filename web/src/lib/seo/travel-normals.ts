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

function remember(key: string, data: TravelNormals): void {
  if (l1.size >= MAX_ENTRIES) l1.delete(l1.keys().next().value as string);
  l1.set(key, { data, expires: Date.now() + TTL_MS });
}

async function loadTravelNormals(lat: number, lon: number, year: number): Promise<TravelNormals | null> {
  const key = `clim-travel:${lat.toFixed(3)},${lon.toFixed(3)},${year}`;
  const hit = l1.get(key);
  if (hit && hit.expires > Date.now()) return hit.data;
  const shared = await cacheGet<TravelNormals>(key).catch(() => null);
  if (shared) {
    remember(key, shared);
    return shared;
  }
  const url = applyOpenMeteoKey(
    `${OM.archive}?latitude=${lat}&longitude=${lon}&start_date=${year - 10}-01-01&end_date=${year - 1}-12-31` +
      `&daily=${TRAVEL_DAILY.join(",")}&timezone=auto`,
  );
  try {
    const res = await ssrFetch(url, { revalidate: WEEK_S, timeoutMs: SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS });
    if (!res.ok) return null;
    const data = mapTravelNormals((await res.json()) as TravelArchive);
    if (!data) return null;
    remember(key, data);
    await cacheSet(key, data, REDIS_TTL_S).catch(() => {});
    return data;
  } catch {
    return null;
  }
}

/** Per-request de-duplicated loader for the best-time page. Never throws. */
export const getTravelNormalsCached = cache((lat: number, lon: number, year: number) =>
  loadTravelNormals(lat, lon, year),
);
