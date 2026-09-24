import "server-only";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch } from "@/lib/server/upstream";

// Wind-energy weather for a coordinate, server-side and ISR-cached. Built on the Open-Meteo
// forecast API's HUB-HEIGHT wind fields: wind speed and direction at 10/80/120/180 m, plus gusts.
// Wind speed grows with height (the boundary-layer shear), which is exactly why turbines are tall —
// so a vertical wind profile plus a generic turbine power curve turns the raw wind into a
// capacity-factor estimate for a modern onshore turbine. One request; degrades gracefully on nulls.

/** Heights sampled for the vertical wind profile (m AGL), surface → hub → rotor top.
 *  120 m is the reference hub height for the capacity-factor headline. */
const HEIGHTS = [10, 80, 120, 180] as const;
const HUB_HEIGHT = 120;

// Generic modern onshore turbine power curve (IEC-ish): cut-in 3 m/s, rated 12 m/s,
// cut-out 25 m/s. Below cut-in and above cut-out the turbine produces nothing; between
// cut-in and rated the ideal cubic ramp applies; at/above rated it is capped at nameplate.
const V_IN = 3;
const V_RATED = 12;
const V_OUT = 25;

const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const round = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v) : null);
/** km/h → m/s (Open-Meteo wind is km/h by default). */
const toMs = (kmh: number | null | undefined): number | null => (finite(kmh) ? kmh / 3.6 : null);

/** Capacity factor 0..1 for a generic onshore turbine, from a km/h hub-height wind. Returns null
 *  when the wind is unknown so callers can degrade rather than invent a zero. */
export function capacityFactor(hubWindKmh: number | null | undefined): number | null {
  const v = toMs(hubWindKmh);
  if (v == null) return null;
  if (v < V_IN || v >= V_OUT) return 0;
  if (v >= V_RATED) return 1;
  return (v ** 3 - V_IN ** 3) / (V_RATED ** 3 - V_IN ** 3);
}

/** One height band's wind right now. */
export interface WindLevel {
  heightM: number;
  windKmh: number | null;
  windDir: number | null;
}

export interface WindEnergyHour {
  time: string;
  hubWindKmh: number | null;
  gustKmh: number | null;
  windDir: number | null;
  /** 0..1 capacity factor for the generic turbine at hub height. */
  capacityFactor: number | null;
  isDay: boolean;
}

export interface WindEnergyDay {
  date: string;
  hubWindMeanKmh: number | null;
  gustMaxKmh: number | null;
  /** Mean of the day's hourly capacity factors, 0..1. */
  capacityFactorMean: number | null;
  windDirDominant: number | null;
}

export interface WindEnergyData {
  latitude: number;
  longitude: number;
  timezone: string;
  elevationM: number | null;
  hubHeightM: number;
  current: {
    tempC: number | null;
    isDay: boolean;
    hubWindKmh: number | null;
    gustKmh: number | null;
    windDir: number | null;
    /** Surface (10 m) wind for context. */
    surfaceWindKmh: number | null;
    capacityFactor: number | null;
  };
  /** Vertical wind profile right now, ascending height. */
  levels: WindLevel[];
  /** Capacity factor right now, 0..1. */
  capacityFactor: number | null;
  hours: WindEnergyHour[];
  /** Index der AKTUELLEN Stunde in `hours` — dieselbe Angabe, die HeatStressData mitliefert.
   *  Die Ansicht schneidet ihr 24-Stunden-Fenster daran; ohne sie muesste sie die Jetzt-Stunde
   *  aus den Zeitstempeln raten und laege in jeder Zeitzone anders daneben. */
  nowIndex: number;
  days: WindEnergyDay[];
}

const arr = (o: Record<string, unknown>, k: string): Array<number | null> => (Array.isArray(o[k]) ? (o[k] as Array<number | null>) : []);

const CURRENT = ["temperature_2m", "is_day", "wind_speed_10m", "wind_gusts_10m", "wind_direction_10m"].join(",");

const heightFields = (): string[] => {
  const out: string[] = [];
  for (const h of HEIGHTS) out.push(`wind_speed_${h}m`, `wind_direction_${h}m`);
  return out;
};

const HOURLY = ["wind_gusts_10m", "temperature_120m", "is_day", ...heightFields()].join(",");
const DAILY = ["wind_gusts_10m_max", "wind_speed_10m_max", "wind_direction_10m_dominant", "sunrise", "sunset"].join(",");

/** Index of the current hour in the local series, from Open-Meteo's own `current.time` — no host
 *  clock: the current hour is the last hourly slot whose timestamp is ≤ the current one. */
function nowIndex(times: string[], currentTime?: string): number {
  if (!times.length || !currentTime) return 0;
  const key = currentTime.slice(0, 13); // "YYYY-MM-DDTHH"
  let idx = 0;
  for (let i = 0; i < times.length; i++) {
    if (times[i].slice(0, 13) <= key) idx = i;
    else break;
  }
  return idx;
}

/** Wind-speed-weighted circular mean of a set of directions (degrees), or null if none. Keeps a
 *  gusty crosswind from being averaged into a misleading due-north. */
function dominantDir(dirs: Array<number | null>, weights: Array<number | null>): number | null {
  let x = 0;
  let y = 0;
  let seen = false;
  for (let i = 0; i < dirs.length; i++) {
    const d = dirs[i];
    if (!finite(d)) continue;
    const w = finite(weights[i]) && (weights[i] as number) > 0 ? (weights[i] as number) : 1;
    const rad = (d * Math.PI) / 180;
    x += Math.cos(rad) * w;
    y += Math.sin(rad) * w;
    seen = true;
  }
  if (!seen || (x === 0 && y === 0)) return null;
  const deg = (Math.atan2(y, x) * 180) / Math.PI;
  return Math.round((deg + 360) % 360);
}

export async function getWindEnergyDirect(lat: number, lon: number, revalidate = 1800): Promise<WindEnergyData> {
  const url = applyOpenMeteoKey(
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
      `&current=${CURRENT}&hourly=${HOURLY}&daily=${DAILY}` +
      `&timezone=auto&forecast_days=7`,
  );
  const res = await ssrFetch(url, { revalidate });
  if (!res.ok) throw new Error(`windenergy_${res.status}`);
  const d = (await res.json()) as {
    elevation?: number;
    timezone?: string;
    current?: { time?: string } & Record<string, number | string | undefined>;
    hourly?: Record<string, unknown>;
    daily?: Record<string, unknown>;
  };

  const c = d.current ?? {};
  const cn = (k: string): number | null => {
    const v = c[k];
    return finite(v) ? v : null;
  };
  const h = d.hourly ?? {};
  const dl = d.daily ?? {};
  const times = Array.isArray(h.time) ? (h.time as string[]) : [];

  const heightSeries = HEIGHTS.map((height) => ({
    height,
    wind: arr(h, `wind_speed_${height}m`),
    dir: arr(h, `wind_direction_${height}m`),
  }));
  const hubSeries = heightSeries.find((s) => s.height === HUB_HEIGHT) ?? heightSeries[heightSeries.length - 1];
  const gust = arr(h, "wind_gusts_10m");
  const isDayH = arr(h, "is_day");

  const hours: WindEnergyHour[] = times.map((time, i) => {
    const hubWind = hubSeries.wind[i] ?? null;
    return {
      time,
      hubWindKmh: round(hubWind),
      gustKmh: round(gust[i]),
      windDir: round(hubSeries.dir[i]),
      capacityFactor: capacityFactor(hubWind),
      isDay: isDayH[i] === 1,
    };
  });

  const iNow = nowIndex(times, typeof c.time === "string" ? (c.time as string) : undefined);
  const levelsNow: WindLevel[] = heightSeries.map((s) => ({
    heightM: s.height,
    windKmh: round(s.wind[iNow]),
    windDir: round(s.dir[iNow]),
  }));

  // Daily aggregates from the hourly series (there is no daily hub-wind field).
  const dTimes = Array.isArray(dl.time) ? (dl.time as string[]) : [];
  const dGust = arr(dl, "wind_gusts_10m_max");
  const dDir = arr(dl, "wind_direction_10m_dominant");
  const days: WindEnergyDay[] = dTimes.map((date, i) => {
    const dayHours = hours.filter((hr) => hr.time.slice(0, 10) === date);
    const winds = dayHours.map((hr) => hr.hubWindKmh).filter(finite) as number[];
    const cfs = dayHours.map((hr) => hr.capacityFactor).filter(finite) as number[];
    const hubWindMeanKmh = winds.length ? Math.round(winds.reduce((a, b) => a + b, 0) / winds.length) : null;
    const capacityFactorMean = cfs.length ? cfs.reduce((a, b) => a + b, 0) / cfs.length : null;
    const domFromHours = dominantDir(dayHours.map((hr) => hr.windDir), dayHours.map((hr) => hr.hubWindKmh));
    return {
      date,
      hubWindMeanKmh,
      gustMaxKmh: round(dGust[i]),
      capacityFactorMean,
      windDirDominant: domFromHours ?? round(dDir[i]),
    };
  });

  const hubWindNow = hours[iNow]?.hubWindKmh ?? null;
  const cfNow = capacityFactor(hubWindNow);

  return {
    latitude: lat,
    longitude: lon,
    timezone: d.timezone || "UTC",
    elevationM: round(d.elevation),
    hubHeightM: HUB_HEIGHT,
    current: {
      tempC: cn("temperature_2m"),
      isDay: c.is_day !== 0,
      hubWindKmh: hubWindNow,
      gustKmh: round(cn("wind_gusts_10m")),
      windDir: hours[iNow]?.windDir ?? round(cn("wind_direction_10m")),
      surfaceWindKmh: round(cn("wind_speed_10m")),
      capacityFactor: cfNow,
    },
    levels: levelsNow,
    capacityFactor: cfNow,
    hours,
    nowIndex: iNow,
    days,
  };
}
