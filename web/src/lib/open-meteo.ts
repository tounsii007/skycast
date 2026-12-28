import { readPrecipitationProbability } from "./precipitation-probability";
import { backendAirQuality, backendForecast, num } from "./weathervio-api";
import { isIanaZone } from "./intl-cache";
import { dedupeRequest } from "./request-dedupe";
import { coarsenCoord } from "./geo-relocalize";
import { provenanceFromHeaders, type DataProvenance } from "./data-provenance";
import { forecastSourceFromHeaders, type ForecastSource } from "./forecast-availability";
import { weatherRetryDelay, WeatherRateLimitError } from "./example-weather";
import type {
  AirQuality,
  CurrentWeather,
  DayPoint,
  Forecast,
  GeoPlace,
  HourPoint,
} from "./types";

// Same-origin API routes — the browser NEVER calls an external origin directly.
// Each route fetches the upstream (Open-Meteo) server-side and returns the same
// JSON body, so the mappers below are unchanged. See src/app/api/*/route.ts.
const API_GEOCODE = "/api/geocode";
const API_FORECAST = "/api/forecast";
const API_BRIEF = "/api/brief";
const API_BRIEFS = "/api/briefs";
const API_AIR = "/api/air";
const API_MARINE = "/api/marine";
const API_GRID = "/api/grid";

// Transient statuses worth retrying: 429 (Open-Meteo throttles heavy bursts —
// the country-grid views fire many coordinates at once) and upstream 5xx.
const RETRYABLE = new Set([429, 500, 502, 503, 504]);
const MAX_RETRIES = 3;

/** The DOMException fetch raises on abort, so callers' name === "AbortError"
 *  checks keep working when we reject a backoff early. */
function abortError(): DOMException {
  return new DOMException("Aborted", "AbortError");
}

/** Backoff for attempt 0,1,2 → ~400/800/1600ms (capped) + jitter to de-sync
 *  the parallel grid requests so they don't re-burst in lockstep. */
function backoffMs(attempt: number): number {
  return Math.min(400 * 2 ** attempt, 4000) + Math.floor(Math.random() * 250);
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason ?? abortError());
    const onAbort = () => {
      clearTimeout(id);
      reject(signal?.reason ?? abortError());
    };
    const id = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

// Single fetch path for every data call. Retries transient 429/5xx responses
// (and network blips) with exponential backoff + jitter so a momentary
// rate-limit self-heals instead of surfacing a hard failure across the app.
// Aborts and non-429 4xx are never retried. The URLs are now SAME-ORIGIN routes
// (which proxy Open-Meteo server-side and pass the 429 through), so this retry
// behaves exactly as before. An optional JSON `body` switches to POST — used by
// the multi-coordinate /api/grid route, whose coordinate lists are too long for
// a GET query string.
async function fetchJSON<T>(url: string, signal?: AbortSignal, body?: unknown, maxRetries: number = MAX_RETRIES): Promise<T> {
  const deadline = AbortSignal.timeout(15000);
  const budget = signal ? AbortSignal.any([signal, deadline]) : deadline;
  const init: RequestInit = body !== undefined
    ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: budget }
    : { signal: budget };
  for (let attempt = 0; ; attempt++) {
    budget.throwIfAborted();
    let res: Response;
    try {
      res = await fetch(url, init);
    } catch (err) {
      budget.throwIfAborted();
      if ((err as { name?: string })?.name === "AbortError" || attempt >= maxRetries) throw err;
      await sleep(backoffMs(attempt), budget);
      continue;
    }
    if (res.ok) {
      const data = await res.json();
      const provenance = provenanceFromHeaders(res.headers);
      const source = forecastSourceFromHeaders(res.headers);
      return ((provenance || source) && data && typeof data === "object" && !Array.isArray(data)
        ? { ...data, ...(provenance ? { _meta: provenance } : {}), ...(source ? { _source: source } : {}) } : data) as T;
    }
    // The server's circuit breaker has already established that the upstream is refusing us.
    // Backing off and asking again would spend the whole retry ladder to be told the same thing —
    // exactly the seconds the breaker exists to save. Fail now so the view drops to
    // last-known-good immediately.
    if ((res.status === 429 || res.status === 503) && res.headers.get("x-circuit-open")) {
      void res.body?.cancel().catch(() => {});
      const message = `Request failed (${res.status}, upstream cooling down)`;
      if (res.status === 429 || res.headers.get("x-upstream-status") === "429") {
        throw new WeatherRateLimitError(message, weatherRetryDelay(res.headers.get("retry-after")));
      }
      throw new Error(message);
    }
    const hardLimit = res.headers.get("x-retryable") === "false" ||
      (res.status === 503 && (await res.json().catch(() => null))?.error === "daily_cap");
    if (!res.bodyUsed) void res.body?.cancel().catch(() => {});
    const delay = weatherRetryDelay(res.headers.get("retry-after"));
    if (!hardLimit && (delay === undefined || delay <= 8000) && RETRYABLE.has(res.status) && attempt < maxRetries) {
      await sleep(delay ?? backoffMs(attempt), budget);
      continue;
    }
    const message = `Request failed (${res.status})`;
    if (res.status === 429 || res.headers.get("x-upstream-status") === "429") {
      throw new WeatherRateLimitError(message, delay);
    }
    throw new Error(message);
  }
}

/**
 * The call every data path actually uses: `fetchJSON` above, with identical requests coalesced.
 *
 * The dashboard composes independent cards that legitimately need the same data, and each owns
 * its own effect — so one homepage load fired /api/air 7× and /api/travel/nearby 6× for just two
 * coordinates, every one of them hitting the rate-limited upstream. Sharing them here fixes all
 * callers at once without coupling the cards together.
 *
 * The caller's `signal` is handed to dedupeRequest (not to the underlying fetch) so one component
 * unmounting cannot abort a request its siblings are still waiting on — see request-dedupe.ts.
 * POST bodies are part of the identity, so /api/briefs batches only share when the coordinate
 * list is genuinely the same.
 */
function getJSON<T>(url: string, signal?: AbortSignal, body?: unknown, maxRetries: number = MAX_RETRIES): Promise<T> {
  const key = body !== undefined ? `${url}::${JSON.stringify(body)}` : url;
  return dedupeRequest<T>(key, (inner) => fetchJSON<T>(url, inner, body, maxRetries), signal);
}

/* ----------------------------- Geocoding ----------------------------- */

interface RawGeo {
  results?: Array<{
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    country_code?: string;
    admin1?: string;
    admin2?: string;
    admin3?: string;
    admin4?: string;
    timezone: string;
    population?: number;
    feature_code?: string;
  }>;
}

function mapGeo(r: NonNullable<RawGeo["results"]>[number]): GeoPlace {
  return {
    id: r.id,
    name: r.name,
    latitude: r.latitude,
    longitude: r.longitude,
    country: r.country ?? "",
    countryCode: r.country_code ?? "",
    admin1: r.admin1,
    admin2: r.admin2,
    admin3: r.admin3,
    admin4: r.admin4,
    timezone: r.timezone,
    population: r.population,
    featureCode: r.feature_code,
  };
}

/** Wo der Suchende steht. Verschiebt NUR die Reihenfolge der Treffer, nie ihren Inhalt. */
export interface GeocodeNear {
  latitude: number;
  longitude: number;
  countryCode?: string;
}

// Worldwide search — cities, villages, towns, municipalities.
//
// `near` ist der Standort des Suchenden. Ohne ihn sortiert die Route wie bisher nach
// Einwohnerzahl; mit ihm gewichtet sie Nähe und Landeszugehörigkeit mit. Der Anlassfall vom
// 31.08.2026: Standort Marburg, Eingabe „Marb“ — unter den zehn Treffern standen Koronadal
// City (Philippinen) und Marbella, aber nicht Marburg. Siehe lib/geo-rank.ts.
//
// Die Koordinaten gehen GERUNDET raus (coarsenCoord, drei Nachkommastellen ≈ 100 m). Für eine
// Sortierung nach Nähe ist das mehr als genug, und die Anfrage landet in einem gemeinsamen
// Zwischenspeicher — sie darf niemanden auf den Hausblock genau ausweisen.
export async function geocode(
  query: string,
  signal?: AbortSignal,
  language = "en",
  count?: number,
  near?: GeocodeNear | null,
): Promise<GeoPlace[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const url =
    `${API_GEOCODE}?q=${encodeURIComponent(q)}&lang=${encodeURIComponent(language)}` +
    (count ? `&count=${count}` : "") +
    (near ? `&near=${coarsenCoord(near.latitude)},${coarsenCoord(near.longitude)}` : "") +
    (near?.countryCode ? `&cc=${encodeURIComponent(near.countryCode)}` : "");
  // ONE retry, not the default three. Geocoding is a type-ahead: the full 400/800/1600ms
  // ladder kept the spinner up for ~3.9s per keystroke-burst during a backend outage (and
  // spent 4 requests doing it) before the UI could say anything at all. A search box has to
  // fail fast — the user's next keystroke is a better recovery than a fourth attempt.
  const data = await getJSON<RawGeo>(url, signal, undefined, 1);
  return (data.results ?? []).map(mapGeo);
}

/* ------------------------------ Forecast ----------------------------- */

// Explicit Open-Meteo response shapes (the exact fields the mappers read) instead
// of a loose Record<string, …>, so a field-name typo is a compile error rather
// than a silent `undefined`. All fields optional: the upstream/MET-Norway fallback
// can omit any of them, which the mappers already handle via `num()` + `?.`.
interface ForecastCurrent {
  time?: string;
  temperature_2m?: number;
  apparent_temperature?: number;
  weather_code?: number;
  is_day?: number;
  wind_speed_10m?: number;
  wind_direction_10m?: number;
  wind_gusts_10m?: number;
  relative_humidity_2m?: number;
  pressure_msl?: number;
  precipitation?: number;
  cloud_cover?: number;
  // Injected by the multi-model blend: model spreads at the current hour (confidence), and the
  // models they were taken from. Absent where fewer than two models had a value.
  temperature_2m_spread?: number;
  wind_speed_10m_spread?: number;
  precipitation_spread?: number;
  spread_models?: string[];
}
interface ForecastHourly {
  time?: string[];
  temperature_2m?: number[];
  apparent_temperature?: number[];
  weather_code?: number[];
  precipitation_probability?: Array<number | null>;
  is_day?: number[];
  wind_speed_10m?: number[];
  wind_direction_10m?: number[];
  wind_gusts_10m?: number[];
  relative_humidity_2m?: number[];
  precipitation?: number[];
  uv_index?: number[];
  cloud_cover?: number[];
  visibility?: number[];
  pressure_msl?: number[];
}
interface ForecastDaily {
  time?: string[];
  weather_code?: number[];
  temperature_2m_max?: number[];
  temperature_2m_min?: number[];
  precipitation_probability_max?: Array<number | null>;
  precipitation_sum?: number[];
  sunrise?: string[];
  sunset?: string[];
  uv_index_max?: number[];
  wind_speed_10m_max?: number[];
  wind_gusts_10m_max?: number[];
}
export interface RawForecast {
  _source?: ForecastSource;
  _meta?: DataProvenance;
  latitude: number;
  longitude: number;
  timezone: string;
  current: ForecastCurrent;
  hourly: ForecastHourly;
  daily?: ForecastDaily;
  /** Compact next-2h minutely nowcast injected by the /api/forecast route. */
  nowcast?: Array<{ time: string; precipitation: number; precipitationProbability: number | null }>;
}

// The exact current/hourly/daily variable sets now live SERVER-SIDE in the
// /api/forecast route (the browser no longer composes the upstream query).

/** Light runtime shape check for a forecast body. A 200-with-garbage upstream
 *  (or a mapped fallback that lost its shape) would otherwise dereference
 *  d.hourly.time / d.current and throw an opaque TypeError deep in the mapper;
 *  surface a clear, typed error up front instead. We only assert the fields the
 *  mapper actually dereferences — current (object) + hourly.time (array). */
function assertForecastShape(d: unknown): asserts d is RawForecast {
  const r = d as Partial<RawForecast> | null;
  if (
    !r ||
    typeof r !== "object" ||
    typeof r.current !== "object" ||
    r.current == null ||
    typeof r.hourly !== "object" ||
    r.hourly == null ||
    !Array.isArray((r.hourly as RawForecast["hourly"]).time)
  ) {
    throw new Error("malformed_forecast");
  }
}

/** Require actual forecast data before treating a provider response as a success. */
export function assertForecastData(d: unknown): asserts d is RawForecast {
  assertForecastShape(d);
  const times = d.hourly.time;
  if (!Number.isFinite(d.current.temperature_2m) || !times?.length ||
      !times.every(time => typeof time === "string" && time.length > 0)) {
    throw new Error("malformed_forecast");
  }
}

export async function getForecast(
  lat: number,
  lon: number,
  signal?: AbortSignal,
  tz?: string,
): Promise<Forecast> {
  // PRIMARY: the shared WEATHERVIO backend (aggregated multi-model forecast — the
  // same source the mobile app and the WetterGetter frontend consume) whenever
  // NEXT_PUBLIC_WEATHERVIO_API is configured. backendForecast() is best-effort:
  // any failure (down, slow, aborted) yields null and we transparently continue
  // on the same-origin /api/forecast route, which proxies Open-Meteo and falls
  // back to MET Norway when that upstream is down/throttled. With the env unset,
  // backendForecast() is a no-op and the route stays the sole path.
  // The resolved place carries an authoritative IANA zone (e.g. "Europe/Berlin"). Prefer it over
  // whatever the upstream reports: when Open-Meteo is throttled the forecast falls back to MET
  // Norway, whose compact product has no zone, so the aggregator stamps a longitude-derived
  // FIXED offset ("Etc/GMT-1") that ignores DST — which made the live clock (and the "now" marker)
  // read 1 h early in summer (UTC+1 instead of CEST/UTC+2). Overriding with the real IANA zone
  // fixes the clock in EVERY path (it only touches the absolute-instant formatting; the naive
  // hourly labels are wall-clock strings and are unaffected). No-op when the upstream already
  // returned the same IANA zone (the normal Open-Meteo timezone=auto case).
  // isIanaZone (not a bare "/" test): "Etc/GMT-9" contains a slash and would otherwise be
  // accepted as authoritative, which is exactly the longitude-derived guess we are overriding.
  const preferTz = (fc: Forecast): Forecast => (isIanaZone(tz) ? { ...fc, timezone: tz! } : fc);

  const viaBackend = await backendForecast(lat, lon, signal, tz);
  if (viaBackend) return preferTz(viaBackend);

  // Pass the location's known IANA zone so a MET Norway fallback can report
  // DST-correct local times (its compact product carries no zone of its own).
  const tzParam = tz ? `&tz=${encodeURIComponent(tz)}` : "";
  const url = `${API_FORECAST}?lat=${lat}&lon=${lon}${tzParam}`;
  const d = await getJSON<RawForecast>(url, signal);
  assertForecastShape(d);

  return preferTz(mapRawForecast(d));
}

/** Map a raw Open-Meteo forecast body to the typed Forecast — shared by the
 *  client getForecast and the server-side SEO-page loader (forecast-server). */
export function mapRawForecast(d: RawForecast, requireWeatherFields = false): Forecast {
  const c = d.current;
  // UV + visibility live in hourly; align to the current hour.
  const nowIdx = nearestHourIndex(d.hourly.time as string[], c.time as string);
  const uv = num(d.hourly.uv_index?.[nowIdx]);
  const vis = num(d.hourly.visibility?.[nowIdx]);

  const current: CurrentWeather = {
    time: String(c.time),
    temperature: num(c.temperature_2m),
    apparentTemperature: num(c.apparent_temperature),
    weatherCode: num(c.weather_code),
    isDay: num(c.is_day) === 1,
    windSpeed: num(c.wind_speed_10m),
    windDirection: num(c.wind_direction_10m),
    windGusts: num(c.wind_gusts_10m),
    humidity: num(c.relative_humidity_2m),
    pressure: num(c.pressure_msl),
    precipitation: num(c.precipitation),
    cloudCover: num(c.cloud_cover),
    uvIndex: uv,
    visibility: vis,
  };

  const hours = (d.hourly.time as string[]) ?? [];
  const hourly: HourPoint[] = hours.flatMap((t, i) => {
    if (requireWeatherFields && (!Number.isFinite(d.hourly.temperature_2m?.[i]) || !Number.isFinite(d.hourly.weather_code?.[i]))) return [];
    return [{
      time: t,
      temperature: num(d.hourly.temperature_2m?.[i]),
      weatherCode: num(d.hourly.weather_code?.[i]),
      precipitationProbability: readPrecipitationProbability(d.hourly.precipitation_probability?.[i]),
      isDay: num(d.hourly.is_day?.[i]) === 1,
      windSpeed: num(d.hourly.wind_speed_10m?.[i]),
      windDirection: num(d.hourly.wind_direction_10m?.[i]),
      apparentTemperature: num(d.hourly.apparent_temperature?.[i]),
      windGusts: num(d.hourly.wind_gusts_10m?.[i]),
      humidity: num(d.hourly.relative_humidity_2m?.[i]),
      precipitation: num(d.hourly.precipitation?.[i]),
      uvIndex: num(d.hourly.uv_index?.[i]),
      cloudCover: num(d.hourly.cloud_cover?.[i]),
      pressure: num(d.hourly.pressure_msl?.[i]),
      visibility: num(d.hourly.visibility?.[i]),
    }];
  });

  // `d.daily?.` throughout: assertForecastShape only guarantees current + hourly,
  // so a valid-but-daily-less body (or daily:null) must degrade to daily:[] rather
  // than crash — matching how mapBrief/mapDaily already treat the same shape.
  const days = (d.daily?.time as string[]) ?? [];
  // A day the upstream has not filled (no max or no min — typically the last day of a 16-day run)
  // is not a forecast day and is DROPPED, not zero-filled: `num(null)` is 0, so it rendered as a
  // sunny "0° / 0°" day at the end of every two-week strip (Bali, 15.09.2026) — and in the city,
  // beach, ski and long-range day lists that round the same field. Only MISSING values count, so a
  // real 0 °C day keeps its numbers.
  const hasTemps = (i: number) =>
    maybe(d.daily?.temperature_2m_max?.[i]) !== undefined && maybe(d.daily?.temperature_2m_min?.[i]) !== undefined &&
    (!requireWeatherFields || Number.isFinite(d.daily?.weather_code?.[i]));
  const daily: DayPoint[] = days.flatMap((t, i) => (hasTemps(i) ? [{
    date: t,
    weatherCode: num(d.daily?.weather_code?.[i]),
    tempMax: num(d.daily?.temperature_2m_max?.[i]),
    tempMin: num(d.daily?.temperature_2m_min?.[i]),
    precipitationProbability: readPrecipitationProbability(d.daily?.precipitation_probability_max?.[i]),
    precipitationSum: num(d.daily?.precipitation_sum?.[i]),
    sunrise: String(d.daily?.sunrise?.[i] ?? ""),
    sunset: String(d.daily?.sunset?.[i] ?? ""),
    uvIndexMax: num(d.daily?.uv_index_max?.[i]),
    windSpeedMax: num(d.daily?.wind_speed_10m_max?.[i]),
    windGustsMax: num(d.daily?.wind_gusts_10m_max?.[i]),
  }] : []));

  return {
    latitude: d.latitude,
    longitude: d.longitude,
    timezone: d.timezone,
    ...(d._source ? { source: d._source } : {}),
    ...(d._meta ? { provenance: d._meta } : {}),
    current,
    hourly,
    daily,
    nowcast: Array.isArray(d.nowcast) && d.nowcast.length ? d.nowcast : undefined,
    // `maybe`, not `num`: an absent spread stays absent. num() made it 0, and 0 is a real reading
    // (the models agree exactly), so "no multi-model data" and "full agreement" were one value.
    tempSpread: maybe(c.temperature_2m_spread),
    windSpread: maybe(c.wind_speed_10m_spread),
    precipSpread: maybe(c.precipitation_spread),
    spreadModels: Array.isArray(c.spread_models)
      ? c.spread_models.filter((m): m is string => typeof m === "string")
      : undefined,
  };
}


/* --------------------------- Current brief --------------------------- */

export interface CurrentBrief {
  temperature: number;
  apparentTemperature: number;
  weatherCode: number;
  isDay: boolean;
  windSpeed: number;
  humidity: number;
  cloudCover: number;
  uvIndexMax: number;
  precipProbMax: number;
  tempMax: number;
  tempMin: number;
  /** IANA timezone (from Open-Meteo `timezone=auto`) — drives each card's live local clock. */
  timezone: string;
}

/** Map one Open-Meteo forecast element to the CurrentBrief shape (reads current.*
 *  + daily.*[0]). Shared by the single-coordinate getCurrentBrief and the
 *  multi-coordinate getBriefsForCoords — the array elements and the single object
 *  have the same shape. `?.` guards tolerate a partial upstream element. Each
 *  element carries its own `timezone` (timezone=auto), so every card keeps its
 *  own live local clock. */
export function mapBrief(d: RawForecast): CurrentBrief {
  const c = d.current ?? {};
  return {
    temperature: num(c.temperature_2m),
    apparentTemperature: num(c.apparent_temperature),
    weatherCode: num(c.weather_code),
    isDay: num(c.is_day) === 1,
    windSpeed: num(c.wind_speed_10m),
    humidity: num(c.relative_humidity_2m),
    cloudCover: num(c.cloud_cover),
    uvIndexMax: num(d.daily?.uv_index_max?.[0]),
    precipProbMax: num(d.daily?.precipitation_probability_max?.[0]),
    tempMax: num(d.daily?.temperature_2m_max?.[0]),
    tempMin: num(d.daily?.temperature_2m_min?.[0]),
    // Guard like every sibling field: a missing zone must stay a string (the type),
    // so a downstream Intl.DateTimeFormat({timeZone:""}) throws and the clock shows
    // its "—" placeholder, instead of `undefined` silently selecting the viewer's zone.
    timezone: d.timezone ?? "",
  };
}

// Minimal payload for ranking many destinations at once.
export async function getCurrentBrief(
  lat: number,
  lon: number,
  signal?: AbortSignal,
  /** The place's IANA zone. Forwarded so a met.no fallback buckets the daily min/max by the
   *  place's LOCAL day instead of a longitude-derived solar offset (see /api/brief). */
  tz?: string,
): Promise<CurrentBrief> {
  const url = `${API_BRIEF}?lat=${lat}&lon=${lon}${isIanaZone(tz) ? `&tz=${encodeURIComponent(tz!)}` : ""}`;
  return mapBrief(await getJSON<RawForecast>(url, signal));
}

// Current briefs for MANY explicit coordinates in ONE multi-coordinate request
// (Open-Meteo returns an index-aligned array). This collapses the Travel
// Explorer's per-destination fan-out (100+ cities = 100+ requests = instant 429)
// into a single round-trip through the same-origin /api/briefs route. The result
// is index-aligned with the inputs; callers pair it back with their destinations.
export async function getBriefsForCoords(
  lats: number[],
  lons: number[],
  signal?: AbortSignal,
): Promise<CurrentBrief[]> {
  if (!lats.length) return [];
  const data = await getJSON<RawForecast | RawForecast[]>(
    API_BRIEFS,
    signal,
    { lats, lons },
  );
  const arr = Array.isArray(data) ? data : [data];
  return arr.map(mapBrief);
}

/* ----------------------------- Grid sample --------------------------- */

export interface GridPoint {
  lat: number;
  lon: number;
  temperature: number;
  windSpeed: number;
  windDirection: number;
  weatherCode: number;
  cloudCover: number;
}

/** Map one multi-coord element to a GridPoint (carries its own lat/lon +
 *  current.* heatmap/wind fields). Shared by getGridSample and
 *  getGridSampleWithDaily. */
function mapGridPoint(d: RawForecast): GridPoint {
  return {
    lat: d.latitude,
    lon: d.longitude,
    temperature: num(d.current?.temperature_2m),
    windSpeed: num(d.current?.wind_speed_10m),
    windDirection: num(d.current?.wind_direction_10m),
    weatherCode: num(d.current?.weather_code),
    cloudCover: num(d.current?.cloud_cover),
  };
}

// Build the n×n lat/lon coordinate lists (row-major: i outer = lat, j inner =
// lon) used by getGridSample. Exported so callers that need a daily field over
// the SAME grid (the country outlook day-selector) can request index-aligned
// coordinates and stay pixel-aligned with the current-conditions grid.
export function buildGridCoords(
  minLat: number,
  maxLat: number,
  minLon: number,
  maxLon: number,
  n: number,
): { lats: number[]; lons: number[] } {
  const lats: number[] = [];
  const lons: number[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      lats.push(minLat + ((maxLat - minLat) * i) / (n - 1));
      lons.push(minLon + ((maxLon - minLon) * j) / (n - 1));
    }
  }
  return { lats, lons };
}

// Sample an n×n grid of current conditions in a single multi-coordinate request.
export async function getGridSample(
  minLat: number,
  maxLat: number,
  minLon: number,
  maxLon: number,
  n: number,
  signal?: AbortSignal,
): Promise<GridPoint[]> {
  const { lats, lons } = buildGridCoords(minLat, maxLat, minLon, maxLon, n);
  const data = await getJSON<RawForecast | RawForecast[]>(
    API_GRID,
    signal,
    { lats, lons, current: true },
  );
  const arr = Array.isArray(data) ? data : [data];
  return arr.map(mapGridPoint);
}

/* ---------------------- Batched current weather ---------------------- */

export interface PointNow {
  temperature: number;
  weatherCode: number;
  isDay: boolean;
}

/** Map one multi-coord element to a PointNow (compact current conditions).
 *  Shared by getCurrentForCoords and getCurrentAndDailyForCoords. */
function mapPointNow(d: RawForecast): PointNow {
  return {
    temperature: num(d.current?.temperature_2m),
    weatherCode: num(d.current?.weather_code),
    isDay: num(d.current?.is_day) === 1,
  };
}

// Current conditions for many explicit coordinates in ONE multi-coordinate
// request (Open-Meteo returns an array, index-aligned with the inputs) — used
// by the city weather map so N cities cost a single network round-trip.
export async function getCurrentForCoords(
  lats: number[],
  lons: number[],
  signal?: AbortSignal,
): Promise<PointNow[]> {
  if (!lats.length) return [];
  const data = await getJSON<RawForecast | RawForecast[]>(
    API_GRID,
    signal,
    { lats, lons, current: true },
  );
  const arr = Array.isArray(data) ? data : [data];
  return arr.map(mapPointNow);
}

/* -------------------- Batched daily (country outlook) ---------------- */

export interface DailyPoint {
  date: string;
  tempMin: number | null;
  tempMax: number | null;
  weatherCode: number;
  /** Max precipitation probability (%) — for the outlook precip layer. */
  precipProb: number;
  /** Daily peak sustained wind (km/h) — for the outlook wind layer. */
  windMax: number;
}

// Daily min/max/weather for many coordinates in ONE multi-coordinate request
// (Open-Meteo returns an index-aligned array). Goes through the same-origin
// /api/grid route (daily only) — unlike getForecast, which proxies the
// single-coordinate WEATHERVIO backend and so can't be batched. Used by the country
// outlook to aggregate a nationwide min/max.
export async function getDailyForCoords(
  lats: number[],
  lons: number[],
  days = 3,
  signal?: AbortSignal,
  maxRetries?: number,
): Promise<DailyPoint[][]> {
  if (!lats.length) return [];
  const data = await getJSON<RawForecast | RawForecast[]>(
    API_GRID,
    signal,
    { lats, lons, daily: true, days },
    maxRetries,
  );
  const arr = Array.isArray(data) ? data : [data];
  return arr.map(mapDaily);
}

/** Extract the per-day min/max/code series from one multi-coord array element.
 *  null (not 0) for a genuine data gap, so nationwide aggregation can skip it
 *  instead of pinning the min/max to a spurious 0 °C. */
function mapDaily(d: RawForecast): DailyPoint[] {
  const times = (d.daily?.time as string[]) ?? [];
  return times.map((t, i) => ({
    date: t,
    tempMin: maybe(d.daily?.temperature_2m_min?.[i]) ?? null,
    tempMax: maybe(d.daily?.temperature_2m_max?.[i]) ?? null,
    weatherCode: num(d.daily?.weather_code?.[i]),
    precipProb: num(d.daily?.precipitation_probability_max?.[i]),
    windMax: num(d.daily?.wind_speed_10m_max?.[i]),
  }));
}

/* ----------------- Combined grid current + daily (one request) ------------- */

// The country outlook needs BOTH the current grid (heatmap + wind) AND a daily
// min/max field over the SAME grid. Open-Meteo returns current + daily together
// for a multi-coordinate request, so fold the two former calls into one — this
// halves the heaviest request (the ~n×n grid) and makes the view far more
// resilient to rate-limiting. `.grid` and `.daily` are index-aligned (same coords).
export async function getGridSampleWithDaily(
  minLat: number,
  maxLat: number,
  minLon: number,
  maxLon: number,
  n: number,
  days = 3,
  signal?: AbortSignal,
  maxRetries?: number,
): Promise<{ grid: GridPoint[]; daily: DailyPoint[][] }> {
  const { lats, lons } = buildGridCoords(minLat, maxLat, minLon, maxLon, n);
  const data = await getJSON<RawForecast | RawForecast[]>(
    API_GRID,
    signal,
    { lats, lons, current: true, daily: true, days },
    maxRetries,
  );
  const arr = Array.isArray(data) ? data : [data];
  return { grid: arr.map(mapGridPoint), daily: arr.map(mapDaily) };
}

// Current conditions AND the daily min/max field for many explicit coordinates
// in ONE request — the city-pill counterpart of getGridSampleWithDaily. Replaces
// a separate current + daily call for the same coordinate set.
export async function getCurrentAndDailyForCoords(
  lats: number[],
  lons: number[],
  days = 3,
  signal?: AbortSignal,
  maxRetries?: number,
): Promise<{ now: PointNow[]; daily: DailyPoint[][] }> {
  if (!lats.length) return { now: [], daily: [] };
  const data = await getJSON<RawForecast | RawForecast[]>(
    API_GRID,
    signal,
    { lats, lons, current: true, daily: true, days },
    maxRetries,
  );
  const arr = Array.isArray(data) ? data : [data];
  return { now: arr.map(mapPointNow), daily: arr.map(mapDaily) };
}

/* ---------------------------- Air quality ---------------------------- */

// Explicit air-quality + marine response shapes (the fields the mappers read),
// all optional — same rationale as the forecast shapes above.
interface AirCurrent {
  time?: string;
  us_aqi?: number;
  european_aqi?: number;
  pm2_5?: number;
  pm10?: number;
  ozone?: number;
  nitrogen_dioxide?: number;
  sulphur_dioxide?: number;
  carbon_monoxide?: number;
  dust?: number;
  alder_pollen?: number;
  birch_pollen?: number;
  grass_pollen?: number;
  mugwort_pollen?: number;
  olive_pollen?: number;
  ragweed_pollen?: number;
}
export interface RawAir {
  current: AirCurrent;
  /** IANA-Zone der naiven `current.time` (Open-Meteo `timezone=auto`). */
  timezone?: string;
  utc_offset_seconds?: number;
  _meta?: DataProvenance;
}
interface MarineCurrent {
  /** Ortszeit der Quelle („YYYY-MM-DDTHH:MM", timezone=auto) — der Anker fuer die
   *  stuendliche Reihe. */
  time?: string;
  wave_height?: number;
  wave_direction?: number;
  wave_period?: number;
}
interface RawMarine {
  current: MarineCurrent;
  hourly?: { time?: string[]; wave_height?: Array<number | null> };
}

export async function getAirQuality(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<AirQuality> {
  // Same PRIMARY/fallback contract as getForecast: WEATHERVIO backend first when
  // configured, else (or on any backend failure) the same-origin /api/air route.
  const viaBackend = await backendAirQuality(lat, lon, signal);
  if (viaBackend) return viaBackend;

  // The air-quality variable set lives SERVER-SIDE in the /api/air route.
  const url = `${API_AIR}?lat=${lat}&lon=${lon}`;
  const d = await getJSON<RawAir>(url, signal);
  return mapRawAir(d);
}

/** Map a raw Open-Meteo air-quality body to the typed AirQuality — shared by the
 *  client getAirQuality + the server-side SEO-page loader (forecast-server). */
export function mapRawAir(d: RawAir): AirQuality {
  const c = d.current;
  return {
    ...(d._meta ? { provenance: d._meta } : {}),
    availability: {
      aqi: typeof c.us_aqi === "number" && Number.isFinite(c.us_aqi),
      pollen: [c.alder_pollen, c.birch_pollen, c.grass_pollen, c.mugwort_pollen, c.olive_pollen, c.ragweed_pollen]
        .every(v => typeof v === "number" && Number.isFinite(v)),
    },
    time: String(c.time),
    // Zone + Offset der naiven Ortszeit durchreichen (nicht umrechnen): ohne sie ist
    // `time` nicht einzuordnen, und jede Anzeige muesste die Zone raten.
    ...(typeof d.timezone === "string" && d.timezone ? { timezone: d.timezone } : {}),
    ...(typeof d.utc_offset_seconds === "number" && Number.isFinite(d.utc_offset_seconds)
      ? { utcOffsetSeconds: d.utc_offset_seconds }
      : {}),
    aqi: num(c.us_aqi),
    euAqi: typeof c.european_aqi === "number" && Number.isFinite(c.european_aqi) ? c.european_aqi : null,
    pm25: num(c.pm2_5),
    pm10: num(c.pm10),
    ozone: num(c.ozone),
    no2: num(c.nitrogen_dioxide),
    so2: num(c.sulphur_dioxide),
    co: num(c.carbon_monoxide),
    dust: num(c.dust),
    pollen: {
      alder: maybe(c.alder_pollen),
      birch: maybe(c.birch_pollen),
      grass: maybe(c.grass_pollen),
      mugwort: maybe(c.mugwort_pollen),
      olive: maybe(c.olive_pollen),
      ragweed: maybe(c.ragweed_pollen),
    },
  };
}

/* ------------------------------ Marine ------------------------------- */

export interface MarineNow {
  waveHeight: number; // m
  waveDirection: number; // deg
  wavePeriod: number; // s
  /** Stuendliche Wellenhoehe der naechsten 24 Stunden (m), beginnend bei der laufenden
   *  Stunde. Leer, wenn die Quelle keine stuendliche Reihe liefert — die Karte zeichnet dann
   *  kein Diagramm, statt eine Nullreihe zu zeigen, die es nicht gibt. */
  series: number[];
  available: boolean;
}

export async function getMarine(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<MarineNow> {
  try {
    const url = `${API_MARINE}?lat=${lat}&lon=${lon}`;
    const d = await getJSON<RawMarine>(url, signal);
    const c = d.current;
    const h = maybe(c.wave_height);
    // Die stuendliche Reihe ab der LAUFENDEN Stunde, damit sie zur Zeitachse der uebrigen
    // Karten passt. Findet sich die laufende Stunde nicht im Raster, faengt die Reihe vorne
    // an — das ist immer noch eine richtige Reihe, nur um Stunden versetzt, und besser als
    // gar keine.
    const ht = d.hourly?.time ?? [];
    const hv = d.hourly?.wave_height ?? [];
    // Die Quelle liefert mit `timezone=auto` ORTSZEIT ohne Zeitzonenangabe. Der Anker muss
    // deshalb aus ihrer eigenen `current.time` kommen; `new Date().toISOString()` waere UTC
    // und haette die Reihe in jeder Zeitzone ausser UTC um Stunden verschoben.
    const nowKey = String(c.time ?? "").slice(0, 13);
    let i0 = ht.findIndex((t) => t.slice(0, 13) === nowKey);
    if (i0 < 0) i0 = 0;
    const series = hv.slice(i0, i0 + 24).map((v) => (typeof v === "number" && Number.isFinite(v) ? v : 0));
    return {
      waveHeight: h ?? 0,
      waveDirection: num(c.wave_direction),
      wavePeriod: num(c.wave_period),
      series: hv.length ? series : [],
      available: h != null,
    };
  } catch {
    return { waveHeight: 0, waveDirection: 0, wavePeriod: 0, series: [], available: false };
  }
}

/* ------------------------------ helpers ------------------------------ */

// `num` (finite-or-0 coercion) is shared with weathervio-api.ts — see its export.

function maybe(v: unknown): number | undefined {
  if (v == null) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

function nearestHourIndex(times: string[], target: string): number {
  if (!times?.length || !target) return 0; // missing current.time → hour-0 fallback (not a crash)
  const t = target.slice(0, 13); // YYYY-MM-DDTHH
  const idx = times.findIndex((x) => x.slice(0, 13) === t);
  return idx >= 0 ? idx : 0;
}
