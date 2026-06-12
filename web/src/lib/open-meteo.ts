import { backendForecast } from "./skycast-api";
import type {
  AirQuality,
  CurrentWeather,
  DayPoint,
  Forecast,
  GeoPlace,
  HourPoint,
} from "./types";

const GEO = "https://geocoding-api.open-meteo.com/v1";
const FORECAST = "https://api.open-meteo.com/v1/forecast";
const AIR = "https://air-quality-api.open-meteo.com/v1/air-quality";
const MARINE = "https://marine-api.open-meteo.com/v1/marine";

async function getJSON<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return (await res.json()) as T;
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
  const url = `${GEO}/search?name=${encodeURIComponent(q)}&count=10&language=${encodeURIComponent(language)}&format=json`;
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

const CURRENT_VARS = [
  "temperature_2m",
  "relative_humidity_2m",
  "apparent_temperature",
  "is_day",
  "precipitation",
  "weather_code",
  "cloud_cover",
  "pressure_msl",
  "wind_speed_10m",
  "wind_direction_10m",
  "wind_gusts_10m",
].join(",");

const HOURLY_VARS = [
  "temperature_2m",
  "weather_code",
  "precipitation_probability",
  "is_day",
  "wind_speed_10m",
  "uv_index",
  "visibility",
  "apparent_temperature",
  "relative_humidity_2m",
  "wind_gusts_10m",
  "precipitation",
  "cloud_cover",
].join(",");

const DAILY_VARS = [
  "weather_code",
  "temperature_2m_max",
  "temperature_2m_min",
  "sunrise",
  "sunset",
  "uv_index_max",
  "precipitation_probability_max",
  "precipitation_sum",
  "wind_speed_10m_max",
].join(",");

export async function getForecast(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<Forecast> {
  // Prefer the shared SKYCAST backend (multi-model); fall back to direct Open-Meteo.
  const viaBackend = await backendForecast(lat, lon, signal);
  if (viaBackend) return viaBackend;

  const url =
    `${FORECAST}?latitude=${lat}&longitude=${lon}` +
    `&current=${CURRENT_VARS}&hourly=${HOURLY_VARS}&daily=${DAILY_VARS}` +
    `&timezone=auto&forecast_days=15`;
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
  const url =
    `${FORECAST}?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,relative_humidity_2m` +
    `&daily=uv_index_max,precipitation_probability_max,temperature_2m_max,temperature_2m_min` +
    `&timezone=auto&forecast_days=1`;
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

// Sample an n×n grid of current conditions in a single multi-coordinate request.
export async function getGridSample(
  minLat: number,
  maxLat: number,
  minLon: number,
  maxLon: number,
  n: number,
  signal?: AbortSignal,
): Promise<GridPoint[]> {
  const lats: number[] = [];
  const lons: number[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      lats.push(minLat + ((maxLat - minLat) * i) / (n - 1));
      lons.push(minLon + ((maxLon - minLon) * j) / (n - 1));
    }
  }
  const url =
    `${FORECAST}?latitude=${lats.map((x) => x.toFixed(3)).join(",")}` +
    `&longitude=${lons.map((x) => x.toFixed(3)).join(",")}` +
    `&current=temperature_2m,wind_speed_10m,wind_direction_10m,weather_code,cloud_cover&timezone=auto`;
  const data = await getJSON<RawForecast | RawForecast[]>(url, signal);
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
  const url =
    `${FORECAST}?latitude=${lats.map((x) => x.toFixed(3)).join(",")}` +
    `&longitude=${lons.map((x) => x.toFixed(3)).join(",")}` +
    `&current=temperature_2m,weather_code,is_day&timezone=auto`;
  const data = await getJSON<RawForecast | RawForecast[]>(url, signal);
  const arr = Array.isArray(data) ? data : [data];
  return arr.map((d) => ({
    temperature: num(d.current?.temperature_2m),
    weatherCode: num(d.current?.weather_code),
    isDay: num(d.current?.is_day) === 1,
  }));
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
  const vars = [
    "us_aqi",
    "pm2_5",
    "pm10",
    "ozone",
    "nitrogen_dioxide",
    "sulphur_dioxide",
    "carbon_monoxide",
    "dust",
    "alder_pollen",
    "birch_pollen",
    "grass_pollen",
    "mugwort_pollen",
    "olive_pollen",
    "ragweed_pollen",
  ].join(",");
  const url = `${AIR}?latitude=${lat}&longitude=${lon}&current=${vars}&timezone=auto`;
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
    const url = `${MARINE}?latitude=${lat}&longitude=${lon}&current=wave_height,wave_direction,wave_period&timezone=auto`;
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
