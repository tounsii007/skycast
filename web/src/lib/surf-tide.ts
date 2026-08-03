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
  /** Current sea level, metres above MSL — the live current-block value when available, else the
   *  current hourly slot. */
  levelM: number;
  /** The authoritative live value from the marine model's `current` block (null when the model/region
   *  reports no live tide — then `levelM` is the hourly-slot value). */
  levelNowM: number | null;
  trend: "rising" | "falling";
  nextHigh: TidePoint | null;
  nextLow: TidePoint | null;
  /** Min / max over `series`, for scaling the curve. */
  minM: number;
  maxM: number;
  /** Where the current level sits between the local low and high, 0–100 % — for the fullness bar. */
  fillPct: number;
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
export function computeTide(
  times: string[],
  vals: Array<number | null>,
  currentTime?: string,
  currentLevel?: number | null,
): TideState | null {
  if (!times.length) return null;
  const iNow = nowIndex(times, currentTime);
  const v = (i: number): number | null => (typeof vals[i] === "number" && Number.isFinite(vals[i]) ? (vals[i] as number) : null);
  // Prefer the live current-block value (accurate to the minute) over the hourly slot, which can be
  // up to ~59 min stale; fall back to the hourly slot when the model gives no live tide.
  const levelNowM = typeof currentLevel === "number" && Number.isFinite(currentLevel) ? currentLevel : null;
  const levelM = levelNowM ?? v(iNow);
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
  // Include the (possibly live) current level in the range so the fullness bar can never overflow.
  const levels = [...series.map((p) => p.m), levelM];
  const minM = Math.min(...levels);
  const maxM = Math.max(...levels);
  const fillPct = maxM > minM ? Math.max(0, Math.min(100, ((levelM - minM) / (maxM - minM)) * 100)) : 50;
  return { levelM, levelNowM, trend, nextHigh, nextLow, minM, maxM, fillPct, series };
}
