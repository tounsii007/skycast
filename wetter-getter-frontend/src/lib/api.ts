import "server-only";
import type { AirQuality, ForecastResponse, WeatherAlert, DetailedHour, DetailedMinute, HourlyMinutelyResponse } from "./types";
import { mockAir, mockForecast } from "./mock";
import { codeToKind, reconcileCurrentCode } from "./weather";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { resolveOfficialAlerts, toAlertLocale } from "./alerts";
import { rankDestinations, type ExploreCategory, type RankedDestination } from "./explore";

// Data layer. Priority:
//   1. weathervio Spring Boot backend  (BACKEND_URL, same DTO contract) — used in prod/docker
//   2. Open-Meteo public APIs          (the exact upstreams the backend proxies) — dev default
//   3. deterministic mock              (fully offline) — last resort
//
// Everything is server-side (this module is `server-only`), so there is no CORS and
// no API key. Next's fetch cache (revalidate) keeps upstream calls cheap.

const BACKEND_URL = process.env.BACKEND_URL; // e.g. http://localhost:8080/api/v1
const OM_FORECAST = "https://api.open-meteo.com/v1/forecast";
const OM_AIR = "https://air-quality-api.open-meteo.com/v1/air-quality";
const OM_MARINE = "https://marine-api.open-meteo.com/v1/marine";

const TIMEOUT_MS = 6000;

async function timed<T>(p: Promise<T>): Promise<T> {
  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    return await p;
  } finally {
    clearTimeout(to);
  }
}

async function fetchJson(url: string, revalidate: number): Promise<any> {
  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: ctrl.signal, next: { revalidate } });
    if (!res.ok) throw new Error(`upstream ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(to);
  }
}

// ── Forecast ────────────────────────────────────────────────────────────────
export async function getForecast(lat: number, lon: number): Promise<ForecastResponse> {
  if (BACKEND_URL) {
    try {
      return await fetchJson(`${BACKEND_URL}/forecast?lat=${lat}&lon=${lon}`, 1800);
    } catch { /* fall through */ }
  }
  try {
    return await openMeteoForecast(lat, lon);
  } catch {
    return mockForecast(lat, lon);
  }
}

async function openMeteoForecast(lat: number, lon: number): Promise<ForecastResponse> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    timezone: "auto",
    current: [
      "temperature_2m", "apparent_temperature", "weather_code", "is_day",
      "wind_speed_10m", "wind_direction_10m", "wind_gusts_10m", "relative_humidity_2m",
      "surface_pressure", "precipitation", "cloud_cover", "visibility", "dew_point_2m",
    ].join(","),
    hourly: [
      "temperature_2m", "weather_code", "precipitation_probability", "precipitation",
      "is_day", "wind_speed_10m", "wind_gusts_10m", "surface_pressure", "uv_index",
      "freezing_level_height",
    ].join(","),
    daily: [
      "weather_code", "temperature_2m_max", "temperature_2m_min", "precipitation_probability_max",
      "precipitation_sum", "sunrise", "sunset", "uv_index_max", "wind_speed_10m_max", "daylight_duration",
      "sunshine_duration", "snowfall_sum",
    ].join(","),
    // 15-minute radar-nowcast for the next ~2 hours (MinuteCast-style card). Only
    // populated where Open-Meteo has minutely coverage; elsewhere the array is empty.
    minutely_15: ["precipitation", "precipitation_probability"].join(","),
    forecast_days: "16",
  });
  const d = await fetchJson(`${OM_FORECAST}?${params}`, 1800); // Wetterdaten: 30 Min Cache
  const cur = d.current ?? {};
  const h = d.hourly ?? {};
  const dy = d.daily ?? {};

  // find current-hour uv from hourly
  const nowIso = cur.time as string;
  const hIdx = Math.max(0, (h.time ?? []).indexOf(nowIso));
  const uvNow = (h.uv_index ?? [])[hIdx] ?? 0;

  const hourly = (h.time ?? []).slice(hIdx, hIdx + 24).map((t: string, i: number) => {
    const idx = hIdx + i;
    return {
      time: t,
      temperature: h.temperature_2m?.[idx] ?? 0,
      weatherCode: h.weather_code?.[idx] ?? 0,
      precipitationProbability: h.precipitation_probability?.[idx] ?? 0,
      precipitation: h.precipitation?.[idx] ?? 0,
      isDay: (h.is_day?.[idx] ?? 1) === 1,
      windSpeed: h.wind_speed_10m?.[idx] ?? 0,
      windGusts: h.wind_gusts_10m?.[idx] ?? 0,
      pressure: h.surface_pressure?.[idx] ?? 0,
      uvIndex: h.uv_index?.[idx] ?? 0,
      freezingLevel: h.freezing_level_height?.[idx] ?? 0,
    };
  });

  // Minutely nowcast: the next 8 buckets (~2h) at/after "now". Open-Meteo returns
  // wall-clock-local minutely_15 timestamps aligned to the same clock as `current.time`.
  const m15 = d.minutely_15 ?? {};
  const m15Times: string[] = m15.time ?? [];
  const m15Precip: Array<number | null> = m15.precipitation ?? [];
  const m15Prob: Array<number | null> = m15.precipitation_probability ?? [];
  let mStart = m15Times.findIndex((t) => t >= (nowIso ?? "").slice(0, 16));
  if (mStart < 0) mStart = 0;
  const minutely = m15Times.length
    ? m15Times.slice(mStart, mStart + 8).map((t: string, i: number) => ({
        time: t,
        precipitation: m15Precip[mStart + i] ?? 0,
        precipitationProbability: m15Prob[mStart + i] ?? 0,
      }))
    : undefined;

  const daily = (dy.time ?? []).map((date: string, i: number) => ({
    date,
    weatherCode: dy.weather_code?.[i] ?? 0,
    tempMax: dy.temperature_2m_max?.[i] ?? 0,
    tempMin: dy.temperature_2m_min?.[i] ?? 0,
    precipitationProbability: dy.precipitation_probability_max?.[i] ?? 0,
    precipitationSum: dy.precipitation_sum?.[i] ?? 0,
    sunrise: dy.sunrise?.[i] ?? "",
    sunset: dy.sunset?.[i] ?? "",
    uvIndexMax: dy.uv_index_max?.[i] ?? 0,
    windSpeedMax: dy.wind_speed_10m_max?.[i] ?? 0,
    daylightHours: (dy.daylight_duration?.[i] ?? 0) / 3600,
    sunshineHours: (dy.sunshine_duration?.[i] ?? 0) / 3600,
    snowfallSum: dy.snowfall_sum?.[i] ?? 0,
  }));

  return {
    latitude: d.latitude ?? lat,
    longitude: d.longitude ?? lon,
    timezone: d.timezone ?? "auto",
    current: {
      time: cur.time ?? new Date().toISOString(),
      temperature: cur.temperature_2m ?? 0,
      apparentTemperature: cur.apparent_temperature ?? 0,
      // Reconcile a "light rain" code that has 0 mm now + a dry nowcast → the real sky state.
      weatherCode: reconcileCurrentCode(cur.weather_code ?? 0, cur.precipitation ?? 0, cur.cloud_cover ?? 0, minutely),
      isDay: (cur.is_day ?? 1) === 1,
      windSpeed: cur.wind_speed_10m ?? 0,
      windDirection: cur.wind_direction_10m ?? 0,
      windGusts: cur.wind_gusts_10m ?? 0,
      humidity: cur.relative_humidity_2m ?? 0,
      pressure: cur.surface_pressure ?? 0,
      precipitation: cur.precipitation ?? 0,
      cloudCover: cur.cloud_cover ?? 0,
      uvIndex: uvNow,
      visibility: cur.visibility ?? 0, // METERS — same unit as the backend DTO; km conversion happens at display
      dewPoint: cur.dew_point_2m ?? 0,
    },
    hourly,
    daily,
    minutely,
    modelComparison: {
      openMeteoTemp: cur.temperature_2m ?? null,
      metNoTemp: null,
      consensusTemp: cur.temperature_2m ?? null,
      deltaC: 0,
      agreement: "single-source",
    },
    sources: ["Open-Meteo"],
  };
}

// ── Detailed hourly + minute forecast (dedicated "Stündlich & Minuten" view) ─────────────
// Fetches EVERY hourly field Open-Meteo returns (next 48 h) plus the 15-minute nowcast,
// fully typed. Backend wins when present, else Open-Meteo, else an empty (never-crash) shape.
export async function getHourlyMinutely(lat: number, lon: number): Promise<HourlyMinutelyResponse> {
  if (BACKEND_URL) {
    try {
      const b = await fetchJson(`${BACKEND_URL}/hourly-detail?lat=${lat}&lon=${lon}`, 1800);
      if (b && Array.isArray(b.hours)) return b as HourlyMinutelyResponse;
    } catch { /* fall through */ }
  }
  try {
    return await openMeteoHourlyMinutely(lat, lon);
  } catch {
    return { timezone: "auto", hours: [], minutes: [] };
  }
}

async function openMeteoHourlyMinutely(lat: number, lon: number): Promise<HourlyMinutelyResponse> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    timezone: "auto",
    current: "temperature_2m", // just to anchor "now" (cur.time) for the start index
    hourly: [
      "temperature_2m", "apparent_temperature", "weather_code", "is_day",
      "precipitation", "precipitation_probability",
      "wind_speed_10m", "wind_gusts_10m", "wind_direction_10m", "surface_pressure",
      "relative_humidity_2m", "dew_point_2m", "cloud_cover", "visibility",
      "uv_index", "freezing_level_height",
    ].join(","),
    minutely_15: ["precipitation", "precipitation_probability"].join(","),
    forecast_days: "3",
  });
  const d = await fetchJson(`${OM_FORECAST}?${params}`, 1800);
  const h = d.hourly ?? {};
  const times: string[] = h.time ?? [];
  const nowHour = ((d.current?.time as string) ?? "").slice(0, 13); // "YYYY-MM-DDTHH"
  let hIdx = times.findIndex((t) => t.slice(0, 13) === nowHour);
  if (hIdx < 0) hIdx = 0;

  const hours: DetailedHour[] = times.slice(hIdx, hIdx + 48).map((t: string, i: number) => {
    const idx = hIdx + i;
    return {
      time: t,
      temperature: h.temperature_2m?.[idx] ?? 0,
      apparentTemperature: h.apparent_temperature?.[idx] ?? 0,
      weatherCode: h.weather_code?.[idx] ?? 0,
      isDay: (h.is_day?.[idx] ?? 1) === 1,
      precipitation: h.precipitation?.[idx] ?? 0,
      precipitationProbability: h.precipitation_probability?.[idx] ?? 0,
      windSpeed: h.wind_speed_10m?.[idx] ?? 0,
      windGusts: h.wind_gusts_10m?.[idx] ?? 0,
      windDirection: h.wind_direction_10m?.[idx] ?? 0,
      pressure: h.surface_pressure?.[idx] ?? 0,
      humidity: h.relative_humidity_2m?.[idx] ?? 0,
      dewPoint: h.dew_point_2m?.[idx] ?? 0,
      cloudCover: h.cloud_cover?.[idx] ?? 0,
      visibility: h.visibility?.[idx] ?? 0,
      uvIndex: h.uv_index?.[idx] ?? 0,
      freezingLevel: h.freezing_level_height?.[idx] ?? 0,
    };
  });

  const m15 = d.minutely_15 ?? {};
  const mTimes: string[] = m15.time ?? [];
  let mStart = mTimes.findIndex((t) => t >= ((d.current?.time as string) ?? "").slice(0, 16));
  if (mStart < 0) mStart = 0;
  const minutes: DetailedMinute[] = mTimes.length
    ? mTimes.slice(mStart, mStart + 8).map((t: string, i: number) => ({
        time: t,
        precipitation: m15.precipitation?.[mStart + i] ?? 0,
        precipitationProbability: m15.precipitation_probability?.[mStart + i] ?? 0,
      }))
    : [];

  return { timezone: d.timezone ?? "auto", hours, minutes };
}

// ── Air quality ───────────────────────────────────────────────────────────────
// The backend /air-quality DTO omits the frontend-computed chart fields (aqiTabs, pollenHours,
// pollenHistory); the luftqualitaet/pollenflug pages read those unguarded, so an incomplete
// response is what threw "Cannot read properties of undefined (reading 'today'/'length')".
function isCompleteAir(a: unknown): a is AirQuality {
  const x = a as Partial<AirQuality> | null;
  return !!x && !!x.aqiTabs && Array.isArray(x.aqiTabs.today)
    && Array.isArray(x.pollenHours) && Array.isArray(x.pollenHistory);
}

export async function getAir(lat: number, lon: number): Promise<AirQuality> {
  if (BACKEND_URL) {
    try {
      const a = await fetchJson(`${BACKEND_URL}/air-quality?lat=${lat}&lon=${lon}`, 1800);
      // Only trust the backend when it carries the full chart shape; otherwise use Open-Meteo
      // (the same upstream the backend proxies), which always builds aqiTabs/pollenHours/…
      if (isCompleteAir(a)) return a;
    } catch { /* fall through */ }
  }
  try {
    return await openMeteoAir(lat, lon);
  } catch {
    return mockAir(lat, lon);
  }
}

async function openMeteoAir(lat: number, lon: number): Promise<AirQuality> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    timezone: "auto",
    current: ["us_aqi", "pm2_5", "pm10", "ozone", "nitrogen_dioxide", "sulphur_dioxide", "carbon_monoxide", "dust"].join(","),
    hourly: ["us_aqi", "alder_pollen", "birch_pollen", "grass_pollen", "mugwort_pollen", "olive_pollen", "ragweed_pollen"].join(","),
    forecast_days: "1",
    past_days: "31",
  });
  const d = await fetchJson(`${OM_AIR}?${params}`, 1800);
  const c = d.current ?? {};
  const h = d.hourly ?? {};
  const aqi = c.us_aqi ?? 0;
  const cat = aqi <= 50 ? "Good" : aqi <= 100 ? "Moderate" : aqi <= 150 ? "Unhealthy for sensitive" : "Unhealthy";
  // grains/m³ → 0–5 via square root so peak season doesn't saturate the dial
  // (25 ≈ 2.5 "Mittel", 50 ≈ 3.5 "Hoch", 100+ ≈ 5 "Sehr hoch").
  const pnorm = (raw: number) => +Math.min(5, Math.sqrt(Math.max(0, raw ?? 0)) / 2).toFixed(1);
  // With past_days=31 the hourly arrays hold 32 days; "today" starts at PAST_DAYS*24.
  const PAST_DAYS = 31;
  const TODAY = PAST_DAYS * 24;
  const firstNum = (arr: number[]) => (arr ?? []).slice(TODAY).find((x) => x != null) ?? 0;
  const pollenArrs = [h.grass_pollen, h.birch_pollen, h.mugwort_pollen, h.ragweed_pollen, h.alder_pollen, h.olive_pollen];
  const maxAt = (i: number) => pnorm(Math.max(0, ...pollenArrs.map((a) => (a?.[i] ?? 0))));
  const pollenHours = Array.from({ length: 24 }, (_, i) => maxAt(TODAY + i));
  const pollenHistory = Array.from({ length: 7 }, (_, d) =>
    Math.max(...Array.from({ length: 24 }, (_, i) => maxAt((PAST_DAYS - 6 + d) * 24 + i)))
  );
  // AQI tab series for the air-quality dashboard: today/yesterday hourly, 7/30 days daily avg.
  const aqiArr: number[] = h.us_aqi ?? [];
  const times: string[] = h.time ?? [];
  const hourPts = (day0: number) =>
    Array.from({ length: 24 }, (_, i) => ({ x: times[day0 + i] ?? "", v: Math.round(aqiArr[day0 + i] ?? 0) }));
  const dayAvg = (days: number) =>
    Array.from({ length: days }, (_, d) => {
      const start = (PAST_DAYS - days + 1 + d) * 24;
      const vals = aqiArr.slice(start, start + 24).filter((v) => v != null);
      const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
      return { x: (times[start] ?? "").slice(0, 10), v: Math.round(avg) };
    });
  const aqiTabs = {
    today: hourPts(TODAY),
    yesterday: hourPts(TODAY - 24),
    week: dayAvg(7),
    month: dayAvg(30),
  };
  return {
    aqi,
    category: cat,
    pm25: c.pm2_5 ?? 0,
    pm10: c.pm10 ?? 0,
    ozone: c.ozone ?? 0,
    no2: c.nitrogen_dioxide ?? 0,
    so2: c.sulphur_dioxide ?? 0,
    co: (c.carbon_monoxide ?? 0) / 1000,
    dust: c.dust ?? 0,
    pollen: {
      grass: pnorm(firstNum(h.grass_pollen)),
      birch: pnorm(firstNum(h.birch_pollen)),
      mugwort: pnorm(firstNum(h.mugwort_pollen)),
      ragweed: pnorm(firstNum(h.ragweed_pollen)),
      alder: pnorm(firstNum(h.alder_pollen)),
      olive: pnorm(firstNum(h.olive_pollen)),
    },
    pollenHours,
    pollenHistory,
    aqiTabs,
    aqiForecast: (h.us_aqi ?? []).slice(TODAY, TODAY + 24),
  };
}

// ── Model comparison (ICON vs GFS vs ECMWF — the Kachelmann/meteoblue USP) ────
export interface ModelCompareDay {
  date: string;
  icon: number | null;
  gfs: number | null;
  ecmwf: number | null;
}

export async function getModelCompare(lat: number, lon: number): Promise<ModelCompareDay[] | null> {
  try {
    const d = await fetchJson(
      `${OM_FORECAST}?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max` +
        `&models=icon_seamless,gfs_seamless,ecmwf_ifs025&forecast_days=7&timezone=auto`,
      1800
    );
    const dy = d.daily ?? {};
    const days = (dy.time ?? []).map((date: string, i: number) => ({
      date,
      icon: dy.temperature_2m_max_icon_seamless?.[i] ?? null,
      gfs: dy.temperature_2m_max_gfs_seamless?.[i] ?? null,
      ecmwf: dy.temperature_2m_max_ecmwf_ifs025?.[i] ?? null,
    }));
    return days.length ? days : null;
  } catch {
    return null;
  }
}

// ── Ensemble spread (ICON ensemble, ~31 members → daily-max envelope) ─────────
export interface EnsembleDay { date: string; min: number; max: number; median: number }

export async function getEnsemble(lat: number, lon: number): Promise<EnsembleDay[] | null> {
  try {
    const d = await fetchJson(
      `https://ensemble-api.open-meteo.com/v1/ensemble?latitude=${lat}&longitude=${lon}` +
        `&hourly=temperature_2m&models=icon_seamless&forecast_days=14&timezone=auto`,
      3600
    );
    const h = d.hourly ?? {};
    const times: string[] = h.time ?? [];
    if (!times.length) return null;
    const memberKeys = Object.keys(h).filter((k) => k.startsWith("temperature_2m"));
    if (memberKeys.length < 3) return null;
    // Per member: daily max; per day: min/median/max across members.
    const byDay = new Map<string, number[]>(); // date → per-member daily maxes
    for (const key of memberKeys) {
      const vals: (number | null)[] = h[key] ?? [];
      const dayMax = new Map<string, number>();
      for (let i = 0; i < times.length; i++) {
        const v = vals[i];
        if (v == null) continue;
        const day = times[i].slice(0, 10);
        dayMax.set(day, Math.max(dayMax.get(day) ?? -Infinity, v));
      }
      for (const [day, v] of dayMax) {
        const arr = byDay.get(day) ?? [];
        arr.push(v);
        byDay.set(day, arr);
      }
    }
    const out: EnsembleDay[] = [...byDay.entries()]
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([date, arr]) => {
        const s = [...arr].sort((a, b) => a - b);
        return { date, min: s[0], max: s[s.length - 1], median: s[Math.floor(s.length / 2)] };
      });
    return out.length >= 7 ? out : null;
  } catch {
    return null;
  }
}

// ── Water temperature (Open-Meteo Marine, real SST instead of an estimate) ────
// Returns null for inland locations: cell_selection=sea snaps to the nearest sea
// grid cell, so we reject cells further than ~80 km from the requested point.
export async function getWaterTemp(lat: number, lon: number): Promise<number | null> {
  try {
    const d = await fetchJson(
      `${OM_MARINE}?latitude=${lat}&longitude=${lon}&current=sea_surface_temperature&cell_selection=sea`,
      3600
    );
    const t = d?.current?.sea_surface_temperature;
    if (typeof t !== "number") return null;
    const dLat = ((d.latitude ?? lat) - lat) * 111;
    const dLon = ((d.longitude ?? lon) - lon) * 111 * Math.cos((lat * Math.PI) / 180);
    if (Math.sqrt(dLat * dLat + dLon * dLon) > 80) return null;
    return t;
  } catch {
    return null;
  }
}

// ── Alerts ────────────────────────────────────────────────────────────────────
// Official warnings come from the national authorities via the resolver cascade in
// lib/alerts (DWD → NWS → MeteoAlarm; JMA next). Where no authority covers the point (or
// upstream is down) we fall back to advisories derived from the forecast. Backend wins.

export async function getAlerts(
  lat: number, lon: number, forecast?: ForecastResponse, rawLocale: string = "de"
): Promise<WeatherAlert[]> {
  const locale = toAlertLocale(rawLocale);
  if (BACKEND_URL) {
    try {
      const backend = await fetchJson(`${BACKEND_URL}/alerts?lat=${lat}&lon=${lon}`, 900);
      if (Array.isArray(backend)) return backend; // guard: a non-array (error body with 200) → derive below
    } catch { /* fall through */ }
  }
  let official: WeatherAlert[] | null = null;
  try { official = await resolveOfficialAlerts(lat, lon, locale); } catch { /* derive below */ }
  if (official) return official; // authoritative — an empty list means "no warnings"

  const f = forecast ?? (await getForecast(lat, lon));
  const alerts: WeatherAlert[] = [];
  const today = f?.daily?.[0]; // partial/missing forecast → no derived alerts, never a crash
  if (!today) return alerts;
  const dict = getDict(isLocale(rawLocale) ? rawLocale : "de");
  const kind = codeToKind(today.weatherCode);
  if (kind === "storm") {
    alerts.push({ id: "storm", severity: "warning", icon: "zap",
      title: dict.alerts.stormTitle,
      detail: dict.alerts.stormDetail });
  }
  if (today.precipitationSum > 20) {
    alerts.push({ id: "rain", severity: "watch", icon: "cloud-rain",
      title: dict.alerts.rainTitle,
      detail: dict.alerts.rainDetail });
  }
  if (today.windSpeedMax > 55) {
    alerts.push({ id: "wind", severity: "watch", icon: "wind",
      title: dict.alerts.gustsTitle,
      detail: dict.alerts.gustsDetail });
  }
  if (today.uvIndexMax >= 8) {
    alerts.push({ id: "uv", severity: "advisory", icon: "sun",
      title: dict.alerts.uvTitle,
      detail: dict.alerts.uvDetail });
  }
  if (today.tempMax >= 32) {
    alerts.push({ id: "heat", severity: "watch", icon: "thermometer",
      title: dict.alerts.heatTitle,
      detail: dict.alerts.heatDetail });
  }
  return alerts;
}

// ── Explore (travel-destination ranking by today's live weather) ─────────────
// Backend /explore (identical curated list + scoring) → local Open-Meteo ranking → mock.
export async function getExplore(category: ExploreCategory): Promise<RankedDestination[]> {
  if (BACKEND_URL) {
    try {
      const r = await fetchJson(`${BACKEND_URL}/explore?category=${category}`, 1800);
      if (Array.isArray(r) && r.length) return r as RankedDestination[];
    } catch { /* fall through to the local Open-Meteo ranking */ }
  }
  return rankDestinations(category);
}
