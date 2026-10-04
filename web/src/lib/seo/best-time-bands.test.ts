// Guards for the best-time rating engine. The cases are the ones that were WRONG on the page
// before this module existed — each one names the destination it was measured on.
import { describe, expect, it } from "vitest";
import {
  BAND_COLOR,
  BAND_CUTS,
  FACTOR_WEIGHT,
  FLAT_SPREAD,
  HIGH_ESTIMATE_K,
  PLEASANT_HIGH,
  PLEASANT_LOW,
  bandOf,
  bestWindow,
  dryScore,
  DRY_CAP_FLOOR,
  DRY_SCALE_MM,
  evalMonth,
  evalYear,
  humidityScore,
  LIMITING_MIN,
  rainDayScore,
  hasRecommendation,
  seasonSpread,
  sunScore,
  warmthScore,
  WARMTH_CAP_FLOOR,
  windScore,
  type MonthInput,
} from "./best-time-bands";

const row = (o: Partial<MonthInput>): MonthInput => ({ mean: null, rain: null, ...o });
const year = (f: (m: number) => Partial<MonthInput>) => Array.from({ length: 12 }, (_, m) => row(f(m)));

describe("bands", () => {
  it("cuts are ordered best-first and cover 0", () => {
    const ats = BAND_CUTS.map((b) => b.at);
    expect(ats).toEqual([...ats].sort((a, b) => b - a));
    expect(ats[ats.length - 1]).toBe(0);
  });

  it("bandOf lands on each band", () => {
    expect(bandOf(100)).toBe("ideal");
    expect(bandOf(75)).toBe("ideal");
    expect(bandOf(74)).toBe("good");
    expect(bandOf(55)).toBe("good");
    expect(bandOf(54)).toBe("fair");
    expect(bandOf(38)).toBe("fair");
    expect(bandOf(37)).toBe("avoid");
    expect(bandOf(0)).toBe("avoid");
  });

  // The regression this module was partly written for: `avoid` and `Cool` carried the literal
  // "#7c89a6", a dark-theme pick that measures 3.41:1 as small text on the light glass.
  it("no band colour is a raw hex literal", () => {
    for (const [band, color] of Object.entries(BAND_COLOR)) {
      expect(color, `${band} must be a theme token`).toMatch(/^var\(--color-/);
    }
  });
});

describe("factors", () => {
  it("weights sum to 1 so an all-factors month is on the same scale as a two-factor one", () => {
    const sum = Object.values(FACTOR_WEIGHT).reduce((s, w) => s + w, 0);
    expect(sum).toBeCloseTo(1, 5);
  });

  it("warmth is full inside the pleasant band and falls off outside it", () => {
    expect(warmthScore(PLEASANT_LOW)).toBe(100);
    expect(warmthScore(PLEASANT_HIGH)).toBe(100);
    expect(warmthScore(24)).toBe(100);
    expect(warmthScore(PLEASANT_LOW - 5)).toBe(70);
    expect(warmthScore(PLEASANT_HIGH + 5)).toBe(70);
    expect(warmthScore(-20)).toBe(0);
  });

  it("dryness falls with the monthly total", () => {
    expect(dryScore(0)).toBe(100);
    expect(dryScore(-5)).toBe(100);
    expect(Math.round(dryScore(DRY_SCALE_MM))).toBe(37); // 100/e
    expect(dryScore(50)).toBeGreaterThan(dryScore(100));
  });

  // The defect the exponential replaces: a straight line clamped at zero stopped telling the
  // months apart at 182 mm, and in the wet tropics every month is past that. Bali's twelve ERA5
  // totals (152…394 mm) all scored exactly 0, so the rainfall carried no information and the
  // ranking fell to temperature — which in Bali recommends the monsoon, because its warmest
  // months are its wettest.
  it("dryness still discriminates deep in the wet tropics", () => {
    const bali = [370, 394, 357, 207, 174, 152, 181, 159];
    const scores = bali.map(dryScore);
    expect(new Set(scores.map((v) => Math.round(v))).size).toBe(bali.length);
    expect(dryScore(152)).toBeGreaterThan(dryScore(394) * 3);
    // The driest of those months must rank clearly above the wettest.
    expect(Math.round(dryScore(152))).toBeGreaterThan(Math.round(dryScore(370)) + 15);
  });

  // ...and the temperate range the old straight line was tuned for barely moves, so no European
  // destination's window shifts because of this change.
  it("dryness is within a few points of the old straight line in the temperate range", () => {
    for (const mm of [0, 10, 20, 30, 40, 50, 60, 70]) {
      const oldLine = Math.max(0, 100 - mm * 0.55);
      expect(Math.abs(dryScore(mm) - oldLine), `${mm} mm`).toBeLessThan(6);
    }
  });

  it("rainy DAYS is a different question from the total", () => {
    expect(rainDayScore(0, 31)).toBe(100);
    expect(rainDayScore(31, 31)).toBe(0);
    // 60 mm over two storms vs. over twenty afternoons: same total, different answer.
    expect(rainDayScore(2, 30)).toBeGreaterThan(rainDayScore(20, 30));
  });

  it("sunshine saturates at 9 h", () => {
    expect(sunScore(0)).toBe(0);
    expect(sunScore(9)).toBe(100);
    expect(sunScore(13)).toBe(100);
  });

  // The whole point of the humidity factor: 85 % in a Scottish January is a damp day, 85 % in a
  // Bangkok April is why people say the place is unbearable.
  it("humidity only counts where it is a travel problem", () => {
    expect(humidityScore(95, 8)).toBe(100);
    expect(humidityScore(95, 20)).toBe(100);
    expect(humidityScore(60, 34)).toBe(100);
    expect(humidityScore(95, 34)).toBeLessThan(20);
    expect(humidityScore(95, 34)).toBeLessThan(humidityScore(80, 34));
  });

  it("wind is calm to 20 km/h", () => {
    expect(windScore(12)).toBe(100);
    expect(windScore(20)).toBe(100);
    expect(windScore(45)).toBe(0);
  });
});

describe("evalMonth", () => {
  it("uses the real daily maximum when the brief carries one", () => {
    const withHigh = evalMonth(5, row({ mean: 25, high: 29, rain: 80 }), 300);
    expect(withHigh.dayHigh).toBe(29);
    expect(withHigh.highIsEstimate).toBe(false);
  });

  // Bali, June 2026 measurement: the brief says the high is 29 °C, `mean + 7` claimed 32, and
  // that fiction cost an ideal month 18 points of warmth.
  it("the +7 K estimate is only the fallback, and is marked as one", () => {
    const est = evalMonth(5, row({ mean: 25, rain: 80 }), 300);
    expect(est.dayHigh).toBe(25 + HIGH_ESTIMATE_K);
    expect(est.highIsEstimate).toBe(true);
    const real = evalMonth(5, row({ mean: 25, high: 29, rain: 80 }), 300);
    expect(real.score).toBeGreaterThan(est.score);
  });

  it("a month with no temperature is not scored at all", () => {
    const e = evalMonth(0, row({ rain: 40 }), 300);
    expect(e.score).toBe(0);
    expect(e.tag).toBe("—");
    expect(e.factors).toEqual([]);
    expect(e.limiting).toBeNull();
  });

  it("missing optional figures neither help nor hurt the scale", () => {
    const bare = evalMonth(5, row({ mean: 24, high: 26, rain: 20 }), 100);
    const full = evalMonth(5, row({ mean: 24, high: 26, rain: 20, wetDays: 3, daysInMonth: 30, sun: 9, humidity: 55, wind: 12 }), 100);
    // Both are perfect months; the extra factors must not drag the richer one below the barer.
    expect(bare.score).toBeGreaterThan(90);
    expect(full.score).toBeGreaterThan(90);
    expect(bare.factors).toHaveLength(2);
    expect(full.factors).toHaveLength(6);
    expect(full.factors.reduce((s, f) => s + f.weight, 0)).toBeCloseTo(1, 5);
    expect(bare.factors.reduce((s, f) => s + f.weight, 0)).toBeCloseTo(1, 5);
  });

  it("names the limiting factor, and which side of warmth it is on", () => {
    // 12 °C is below the pleasant band, but the month is not tagged "Cold" (its mean is above 7),
    // so the word is worth printing.
    const cool = evalMonth(3, row({ mean: 9, high: 12, rain: 15 }), 60);
    expect(cool.limiting).toBe("warmth");
    expect(cool.limitingSide).toBe("cold");
    const wet = evalMonth(6, row({ mean: 24, high: 27, rain: 110 }), 400);
    expect(wet.limiting).toBe("dry");
    expect(wet.limitingSide).toBeNull();
  });

  // Two thresholds sit on the same degree on purpose: a month stops being warm enough to name
  // (warmth < LIMITING_MIN) at exactly the point it starts being tagged "Hot" (33 °C). So the hot
  // side of the warmth factor is ALWAYS already in the tag and never printed twice. This test
  // exists so that moving one threshold without the other shows up as a failure rather than as a
  // row reading "Hot · Hot".
  it("the hot side of warmth is always carried by the tag", () => {
    for (const high of [33, 34, 36, 40, 48]) {
      const e = evalMonth(6, row({ mean: high - 6, high, rain: 10 }), 200);
      expect(e.tag, `high ${high}`).toBe("Hot");
      expect(e.limiting, `high ${high}`).not.toBe("warmth");
    }
    // One degree below the line the month is neither tagged Hot nor weak enough to name.
    const borderline = evalMonth(6, row({ mean: 26, high: 32, rain: 10 }), 200);
    expect(borderline.tag).not.toBe("Hot");
    expect(warmthScore(32)).toBeGreaterThanOrEqual(LIMITING_MIN);
  });

  it("an excellent month names nothing — a caveat on a perfect month explains nothing", () => {
    const e = evalMonth(4, row({ mean: 23, high: 25, rain: 8, wetDays: 2, daysInMonth: 31, sun: 10, humidity: 50, wind: 14 }), 200);
    expect(e.band).toBe("ideal");
    expect(e.limiting).toBeNull();
  });

  // Measured on the fixture page: an Antarctic month read "Cold Cold" and a Balinese December
  // "Rainy Rainy", because the tag is derived from the same extreme the limiting factor names.
  it("the limit never restates the tag", () => {
    const cold = evalMonth(0, row({ mean: -8, high: -3, rain: 20 }), 50);
    expect(cold.tag).toBe("Cold");
    expect(cold.limiting).toBeNull();
    const hot = evalMonth(6, row({ mean: 36, high: 43, rain: 2 }), 50);
    expect(hot.tag).toBe("Hot");
    expect(hot.limiting).toBeNull();
    const rainy = evalMonth(11, row({ mean: 26, high: 30, rain: 320 }), 320);
    expect(rainy.tag).toBe("Rainy");
    expect(rainy.limiting).toBeNull();
  });

  // Being dry does not make −30 °C a fair time to visit.
  it("warmth caps the score — dryness alone cannot lift a frozen month into a band", () => {
    const frozen = evalMonth(6, row({ mean: -24, high: -19, rain: 14, wetDays: 9, daysInMonth: 31 }), 18);
    expect(frozen.factors.find((f) => f.key === "warmth")?.value).toBe(0);
    expect(frozen.score).toBeLessThanOrEqual(WARMTH_CAP_FLOOR);
    expect(frozen.band).toBe("avoid");
  });

  // And the other way round: ten millimetres of rain a day is not "Pleasant" at any temperature.
  it("rain caps the score — a perfect thermometer cannot buy out a monsoon", () => {
    const monsoon = evalMonth(6, row({ mean: 24, high: 27, rain: 700 }), 720);
    expect(monsoon.factors.find((f) => f.key === "warmth")?.value).toBe(100);
    expect(monsoon.factors.find((f) => f.key === "dry")?.value).toBeLessThan(2);
    expect(monsoon.score).toBeLessThanOrEqual(DRY_CAP_FLOOR + 1);
    expect(monsoon.band).toBe("fair");
  });

  it("neither ceiling touches a month that is good on both counts", () => {
    const perfect = evalMonth(5, row({ mean: 22, high: 25, rain: 10 }), 100);
    expect(perfect.score).toBeGreaterThan(90);
  });

  it("the rain floor sits above the warmth floor — a wet trip beats a frozen one", () => {
    expect(DRY_CAP_FLOOR).toBeGreaterThan(WARMTH_CAP_FLOOR);
    expect(bandOf(WARMTH_CAP_FLOOR)).toBe("avoid");
    expect(bandOf(DRY_CAP_FLOOR)).toBe("fair");
  });

  it("a 3 %-weight factor is never the reason", () => {
    // Wind at 45 km/h can cost at most 3 points; naming it would explain a score it cannot move.
    const e = evalMonth(4, row({ mean: 23, high: 25, rain: 8, wind: 45 }), 200);
    expect(e.limiting).not.toBe("wind");
  });

  it("tags: hot and cold beat the band, a wet month reads Rainy", () => {
    expect(evalMonth(6, row({ mean: 30, high: 38, rain: 0 }), 10).tag).toBe("Hot");
    expect(evalMonth(0, row({ mean: 2, high: 5, rain: 30 }), 50).tag).toBe("Cold");
    expect(evalMonth(6, row({ mean: 24, high: 28, rain: 300 }), 320).tag).toBe("Rainy");
    expect(evalMonth(4, row({ mean: 22, high: 25, rain: 10 }), 200).tag).toBe("Ideal");
  });
});

describe("bestWindow", () => {
  // Bali. The finding that named this function: the ideal months were June, August and September
  // — July missed the cut by a point — and the page printed that gapped set under the heading
  // "Best window to go". With the real daily maximum instead of `mean + 7` the gap does not even
  // arise: the window is the dry season, June to September, in one piece.
  it("returns a contiguous RUN, not every qualifying month", () => {
    const evals = evalYear(year((m) => ({ mean: [26, 26, 26, 25, 24, 24, 23, 24, 24, 25, 26, 26][m], high: [30, 30, 30, 29, 28, 28, 28, 28, 28, 29, 30, 30][m], rain: [300, 280, 220, 120, 90, 60, 55, 50, 70, 150, 260, 320][m] })));
    const w = bestWindow(evals);
    expect(w.kind).toBe("window");
    expect(w.months).toEqual([5, 6, 7, 8]);
    expect(w.wraps).toBe(false);
  });

  // Dubai: the pleasant months are November to April. A list would read "January, February,
  // March, April, November, December" — two stubs at opposite ends of the year.
  it("the year is a circle — a Nov→Apr window is one window", () => {
    const evals = evalYear(year((m) => ({ mean: [20, 21, 24, 28, 33, 35, 37, 37, 34, 30, 25, 21][m], high: [24, 25, 28, 33, 38, 40, 41, 41, 39, 35, 30, 26][m], rain: [18, 25, 22, 7, 1, 0, 0, 0, 0, 1, 3, 15][m] })));
    const w = bestWindow(evals);
    expect(w.kind).toBe("window");
    expect(w.wraps).toBe(true);
    expect(w.months[0]).toBe(10);
    expect(w.months[w.months.length - 1]).toBe(3);
    expect(w.months).toContain(0);
    expect(w.months).toContain(11);
  });

  // The other side of the same coin: a place where EVERY month is good or ideal, and which
  // nonetheless has a real season. "Every month is at least good" would have called this a
  // year-round destination and thrown the season away, so the discriminator has to be the SPREAD.
  it("a good year with a real season still gets a window, not kind=year", () => {
    const evals = evalYear(year((m) => ({ mean: 20, high: 25, rain: [150, 130, 100, 70, 40, 10, 10, 20, 50, 90, 120, 150][m] })));
    expect(evals.every((e) => e.band === "ideal" || e.band === "good")).toBe(true);
    expect(seasonSpread(evals)).toBeGreaterThan(FLAT_SPREAD);
    const w = bestWindow(evals);
    expect(w.kind).toBe("window");
    expect(w.months).toEqual([3, 4, 5, 6, 7, 8]);
  });

  it("a flat year that is genuinely pleasant reports kind=year", () => {
    const evals = evalYear(year(() => ({ mean: 24, high: 26, rain: 30, wetDays: 4, daysInMonth: 30, sun: 8.5, humidity: 58 })));
    expect(seasonSpread(evals)).toBeLessThan(FLAT_SPREAD);
    const w = bestWindow(evals);
    expect(w.kind).toBe("year");
    expect(w.months).toHaveLength(12);
  });

  // A cool, wet, seasonless ocean island: twelve months that are the same month, and none of them
  // better than fair. "The best time to visit is January … December" is not a recommendation, and
  // neither is picking whichever three happen to top a flat list by noise.
  it("a flat year that is merely fair reports kind=flat", () => {
    const evals = evalYear(year(() => ({ mean: 8, high: 11, rain: 90, wetDays: 20, daysInMonth: 30, sun: 2.8, humidity: 86 })));
    expect(seasonSpread(evals)).toBeLessThan(FLAT_SPREAD);
    const w = bestWindow(evals);
    expect(w.kind).toBe("flat");
    expect(hasRecommendation(w.kind)).toBe(false);
  });

  // Singapore: hot, humid and wet in equal measure for twelve months, and genuinely visitable in
  // all of them. "Any time" is the right answer, and it is a DIFFERENT answer from "no month
  // stands out and none is good" above — which is why the two kinds exist.
  it("a flat year that is genuinely visitable reports kind=year", () => {
    const evals = evalYear(year(() => ({ mean: 27, high: 31, rain: 170, wetDays: 14, daysInMonth: 30, sun: 5.5, humidity: 84 })));
    expect(seasonSpread(evals)).toBeLessThan(FLAT_SPREAD);
    const w = bestWindow(evals);
    expect(w.kind).toBe("year");
    expect(hasRecommendation(w.kind)).toBe(false);
  });

  // The sentence that could not be true: for a place where no month clears `avoid`, the old code
  // took the top three by score and announced "comfortable, drier conditions".
  it("a place with no decent month reports kind=none and recommends nothing", () => {
    const evals = evalYear(year((m) => ({ mean: [-5, -8, -14, -18, -20, -22, -24, -24, -22, -16, -10, -6][m], high: [0, -3, -9, -13, -15, -17, -19, -19, -17, -11, -5, -1][m], rain: [15, 12, 14, 16, 18, 15, 14, 13, 15, 14, 13, 16][m] })));
    const w = bestWindow(evals);
    expect(w.kind).toBe("none");
    expect(w.months).toEqual([]);
    expect(hasRecommendation(w.kind)).toBe(false);
  });

  // Yakutsk: brutal winters, but a genuine three-month summer around 20 °C. The engine must find
  // it rather than writing the whole place off.
  it("an extreme-winter place still gets its summer", () => {
    const evals = evalYear(year((m) => ({ mean: [-40, -37, -30, -15, 0, 10, 14, 10, 2, -15, -32, -38][m], high: [-36, -33, -25, -10, 5, 17, 21, 17, 7, -11, -28, -34][m], rain: [8, 7, 6, 8, 16, 38, 44, 40, 25, 13, 11, 9][m] })));
    const w = bestWindow(evals);
    expect(w.kind).toBe("window");
    expect(w.months).toEqual([5, 6, 7]);
  });

  it("a soft year with no ideal month still names its season", () => {
    // Reykjavik: a real summer that never scores 75.
    const evals = evalYear(year((m) => ({ mean: [0, 1, 1, 4, 7, 10, 12, 11, 8, 4, 2, 0][m], high: [3, 4, 4, 7, 10, 13, 15, 14, 11, 7, 4, 3][m], rain: [75, 72, 82, 58, 44, 50, 52, 62, 67, 86, 73, 79][m] })));
    const w = bestWindow(evals);
    expect(w.kind).toBe("shoulder");
    expect(w.months).toEqual([5, 6, 7]);
    expect(hasRecommendation(w.kind)).toBe(true);
  });

  it("no months at all is handled", () => {
    const w = bestWindow(evalYear(year(() => ({}))));
    expect(w.kind).toBe("none");
    expect(w.months).toEqual([]);
  });

  it("every returned run is contiguous in the circular sense", () => {
    const cases = [
      year((m) => ({ mean: [26, 26, 26, 25, 24, 24, 23, 24, 24, 25, 26, 26][m], high: [30, 30, 30, 29, 28, 28, 28, 28, 28, 29, 30, 30][m], rain: [300, 280, 220, 120, 90, 60, 55, 50, 70, 150, 260, 320][m] })),
      year((m) => ({ mean: [20, 21, 24, 28, 33, 35, 37, 37, 34, 30, 25, 21][m], high: [24, 25, 28, 33, 38, 40, 41, 41, 39, 35, 30, 26][m], rain: [18, 25, 22, 7, 1, 0, 0, 0, 0, 1, 3, 15][m] })),
      year((m) => ({ mean: [0, 1, 1, 4, 7, 10, 12, 11, 8, 4, 2, 0][m], high: [3, 4, 4, 7, 10, 13, 15, 14, 11, 7, 4, 3][m], rain: [75, 72, 82, 58, 44, 50, 52, 62, 67, 86, 73, 79][m] })),
    ];
    for (const inp of cases) {
      const w = bestWindow(evalYear(inp));
      for (let i = 1; i < w.months.length; i++) {
        expect((w.months[i - 1] + 1) % 12).toBe(w.months[i]);
      }
    }
  });
});

describe("seasonSpread", () => {
  it("a flat year has almost no spread, a sharp one a wide gap", () => {
    const flat = evalYear(year(() => ({ mean: 27, high: 31, rain: 150 })));
    expect(seasonSpread(flat)).toBeLessThan(5);
    const sharp = evalYear(year((m) => ({ mean: [-10, -8, 0, 8, 15, 20, 23, 22, 17, 9, 1, -7][m], high: [-6, -4, 4, 13, 20, 25, 28, 27, 22, 14, 5, -3][m], rain: [40, 35, 40, 45, 60, 80, 85, 80, 60, 50, 50, 45][m] })));
    expect(seasonSpread(sharp)).toBeGreaterThan(40);
  });

  it("fewer than two rated months has no spread", () => {
    expect(seasonSpread(evalYear(year(() => ({}))))).toBe(0);
  });
});
