// SERVER-ONLY: direct Open-Meteo forecast fetch for the SSR/ISR SEO weather
// pages. Unlike the client getForecast() (which self-hops through /api/forecast,
// unreachable at build time and origin-dependent), this hits Open-Meteo directly
// and lets Next cache the result via `next.revalidate` (ISR). Reuses the shared
// field lists + mapRawForecast so it can't drift from the rest of the app.
import { OM, REVGEO, applyOpenMeteoKey } from "@/app/api/_upstream";
import { fetchMetNoForecast, fetchMetNoBriefs, fetchMetNoBriefsSparse } from "@/app/api/_metno";
import {
  FORECAST_CURRENT_VARS,
  FORECAST_HOURLY_VARS,
  FORECAST_DAILY_VARS,
  AIR_CURRENT_VARS,
  BRIEF_CURRENT_VARS,
  BRIEF_DAILY_VARS,
  HISTORY_DAILY_VARS,
} from "@/lib/open-meteo-fields";
import { mapRawForecast, mapRawAir, mapBrief, type RawForecast, type RawAir, type CurrentBrief } from "@/lib/open-meteo";
import { blendForecastBody, FORECAST_MODELS } from "@/lib/forecast-blend";
import { mapHistory, type History, type RawHistory } from "@/lib/history";
import type { Forecast, AirQuality, GeoPlace } from "@/lib/types";

/** Fetch + map the 15-day forecast for a coordinate, server-side, ISR-cached for
 *  `revalidate` seconds. Throws on a non-ok upstream so the page can render a
 *  graceful fallback / 404. */
export async function getForecastDirect(lat: number, lon: number, revalidate = 1800): Promise<Forecast> {
  const url = applyOpenMeteoKey(
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
      `&current=${FORECAST_CURRENT_VARS}&hourly=${FORECAST_HOURLY_VARS}&daily=${FORECAST_DAILY_VARS}` +
      `&models=${FORECAST_MODELS}` + // multi-model blend (collapsed below) — also for SEO pages
      `&timezone=auto&forecast_days=15`,
  );
  try {
    const res = await fetch(url, { next: { revalidate }, headers: { accept: "application/json" } });
    // Collapse per-model keys → blended base keys before the (unchanged) mapper.
    if (res.ok) return mapRawForecast(blendForecastBody(await res.json()) as RawForecast);
  } catch {
    /* network error → MET Norway below */
  }
  // Open-Meteo down/throttled (429) → MET Norway, mapped into the same shape, so the
  // SEO page stays populated instead of falling back to a 404 / "unavailable".
  const metno = await fetchMetNoForecast(lat, lon);
  return mapRawForecast(metno as unknown as RawForecast);
}

/** SERVER-ONLY geocoding (mirrors the /api/geocode proxy, so it honours
 *  WEATHERVIO_BACKEND_ORIGIN) for SSR resolution of places that are NOT in the curated
 *  SEO dataset — e.g. a reverse-geocoded admin division like "délégation de Djerba –
 *  Midoun". Returns [] on any error so callers fall back gracefully (never throws). */
export async function geocodeDirect(query: string, language = "en", revalidate = 86400): Promise<GeoPlace[]> {
  const q = query.trim();
  if (q.length < 2 || q.length > 120) return [];
  const url = `${OM.geocode}?name=${encodeURIComponent(q)}&count=10&language=${encodeURIComponent(language)}&format=json`;
  try {
    const res = await fetch(url, { next: { revalidate }, headers: { accept: "application/json" } });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      results?: Array<{ id?: number; name: string; latitude: number; longitude: number; country?: string; country_code?: string; admin1?: string; timezone?: string; population?: number; feature_code?: string }>;
    };
    return (data.results ?? []).map((r) => ({
      id: r.id ?? 0,
      name: r.name,
      latitude: r.latitude,
      longitude: r.longitude,
      country: r.country ?? "",
      countryCode: r.country_code ?? "",
      admin1: r.admin1,
      timezone: r.timezone ?? "",
      population: r.population,
      featureCode: r.feature_code,
    }));
  } catch {
    return [];
  }
}

/** SERVER-ONLY reverse-geocode (BigDataCloud via REVGEO, honours the backend origin)
 *  → the parent city / locality / region for a coordinate. Used to label a district
 *  with its parent city ("Höchst" → "Frankfurt am Main"). The parent of a fixed
 *  coordinate never changes, so it is cached for a WEEK; returns null on any error
 *  (rate limit / network) so callers degrade gracefully (no parent shown, no break).
 *  Never call this per-item over a large list — it's one cheap, long-cached call. */
export async function reverseGeocodeDirect(
  lat: number,
  lon: number,
  language = "en",
  revalidate = 604800,
): Promise<{ city?: string; locality?: string; principalSubdivision?: string } | null> {
  const url = `${REVGEO}?latitude=${lat}&longitude=${lon}&localityLanguage=${encodeURIComponent(language)}`;
  try {
    const res = await fetch(url, { next: { revalidate }, headers: { accept: "application/json" } });
    if (!res.ok) return null;
    const j = (await res.json()) as { city?: string; locality?: string; principalSubdivision?: string };
    return { city: j.city, locality: j.locality, principalSubdivision: j.principalSubdivision };
  } catch {
    return null;
  }
}

/** Fetch + map the current air-quality (AQI, pollutants, pollen) for a coordinate,
 *  server-side, ISR-cached. Throws on a non-ok upstream. */
export async function getAirQualityDirect(lat: number, lon: number, revalidate = 1800): Promise<AirQuality> {
  const url = applyOpenMeteoKey(`${OM.air}?latitude=${lat}&longitude=${lon}&current=${AIR_CURRENT_VARS}&timezone=auto`);
  const res = await fetch(url, { next: { revalidate }, headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`air_${res.status}`);
  const d = (await res.json()) as RawAir;
  return mapRawAir(d);
}

/** Batched current-brief fetch for MANY coordinates — Open-Meteo returns an
 *  index-aligned array per multi-coordinate call, so N cities cost ~1 request
 *  (chunked at 200 to stay under its cap + URL limits). Index-aligned with the
 *  input. ISR-cached. Powers the /best-weather rankings + /compare pages without
 *  the per-city fan-out that triggers a 429. Throws on a non-ok upstream. */
export async function getBriefsDirect(
  points: Array<{ lat: number; lon: number }>,
  revalidate = 1800,
): Promise<CurrentBrief[]> {
  if (!points.length) return [];
  const CHUNK = 200;
  const out: CurrentBrief[] = [];
  for (let i = 0; i < points.length; i += CHUNK) {
    const slice = points.slice(i, i + CHUNK);
    const lats = slice.map((p) => p.lat).join(",");
    const lons = slice.map((p) => p.lon).join(",");
    const url = applyOpenMeteoKey(
      `${OM.forecast}?latitude=${lats}&longitude=${lons}` +
        `&current=${BRIEF_CURRENT_VARS}&daily=${BRIEF_DAILY_VARS}&timezone=auto&forecast_days=1`,
    );
    let arr: RawForecast[] | null = null;
    try {
      const res = await fetch(url, { next: { revalidate }, headers: { accept: "application/json" } });
      if (res.ok) {
        const data = (await res.json()) as RawForecast | RawForecast[];
        arr = Array.isArray(data) ? data : [data];
      }
    } catch {
      /* network error → MET Norway below */
    }
    if (!arr) {
      // Open-Meteo throttled → bounded per-point MET Norway fallback (the leading
      // contiguous run stays index-aligned with the caller's points), so the
      // /best-weather rankings + /compare populate under a 429 instead of going empty.
      const metno = await fetchMetNoBriefs(slice.map((p) => p.lat), slice.map((p) => p.lon), Math.min(slice.length, 30), 8);
      if (!metno.length) throw new Error("briefs_429");
      arr = metno as unknown as RawForecast[];
    }
    for (const el of arr) out.push(mapBrief(el));
  }
  return out;
}

/** Best-effort briefs for a GRID of independent points (one per country / per city), where
 *  a gap is fine — returns `(CurrentBrief | null)[]`, index-aligned, with `null` for any
 *  point that could not be fetched. Open-Meteo multi-coordinate first (chunked); on a 429 it
 *  falls back to a per-point MET Norway sweep that tolerates gaps (does NOT truncate at the
 *  first failure) and is uncapped up to `metnoCap` — so the /countries + /country grids fill
 *  ~every tile instead of only the leading ~30. Never throws (a dead upstream → all nulls). */
export async function getBriefsSparse(
  points: Array<{ lat: number; lon: number }>,
  opts: { revalidate?: number; metnoCap?: number; metnoConcurrency?: number } = {},
): Promise<(CurrentBrief | null)[]> {
  const { revalidate = 1800, metnoCap = 400, metnoConcurrency = 12 } = opts;
  if (!points.length) return [];
  const CHUNK = 200;
  const out: (CurrentBrief | null)[] = [];
  for (let i = 0; i < points.length; i += CHUNK) {
    const slice = points.slice(i, i + CHUNK);
    const lats = slice.map((p) => p.lat).join(",");
    const lons = slice.map((p) => p.lon).join(",");
    const url = applyOpenMeteoKey(
      `${OM.forecast}?latitude=${lats}&longitude=${lons}` +
        `&current=${BRIEF_CURRENT_VARS}&daily=${BRIEF_DAILY_VARS}&timezone=auto&forecast_days=1`,
    );
    let arr: (RawForecast | null)[] | null = null;
    try {
      const res = await fetch(url, { next: { revalidate }, headers: { accept: "application/json" } });
      if (res.ok) {
        const data = (await res.json()) as RawForecast | RawForecast[];
        arr = Array.isArray(data) ? data : [data];
      }
    } catch {
      /* network error → MET Norway below */
    }
    if (!arr) {
      arr = (await fetchMetNoBriefsSparse(
        slice.map((p) => p.lat),
        slice.map((p) => p.lon),
        Math.min(slice.length, metnoCap),
        metnoConcurrency,
      )) as unknown as (RawForecast | null)[];
    }
    for (let j = 0; j < slice.length; j++) {
      const el = arr[j];
      out.push(el ? mapBrief(el) : null);
    }
  }
  return out;
}

export interface MarineNowDirect {
  waterTemp: number | null;
  waveHeight: number | null;
  wavePeriod: number | null;
}

/** Current sea state for a beach coordinate (sea-surface temperature + waves),
 *  server-side, ISR-cached. Returns nulls (not a throw) on a non-ok upstream —
 *  many inland/edge points have no marine grid, which is a normal "no data" case. */
export async function getMarineDirect(lat: number, lon: number, revalidate = 1800): Promise<MarineNowDirect> {
  try {
    const url = applyOpenMeteoKey(`${OM.marine}?latitude=${lat}&longitude=${lon}&current=sea_surface_temperature,wave_height,wave_period&timezone=auto`);
    const res = await fetch(url, { next: { revalidate }, headers: { accept: "application/json" } });
    if (!res.ok) return { waterTemp: null, waveHeight: null, wavePeriod: null };
    const c = ((await res.json()) as { current?: Record<string, number> }).current ?? {};
    const fin = (v: number | undefined) => (typeof v === "number" && Number.isFinite(v) ? v : null);
    return { waterTemp: fin(c.sea_surface_temperature), waveHeight: fin(c.wave_height), wavePeriod: fin(c.wave_period) };
  } catch {
    return { waterTemp: null, waveHeight: null, wavePeriod: null };
  }
}

export interface SnowDirect {
  snowDepthCm: number | null;
  freshSnow7dCm: number;
  days: Array<{ date: string; snowfallCm: number; tempMax: number; weatherCode: number }>;
  tempMax: number;
  weatherCode: number;
}

/** Snow report for a ski coordinate — current snow depth + the next 7 days of
 *  fresh snow, server-side, ISR-cached. Throws on a non-ok upstream. */
export async function getSnowDirect(lat: number, lon: number, revalidate = 1800): Promise<SnowDirect> {
  const url = applyOpenMeteoKey(
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,weather_code,snow_depth&daily=snowfall_sum,temperature_2m_max,weather_code&timezone=auto&forecast_days=7`,
  );
  const res = await fetch(url, { next: { revalidate }, headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`snow_${res.status}`);
  const d = (await res.json()) as {
    current?: { temperature_2m?: number; weather_code?: number; snow_depth?: number };
    daily?: { time?: string[]; snowfall_sum?: number[]; temperature_2m_max?: number[]; weather_code?: number[] };
  };
  const cur = d.current ?? {};
  const dl = d.daily ?? {};
  const times = dl.time ?? [];
  const days = times.map((date, i) => ({
    date,
    snowfallCm: Number.isFinite(dl.snowfall_sum?.[i]) ? (dl.snowfall_sum![i] as number) : 0,
    tempMax: Number.isFinite(dl.temperature_2m_max?.[i]) ? (dl.temperature_2m_max![i] as number) : 0,
    weatherCode: Number.isFinite(dl.weather_code?.[i]) ? (dl.weather_code![i] as number) : 0,
  }));
  const freshSnow7dCm = days.reduce((s, x) => s + x.snowfallCm, 0);
  return {
    // Open-Meteo snow_depth is in metres → cm.
    snowDepthCm: Number.isFinite(cur.snow_depth) ? Math.round((cur.snow_depth as number) * 100) : null,
    freshSnow7dCm: Math.round(freshSnow7dCm),
    days,
    tempMax: days[0]?.tempMax ?? Number(cur.temperature_2m ?? 0),
    weatherCode: Number(cur.weather_code ?? 0),
  };
}

/** Recent daily history (last 14–30 days) for a coordinate via the forecast
 *  endpoint's past_days look-back, server-side, ISR-cached. Reuses mapHistory so it
 *  matches the /history view. Throws on a non-ok upstream. */
export async function getHistoryDirect(lat: number, lon: number, days = 21, revalidate = 3600): Promise<History> {
  const d = Math.max(14, Math.min(30, Math.round(Number.isFinite(days) ? days : 21)));
  const url = applyOpenMeteoKey(
    `${OM.forecast}?latitude=${lat}&longitude=${lon}&daily=${HISTORY_DAILY_VARS}&past_days=${d}&forecast_days=1&timezone=auto`,
  );
  const res = await fetch(url, { next: { revalidate }, headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`history_${res.status}`);
  return mapHistory((await res.json()) as RawHistory);
}
