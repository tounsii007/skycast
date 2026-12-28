import { cache } from "react";
import { getAirQualityExtended, getAirHistoryDirect, getForecastDirect, getHistoryDirect, getSnowDirect } from "@/lib/forecast-server";
import { getFloodData, getFloodMembers, getFloodDrivers } from "@/lib/flood-server";
import { resolveWarnings } from "@/lib/warnings/dispatch";
import type { Warn } from "@/lib/warnings/types";
import { hasAirQualityData, hasForecastData, hasFloodData } from "@/lib/seo/data-quality";
import { cacheGet, cacheSet, cachedJson } from "@/lib/server/kv-cache";
import { withLastGood } from "@/lib/seo/last-good";
import { dtf, safeTimeZone } from "@/lib/intl-cache";
import { fmtZoned } from "@/lib/units";
import type { Forecast } from "@/lib/types";

// Per-request-memoised upstream fetches (React cache), shared by a page's generateMetadata
// (to decide indexability) and its render, so a single request fetches the upstream at most
// once even though both need the result. Each returns null on failure so both call sites see
// the same "unavailable" state and the metadata can noindex a transient thin fallback instead
// of letting an Open-Meteo 429 land it in the index. Recovers to indexable on the next good ISR pass.

/**
 * AQI/pollen extended reading (air-quality + pollen pages), with a LAST-GOOD fallback.
 *
 * WHY THE FALLBACK. The index gate of both pages is `cityDataRobots(city, hasAirQualityData(ext))`,
 * so a null here does not merely thin the page — it writes `noindex` into the ISR entry and keeps
 * it there for the whole 30-minute window. Measured live on 17.09.2026, minutes apart:
 *
 *   79 of 80 sampled /air-quality/* URLs → noindex
 *    4 of 12 sampled a few minutes later → noindex
 *
 * That is an upstream blip (Open-Meteo's air API is this family's only source and rate-limits
 * easily), not a judgement about the city, and Google's guidance for a temporary outage is to keep
 * the URL out of the noindex state. So a good reading is mirrored into the shared KV cache and
 * re-used when the fetch fails: the page renders the last known hour (its freshness note dates it)
 * and stays indexable. A city that has never produced a reading still yields null — the permanent
 * "no CAMS coverage here" case the gate was written for.
 */
const AIR_EXT_STALE_TTL_S = 6 * 3600;
const airExtKey = (lat: number, lon: number) => `airext:v1:${lat.toFixed(3)},${lon.toFixed(3)}`;

export const getAirExtCached = cache(async (lat: number, lon: number) => {
  const key = airExtKey(lat, lon);
  type Ext = Awaited<ReturnType<typeof getAirQualityExtended>>;
  let fresh: Ext | null = null;
  try {
    fresh = await getAirQualityExtended(lat, lon);
  } catch {
    // Wie im Forecast-Pfad (loadForecastWithFallback): nicht nur ein Wurf, auch eine
    // aufgeloeste, aber ungueltige Antwort (200 mit Nullen/leerer Reihe, availability.aqi
    // === false) darf eine bekannte gute Stadt nicht auf noindex kippen.
  }
  if (fresh && hasAirQualityData(fresh)) {
    await cacheSet(key, fresh, AIR_EXT_STALE_TTL_S);
    return fresh;
  }
  const saved = await cacheGet<Ext>(key);
  if (saved && hasAirQualityData(saved)) return saved;
  return fresh;
});

/** Multi-year historical air-quality climatology (/air-quality-history page). Long ISR window —
 *  reanalysis data is effectively static — shared by generateMetadata (index gate) and render.
 *
 *  Plus a SHARED cache of the AGGREGATED result (Redis, in-memory without it): the raw window is
 *  ~5 years of hourly values — 2.7 MB for Berlin — which is over Next's 2 MB fetch-cache limit
 *  ("items over 2MB can not be cached", dev log 15.09.2026). So every ISR regeneration of every
 *  history page downloaded it from Open-Meteo again. The aggregate is a few dozen KB. An empty
 *  aggregate is not stored, so a transient upstream gap does not stick for the whole TTL. */
const AIR_HISTORY_TTL_S = 7 * 24 * 3600;
export const airHistoryKey = (lat: number, lon: number) => `airhist:v1:${lat.toFixed(3)},${lon.toFixed(3)}`;
export const getAirHistoryCached = cache(async (lat: number, lon: number) => {
  try {
    return await cachedJson(airHistoryKey(lat, lon), AIR_HISTORY_TTL_S, () => getAirHistoryDirect(lat, lon), (h) => h.hoursSampled > 0);
  } catch {
    return null;
  }
});

/** GloFAS river discharge + flood analysis (flood-risk + river-weather pages), null on failure —
 *  shared by generateMetadata's index gate and the render so a cell with no real river is
 *  noindexed rather than thin-indexed. Snapping + climatology make this heavier than the others,
 *  so the per-request memo matters more here. */
export const getFloodCached = cache(async (lat: number, lon: number) =>
  // Same last-good rule as the forecast above: /flood-risk and /river-weather gate their index slot
  // on hasFloodData(data), so a GloFAS blip would otherwise noindex a river town for 30 minutes.
  withLastGood("flood", lat, lon, () => getFloodData(lat, lon), hasFloodData),
);

/** Official severe-weather warnings for a coordinate (flood-risk / river-weather pages), keyed
 *  by primitives so React can memoise across the metadata + render passes. Best-effort with a
 *  hard timeout: the source adapters already degrade to [] on any upstream failure, and the whole
 *  page is ISR-cached, so this refreshes at the page's revalidate cadence — the page remains
 *  model guidance that defers to the official source for the authoritative, live view. */
export const getWarningsCached = cache(
  async (lat: number, lon: number, country: string, name: string, admin1: string): Promise<Warn[]> => {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      try {
        return await resolveWarnings({ lat, lon, country, name, admin1, signal: ctrl.signal });
      } finally {
        clearTimeout(timer);
      }
    } catch {
      return [];
    }
  },
);

/** The real 50-member GloFAS ensemble for the flood/river fan chart, null on failure — a heavier
 *  51-series call, so it is cached separately from the scalar flood analysis and only fetched by
 *  the render (not the index gate). Falls back to the percentile chart when absent. */
export const getFloodMembersCached = cache(async (lat: number, lon: number) => {
  try {
    return await getFloodMembers(lat, lon);
  } catch {
    return null;
  }
});

/** Meteorological drivers (rain / soil saturation / snowpack) behind the river discharge, for the
 *  flood/river "what's driving the river" panel — one best-effort Forecast API call on the snapped
 *  cell, null on failure so the panel simply hides. Render-only (the index gate never needs it). */
export const getFloodDriversCached = cache(async (lat: number, lon: number) => {
  try {
    return await getFloodDrivers(lat, lon);
  } catch {
    return null;
  }
});

/**
 * The IANA time zone for a bare COORDINATE, taken from the nearest known place.
 *
 * Views built on a place object can pass `city.timezone` straight through, but several are
 * keyed only by lat/lon — airports (airports.json carries no zone), events, the hourly anchor,
 * push subscriptions. Without a zone they inherit the MET Norway fallback's longitude-derived
 * `Etc/GMT±N`, which cannot express a half-hour zone and ignores DST (up to 1.5 h wrong).
 *
 * React-cached, so several components on one page resolving the same coordinate share a single
 * DB round-trip. Returns undefined on any failure — the caller then simply behaves as before.
 */
export const timezoneForCoords = cache(async (lat: number, lon: number): Promise<string | undefined> => {
  try {
    const { nearestNamedPlace } = await import("@/lib/db/seo");
    const place = await nearestNamedPlace(lat, lon);
    return place?.timezone || undefined;
  } catch {
    return undefined;
  }
});

/** Live forecast (airport / faq / outdoor pages), null on failure. */
const FORECAST_STALE_TTL_S = 6 * 3600;
const forecastKey = (lat: number, lon: number) => `fc:v1:${lat.toFixed(3)},${lon.toFixed(3)}`;
const pendingForecasts = new Map<string, Promise<Forecast | null>>();
const FORECAST_REUSE_MS = process.env.LOCAL_PREVIEW === "1" ? 0 : 60_000;
type SavedForecast = { forecast: Forecast; savedAt: number };

/**
 * The city forecast, with the same LAST-GOOD fallback as the air reading above — and for the same
 * reason, on the family that matters most.
 *
 * `primaryCityRobots(city, hasForecastData(fc))` decides the index slot of every /weather page, so a
 * throw here writes `noindex` into the ISR entry for the whole window. Live audit 17.09.2026 over
 * 340 sampled /weather URLs: 31 answered noindex, among them Aix-en-Provence (140k), Tyler (Texas)
 * and Deerfield Beach — cities whose page had been indexable minutes earlier. Both upstreams
 * (Open-Meteo, then MET Norway) have to fail for the throw to happen, which is exactly the moment
 * the page must NOT drop out of the index.
 *
 * A saved forecast can be reused after a failed or incomplete refresh within its local
 * forecast day. Several consumers label daily[0] as today.
 */
function sameForecastDay(forecast: Forecast, now: number, tz?: string): boolean {
  const timeZone = safeTimeZone(forecast.timezone);
  const requestedZone = safeTimeZone(tz);
  if (!timeZone || (requestedZone && requestedZone !== timeZone)) return false;
  const dateOptions = { year: "numeric", month: "2-digit", day: "2-digit" } as const;
  const todayHere = dtf("sv-SE", { ...dateOptions, timeZone }).format(now);
  const currentDay = fmtZoned(forecast.current.time, "sv-SE", dateOptions, timeZone);
  return forecast.daily[0]?.date === todayHere && currentDay === todayHere;
}

async function loadForecastWithFallback(lat: number, lon: number, key: string, tz?: string): Promise<Forecast | null> {
  const saved = await cacheGet<SavedForecast>(key);
  const now = Date.now();
  const age = saved ? now - saved.savedAt : Infinity;
  const usable = saved && age >= 0 && age < FORECAST_STALE_TTL_S * 1000 &&
    hasForecastData(saved.forecast) && sameForecastDay(saved.forecast, now, tz);
  if (usable && age < FORECAST_REUSE_MS) return saved.forecast;
  let fresh: Forecast | null = null;
  try {
    // tz = the place's IANA zone; keeps the local clock right when the MET Norway fallback
    // (which has no zone of its own) stands in for a throttled Open-Meteo.
    // Next caches HTTP 200 bodies before forecast validation. Keep that raw
    // layer shorter so a partial response does not keep winning after recovery.
    fresh = await getForecastDirect(lat, lon, 300, tz, hasForecastData);
  } catch {
    // Both failed and incomplete refreshes can use the same saved forecast.
  }
  if (fresh && !fresh.example && !fresh.cacheFallback && fresh.provenance?.status !== "stale" &&
      hasForecastData(fresh) && sameForecastDay(fresh, Date.now(), tz)) {
    await cacheSet(key, { forecast: fresh, savedAt: Date.now() }, FORECAST_STALE_TTL_S);
    return fresh;
  }
  if (usable && Date.now() - saved.savedAt < FORECAST_STALE_TTL_S * 1000 &&
      sameForecastDay(saved.forecast, Date.now(), tz)) return { ...saved.forecast, cacheFallback: true };

  // v1 used rounded coordinates and encoded missing probabilities as zero. Let existing
  // entries expire naturally while retaining a compatible local-day fallback.
  const legacy = await cacheGet<Forecast>(forecastKey(lat, lon));
  if (legacy && hasForecastData(legacy) && sameForecastDay(legacy, Date.now(), tz)) {
    return {
      ...legacy,
      hourly: legacy.hourly.map((hour) => ({ ...hour, precipitationProbability: hour.precipitationProbability || null })),
      daily: legacy.daily.map((day) => ({ ...day, precipitationProbability: day.precipitationProbability || null })),
      cacheFallback: true,
    };
  }
  // The mapped current reading may still be useful, but a full previous-day outlook
  // would label yesterday as today and satisfy the metadata gate incorrectly.
  return fresh && hasForecastData(fresh) && !sameForecastDay(fresh, Date.now(), tz)
    ? { ...fresh, daily: [] }
    : fresh;
}

export const getForecastCached = cache(async (lat: number, lon: number, tz?: string) => {
  // Metadata and the page share React's request cache. Different locale requests
  // can also share the same bounded provider attempt within this process.
  const key = `fc:v2:${JSON.stringify([lat, lon, safeTimeZone(tz) ?? null])}`;
  const pending = pendingForecasts.get(key);
  if (pending) return pending;

  const refresh = loadForecastWithFallback(lat, lon, key, tz);
  pendingForecasts.set(key, refresh);
  try {
    return await refresh;
  } finally {
    pendingForecasts.delete(key);
  }
});

/** Recent history (history-city page), null on failure. */
export const getHistoryCached = cache(async (lat: number, lon: number, days: number) => {
  try {
    return await getHistoryDirect(lat, lon, days);
  } catch {
    return null;
  }
});

/** Snow/ski reading (ski-resort page), null on failure — shared by generateMetadata's
 *  index gate and the render so a resort with no live snow data is noindexed, not thin-indexed. */
export const getSnowCached = cache(async (lat: number, lon: number) => {
  try {
    return await getSnowDirect(lat, lon);
  } catch {
    return null;
  }
});
