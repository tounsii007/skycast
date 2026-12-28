import { readPrecipitationProbability } from "./precipitation-probability";
import type { AirQuality, CurrentWeather, DayPoint, Forecast, HourPoint } from "./types";

// Shared WEATHERVIO Spring Boot backend — the same API the mobile app and the
// WetterGetter frontend call. When configured via NEXT_PUBLIC_WEATHERVIO_API it is
// the PRIMARY source (aggregated multi-model forecast); the same-origin /api/*
// proxy routes remain the transparent fallback. With the env unset, every helper
// here is a no-op, so a default build never fires a cross-origin request at a
// backend that may not be running (which would surface as a CSP /
// connection-refused error in the console). When set, its origin must also be in
// the connect-src allowlist (next.config.ts).
const BASE = process.env.NEXT_PUBLIC_WEATHERVIO_API;

/** Combine signals into one that aborts when any does. Prefers the native
 *  AbortSignal.any, with a tiny fallback so we never depend on its availability
 *  (mirrors the server route helper, but kept local so this client module never
 *  imports a route file). When one source fires we remove the listeners we added
 *  to the OTHER sources, so a long-lived caller signal isn't left holding a dead
 *  listener after the request settles. */
function anySignal(signals: AbortSignal[]): AbortSignal {
  const anyFn = (AbortSignal as unknown as { any?: (s: AbortSignal[]) => AbortSignal }).any;
  if (typeof anyFn === "function") return anyFn(signals);
  const ctrl = new AbortController();
  const handlers = new Map<AbortSignal, () => void>();
  const cleanup = () => {
    for (const [s, h] of handlers) s.removeEventListener("abort", h);
    handlers.clear();
  };
  const onAbort = (s: AbortSignal) => {
    if (!ctrl.signal.aborted) ctrl.abort(s.reason);
    cleanup();
  };
  for (const s of signals) {
    if (s.aborted) {
      onAbort(s);
      break;
    }
    const h = () => onAbort(s);
    handlers.set(s, h);
    s.addEventListener("abort", h, { once: true });
  }
  return ctrl.signal;
}

interface RawBackend {
  latitude: number;
  longitude: number;
  timezone: string;
  current: Record<string, number | string | boolean>;
  hourly: Array<Record<string, number | string | boolean>>;
  daily: Array<Record<string, number | string | boolean>>;
  /** Cross-model agreement (Open-Meteo vs MET Norway) — deltaC feeds tempSpread. */
  modelComparison?: { deltaC?: number | null };
}

/**
 * Best-effort fetch from the WEATHERVIO backend (Open-Meteo + MET Norway consensus).
 * Returns null on any failure so callers transparently fall back to direct APIs.
 */
export async function backendForecast(
  lat: number,
  lon: number,
  signal?: AbortSignal,
  tz?: string,
): Promise<Forecast | null> {
  if (!BASE) return null; // no backend configured → caller uses the direct API
  try {
    // One composed signal: our own 4s budget + the caller's abort — same pattern
    // the same-origin proxy routes use (AbortSignal.timeout / .any) instead of a
    // manual setTimeout + AbortController.
    const budget = AbortSignal.timeout(4000);
    const sig = signal ? anySignal([signal, budget]) : budget;
    // Forward the place's IANA zone so the backend's MET Norway fallback can bucket in the correct
    // (DST-aware) zone; harmless if the backend ignores it. The caller additionally overrides the
    // returned timezone with this zone, so the live clock is correct regardless.
    const tzParam = tz ? `&tz=${encodeURIComponent(tz)}` : "";
    const res = await fetch(`${BASE}/forecast?lat=${lat}&lon=${lon}${tzParam}`, { signal: sig });
    if (!res.ok) return null;
    return map((await res.json()) as RawBackend);
  } catch {
    return null;
  }
}

/** Coerce an upstream value to a finite number, defaulting to 0 — the single
 *  number-coercion helper shared with open-meteo.ts (imported there as well). */
export const num = (v: unknown): number => {
  const x = typeof v === "number" ? v : Number(v);
  return Number.isFinite(x) ? x : 0;
};

// Local alias kept so the verbose mapper below stays readable / unchanged.
const n = num;

function map(d: RawBackend): Forecast {
  const c = d.current;
  const current: CurrentWeather = {
    time: String(c.time),
    temperature: n(c.temperature),
    apparentTemperature: n(c.apparentTemperature),
    weatherCode: n(c.weatherCode),
    isDay: c.isDay === true,
    windSpeed: n(c.windSpeed),
    windDirection: n(c.windDirection),
    windGusts: n(c.windGusts),
    humidity: n(c.humidity),
    pressure: n(c.pressure),
    precipitation: n(c.precipitation),
    cloudCover: n(c.cloudCover),
    uvIndex: n(c.uvIndex),
    visibility: n(c.visibility),
  };
  const hourly: HourPoint[] = d.hourly.map((h) => ({
    time: String(h.time),
    temperature: n(h.temperature),
    weatherCode: n(h.weatherCode),
    precipitationProbability: readPrecipitationProbability(h.precipitationProbability),
    isDay: h.isDay === true,
    windSpeed: n(h.windSpeed),
    apparentTemperature: n(h.apparentTemperature),
    windGusts: n(h.windGusts),
    humidity: n(h.humidity),
    precipitation: n(h.precipitation),
    uvIndex: n(h.uvIndex),
    cloudCover: n(h.cloudCover),
    pressure: n(h.pressure),
    visibility: n(h.visibility),
  }));
  const daily: DayPoint[] = d.daily.map((day) => ({
    date: String(day.date),
    weatherCode: n(day.weatherCode),
    tempMax: n(day.tempMax),
    tempMin: n(day.tempMin),
    precipitationProbability: readPrecipitationProbability(day.precipitationProbability),
    precipitationSum: n(day.precipitationSum),
    sunrise: String(day.sunrise),
    sunset: String(day.sunset),
    uvIndexMax: n(day.uvIndexMax),
    windSpeedMax: n(day.windSpeedMax),
    windGustsMax: n(day.windGustsMax),
  }));
  const deltaC = d.modelComparison?.deltaC;
  return {
    latitude: d.latitude,
    longitude: d.longitude,
    timezone: d.timezone,
    current,
    hourly,
    daily,
    ...(typeof deltaC === "number" && Number.isFinite(deltaC) ? { tempSpread: deltaC } : {}),
  };
}

interface RawBackendAir {
  time?: string;
  aqi: number;
  /** Fuehrt das Java-Backend (noch) NICHT — siehe mapAir. */
  euAqi?: number;
  pm25: number;
  pm10: number;
  ozone: number;
  no2: number;
  so2: number;
  co: number;
  dust: number;
  pollen?: Record<string, number>;
}

/**
 * Best-effort air quality from the WEATHERVIO backend — same PRIMARY-when-configured
 * contract as backendForecast(); callers fall back to the same-origin /api/air route.
 */
export async function backendAirQuality(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<AirQuality | null> {
  if (!BASE) return null;
  try {
    const budget = AbortSignal.timeout(4000);
    const sig = signal ? anySignal([signal, budget]) : budget;
    const res = await fetch(`${BASE}/air-quality?lat=${lat}&lon=${lon}`, { signal: sig });
    if (!res.ok) return null;
    return mapAir((await res.json()) as RawBackendAir);
  } catch {
    return null;
  }
}

function mapAir(d: RawBackendAir): AirQuality {
  // Backend pollen keys are already stripped ("alder", "birch", …); absent species
  // stay undefined so the UI can distinguish "no data" from a zero reading.
  const pollen = d.pollen ?? {};
  const p = (k: string): number | undefined => {
    const v = pollen[k];
    return typeof v === "number" && Number.isFinite(v) ? v : undefined;
  };
  return {
    time: String(d.time ?? ""),
    availability: {
      aqi: typeof d.aqi === "number" && Number.isFinite(d.aqi),
      pollen: ["alder", "birch", "grass", "mugwort", "olive", "ragweed"].every(k => p(k) !== undefined),
    },
    aqi: n(d.aqi),
    // Das Backend fuehrt den europaeischen Index heute nicht. `null` statt 0 ist hier
    // wichtig: eine 0 waere auf der EAQI-Skala "sehr gute Luft" und damit eine Behauptung.
    // Die Kachel faellt bei null ehrlich auf den US-Index samt Etikett zurueck.
    euAqi: typeof d.euAqi === "number" && Number.isFinite(d.euAqi) ? d.euAqi : null,
    pm25: n(d.pm25),
    pm10: n(d.pm10),
    ozone: n(d.ozone),
    no2: n(d.no2),
    so2: n(d.so2),
    co: n(d.co),
    dust: n(d.dust),
    pollen: {
      alder: p("alder"),
      birch: p("birch"),
      grass: p("grass"),
      mugwort: p("mugwort"),
      olive: p("olive"),
      ragweed: p("ragweed"),
    },
  };
}
