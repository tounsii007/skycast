// Pure tide computation from an hourly sea-level series — no server/DB imports, so it is shared by
// the tide fetch layer and unit tests. Turns Open-Meteo's `sea_level_height_msl` (metres above mean
// sea level, tide included) into what a surfer reads at a glance: the level now, whether it is
// rising or falling, and the next high and low.

export interface TidePoint {
  /** ISO local time (timezone=auto). */
  time: string;
  /** Sea level above MSL, metres. */
  m: number;
}

export interface TideState {
  /** Current sea level, metres above MSL. */
  levelM: number;
  trend: "rising" | "falling";
  nextHigh: TidePoint | null;
  nextLow: TidePoint | null;
  /** Min / max over `series`, for scaling the curve. */
  minM: number;
  maxM: number;
  /** Hourly points from now forward (up to 24 h), for the curve. */
  series: TidePoint[];
}

const HOURS_AHEAD = 24;

/** Index of the current hour in a local series, from Open-Meteo's own `current.time` (no host
 *  clock): the last slot whose timestamp is ≤ the current one. */
function nowIndex(times: string[], currentTime?: string): number {
  if (!times.length || !currentTime) return 0;
  const key = currentTime.slice(0, 13);
  let idx = 0;
  for (let i = 0; i < times.length; i++) {
    if (times[i].slice(0, 13) <= key) idx = i;
    else break;
  }
  return idx;
}

/**
 * Build a TideState from parallel hourly `times` / `vals` arrays. Returns null when there is no
 * usable level now (e.g. a model/region without tide data), which the caller renders as "no tide".
 * Next high/low are the first local maximum / minimum after the current hour.
 */
export function computeTide(times: string[], vals: Array<number | null>, currentTime?: string): TideState | null {
  if (!times.length) return null;
  const iNow = nowIndex(times, currentTime);
  const v = (i: number): number | null => (typeof vals[i] === "number" && Number.isFinite(vals[i]) ? (vals[i] as number) : null);
  const levelM = v(iNow);
  if (levelM == null) return null;

  let nextHigh: TidePoint | null = null;
  let nextLow: TidePoint | null = null;
  for (let i = iNow + 1; i < times.length - 1; i++) {
    const a = v(i - 1), b = v(i), c = v(i + 1);
    if (a == null || b == null || c == null) continue;
    if (!nextHigh && b >= a && b >= c && (b > a || b > c)) nextHigh = { time: times[i], m: b };
    if (!nextLow && b <= a && b <= c && (b < a || b < c)) nextLow = { time: times[i], m: b };
    if (nextHigh && nextLow) break;
  }

  let trend: "rising" | "falling";
  if (nextHigh && nextLow) trend = nextHigh.time < nextLow.time ? "rising" : "falling";
  else if (nextHigh) trend = "rising";
  else if (nextLow) trend = "falling";
  else {
    const nxt = v(iNow + 1);
    trend = nxt != null && nxt >= levelM ? "rising" : "falling";
  }

  const series: TidePoint[] = [];
  for (let i = iNow; i < Math.min(times.length, iNow + HOURS_AHEAD + 1); i++) {
    const m = v(i);
    if (m != null) series.push({ time: times[i], m });
  }
  const levels = series.map((p) => p.m);
  return { levelM, trend, nextHigh, nextLow, minM: Math.min(...levels), maxM: Math.max(...levels), series };
}
