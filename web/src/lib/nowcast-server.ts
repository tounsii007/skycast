import "server-only";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch } from "@/lib/server/upstream";

// Short-range RAIN NOWCAST for a coordinate, server-side and ISR-cached. Built on the Open-Meteo
// forecast API's 15-minute fields (`minutely_15`), which give a fine-grained precipitation series
// for roughly the next couple of hours — the "will it rain in the next 20 minutes, and when does
// it stop?" question a radar nowcast answers. `minutely_15` is NOT available for every model/region,
// so the whole thing degrades to the hourly precipitation series when the 15-minute data is empty.
// One request; every field is read null-safely.

const MINUTELY = ["precipitation", "rain", "snowfall", "weather_code"].join(",");
const CURRENT = ["precipitation", "rain", "weather_code", "is_day", "relative_humidity_2m", "temperature_2m"].join(",");
const HOURLY = ["precipitation", "precipitation_probability", "weather_code"].join(",");

/** How many 15-minute steps to surface (≈ next 2–3 h). */
const MAX_STEPS = 12;
/** How many hours of the probability outlook to surface. */
const MAX_HOURS = 12;

export type RainIntensity = "none" | "light" | "moderate" | "heavy";

/** Precipitation PHASE — liquid rain, a wintry rain/snow mix (sleet), or snow. Drives the
 *  "it's actually sleet right now" wording the raw precipitation total can't express. */
export type PrecipPhase = "none" | "rain" | "sleet" | "snow";

/** One point of the fine-grained nowcast series. `mm` is the precipitation total for the interval
 *  (mm per `stepMinutes`); `snowfallCm` is the frozen fraction when the model reports it. */
export interface NowcastStep {
  time: string;
  precipMm: number | null;
  snowfallCm: number | null;
  weatherCode: number | null;
  /** Rain / sleet / snow for this step — from the liquid-vs-total split (or the code when degraded). */
  phase: PrecipPhase;
  /** Minutes from "now" (Open-Meteo's own `current.time`) to this step; ≥ 0. */
  minFromNow: number;
}

/** One hour of the near-term probability outlook. */
export interface NowcastHour {
  time: string;
  probabilityPct: number | null;
  precipMm: number | null;
  weatherCode: number | null;
}

export interface NowcastData {
  latitude: number;
  longitude: number;
  timezone: string;
  /** Whether the fine series is the real 15-minute nowcast (false) or an hourly-derived fallback (true). */
  degraded: boolean;
  /** Spacing of the `steps` series in minutes (15 for the real nowcast, 60 when degraded). */
  stepMinutes: number;
  current: {
    time: string | null;
    precipMm: number | null;
    rainMm: number | null;
    tempC: number | null;
    humidity: number | null;
    weatherCode: number | null;
    isDay: boolean;
    rainingNow: boolean;
    intensity: RainIntensity;
    /** Precipitation phase right now — rain, sleet (wintry mix) or snow. */
    phase: PrecipPhase;
  };
  /** The fine-grained series from "now" forward (≈ next 2 h). */
  steps: NowcastStep[];
  /** Minutes until rain STARTS, if it is currently dry and rain is expected in-window; else null. */
  startsInMin: number | null;
  /** Minutes until rain STOPS, if it is currently raining and a dry spell is in-window; else null. */
  stopsInMin: number | null;
  /** Peak per-step precipitation across the window (mm per `stepMinutes`). */
  maxPrecipMm: number | null;
  /** Peak precipitation expressed as an mm/h rate, for intensity wording. */
  peakRateMmH: number | null;
  /** Near-term hourly precipitation probability. */
  hours: NowcastHour[];
}

const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const arrN = (o: Record<string, unknown>, k: string): Array<number | null> => (Array.isArray(o[k]) ? (o[k] as Array<number | null>) : []);
const arrS = (o: Record<string, unknown>, k: string): string[] => (Array.isArray(o[k]) ? (o[k] as string[]) : []);
const mm1 = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v * 100) / 100 : null);
const cm1 = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v * 10) / 10 : null);

/** A precipitation total (mm) accumulated over `overMinutes` counts as rain when it clears a small
 *  threshold — trace amounts (model drizzle noise) do not flip the "it's raining" state. */
const WET_MM_PER_H = 0.1;
const wetAtRate = (mm: number | null, overMinutes: number): boolean =>
  mm != null && overMinutes > 0 && (mm / overMinutes) * 60 >= WET_MM_PER_H;

/** Classify a precipitation RATE (mm/h) into a qualitative band. Standard meteorological cut-offs:
 *  < 2.5 light, 2.5–7.6 moderate, > 7.6 heavy. */
export function rainIntensity(mmPerHour: number | null): RainIntensity {
  if (mmPerHour == null || mmPerHour < WET_MM_PER_H) return "none";
  if (mmPerHour < 2.5) return "light";
  if (mmPerHour < 7.6) return "moderate";
  return "heavy";
}

/** Snow / sleet / freezing-rain WMO weather codes — the phase fallback when the model gives no
 *  liquid/total split (the hourly-degraded path carries only a weather_code). */
const SNOW_CODES = new Set([71, 73, 75, 77, 85, 86]);
const SLEET_CODES = new Set([56, 57, 66, 67]); // freezing drizzle / freezing rain

/** Classify precipitation PHASE from the liquid-vs-total split. `precipMm` is the total water
 *  equivalent, `rainMm` the liquid-only part; their difference (plus any reported snowfall) is the
 *  frozen fraction that separates rain → sleet → snow. Trace amounts stay "none". */
export function precipPhase(
  precipMm: number | null,
  rainMm: number | null,
  snowfallCm: number | null,
): PrecipPhase {
  const total = finite(precipMm) ? precipMm : null;
  const hasSnow = finite(snowfallCm) && snowfallCm > 0;
  if ((total == null || total < 0.05) && !hasSnow) return "none";
  const liquid = finite(rainMm) ? Math.max(0, rainMm) : null;
  let frozenFrac: number;
  if (total != null && total > 0 && liquid != null) {
    frozenFrac = Math.max(0, Math.min(1, (total - liquid) / total));
  } else {
    frozenFrac = hasSnow ? 1 : 0;
  }
  if (frozenFrac >= 0.65) return "snow";
  if (frozenFrac >= 0.15) return "sleet";
  return "rain";
}

/** Phase fallback for the hourly-degraded path (no liquid/total split, only a weather_code). */
function phaseFromCode(code: number | null, precipMm: number | null): PrecipPhase {
  if (precipMm == null || precipMm < 0.05) return "none";
  if (code == null) return "rain";
  if (SNOW_CODES.has(code)) return "snow";
  if (SLEET_CODES.has(code)) return "sleet";
  return "rain";
}

/** Index of the "now" slot in a local time series, using Open-Meteo's own `current.time` (same local
 *  wall-clock, no zone) — the last slot whose timestamp is ≤ the current one. Falls back to 0. */
function nowIndex(times: string[], currentTime?: string | null): number {
  if (!times.length || !currentTime) return 0;
  const key = currentTime.slice(0, 16); // "YYYY-MM-DDTHH:MM"
  let idx = 0;
  for (let i = 0; i < times.length; i++) {
    if (times[i].slice(0, 16) <= key) idx = i;
    else break;
  }
  return idx;
}

/** Minutes between two local ISO timestamps (both same zone → diff is zone-independent). */
function minsBetween(from: string | null, to: string): number {
  if (!from) return 0;
  const a = Date.parse(from);
  const b = Date.parse(to);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.max(0, Math.round((b - a) / 60000));
}

export async function getNowcastDirect(lat: number, lon: number, revalidate = 1800): Promise<NowcastData> {
  const url = applyOpenMeteoKey(
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
      `&current=${CURRENT}&minutely_15=${MINUTELY}&hourly=${HOURLY}` +
      `&timezone=auto&forecast_days=1`,
  );
  const res = await ssrFetch(url, { revalidate });
  if (!res.ok) throw new Error(`nowcast_${res.status}`);
  const d = (await res.json()) as {
    timezone?: string;
    current?: { time?: string } & Record<string, number | string | undefined>;
    minutely_15?: Record<string, unknown>;
    hourly?: Record<string, unknown>;
  };

  const c = d.current ?? {};
  const currentTime = typeof c.time === "string" ? c.time : null;
  const cn = (k: string): number | null => {
    const v = c[k];
    return finite(v) ? v : null;
  };

  // ── Hourly outlook (always available; also the degrade source) ─────────────
  const h = d.hourly ?? {};
  const hTimes = arrS(h, "time");
  const hPrecip = arrN(h, "precipitation");
  const hProb = arrN(h, "precipitation_probability");
  const hCode = arrN(h, "weather_code");
  const hNow = nowIndex(hTimes, currentTime);
  const hours: NowcastHour[] = hTimes
    .slice(hNow, hNow + MAX_HOURS)
    .map((time, i) => ({
      time,
      precipMm: mm1(hPrecip[hNow + i]),
      probabilityPct: finite(hProb[hNow + i]) ? Math.round(hProb[hNow + i] as number) : null,
      weatherCode: hCode[hNow + i] ?? null,
    }));

  // ── Fine 15-minute series (may be absent) ──────────────────────────────────
  const mObj = d.minutely_15 ?? {};
  const mTimes = arrS(mObj, "time");
  const mPrecip = arrN(mObj, "precipitation");
  const mRain = arrN(mObj, "rain");
  const mSnow = arrN(mObj, "snowfall");
  const mCode = arrN(mObj, "weather_code");
  const hasMinutely = mTimes.length > 0 && mPrecip.some((v) => finite(v));

  let steps: NowcastStep[] = [];
  let stepMinutes = 15;
  let degraded = false;

  if (hasMinutely) {
    const mNow = nowIndex(mTimes, currentTime);
    steps = mTimes.slice(mNow, mNow + MAX_STEPS).map((time, i) => {
      const precipMm = mm1(mPrecip[mNow + i]);
      const snowfallCm = cm1(mSnow[mNow + i]);
      return {
        time,
        precipMm,
        snowfallCm,
        weatherCode: mCode[mNow + i] ?? null,
        phase: precipPhase(precipMm, mm1(mRain[mNow + i]), snowfallCm),
        minFromNow: minsBetween(currentTime ?? mTimes[mNow], time),
      };
    });
  } else {
    // Degrade: build coarse steps from the hourly precipitation series.
    degraded = true;
    stepMinutes = 60;
    steps = hours.slice(0, 8).map((hr) => ({
      time: hr.time,
      precipMm: hr.precipMm,
      snowfallCm: null,
      weatherCode: hr.weatherCode,
      phase: phaseFromCode(hr.weatherCode, hr.precipMm),
      minFromNow: minsBetween(currentTime ?? hours[0]?.time ?? hr.time, hr.time),
    }));
  }

  // ── Start / stop transitions within the window ─────────────────────────────
  const rainingNow = steps.length ? wetAtRate(steps[0].precipMm, stepMinutes) : wetAtRate(cn("precipitation"), 60);
  let startsInMin: number | null = null;
  let stopsInMin: number | null = null;
  if (rainingNow) {
    for (const s of steps) {
      if (!wetAtRate(s.precipMm, stepMinutes)) {
        stopsInMin = s.minFromNow;
        break;
      }
    }
  } else {
    for (const s of steps) {
      if (wetAtRate(s.precipMm, stepMinutes)) {
        startsInMin = s.minFromNow;
        break;
      }
    }
  }

  const maxPrecipMm = steps.reduce<number | null>((mx, s) => (s.precipMm != null && (mx == null || s.precipMm > mx) ? s.precipMm : mx), null);
  const peakRateMmH = maxPrecipMm != null ? Math.round(((maxPrecipMm / stepMinutes) * 60) * 10) / 10 : null;

  // Current intensity: prefer the fine "now" step's rate; else the current-conditions precipitation.
  const nowRate = steps.length && steps[0].precipMm != null ? (steps[0].precipMm / stepMinutes) * 60 : cn("precipitation");
  const intensity = rainIntensity(nowRate);
  // Current phase: prefer the first fine step (it carries the liquid/total split + snowfall); else
  // derive from the current-conditions precipitation vs rain split.
  const phase: PrecipPhase = steps.length && steps[0].phase !== "none"
    ? steps[0].phase
    : precipPhase(cn("precipitation"), cn("rain"), null);

  return {
    latitude: lat,
    longitude: lon,
    timezone: d.timezone || "UTC",
    degraded,
    stepMinutes,
    current: {
      time: currentTime,
      precipMm: mm1(cn("precipitation")),
      rainMm: mm1(cn("rain")),
      tempC: cn("temperature_2m"),
      humidity: finite(cn("relative_humidity_2m")) ? Math.round(cn("relative_humidity_2m") as number) : null,
      weatherCode: cn("weather_code"),
      isDay: c.is_day !== 0,
      rainingNow,
      intensity,
      phase,
    },
    steps,
    startsInMin,
    stopsInMin,
    maxPrecipMm,
    peakRateMmH,
    hours,
  };
}
