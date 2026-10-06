import "server-only";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch, SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS } from "@/lib/server/upstream";

// Thermal / soaring (paragliding & gliding) weather for a coordinate, server-side and ISR-cached.
// Built on the Open-Meteo forecast API. The headline signal for soaring pilots is how HIGH the
// convective boundary layer reaches (the "thermal top" — the ceiling free-flying thermals can
// climb to) together with how UNSTABLE the air is (CAPE, lifted index) and how much WIND there is
// at flight levels (10 m surface plus the 925/850 hPa levels a glider actually works). One request;
// every field degrades gracefully when the model returns null.

const CURRENT = [
  "temperature_2m",
  "cape",
  "weather_code",
  "is_day",
  "wind_speed_10m",
  "wind_direction_10m",
  "cloud_cover_low",
].join(",");

const HOURLY = [
  "boundary_layer_height",
  "cape",
  "lifted_index",
  "convective_inhibition",
  "cloud_cover_low",
  "cloud_cover",
  "wind_speed_10m",
  "wind_speed_925hPa",
  "wind_speed_850hPa",
  "wind_direction_10m",
  "temperature_2m",
  "dewpoint_2m",
  "weather_code",
  "is_day",
].join(",");

const DAILY = ["temperature_2m_max"].join(",");

/** Qualitative thermal-strength band, derived from boundary-layer height + instability. */
export type ThermalStrength = "weak" | "moderate" | "good" | "strong";

export interface SoaringHour {
  time: string;
  /** Convective boundary-layer height (m AGL) — the modelled thermal top / working ceiling. */
  blHeightM: number | null;
  cape: number | null;
  liftedIndex: number | null;
  /** Convective inhibition (J/kg) — a cap that must be broken before thermals fire. */
  cin: number | null;
  cloudLow: number | null;
  cloudTotal: number | null;
  wind10: number | null;
  wind925: number | null;
  wind850: number | null;
  windDir: number | null;
  tempC: number | null;
  dewC: number | null;
  /** Cumulus cloud base (m AGL), Espy's estimate ≈ 125·(T−Td) — the top of the useful lift band. */
  cloudBaseM: number | null;
  weatherCode: number | null;
  isDay: boolean;
}

export interface SoaringDay {
  date: string;
  tMaxC: number | null;
}

/** The best contiguous run of daytime thermals for the first forecast day. */
export interface ThermalWindow {
  startTime: string;
  endTime: string;
  peakTime: string;
  peakM: number;
}

export interface SoaringData {
  latitude: number;
  longitude: number;
  timezone: string;
  elevationM: number | null;
  current: {
    tempC: number | null;
    cape: number | null;
    weatherCode: number | null;
    isDay: boolean;
    wind10: number | null;
    windDir: number | null;
    cloudLow: number | null;
    /** Thermal top right now (m AGL) from the current hour's boundary-layer height. */
    thermalTopM: number | null;
    /** Instability right now (lifted index; more negative = more unstable). */
    liftedIndex: number | null;
    /** Cumulus cloud base right now (m AGL), if temperature & dewpoint resolve. */
    cloudBaseM: number | null;
    /** Qualitative thermal strength right now. */
    strength: ThermalStrength | null;
  };
  hours: SoaringHour[];
  /** Index der AKTUELLEN Stunde in `hours` — dieselbe Angabe, die HeatStressData und
   *  WindEnergyData mitliefern. Die Ansicht setzt damit die Jetzt-Marke auf ihre Tageskurve. */
  nowIndex: number;
  days: SoaringDay[];
  /** Best thermal window for today (daytime hours with the highest boundary-layer height). */
  bestWindow: ThermalWindow | null;
}

const arr = (o: Record<string, unknown>, k: string): Array<number | null> => (Array.isArray(o[k]) ? (o[k] as Array<number | null>) : []);
const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const round = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v) : null);
const round1 = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v * 10) / 10 : null);

/** Cumulus cloud base (m AGL) from the spread between temperature and dewpoint (Espy's formula).
 *  Returns null when either input is missing; floored at the ground. */
function cloudBase(tempC: number | null, dewC: number | null): number | null {
  if (!finite(tempC) || !finite(dewC)) return null;
  const base = 125 * (tempC - dewC);
  return base > 0 ? Math.round(base) : 0;
}

/** Qualitative thermal strength: boundary-layer height carries it, instability (CAPE) can bump it
 *  up a band and a strongly negative lifted index nudges it too. Null when there is no BLH.
 *
 *  Exportiert seit v1.34.16: die Ansicht stuft damit JEDE Stunde nach derselben Regel ein, nach
 *  der die Kachel "jetzt" eingestuft ist. Eine zweite Kopie waere die Stelle, an der das
 *  Stundenband "gut" sagt und die Kachel darueber "maessig".
 */
export function strengthOf(blHeightM: number | null, cape: number | null): ThermalStrength | null {
  if (!finite(blHeightM)) return null;
  let score = 0;
  if (blHeightM >= 2200) score = 3;
  else if (blHeightM >= 1400) score = 2;
  else if (blHeightM >= 800) score = 1;
  else score = 0;
  // Convective energy can push a middling boundary layer into a better band.
  if (finite(cape)) {
    if (cape >= 800) score += 1;
    else if (cape >= 300 && score < 3) score += 1;
  }
  const bands: ThermalStrength[] = ["weak", "moderate", "good", "strong"];
  return bands[Math.max(0, Math.min(3, score))];
}

/** Index of the current hour in the local time series (Open-Meteo's own `current.time`, no host
 *  clock): the last hourly slot whose timestamp is ≤ the current one. Falls back to 0. */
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

/** Best contiguous daytime thermal window for the first forecast day: find the day's peak
 *  boundary-layer height, then the run of daytime hours holding ≥60 % of that peak. */
function bestThermalWindow(hours: SoaringHour[]): ThermalWindow | null {
  if (!hours.length) return null;
  const day0 = hours[0].time.slice(0, 10);
  const today = hours.filter((h) => h.time.slice(0, 10) === day0 && h.isDay && finite(h.blHeightM));
  if (!today.length) return null;
  let peak = today[0];
  for (const h of today) if ((h.blHeightM as number) > (peak.blHeightM as number)) peak = h;
  const threshold = (peak.blHeightM as number) * 0.6;
  // Grow a contiguous run around the peak while hours stay above the threshold.
  const seq = today; // already time-ordered
  const pi = seq.indexOf(peak);
  let lo = pi;
  let hi = pi;
  while (lo - 1 >= 0 && finite(seq[lo - 1].blHeightM) && (seq[lo - 1].blHeightM as number) >= threshold) lo--;
  while (hi + 1 < seq.length && finite(seq[hi + 1].blHeightM) && (seq[hi + 1].blHeightM as number) >= threshold) hi++;
  return {
    startTime: seq[lo].time,
    endTime: seq[hi].time,
    peakTime: peak.time,
    peakM: Math.round(peak.blHeightM as number),
  };
}

export async function getSoaringDirect(lat: number, lon: number, revalidate = 1800): Promise<SoaringData> {
  const url = applyOpenMeteoKey(
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
      `&current=${CURRENT}&hourly=${HOURLY}&daily=${DAILY}` +
      `&timezone=auto&forecast_days=3`,
  );
  // Einzige Quelle dieser Seite — siehe SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS.
  const res = await ssrFetch(url, { revalidate, timeoutMs: SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS });
  if (!res.ok) throw new Error(`soaring_${res.status}`);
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

  const blh = arr(h, "boundary_layer_height");
  const cape = arr(h, "cape");
  const li = arr(h, "lifted_index");
  const cin = arr(h, "convective_inhibition");
  const clow = arr(h, "cloud_cover_low");
  const ctot = arr(h, "cloud_cover");
  const w10 = arr(h, "wind_speed_10m");
  const w925 = arr(h, "wind_speed_925hPa");
  const w850 = arr(h, "wind_speed_850hPa");
  const wd = arr(h, "wind_direction_10m");
  const t2 = arr(h, "temperature_2m");
  const td = arr(h, "dewpoint_2m");
  const wc = arr(h, "weather_code");
  const isDay = arr(h, "is_day");

  const hours: SoaringHour[] = times.map((time, i) => ({
    time,
    blHeightM: round(blh[i]),
    cape: round(cape[i]),
    liftedIndex: round1(li[i]),
    cin: round(cin[i]),
    cloudLow: round(clow[i]),
    cloudTotal: round(ctot[i]),
    wind10: round(w10[i]),
    wind925: round(w925[i]),
    wind850: round(w850[i]),
    windDir: round(wd[i]),
    tempC: round1(t2[i]),
    dewC: round1(td[i]),
    cloudBaseM: cloudBase(t2[i] ?? null, td[i] ?? null),
    weatherCode: wc[i] ?? null,
    isDay: isDay[i] === 1,
  }));

  const iNow = nowIndex(times, typeof c.time === "string" ? (c.time as string) : undefined);
  const now = hours[iNow];

  const dTimes = Array.isArray(dl.time) ? (dl.time as string[]) : [];
  const dMax = arr(dl, "temperature_2m_max");
  const days: SoaringDay[] = dTimes.map((date, i) => ({ date, tMaxC: round1(dMax[i]) }));

  const thermalTopM = now?.blHeightM ?? null;
  const nowCape = cn("cape") ?? now?.cape ?? null;

  return {
    latitude: lat,
    longitude: lon,
    timezone: d.timezone || "UTC",
    elevationM: round(d.elevation),
    current: {
      tempC: cn("temperature_2m") ?? now?.tempC ?? null,
      cape: nowCape,
      weatherCode: cn("weather_code"),
      isDay: c.is_day !== 0,
      wind10: round(cn("wind_speed_10m")) ?? now?.wind10 ?? null,
      windDir: round(cn("wind_direction_10m")) ?? now?.windDir ?? null,
      cloudLow: round(cn("cloud_cover_low")) ?? now?.cloudLow ?? null,
      thermalTopM,
      liftedIndex: now?.liftedIndex ?? null,
      cloudBaseM: now?.cloudBaseM ?? null,
      strength: strengthOf(thermalTopM, nowCape),
    },
    hours,
    nowIndex: iNow,
    days,
    bestWindow: bestThermalWindow(hours),
  };
}
