import type { DetailedMinute } from "./types";

// Pure helpers behind the live minute-by-minute nowcast. Open-Meteo delivers precipitation
// in coarse 15-minute buckets; here we interpolate them to a smooth per-minute series and
// derive a live headline (raining/dry + countdown to the next change). Kept side-effect-free
// so the client component stays a thin ticking shell and the logic is unit-tested.

export interface MinutePoint {
  /** Minutes from the start of the nowcast window (0 = first bucket / "now"). */
  offset: number;
  /** Interpolated precipitation on the bucket scale (mm per 15-min interval). */
  precipitation: number;
  /** Interpolated probability, 0..100. */
  probability: number;
}

export type MinutecastState = "dry" | "raining";

export interface LiveMinutecast {
  state: MinutecastState;
  /** Intensity right now in mm/h (bucket mm × 4). */
  rateNow: number;
  /** Probability right now, 0..100 (rounded). */
  probabilityNow: number;
  /** Minutes until the state flips (rain starts if dry / stops if raining); null if steady. */
  changeInMin: number | null;
  /** Peak intensity over the window in mm/h. */
  peakRate: number;
}

/** A 15-min bucket that reaches this many mm counts as "raining". */
export const WET_THRESHOLD = 0.05;

/**
 * Expand coarse 15-min buckets into a per-minute series by linear interpolation.
 * Produces `windowMin + 1` points (0..windowMin inclusive); the final bucket is held
 * flat so the timeline always spans the full 2-hour window even with fewer buckets.
 */
export function interpolateMinutes(
  minutes: DetailedMinute[],
  stepMin = 15,
  windowMin = 120,
): MinutePoint[] {
  if (!minutes.length) return [];
  const last = minutes.length - 1;
  const out: MinutePoint[] = [];
  for (let m = 0; m <= windowMin; m++) {
    const pos = m / stepMin; // fractional bucket index
    const i = Math.min(Math.floor(pos), last);
    const j = Math.min(i + 1, last);
    const frac = i === j ? 0 : pos - i;
    const a = minutes[i];
    const b = minutes[j];
    out.push({
      offset: m,
      precipitation: a.precipitation + (b.precipitation - a.precipitation) * frac,
      probability: a.precipitationProbability + (b.precipitationProbability - a.precipitationProbability) * frac,
    });
  }
  return out;
}

/**
 * Derive the live headline from a per-minute series at the given "now" offset (minutes).
 * Returns null for an empty series.
 */
export function liveMinutecast(
  series: MinutePoint[],
  nowOffset: number,
  wet = WET_THRESHOLD,
): LiveMinutecast | null {
  if (!series.length) return null;
  const now = Math.max(0, Math.min(series.length - 1, Math.round(nowOffset)));
  const cur = series[now];
  const state: MinutecastState = cur.precipitation >= wet ? "raining" : "dry";
  const rainingNow = state === "raining";

  let changeInMin: number | null = null;
  for (let m = now + 1; m < series.length; m++) {
    if ((series[m].precipitation >= wet) !== rainingNow) {
      changeInMin = m - now;
      break;
    }
  }

  let peak = 0;
  for (const p of series) if (p.precipitation > peak) peak = p.precipitation;

  return {
    state,
    rateNow: cur.precipitation * 4,
    probabilityNow: Math.round(cur.probability),
    changeInMin,
    peakRate: peak * 4,
  };
}

/**
 * Add minutes to a naive wall-clock string ("YYYY-MM-DDTHH:MM") and format as "HH:MM",
 * staying in the place's local clock (UTC math avoids the viewer's own timezone leaking in).
 */
export function wallClockPlus(iso: string, addMin: number): string {
  const [date, time = "00:00"] = iso.split("T");
  const [y, mo, d] = date.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  const dt = new Date(Date.UTC(y, (mo || 1) - 1, d || 1, h || 0, (mi || 0) + addMin));
  return `${String(dt.getUTCHours()).padStart(2, "0")}:${String(dt.getUTCMinutes()).padStart(2, "0")}`;
}

/**
 * Minutes elapsed past the most recent 15-minute boundary for a given Date. Timezone-independent
 * because every real UTC offset is a whole multiple of 15 minutes — so a viewer anywhere sees the
 * same sub-quarter-hour offset as the place's own clock. Used to seed the live "now" marker.
 */
export function subQuarterOffset(d: Date): number {
  return (d.getMinutes() % 15) + d.getSeconds() / 60;
}
