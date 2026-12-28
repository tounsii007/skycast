import "server-only";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch, SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS } from "@/lib/server/upstream";

// Heat-stress (Hitzestress) for a coordinate, server-side and ISR-cached. Built on the Open-Meteo
// forecast API: the apparent ("feels-like") temperature and — the physiologically decisive metric
// in the heat — the WET-BULB temperature, which fuses air temperature and humidity into the single
// figure that governs how well the body can shed heat by sweating. From those we derive a WBGT-near
// heat-stress LEVEL (0 none … 4 extreme). One request; degrades gracefully when a field is null.

const CURRENT = [
  "temperature_2m",
  "apparent_temperature",
  "relative_humidity_2m",
  "wind_speed_10m",
  "weather_code",
  "is_day",
].join(",");

const HOURLY = [
  "temperature_2m",
  "apparent_temperature",
  "wet_bulb_temperature_2m",
  "relative_humidity_2m",
  "uv_index",
  "is_day",
  "weather_code",
].join(",");

const DAILY = ["apparent_temperature_max", "temperature_2m_max", "uv_index_max"].join(",");

/** Heat-stress level: 0 none · 1 moderate · 2 high · 3 very high · 4 extreme. */
export type HeatStressLevel = 0 | 1 | 2 | 3 | 4;

const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const round = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v) : null);
const round1 = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v * 10) / 10 : null);
const arr = (o: Record<string, unknown>, k: string): Array<number | null> => (Array.isArray(o[k]) ? (o[k] as Array<number | null>) : []);

/**
 * WBGT-near heat-stress level. The wet-bulb temperature is the primary driver — it captures the
 * humidity that makes heat dangerous — with thresholds (23/25/28/32 °C) tuned to the way heat
 * stress escalates well below the 35 °C survivability limit. When wet-bulb is unavailable, the
 * apparent ("feels-like") temperature is the fallback (27/32/38/41 °C). Returns 0 when neither
 * field is usable.
 */
export function heatStressLevel(wetBulbC: number | null, apparentC: number | null): HeatStressLevel {
  if (finite(wetBulbC)) {
    if (wetBulbC >= 32) return 4;
    if (wetBulbC >= 28) return 3;
    if (wetBulbC >= 25) return 2;
    if (wetBulbC >= 23) return 1;
    return 0;
  }
  if (finite(apparentC)) {
    if (apparentC >= 41) return 4;
    if (apparentC >= 38) return 3;
    if (apparentC >= 32) return 2;
    if (apparentC >= 27) return 1;
    return 0;
  }
  return 0;
}

export interface HeatStressHour {
  time: string;
  tempC: number | null;
  apparentC: number | null;
  wetBulbC: number | null;
  humidity: number | null;
  uv: number | null;
  isDay: boolean;
  /** WMO weather code for the hour — sky context (sun/cloud/storm) alongside the heat level. */
  weatherCode: number | null;
  level: HeatStressLevel;
}

export interface HeatStressDay {
  date: string;
  apparentMaxC: number | null;
  tempMaxC: number | null;
  uvMax: number | null;
  level: HeatStressLevel;
}

export interface HeatStressData {
  latitude: number;
  longitude: number;
  timezone: string;
  current: {
    tempC: number | null;
    apparentC: number | null;
    humidity: number | null;
    wetBulbC: number | null;
    windKmh: number | null;
    weatherCode: number | null;
    isDay: boolean;
    level: HeatStressLevel;
  };
  hours: HeatStressHour[];
  days: HeatStressDay[];
  /** Index of the current hour in `hours` (from Open-Meteo's own current.time). */
  nowIndex: number;
  /** Peak apparent temperature across today's remaining hours + tomorrow (for the summary). */
  peakApparentC: number | null;
}

/** Index of the current hour in the local time series, from Open-Meteo's own `current.time`
 *  (same local wall-clock, no zone) — the last hourly slot whose timestamp is ≤ the current one. */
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

export async function getHeatStressDirect(lat: number, lon: number, revalidate = 1800): Promise<HeatStressData> {
  const url = applyOpenMeteoKey(
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
      `&current=${CURRENT}&hourly=${HOURLY}&daily=${DAILY}` +
      `&timezone=auto&forecast_days=5`,
  );
  // Einzige Quelle dieser Seite — siehe SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS.
  const res = await ssrFetch(url, { revalidate, timeoutMs: SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS });
  if (!res.ok) throw new Error(`heatstress_${res.status}`);
  const d = (await res.json()) as {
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

  const t2 = arr(h, "temperature_2m");
  const at = arr(h, "apparent_temperature");
  const wb = arr(h, "wet_bulb_temperature_2m");
  const rh = arr(h, "relative_humidity_2m");
  const uv = arr(h, "uv_index");
  const isDay = arr(h, "is_day");
  const wc = arr(h, "weather_code");

  const hours: HeatStressHour[] = times.map((time, i) => {
    const apparentC = round1(at[i]);
    const wetBulbC = round1(wb[i]);
    return {
      time,
      tempC: round1(t2[i]),
      apparentC,
      wetBulbC,
      humidity: round(rh[i]),
      uv: round1(uv[i]),
      isDay: isDay[i] === 1,
      weatherCode: wc[i] ?? null,
      level: heatStressLevel(wetBulbC, apparentC),
    };
  });

  const iNow = nowIndex(times, typeof c.time === "string" ? (c.time as string) : undefined);
  const now = hours[iNow];

  // Wet-bulb has no `current` field in Open-Meteo — take it from the current hour of the series.
  const curWetBulb = now?.wetBulbC ?? null;
  const curApparent = cn("apparent_temperature") ?? now?.apparentC ?? null;

  const dTimes = Array.isArray(dl.time) ? (dl.time as string[]) : [];
  const dApp = arr(dl, "apparent_temperature_max");
  const dTmax = arr(dl, "temperature_2m_max");
  const dUv = arr(dl, "uv_index_max");
  // Die Stufe eines Tages ist die HOECHSTE seiner Stunden — dieselbe Regel, nach der die Kachel
  // "jetzt" und das Stundenband einstufen.
  //
  // Vorher stand hier die Ersatzrechnung aus der gefuehlten Temperatur allein (27/32/38/41 °C),
  // weil es keinen Tages-Nassthermometerwert gibt. Damit liefen auf EINER Seite zwei Leitern
  // unter denselben Woertern: in Dubai am 23.09.2026 zeigte der 5-Tage-Ausblick fuenfmal
  // "extrem" (gefuehlt 43 °C), waehrend die Stundenachse desselben Tages bei "sehr hoch"
  // endete und die Kachel oben "hoch" sagte. Die Stunden liegen ohnehin vor — 5 Tage, dieselbe
  // Abfrage. Nur wo eine Tageszeile gar keine Stunden hat, bleibt die Ersatzrechnung.
  const hoursByDay = new Map<string, HeatStressLevel>();
  for (const h of hours) {
    const d = h.time.slice(0, 10);
    const prev = hoursByDay.get(d);
    if (prev == null || h.level > prev) hoursByDay.set(d, h.level);
  }
  const days: HeatStressDay[] = dTimes.map((date, i) => {
    const apparentMaxC = round1(dApp[i]);
    return {
      date,
      apparentMaxC,
      tempMaxC: round1(dTmax[i]),
      uvMax: round1(dUv[i]),
      level: hoursByDay.get(date) ?? heatStressLevel(null, apparentMaxC),
    };
  });

  // Peak apparent temperature across the remaining hours of today + all of tomorrow.
  const horizon = hours.slice(iNow, iNow + 30).map((x) => x.apparentC).filter(finite);
  const peakApparentC = horizon.length ? Math.max(...horizon) : curApparent;

  return {
    latitude: lat,
    longitude: lon,
    timezone: d.timezone || "UTC",
    current: {
      tempC: cn("temperature_2m") ?? now?.tempC ?? null,
      apparentC: curApparent,
      humidity: cn("relative_humidity_2m") ?? now?.humidity ?? null,
      wetBulbC: curWetBulb,
      windKmh: round(cn("wind_speed_10m")),
      weatherCode: cn("weather_code"),
      isDay: c.is_day !== 0,
      level: heatStressLevel(curWetBulb, curApparent),
    },
    hours,
    days,
    nowIndex: iNow,
    peakApparentC: round1(peakApparentC),
  };
}
