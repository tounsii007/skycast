import "server-only";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch, SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS } from "@/lib/server/upstream";

// Mountain / altitude weather for a coordinate, server-side and ISR-cached. Built on the
// Open-Meteo forecast API's PRESSURE-LEVEL fields: winds and temperature aloft at standard
// levels (each level's REAL altitude comes from geopotential_height), plus the freezing-level
// height (Nullgradgrenze) and snowfall — the numbers that actually matter in the mountains and
// change sharply with elevation. One request; degrades gracefully when a field is null.

/** Mountain-relevant pressure levels, surface → high alpine. Approx ISA altitudes:
 *  850≈1500 m, 700≈3000 m, 600≈4200 m, 500≈5600 m — but the label uses geopotential_height. */
const LEVELS = [850, 700, 600, 500] as const;

const CURRENT = [
  "temperature_2m",
  "apparent_temperature",
  "weather_code",
  "is_day",
  "wind_speed_10m",
  "wind_gusts_10m",
  "wind_direction_10m",
  "freezing_level_height",
  "snow_depth",
  "cloud_cover",
  "relative_humidity_2m",
].join(",");

const levelFields = (): string[] => {
  const out: string[] = [];
  for (const p of LEVELS) out.push(`temperature_${p}hPa`, `wind_speed_${p}hPa`, `wind_direction_${p}hPa`, `geopotential_height_${p}hPa`);
  return out;
};

const HOURLY = [
  "temperature_2m",
  "freezing_level_height",
  "snowfall",
  "weather_code",
  "wind_speed_10m",
  "wind_gusts_10m",
  "wind_direction_10m",
  "is_day",
  "cloud_cover",
  ...levelFields(),
].join(",");

const DAILY = ["temperature_2m_max", "temperature_2m_min", "snowfall_sum", "weather_code", "wind_gusts_10m_max", "sunrise", "sunset"].join(",");

/** One pressure level's conditions aloft (its real altitude from geopotential_height). */
export interface MountainLevel {
  hpa: number;
  altitudeM: number | null;
  tempC: number | null;
  windKmh: number | null;
  windDir: number | null;
}

export interface MountainHour {
  time: string;
  tempC: number | null;
  freezingLevelM: number | null;
  snowfallCm: number | null;
  windKmh: number | null;
  gustKmh: number | null;
  weatherCode: number | null;
  isDay: boolean;
  cloudCover: number | null;
  levels: MountainLevel[];
}

export interface MountainDay {
  date: string;
  tMaxC: number | null;
  tMinC: number | null;
  snowfallCm: number | null;
  weatherCode: number | null;
  gustMaxKmh: number | null;
  sunrise: string | null;
  sunset: string | null;
}

export interface MountainData {
  latitude: number;
  longitude: number;
  timezone: string;
  /** Elevation of the model grid cell (m) — the "base" altitude for this location. */
  elevationM: number | null;
  current: {
    tempC: number | null;
    apparentC: number | null;
    weatherCode: number | null;
    isDay: boolean;
    windKmh: number | null;
    gustKmh: number | null;
    windDir: number | null;
    freezingLevelM: number | null;
    snowDepthCm: number | null;
    cloudCover: number | null;
    humidity: number | null;
  };
  /** Conditions aloft right now, one entry per pressure level (ascending altitude). */
  levels: MountainLevel[];
  /** Current freezing-level height (m) and a modelled snow line (≈ freezing level, floored). */
  freezingLevelM: number | null;
  snowLineM: number | null;
  hours: MountainHour[];
  /** Index der AKTUELLEN Stunde in `hours` — wie bei HeatStress, WindEnergy, Soaring und Surf. */
  nowIndex: number;
  days: MountainDay[];
}

const arr = (o: Record<string, unknown>, k: string): Array<number | null> => (Array.isArray(o[k]) ? (o[k] as Array<number | null>) : []);
const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const round = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v) : null);
/** snowfall is reported in cm already by Open-Meteo's forecast API. */
const cm = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v * 10) / 10 : null);

/** Index of the current hour in the local time series. Uses Open-Meteo's own `current.time`
 *  (same local wall-clock, no zone), so it needs no host clock: the current hour is the last
 *  hourly slot whose timestamp is ≤ the current one. Falls back to 0. */
function nowIndex(times: string[], currentTime?: string): number {
  if (!times.length) return 0;
  if (!currentTime) return 0;
  const key = currentTime.slice(0, 13); // "YYYY-MM-DDTHH"
  let idx = 0;
  for (let i = 0; i < times.length; i++) {
    if (times[i].slice(0, 13) <= key) idx = i;
    else break;
  }
  return idx;
}

export async function getMountainDirect(lat: number, lon: number, revalidate = 1800): Promise<MountainData> {
  const url = applyOpenMeteoKey(
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
      `&current=${CURRENT}&hourly=${HOURLY}&daily=${DAILY}` +
      `&timezone=auto&forecast_days=7`,
  );
  // Einzige Quelle dieser Seite: kein zweiter Anbieter, keine Wiederholung dahinter. Siehe
  // SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS — und beachte, dass dieser Abruf anders als /weather
  // praktisch IMMER kalt ist: der Warmer faehrt die Forecast-Abfrage der Wetterseite vor, nicht
  // die Druckflaechen-Abfrage von hier, und der Cache des api ist nach der rohen Abfragezeile
  // geschluesselt (om-forecast-pass, 10 min) — zwei verschiedene Zeilen, zwei Eintraege.
  const res = await ssrFetch(url, { revalidate, timeoutMs: SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS });
  if (!res.ok) throw new Error(`mountain_${res.status}`);
  const d = (await res.json()) as {
    elevation?: number;
    timezone?: string;
    current?: { time?: string } & Record<string, number | string | undefined>;
    hourly?: Record<string, unknown>;
    daily?: Record<string, unknown>;
  };

  const c = d.current ?? {};
  /** Safe numeric read of a `current` field (values may be string time / undefined). */
  const cn = (k: string): number | null => {
    const v = c[k];
    return finite(v) ? v : null;
  };
  const h = d.hourly ?? {};
  const dl = d.daily ?? {};
  const times = Array.isArray(h.time) ? (h.time as string[]) : [];

  // Per-level series (parallel to `times`).
  const levelSeries = LEVELS.map((p) => ({
    hpa: p,
    temp: arr(h, `temperature_${p}hPa`),
    wind: arr(h, `wind_speed_${p}hPa`),
    dir: arr(h, `wind_direction_${p}hPa`),
    alt: arr(h, `geopotential_height_${p}hPa`),
  }));

  const t2 = arr(h, "temperature_2m");
  const fz = arr(h, "freezing_level_height");
  const sf = arr(h, "snowfall");
  const wc = arr(h, "weather_code");
  const ws = arr(h, "wind_speed_10m");
  const wg = arr(h, "wind_gusts_10m");
  const wd = arr(h, "wind_direction_10m");
  const isDay = arr(h, "is_day");
  const cc = arr(h, "cloud_cover");

  const hours: MountainHour[] = times.map((time, i) => ({
    time,
    tempC: t2[i] ?? null,
    freezingLevelM: round(fz[i]),
    snowfallCm: cm(sf[i]),
    windKmh: round(ws[i]),
    gustKmh: round(wg[i]),
    weatherCode: wc[i] ?? null,
    isDay: isDay[i] === 1,
    cloudCover: cc[i] ?? null,
    levels: levelSeries.map((L) => ({
      hpa: L.hpa,
      altitudeM: round(L.alt[i]),
      tempC: L.temp[i] ?? null,
      windKmh: round(L.wind[i]),
      windDir: round(L.dir[i]),
    })),
  }));

  const iNow = nowIndex(times, typeof c.time === "string" ? (c.time as string) : undefined);
  const levelsNow: MountainLevel[] = (hours[iNow]?.levels ?? []).slice().sort((a, b) => (a.altitudeM ?? a.hpa * -1) - (b.altitudeM ?? b.hpa * -1));

  const dTimes = Array.isArray(dl.time) ? (dl.time as string[]) : [];
  const dMax = arr(dl, "temperature_2m_max");
  const dMin = arr(dl, "temperature_2m_min");
  const dSnow = arr(dl, "snowfall_sum");
  const dCode = arr(dl, "weather_code");
  const dGust = arr(dl, "wind_gusts_10m_max");
  const dRise = Array.isArray(dl.sunrise) ? (dl.sunrise as string[]) : [];
  const dSet = Array.isArray(dl.sunset) ? (dl.sunset as string[]) : [];
  const days: MountainDay[] = dTimes.map((date, i) => ({
    date,
    tMaxC: dMax[i] ?? null,
    tMinC: dMin[i] ?? null,
    snowfallCm: cm(dSnow[i]),
    weatherCode: dCode[i] ?? null,
    gustMaxKmh: round(dGust[i]),
    sunrise: dRise[i] ?? null,
    sunset: dSet[i] ?? null,
  }));

  const freezingLevelM = cn("freezing_level_height") ?? hours[iNow]?.freezingLevelM ?? null;
  // Snow line ≈ freezing level minus a small offset (snow reaches a few hundred m below the 0 °C
  // isotherm), floored at the ground.
  const snowLineM = freezingLevelM != null ? Math.max(0, freezingLevelM - 200) : null;

  return {
    latitude: lat,
    longitude: lon,
    timezone: d.timezone || "UTC",
    elevationM: round(d.elevation),
    current: {
      tempC: cn("temperature_2m") ?? hours[iNow]?.tempC ?? null,
      apparentC: cn("apparent_temperature"),
      weatherCode: cn("weather_code"),
      isDay: c.is_day !== 0,
      windKmh: round(cn("wind_speed_10m")),
      gustKmh: round(cn("wind_gusts_10m")),
      windDir: round(cn("wind_direction_10m")),
      freezingLevelM,
      snowDepthCm: cn("snow_depth") != null ? Math.round((cn("snow_depth") as number) * 100) : null,
      cloudCover: round(cn("cloud_cover")),
      humidity: round(cn("relative_humidity_2m")),
    },
    levels: levelsNow,
    freezingLevelM,
    snowLineM,
    hours,
    nowIndex: iNow,
    days,
  };
}
