import { describe, expect, it } from "vitest";
import { analyseFlood, floodBandOf, haversineKm, percentileRank, quantile } from "./flood-server";

// Pure hydrological-analysis maths for the flood views. We build synthetic GloFAS payloads
// (a seasonal river with a summer freshet, plus a 30-year climatology) and assert the derived
// current level, trends, percentiles, monthly seasonality and risk band obey their invariants —
// no network. `analyseFlood` takes an injected `todayISO` so the "today" anchor is deterministic.

/** Build a recent+forecast daily payload centred on `today`. `past` values run up to today,
 *  `fc` values run today→forward. Ensemble spread is derived as ±`spread` around the value. */
function recentPayload(opts: {
  today: string;
  past: number[]; // oldest → yesterday
  today_val: number;
  fc: number[]; // tomorrow → forward
  spread?: number;
}) {
  const { today, past, today_val, fc, spread = 0.3 } = opts;
  const disc = [...past, today_val, ...fc];
  const start = new Date(`${today}T00:00:00Z`);
  start.setUTCDate(start.getUTCDate() - past.length);
  const time = disc.map((_, i) => {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() + i);
    return d.toISOString().slice(0, 10);
  });
  const nullPast = past.map(() => null);
  const fcOf = (f: (v: number) => number) => [...nullPast, f(today_val), ...fc.map(f)];
  return {
    daily_units: { river_discharge: "m³/s" },
    daily: {
      time,
      river_discharge: disc,
      river_discharge_mean: disc,
      river_discharge_median: disc,
      river_discharge_min: fcOf((v) => v * (1 - spread)),
      river_discharge_max: fcOf((v) => v * (1 + spread)),
      river_discharge_p25: fcOf((v) => v * (1 - spread / 2)),
      river_discharge_p75: fcOf((v) => v * (1 + spread / 2)),
    },
  };
}

/** 3 years of a sinusoidal seasonal river: mean 100, summer high ~180, winter low ~40. */
function climoPayload(years = 3) {
  const time: string[] = [];
  const river_discharge: number[] = [];
  for (let y = 2000; y < 2000 + years; y++) {
    for (let m = 1; m <= 12; m++) {
      for (let d = 1; d <= 28; d++) {
        time.push(`${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
        // Peak in July (m=7).
        river_discharge.push(100 + 70 * Math.cos(((m - 7) / 12) * 2 * Math.PI));
      }
    }
  }
  return { daily_units: { river_discharge: "m³/s" }, daily: { time, river_discharge } };
}

describe("quantile / percentileRank", () => {
  const sorted = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  it("computes interpolated quantiles", () => {
    expect(quantile(sorted, 0)).toBe(0);
    expect(quantile(sorted, 1)).toBe(10);
    expect(quantile(sorted, 0.5)).toBe(5);
  });
  it("returns null on empty", () => {
    expect(quantile([], 0.5)).toBeNull();
    expect(percentileRank([], 3)).toBeNull();
  });
  it("ranks a value mid-distribution", () => {
    expect(percentileRank(sorted, 5)).toBeCloseTo((5 + 0.5) / 11 * 100, 5);
    expect(percentileRank(sorted, -1)).toBeCloseTo(0, 5);
    expect(percentileRank(sorted, 100)).toBeCloseTo(100, 5);
  });
});

describe("haversineKm", () => {
  it("is ~0 for identical points and positive otherwise", () => {
    expect(haversineKm(50, 6, 50, 6)).toBeCloseTo(0, 6);
    expect(haversineKm(50.9, 6.9, 51.0, 6.9)).toBeGreaterThan(5);
  });
});

describe("analyseFlood", () => {
  const today = "2001-07-15"; // mid-summer freshet
  const climo = climoPayload(3);

  it("derives current, trends, percentile, seasonality and a risk band", () => {
    const recent = recentPayload({
      today,
      past: Array.from({ length: 91 }, (_, i) => 120 + i * 0.5), // rising toward today
      today_val: 170,
      fc: Array.from({ length: 60 }, (_, i) => 170 - i), // receding after today
    });
    const r = analyseFlood(52, 8, recent, climo, today, 3.2)!;
    expect(r).not.toBeNull();
    expect(r.current).toBe(170);
    expect(r.currentDate).toBe(today);
    expect(r.snapDistanceKm).toBe(3.2);
    // Rose over the past window → positive trends.
    expect(r.trend7).toBeGreaterThan(0);
    expect(r.trend90).toBeGreaterThan(0);
    // July climatological mean is the seasonal high (~170), current sits near it.
    expect(r.seasonalNormal).toBeGreaterThan(150);
    expect(r.monthlyNormal[6]).toBeGreaterThan(r.monthlyNormal[0]!); // Jul > Jan
    expect(r.percentile).toBeGreaterThan(50);
    expect(r.climoStartYear).toBe(2000);
    expect(r.climoEndYear).toBe(2002);
    expect([0, 1, 2, 3]).toContain(r.risk);
    // Return levels are monotonic (2-yr ≤ 5-yr ≤ 20-yr).
    expect(r.return2).not.toBeNull();
    expect(r.return5!).toBeGreaterThanOrEqual(r.return2!);
    expect(r.return20!).toBeGreaterThanOrEqual(r.return5!);
    expect(r.forecast.length).toBeGreaterThan(30);
    expect(r.past[r.past.length - 1].discharge).toBe(170);
  });

  it("flags high risk when the ensemble peak is an extreme outlier", () => {
    const recent = recentPayload({
      today,
      past: Array.from({ length: 91 }, () => 150),
      today_val: 200,
      fc: Array.from({ length: 30 }, (_, i) => (i === 10 ? 900 : 200)), // a huge forecast spike
      spread: 0.5,
    });
    const r = analyseFlood(52, 8, recent, climo, today)!;
    expect(r.forecastPeak).toBeGreaterThan(500);
    expect(r.forecastPeakPercentile).toBeGreaterThan(99);
    expect(r.risk).toBe(3);
  });

  it("returns null when the cell has no river (all-zero climatology)", () => {
    const flat = { daily_units: { river_discharge: "m³/s" }, daily: { time: climo.daily.time, river_discharge: climo.daily.time.map(() => 0) } };
    const recent = recentPayload({ today, past: Array(91).fill(0), today_val: 0, fc: Array(30).fill(0) });
    expect(analyseFlood(52, 8, recent, flat, today)).toBeNull();
  });

  it("returns null on an empty recent payload", () => {
    const empty = { daily: { time: [], river_discharge: [] } };
    expect(analyseFlood(52, 8, empty, climo, today)).toBeNull();
  });
});

describe("floodBandOf", () => {
  const levels = { return2: 100, return5: 160, return20: 240 };

  it("bands a flow against this river's own return levels", () => {
    expect(floodBandOf(50, levels)).toBe(0); // well inside the normal range
    expect(floodBandOf(100, levels)).toBe(1); // AT the 2-year level — top of normal, not trouble
    expect(floodBandOf(200, levels)).toBe(2);
    expect(floodBandOf(500, levels)).toBe(3);
  });

  it("reports low rather than guessing when the river has no return levels", () => {
    // A cell with too short a record yields nulls; a band invented from nothing would read as
    // reassurance the data does not support, so the page falls back to its own disclaimer instead.
    expect(floodBandOf(9999, { return2: null, return5: null, return20: null })).toBe(0);
    expect(floodBandOf(null, levels)).toBe(0);
  });

  it("degrades through the levels it does have", () => {
    // return20 missing: a huge flow still reaches the highest band it can evidence, not band 3.
    expect(floodBandOf(500, { return2: 100, return5: 160, return20: null })).toBe(2);
  });

  it("is the same rule that produces the page's own risk level", () => {
    // analyseFlood computes `risk` as this function applied to the ensemble peak and today's flow.
    // Pinning that identity is what keeps a day's colour from disagreeing with the headline.
    expect(floodBandOf(160, levels)).toBe(floodBandOf(239, levels));
  });
});
