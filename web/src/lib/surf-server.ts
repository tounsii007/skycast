import "server-only";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch } from "@/lib/server/upstream";

// Surf / marine sea-state for a coastal coordinate, server-side and ISR-cached. Built on the
// Open-Meteo MARINE API (OM.marine, not the forecast model): total wave height & period, the
// SWELL (long-period groundswell that makes surfable waves) split from the locally wind-driven
// WIND-WAVE component, wave direction and sea-surface temperature. One request; every field is
// null-safe because the marine grid only covers the sea — an INLAND point returns all nulls, a
// normal "no surf here" case the caller renders as a friendly coastal-only notice.

const CURRENT = [
  "wave_height",
  "wave_period",
  "wave_direction",
  "swell_wave_height",
  "swell_wave_period",
  "swell_wave_direction",
  "wind_wave_height",
  "wind_wave_period",
  "sea_surface_temperature",
].join(",");

const HOURLY = [
  "wave_height",
  "wave_period",
  "swell_wave_height",
  "swell_wave_period",
  "wind_wave_height",
  "sea_surface_temperature",
].join(",");

const DAILY = ["wave_height_max", "wave_period_max", "wave_direction_dominant"].join(",");

/** One hour of sea state (place-local time; timezone=auto). Any field may be null. */
export interface SurfHour {
  time: string;
  waveH: number | null; // total significant wave height, m
  waveP: number | null; // total wave period, s
  swellH: number | null; // swell (groundswell) height, m
  swellP: number | null; // swell period, s
  windWaveH: number | null; // wind-wave (local chop) height, m
  sst: number | null; // sea-surface temperature, °C
}

/** One day's wave maxima + dominant direction. */
export interface SurfDay {
  date: string;
  waveMaxM: number | null;
  wavePeriodMaxS: number | null;
  waveDirDeg: number | null;
}

/** A coarse surf-quality read derived from wave height + period (see surfQuality). */
export interface SurfQuality {
  /** 0–100 heuristic score. */
  score: number;
  /** Tier key — the component renders ps(lang, `surf.quality.${tier}`). */
  tier: "flat" | "poor" | "fair" | "good" | "epic";
}

export interface SurfData {
  latitude: number;
  longitude: number;
  timezone: string;
  current: {
    waveH: number | null;
    waveP: number | null;
    waveDir: number | null;
    swellH: number | null;
    swellP: number | null;
    swellDir: number | null;
    windWaveH: number | null;
    windWaveP: number | null;
    sst: number | null;
  };
  /** Derived surf quality (null when there is no wave reading, i.e. inland). */
  quality: SurfQuality | null;
  /** True when the marine grid resolves a wave height here — i.e. the point is at/near a coast. */
  hasSurfData: boolean;
  hours: SurfHour[];
  /** Index der AKTUELLEN Stunde in `hours` — dieselbe Angabe, die HeatStress-, WindEnergy- und
   *  SoaringData mitliefern. Die Ansicht schneidet ihr Tagesfenster daran. */
  nowIndex: number;
  days: SurfDay[];
}

const arr = (o: Record<string, unknown>, k: string): Array<number | null> => (Array.isArray(o[k]) ? (o[k] as Array<number | null>) : []);
const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const round = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v) : null);
/** Metres to one decimal (wave heights are small). */
const m1 = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v * 10) / 10 : null);
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** Coarse surf quality from significant wave height (m) + period (s). Long-period, moderate-height
 *  swell scores best; flat water or short-period wind chop scores low. Heuristic, not a forecast. */
export function surfQuality(waveH: number | null, waveP: number | null): SurfQuality | null {
  if (!finite(waveH)) return null;
  const p = finite(waveP) ? waveP : 7;
  // Period: <6 s is wind slop, ≥14 s is clean groundswell.
  const periodFactor = clamp01((p - 5) / 9);
  // Height sweet spot ≈ 1–2.5 m; too small = weak, too big = closed-out/blown.
  let heightFactor: number;
  if (waveH < 0.5) heightFactor = waveH * 1.1;
  else if (waveH <= 2.5) heightFactor = 0.55 + (waveH - 0.5) * 0.225;
  else heightFactor = Math.max(0.3, 1 - (waveH - 2.5) * 0.14);
  const score = Math.round(100 * clamp01(0.55 * periodFactor + 0.45 * clamp01(heightFactor)));
  const tier: SurfQuality["tier"] = waveH < 0.3 ? "flat" : score < 32 ? "poor" : score < 54 ? "fair" : score < 78 ? "good" : "epic";
  return { score, tier };
}

/** Index of the current hour in the local series, from Open-Meteo's own `current.time` (no host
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

/** Sea state for a coordinate from the Open-Meteo marine model. Throws `surf_<status>` on a
 *  non-ok upstream so the cached wrapper can map it to null; a successful response for an INLAND
 *  point simply carries null waves (hasSurfData=false), which the caller handles gracefully. */
export async function getSurfDirect(lat: number, lon: number, revalidate = 1800): Promise<SurfData> {
  const url = applyOpenMeteoKey(
    `${OM.marine}?latitude=${lat}&longitude=${lon}` +
      `&current=${CURRENT}&hourly=${HOURLY}&daily=${DAILY}` +
      `&timezone=auto&forecast_days=5`,
  );
  const res = await ssrFetch(url, { revalidate });
  if (!res.ok) throw new Error(`surf_${res.status}`);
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

  const waveH = arr(h, "wave_height");
  const waveP = arr(h, "wave_period");
  const swellH = arr(h, "swell_wave_height");
  const swellP = arr(h, "swell_wave_period");
  const windWaveH = arr(h, "wind_wave_height");
  const sst = arr(h, "sea_surface_temperature");

  const hours: SurfHour[] = times.map((time, i) => ({
    time,
    waveH: m1(waveH[i]),
    waveP: m1(waveP[i]),
    swellH: m1(swellH[i]),
    swellP: m1(swellP[i]),
    windWaveH: m1(windWaveH[i]),
    sst: m1(sst[i]),
  }));

  const iNow = nowIndex(times, typeof c.time === "string" ? (c.time as string) : undefined);

  const dTimes = Array.isArray(dl.time) ? (dl.time as string[]) : [];
  const dWave = arr(dl, "wave_height_max");
  const dPer = arr(dl, "wave_period_max");
  const dDir = arr(dl, "wave_direction_dominant");
  const days: SurfDay[] = dTimes.map((date, i) => ({
    date,
    waveMaxM: m1(dWave[i]),
    wavePeriodMaxS: m1(dPer[i]),
    waveDirDeg: round(dDir[i]),
  }));

  // Prefer the live `current` block; fall back to the now-hour of the hourly series.
  const curWaveH = cn("wave_height") ?? hours[iNow]?.waveH ?? null;
  const curWaveP = cn("wave_period") ?? hours[iNow]?.waveP ?? null;

  return {
    latitude: lat,
    longitude: lon,
    timezone: d.timezone || "UTC",
    current: {
      waveH: m1(curWaveH),
      waveP: m1(curWaveP),
      waveDir: round(cn("wave_direction")),
      swellH: m1(cn("swell_wave_height") ?? hours[iNow]?.swellH ?? null),
      swellP: m1(cn("swell_wave_period") ?? hours[iNow]?.swellP ?? null),
      swellDir: round(cn("swell_wave_direction")),
      windWaveH: m1(cn("wind_wave_height") ?? hours[iNow]?.windWaveH ?? null),
      windWaveP: m1(cn("wind_wave_period")),
      sst: m1(cn("sea_surface_temperature") ?? hours[iNow]?.sst ?? null),
    },
    quality: surfQuality(curWaveH, curWaveP),
    nowIndex: iNow,
    hasSurfData: finite(curWaveH),
    hours,
    days,
  };
}
