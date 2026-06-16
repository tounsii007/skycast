import { backendForecast } from "./skycast-api";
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

/** Honor a numeric Retry-After header (seconds), capped so the UI never hangs. */
function retryAfterMs(header: string | null): number | undefined {
  if (!header) return undefined;
  const s = Number(header);
  return Number.isFinite(s) ? Math.min(Math.max(s, 0) * 1000, 8000) : undefined;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(abortError());
    const onAbort = () => {
      clearTimeout(id);
      reject(abortError());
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
async function getJSON<T>(url: string, signal?: AbortSignal, body?: unknown): Promise<T> {
  const init: RequestInit = body !== undefined
    ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal }
    : { signal };
  for (let attempt = 0; ; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, init);
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError" || attempt >= MAX_RETRIES) throw err;
      await sleep(backoffMs(attempt), signal);
      continue;
    }
    if (res.ok) return (await res.json()) as T;
    if (RETRYABLE.has(res.status) && attempt < MAX_RETRIES) {
      await sleep(retryAfterMs(res.headers.get("retry-after")) ?? backoffMs(attempt), signal);
      continue;
    }
    throw new Error(`Request failed (${res.status})`);
  }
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
    timezone: r.timezone,
    population: r.population,
    featureCode: r.feature_code,
  };
}

// Worldwide search — cities, villages, towns, municipalities.
export async function geocode(
  query: string,
  signal?: AbortSignal,
  language = "en",
): Promise<GeoPlace[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const url = `${API_GEOCODE}?q=${encodeURIComponent(q)}&lang=${encodeURIComponent(language)}`;
  const data = await getJSON<RawGeo>(url, signal);
  return (data.results ?? []).map(mapGeo);
}

/* ------------------------------ Forecast ----------------------------- */

interface RawForecast {
  latitude: number;
  longitude: number;
  timezone: string;
  current: Record<string, number | string>;
  hourly: Record<string, (number | string)[]>;
  daily: Record<string, (number | string)[]>;
}

// The exact current/hourly/daily variable sets now live SERVER-SIDE in the
// /api/forecast route (the browser no longer composes the upstream query).

export async function getForecast(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<Forecast> {
  // Prefer the shared SKYCAST backend (multi-model); fall back to the same-origin
  // forecast route (which proxies Open-Meteo server-side).
  const viaBackend = await backendForecast(lat, lon, signal);
  if (viaBackend) return viaBackend;

  const url = `${API_FORECAST}?lat=${lat}&lon=${lon}`;
  const d = await getJSON<RawForecast>(url, signal);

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
  const hourly: HourPoint[] = hours.map((t, i) => ({
    time: t,
    temperature: num(d.hourly.temperature_2m?.[i]),
    weatherCode: num(d.hourly.weather_code?.[i]),
    precipitationProbability: num(d.hourly.precipitation_probability?.[i]),
    isDay: num(d.hourly.is_day?.[i]) === 1,
    windSpeed: num(d.hourly.wind_speed_10m?.[i]),
    apparentTemperature: num(d.hourly.apparent_temperature?.[i]),
    windGusts: num(d.hourly.wind_gusts_10m?.[i]),
    humidity: num(d.hourly.relative_humidity_2m?.[i]),
    precipitation: num(d.hourly.precipitation?.[i]),
    uvIndex: num(d.hourly.uv_index?.[i]),
    cloudCover: num(d.hourly.cloud_cover?.[i]),
  }));

  const days = (d.daily.time as string[]) ?? [];
  const daily: DayPoint[] = days.map((t, i) => ({
    date: t,
    weatherCode: num(d.daily.weather_code?.[i]),
    tempMax: num(d.daily.temperature_2m_max?.[i]),
    tempMin: num(d.daily.temperature_2m_min?.[i]),
    precipitationProbability: num(d.daily.precipitation_probability_max?.[i]),
    precipitationSum: num(d.daily.precipitation_sum?.[i]),
    sunrise: String(d.daily.sunrise?.[i] ?? ""),
    sunset: String(d.daily.sunset?.[i] ?? ""),
    uvIndexMax: num(d.daily.uv_index_max?.[i]),
    windSpeedMax: num(d.daily.wind_speed_10m_max?.[i]),
  }));

  return {
    latitude: d.latitude,
    longitude: d.longitude,
    timezone: d.timezone,
    current,
    hourly,
    daily,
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
  uvIndexMax: number;
  precipProbMax: number;
  tempMax: number;
  tempMin: number;
  /** IANA timezone (from Open-Meteo `timezone=auto`) — drives each card's live local clock. */
  timezone: string;
}

// Minimal payload for ranking many destinations at once.
export async function getCurrentBrief(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<CurrentBrief> {
  const url = `${API_BRIEF}?lat=${lat}&lon=${lon}`;
  const d = await getJSON<RawForecast>(url, signal);
  const c = d.current;
  return {
    temperature: num(c.temperature_2m),
    apparentTemperature: num(c.apparent_temperature),
    weatherCode: num(c.weather_code),
    isDay: num(c.is_day) === 1,
    windSpeed: num(c.wind_speed_10m),
    humidity: num(c.relative_humidity_2m),
    uvIndexMax: num(d.daily.uv_index_max?.[0]),
    precipProbMax: num(d.daily.precipitation_probability_max?.[0]),
    tempMax: num(d.daily.temperature_2m_max?.[0]),
    tempMin: num(d.daily.temperature_2m_min?.[0]),
    timezone: d.timezone,
  };
}

/** Map one multi-coordinate Open-Meteo element to the CurrentBrief shape — the
 *  array counterpart of getCurrentBrief's single-object mapper (reads current.* +
 *  daily.*[0]). Each element carries its own `timezone` (timezone=auto), so every
 *  card keeps its own live local clock. */
function mapBrief(d: RawForecast): CurrentBrief {
  const c = d.current ?? {};
  return {
    temperature: num(c.temperature_2m),
    apparentTemperature: num(c.apparent_temperature),
    weatherCode: num(c.weather_code),
    isDay: num(c.is_day) === 1,
    windSpeed: num(c.wind_speed_10m),
    humidity: num(c.relative_humidity_2m),
    uvIndexMax: num(d.daily?.uv_index_max?.[0]),
    precipProbMax: num(d.daily?.precipitation_probability_max?.[0]),
    tempMax: num(d.daily?.temperature_2m_max?.[0]),
    tempMin: num(d.daily?.temperature_2m_min?.[0]),
    timezone: d.timezone,
  };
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
  return arr.map((d) => ({
    lat: d.latitude,
    lon: d.longitude,
    temperature: num(d.current?.temperature_2m),
    windSpeed: num(d.current?.wind_speed_10m),
    windDirection: num(d.current?.wind_direction_10m),
    weatherCode: num(d.current?.weather_code),
    cloudCover: num(d.current?.cloud_cover),
  }));
}

/* ---------------------- Batched current weather ---------------------- */

export interface PointNow {
  temperature: number;
  weatherCode: number;
  isDay: boolean;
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
  return arr.map((d) => ({
    temperature: num(d.current?.temperature_2m),
    weatherCode: num(d.current?.weather_code),
    isDay: num(d.current?.is_day) === 1,
  }));
}

/* -------------------- Batched daily (country outlook) ---------------- */

export interface DailyPoint {
  date: string;
  tempMin: number | null;
  tempMax: number | null;
  weatherCode: number;
}

// Daily min/max/weather for many coordinates in ONE multi-coordinate request
// (Open-Meteo returns an index-aligned array). Goes through the same-origin
// /api/grid route (daily only) — unlike getForecast, which proxies the
// single-coordinate SKYCAST backend and so can't be batched. Used by the country
// outlook to aggregate a nationwide min/max.
export async function getDailyForCoords(
  lats: number[],
  lons: number[],
  days = 3,
  signal?: AbortSignal,
): Promise<DailyPoint[][]> {
  if (!lats.length) return [];
  const data = await getJSON<RawForecast | RawForecast[]>(
    API_GRID,
    signal,
    { lats, lons, daily: true, days },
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
): Promise<{ grid: GridPoint[]; daily: DailyPoint[][] }> {
  const { lats, lons } = buildGridCoords(minLat, maxLat, minLon, maxLon, n);
  const data = await getJSON<RawForecast | RawForecast[]>(
    API_GRID,
    signal,
    { lats, lons, current: true, daily: true, days },
  );
  const arr = Array.isArray(data) ? data : [data];
  const grid: GridPoint[] = arr.map((d) => ({
    lat: d.latitude,
    lon: d.longitude,
    temperature: num(d.current?.temperature_2m),
    windSpeed: num(d.current?.wind_speed_10m),
    windDirection: num(d.current?.wind_direction_10m),
    weatherCode: num(d.current?.weather_code),
    cloudCover: num(d.current?.cloud_cover),
  }));
  return { grid, daily: arr.map(mapDaily) };
}

// Current conditions AND the daily min/max field for many explicit coordinates
// in ONE request — the city-pill counterpart of getGridSampleWithDaily. Replaces
// a separate current + daily call for the same coordinate set.
export async function getCurrentAndDailyForCoords(
  lats: number[],
  lons: number[],
  days = 3,
  signal?: AbortSignal,
): Promise<{ now: PointNow[]; daily: DailyPoint[][] }> {
  if (!lats.length) return { now: [], daily: [] };
  const data = await getJSON<RawForecast | RawForecast[]>(
    API_GRID,
    signal,
    { lats, lons, current: true, daily: true, days },
  );
  const arr = Array.isArray(data) ? data : [data];
  const now: PointNow[] = arr.map((d) => ({
    temperature: num(d.current?.temperature_2m),
    weatherCode: num(d.current?.weather_code),
    isDay: num(d.current?.is_day) === 1,
  }));
  return { now, daily: arr.map(mapDaily) };
}

/* ---------------------------- Air quality ---------------------------- */

interface RawAir {
  current: Record<string, number | string>;
}

export async function getAirQuality(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<AirQuality> {
  // The air-quality variable set lives SERVER-SIDE in the /api/air route.
  const url = `${API_AIR}?lat=${lat}&lon=${lon}`;
  const d = await getJSON<RawAir>(url, signal);
  const c = d.current;
  return {
    time: String(c.time),
    aqi: num(c.us_aqi),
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
  available: boolean;
}

export async function getMarine(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<MarineNow> {
  try {
    const url = `${API_MARINE}?lat=${lat}&lon=${lon}`;
    const d = await getJSON<RawAir>(url, signal);
    const c = d.current;
    const h = maybe(c.wave_height);
    return {
      waveHeight: h ?? 0,
      waveDirection: num(c.wave_direction),
      wavePeriod: num(c.wave_period),
      available: h != null,
    };
  } catch {
    return { waveHeight: 0, waveDirection: 0, wavePeriod: 0, available: false };
  }
}

/* ------------------------------ helpers ------------------------------ */

function num(v: unknown): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

function maybe(v: unknown): number | undefined {
  if (v == null) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

function nearestHourIndex(times: string[], target: string): number {
  if (!times?.length) return 0;
  const t = target.slice(0, 13); // YYYY-MM-DDTHH
  const idx = times.findIndex((x) => x.slice(0, 13) === t);
  return idx >= 0 ? idx : 0;
}
