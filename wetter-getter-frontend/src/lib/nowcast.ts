import type { NowcastPoint } from "./types";

/** What the next ~2h of radar-nowcast tells us, as a single headline intent.
 *  - "dry":     no meaningful precip in the window
 *  - "ongoing": raining now and keeps raining through the window
 *  - "starts":  dry now, rain begins at `at`
 *  - "stops":   raining now, stops at `at`
 *  Pure so it's trivially testable and reused by SSR + client. */
export type NowcastKind = "dry" | "ongoing" | "starts" | "stops";

export interface NowcastSummary {
  kind: NowcastKind;
  /** ISO time of the transition (start/stop), when kind is "starts"/"stops". */
  at?: string;
  /** Peak precip in the window, mm per 15-min bucket. */
  peak: number;
}

/** A bucket counts as "wet" when it has measurable precip OR a high chance of it. */
function isWet(p: NowcastPoint): boolean {
  return (p.precipitation ?? 0) >= 0.1 || (p.precipitationProbability ?? 0) >= 60;
}

export function nowcastSummary(points: NowcastPoint[] | undefined): NowcastSummary | null {
  if (!points || points.length === 0) return null;
  const peak = points.reduce((m, p) => Math.max(m, p.precipitation ?? 0), 0);
  const wetNow = isWet(points[0]);
  if (!points.some(isWet)) return { kind: "dry", peak };

  if (wetNow) {
    // Raining now: find the first DRY bucket → rain stops there.
    const stopIdx = points.findIndex((p, i) => i > 0 && !isWet(p));
    return stopIdx > 0 ? { kind: "stops", at: points[stopIdx].time, peak } : { kind: "ongoing", peak };
  }
  // Dry now: find the first WET bucket → rain starts there.
  const startIdx = points.findIndex(isWet);
  return { kind: "starts", at: points[startIdx].time, peak };
}
