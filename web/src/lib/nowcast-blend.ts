// NOWCAST BLENDING — short-range precipitation accuracy.
//
// For the next ~2 hours, a radar-based nowcast beats any NWP model. Open-Meteo's
// `minutely_15` precipitation IS radar-nowcast-derived in supported regions, so we
// blend it into the hourly model precipitation near "now", weighting the nowcast
// fully at t=0 and decaying to the model by the blend horizon. Beyond the horizon
// (or where no nowcast exists) the model is untouched.
//
// All pure + tested. The integration (applyNowcastToBody) is defensive: any missing
// / misaligned data makes it a no-op, so it can never corrupt the forecast.

/** Linear time-decay weight for the nowcast at hour-offset k within the window:
 *  1 at k=0 → 0 at k=blendHours. */
export function nowcastWeight(k: number, blendHours: number): number {
  if (blendHours <= 0 || k < 0 || k >= blendHours) return 0;
  return 1 - k / blendHours;
}

/** Sum the 15-minute precip into hourly buckets aligned to [hourlyTimes]. Returns an
 *  array parallel to hourlyTimes: the bucketed nowcast precip, or undefined for an
 *  hour the nowcast doesn't cover. Hour key = the shared "YYYY-MM-DDTHH" prefix. */
export function alignMinutely15(
  hourlyTimes: string[],
  m15Times: string[],
  m15Precip: Array<number | null | undefined>,
): Array<number | undefined> {
  const byHour = new Map<string, number>();
  for (let i = 0; i < m15Times.length; i++) {
    const p = m15Precip[i];
    if (typeof p === "number" && Number.isFinite(p)) {
      const h = m15Times[i].slice(0, 13);
      byHour.set(h, (byHour.get(h) ?? 0) + p);
    }
  }
  return hourlyTimes.map((t) => byHour.get(t.slice(0, 13)));
}

/** Blend [blendHours] of the hourly model precip starting at [fromIdx] with the
 *  aligned nowcast precip, weighting the nowcast high near now. Returns a NEW array;
 *  model values are kept where the nowcast is missing or outside the window. */
export function blendNowcastPrecip(
  modelPrecip: Array<number>,
  nowcast: Array<number | undefined>,
  fromIdx: number,
  blendHours = 2,
): number[] {
  const out = modelPrecip.slice();
  for (let k = 0; k < blendHours; k++) {
    const i = fromIdx + k;
    if (i < 0 || i >= out.length) continue;
    const nc = nowcast[i];
    if (nc == null || !Number.isFinite(nc) || !Number.isFinite(out[i])) continue;
    const w = nowcastWeight(k, blendHours);
    out[i] = w * nc + (1 - w) * out[i];
  }
  return out;
}

/** Index of the hourly step that contains [isoNow] (hour-prefix match), else 0. */
export function hourIndexFor(hourlyTimes: string[], isoNow: string): number {
  const h = isoNow.slice(0, 13);
  const i = hourlyTimes.findIndex((t) => t.slice(0, 13) === h);
  return i >= 0 ? i : 0;
}

/** Blend the near-term hourly precipitation of a parsed forecast body in place using
 *  its minutely_15 precipitation. Defensive no-op when any required field is absent or
 *  malformed (so a body without minutely_15 — most regions/fallbacks — is unchanged). */
export function applyNowcastToBody(body: unknown, blendHours = 2): unknown {
  try {
    const b = body as {
      current?: { time?: string };
      hourly?: { time?: string[]; precipitation?: number[] };
      minutely_15?: { time?: string[]; precipitation?: Array<number | null> };
    };
    const hourlyTimes = b.hourly?.time;
    const modelPrecip = b.hourly?.precipitation;
    const m15Times = b.minutely_15?.time;
    const m15Precip = b.minutely_15?.precipitation;
    const now = b.current?.time;
    if (!hourlyTimes || !modelPrecip || !m15Times || !m15Precip || !now) return body;

    const nowcast = alignMinutely15(hourlyTimes, m15Times, m15Precip);
    const fromIdx = hourIndexFor(hourlyTimes, now);
    b.hourly!.precipitation = blendNowcastPrecip(modelPrecip, nowcast, fromIdx, blendHours);
    return body;
  } catch {
    return body;
  }
}
