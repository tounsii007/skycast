import "server-only";
import type { AirQuality, ForecastResponse, WeatherAlert } from "./types";
import { mockAir, mockForecast } from "./mock";
import { codeToKind } from "./weather";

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
      return await fetchJson(`${BACKEND_URL}/forecast?lat=${lat}&lon=${lon}`, 900);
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
    forecast_days: "16",
  });
  const d = await fetchJson(`${OM_FORECAST}?${params}`, 900);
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
      weatherCode: cur.weather_code ?? 0,
      isDay: (cur.is_day ?? 1) === 1,
      windSpeed: cur.wind_speed_10m ?? 0,
      windDirection: cur.wind_direction_10m ?? 0,
      windGusts: cur.wind_gusts_10m ?? 0,
      humidity: cur.relative_humidity_2m ?? 0,
      pressure: cur.surface_pressure ?? 0,
      precipitation: cur.precipitation ?? 0,
      cloudCover: cur.cloud_cover ?? 0,
      uvIndex: uvNow,
      visibility: (cur.visibility ?? 0) / 1000,
      dewPoint: cur.dew_point_2m ?? 0,
    },
    hourly,
    daily,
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

// ── Air quality ───────────────────────────────────────────────────────────────
export async function getAir(lat: number, lon: number): Promise<AirQuality> {
  if (BACKEND_URL) {
    try {
      return await fetchJson(`${BACKEND_URL}/air-quality?lat=${lat}&lon=${lon}`, 1800);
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
  });
  const d = await fetchJson(`${OM_AIR}?${params}`, 1800);
  const c = d.current ?? {};
  const h = d.hourly ?? {};
  const aqi = c.us_aqi ?? 0;
  const cat = aqi <= 50 ? "Good" : aqi <= 100 ? "Moderate" : aqi <= 150 ? "Unhealthy for sensitive" : "Unhealthy";
  const norm = (v: number) => Math.min(5, +(v ?? 0).toFixed(1));
  const firstNum = (arr: number[]) => (arr ?? []).find((x) => x != null) ?? 0;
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
      grass: norm(firstNum(h.grass_pollen) / 4),
      birch: norm(firstNum(h.birch_pollen) / 4),
      mugwort: norm(firstNum(h.mugwort_pollen) / 4),
      ragweed: norm(firstNum(h.ragweed_pollen) / 4),
      alder: norm(firstNum(h.alder_pollen) / 4),
      olive: norm(firstNum(h.olive_pollen) / 4),
    },
    aqiForecast: (h.us_aqi ?? []).slice(0, 24),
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
// Inside DWD coverage (Germany) we serve OFFICIAL warnings via the free Bright Sky
// API (CAP feed, no key). Elsewhere — or if Bright Sky is unreachable — we fall back
// to advisories derived from the forecast. Backend, when present, wins.

const BRIGHTSKY_ALERTS = "https://api.brightsky.dev/alerts";
// DWD warncells only exist for Germany (incl. coastal areas).
const DE_BBOX = { latMin: 47.0, latMax: 55.3, lonMin: 5.5, lonMax: 15.6 };

type AlertLocale = "de" | "en" | "fr";
// Any app locale → the nearest alert-text locale (DWD/BrightSky ship de/en; fr is local).
export function toAlertLocale(l: string): AlertLocale {
  return l === "de" || l === "en" || l === "fr" ? l : "en";
}

function dwdSeverity(s: string): WeatherAlert["severity"] {
  if (s === "extreme") return "extreme";
  if (s === "severe") return "warning";
  if (s === "moderate") return "watch";
  return "advisory";
}

function dwdIcon(event: string): string {
  const e = event.toLowerCase();
  if (/gewitter|thunder/.test(e)) return "zap";
  if (/regen|rain|hochwasser|flood/.test(e)) return "cloud-rain";
  if (/schnee|snow|glätte|glatteis|frost|ice/.test(e)) return "thermometer";
  if (/wind|sturm|storm|böen|gust|orkan/.test(e)) return "wind";
  if (/hitze|heat|uv/.test(e)) return "sun";
  if (/nebel|fog/.test(e)) return "eye";
  return "triangle-alert";
}

async function brightSkyAlerts(lat: number, lon: number, locale: AlertLocale): Promise<WeatherAlert[] | null> {
  if (lat < DE_BBOX.latMin || lat > DE_BBOX.latMax || lon < DE_BBOX.lonMin || lon > DE_BBOX.lonMax) return null;
  try {
    const d = await fetchJson(`${BRIGHTSKY_ALERTS}?lat=${lat}&lon=${lon}`, 600);
    const de = locale === "de";
    return (d.alerts ?? []).map((a: any): WeatherAlert => ({
      id: String(a.alert_id ?? a.id),
      severity: dwdSeverity(a.severity ?? "minor"),
      icon: dwdIcon(a.event_en ?? a.event_de ?? ""),
      title: (de ? a.headline_de : a.headline_en) ?? a.headline_de ?? "Wetterwarnung",
      detail: (de ? a.description_de : a.description_en) ?? a.description_de ?? "",
      source: "DWD",
      onset: a.onset,
      expires: a.expires,
    }));
  } catch {
    return null; // outside coverage or upstream down → derived advisories below
  }
}

export async function getAlerts(
  lat: number, lon: number, forecast?: ForecastResponse, rawLocale: string = "de"
): Promise<WeatherAlert[]> {
  const locale = toAlertLocale(rawLocale);
  if (BACKEND_URL) {
    try {
      return await fetchJson(`${BACKEND_URL}/alerts?lat=${lat}&lon=${lon}`, 900);
    } catch { /* fall through */ }
  }
  const official = await brightSkyAlerts(lat, lon, locale);
  if (official) return official; // authoritative — an empty list means "no warnings"

  const f = forecast ?? (await getForecast(lat, lon));
  const alerts: WeatherAlert[] = [];
  const today = f.daily[0];
  if (!today) return alerts;
  const t = (de: string, en: string, fr: string) => (locale === "de" ? de : locale === "fr" ? fr : en);
  const kind = codeToKind(today.weatherCode);
  if (kind === "storm") {
    alerts.push({ id: "storm", severity: "warning", icon: "zap",
      title: t("Starkes Gewitter", "Severe thunderstorm", "Fort orage"),
      detail: t("Gewitter mit Starkregen, Hagel und stürmischen Böen möglich.", "Thunderstorms with heavy rain, hail and stormy gusts possible.", "Orages avec fortes pluies, grêle et rafales possibles.") });
  }
  if (today.precipitationSum > 20) {
    alerts.push({ id: "rain", severity: "watch", icon: "cloud-rain",
      title: t("Starker Regen", "Heavy rain", "Fortes pluies"),
      detail: t("Ergiebiger Dauerregen mit erhöhtem Überflutungsrisiko.", "Persistent heavy rain with elevated flooding risk.", "Pluies persistantes avec risque d'inondation accru.") });
  }
  if (today.windSpeedMax > 55) {
    alerts.push({ id: "wind", severity: "watch", icon: "wind",
      title: t("Sturmböen", "Storm gusts", "Rafales tempétueuses"),
      detail: t("Kräftige Böen — lose Gegenstände sichern.", "Strong gusts — secure loose objects.", "Fortes rafales — fixez les objets mobiles.") });
  }
  if (today.uvIndexMax >= 8) {
    alerts.push({ id: "uv", severity: "advisory", icon: "sun",
      title: t("Sehr hohe UV-Strahlung", "Very high UV", "UV très élevé"),
      detail: t("Intensiver Sonnenschutz wird empfohlen.", "Intensive sun protection is recommended.", "Une protection solaire renforcée est recommandée.") });
  }
  if (today.tempMax >= 32) {
    alerts.push({ id: "heat", severity: "watch", icon: "thermometer",
      title: t("Hitzewarnung", "Heat warning", "Alerte canicule"),
      detail: t("Hohe Temperaturen — ausreichend trinken und Schatten suchen.", "High temperatures — drink enough and seek shade.", "Températures élevées — buvez suffisamment et restez à l'ombre.") });
  }
  return alerts;
}
