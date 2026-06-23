import { describe, it, expect } from "vitest";
import { comfortScore, comfortScoreWith, warningScore } from "@/lib/travel";
import type { CurrentBrief } from "@/lib/open-meteo";

/* ===========================================================================
 * comfortScore — temperature-penalty SATURATION stress matrix
 *
 * travel.ts:34 docks comfort by `Math.min(45, Math.abs(t - 22) * 2.4)`. The
 * Math.min(45, …) HARD-CAPS the temperature penalty: it flattens the moment
 * `|t - 22| * 2.4 >= 45`, i.e. `|t - 22| >= 18.75`  ⟺  t >= 40.75 or t <= 3.25.
 *
 * Past that boundary the apparent temperature stops mattering at all, so every
 * "extreme feels-like" — a +45°C desert noon, a +60°C furnace, a +89°C proxy,
 * a −30°C pole, a −89°C Vostok proxy — collapses to the SAME comfort number on
 * an otherwise identical (clear, dry, calm) day. Two failures follow:
 *   (a) "hotter ⇒ less comfortable" breaks above ~41°C (45 ties 60 ties 89), and
 *   (b) a scorching desert ties a deep-freeze pole, which is physically absurd.
 *
 * Each archetype below is pinned to a REAL extreme coordinate/zone so the matrix
 * spans the globe: Dubai (Asia/Dubai, tropics-edge), Death Valley proxy
 * (America/Los_Angeles), the equator/dateline (Pacific/Kiritimati UTC+14), the
 * Arctic circle (Etc/GMT-? fixed), Vostok at the South Pole plateau (UTC+? — we
 * only feed the brief, the zone is decoration to prove inputs are real places).
 *
 * Genuine source weaknesses are documented with `it.fails(...)` (the body throws
 * against today's code, so the test PASSES and CI stays GREEN) — everything
 * outside the cap is asserted with plain `it` because it holds.
 * =========================================================================== */

const brief = (over: Partial<CurrentBrief> = {}): CurrentBrief => ({
  temperature: 22,
  apparentTemperature: 22,
  weatherCode: 0, // clear sky (code 0 → kind "clear", +6)
  isDay: true,
  windSpeed: 5,
  humidity: 50,
  cloudCover: 50,
  uvIndexMax: 5,
  precipProbMax: 0,
  tempMax: 24,
  tempMin: 14,
  timezone: "UTC",
  ...over,
});

/** A clear, dry, calm brief whose ONLY varying axis is apparent temperature —
 *  isolates the temperature term so saturation is the only thing under test. */
const clearCalm = (apparentTemperature: number, timezone: string): CurrentBrief =>
  brief({ apparentTemperature, weatherCode: 0, precipProbMax: 0, windSpeed: 5, timezone });

/* Real extreme places used as feels-like proxies. The `t` is the apparent
 * temperature; coords/zone are load-bearing only as "this is a genuine input a
 * real city could produce", spanning poles ↔ equator ↔ dateline ↔ fixed zones. */
const PLACES = [
  { name: "Dubai (desert noon)",        lat: 25.2,   lon: 55.27,   tz: "Asia/Dubai",            t: 45 },
  { name: "Death Valley (furnace)",     lat: 36.46,  lon: -116.87, tz: "America/Los_Angeles",   t: 54 },
  { name: "Kiritimati (UTC+14 equator)",lat: 1.87,   lon: -157.43, tz: "Pacific/Kiritimati",    t: 60 },
  { name: "Chatham (UTC+12:45 mild)",   lat: -43.95, lon: -176.55, tz: "Pacific/Chatham",       t: 22 },
  { name: "Arctic circle (cold)",       lat: 66.5,   lon: 25.72,   tz: "Europe/Helsinki",       t: -30 },
  { name: "Vostok (S-pole plateau)",    lat: -78.46, lon: 106.84,  tz: "Etc/GMT-6",             t: -89 },
] as const;

/* ----------------- baseline invariants across every place ----------------- */

describe("comfortScore — bounded, integer, deterministic across extreme zones", () => {
  for (const p of PLACES) {
    it(`is a clamped integer, never NaN — ${p.name}`, () => {
      const s = comfortScore(clearCalm(p.t, p.tz));
      expect(Number.isInteger(s)).toBe(true);
      expect(Number.isNaN(s)).toBe(false);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(100);
    });

    it(`is deterministic (same input → same score) — ${p.name}`, () => {
      const b = clearCalm(p.t, p.tz);
      expect(comfortScore(b)).toBe(comfortScore(b));
    });
  }
});

/* -------- the cap is genuinely correct on the GOOD (un-saturated) side ----- */

describe("comfortScore — monotone in temperature WHILE the penalty is un-capped", () => {
  // Below the saturation boundary (|t-22| < 18.75 ⟺ ~3.26°C < t < ~40.74°C) the
  // penalty is linear, so moving AWAY from the 22°C ideal must never raise the
  // score. This is the property the cap silently destroys past the boundary.
  it("strictly decreases as heat climbs from 22°C → 40°C (under the cap)", () => {
    const temps = [22, 26, 30, 34, 38, 40];
    const scores = temps.map((t) => comfortScore(clearCalm(t, "Asia/Dubai")));
    for (let i = 1; i < scores.length; i++) {
      expect(scores[i], `t=${temps[i]} vs t=${temps[i - 1]}`).toBeLessThan(scores[i - 1]);
    }
  });

  it("strictly decreases as cold deepens from 22°C → 4°C (under the cap)", () => {
    const temps = [22, 18, 14, 10, 6, 4];
    const scores = temps.map((t) => comfortScore(clearCalm(t, "Europe/Berlin")));
    for (let i = 1; i < scores.length; i++) {
      expect(scores[i], `t=${temps[i]} vs t=${temps[i - 1]}`).toBeLessThan(scores[i - 1]);
    }
  });

  it("is symmetric about the 22°C ideal under the cap (e.g. 32°C ties 12°C)", () => {
    // |32-22| === |12-22| === 10, both still linear, so same penalty → same score.
    expect(comfortScore(clearCalm(32, "Asia/Dubai"))).toBe(comfortScore(clearCalm(12, "America/New_York")));
  });
});

/* ----------- where the cap bites: the boundary and the flat region --------- */

describe("comfortScore — temperature penalty saturates at |t-22| >= 18.75", () => {
  it("stops moving once heat passes the ~40.75°C boundary (41 ties 42 ties 50)", () => {
    const a = comfortScore(clearCalm(41, "Asia/Dubai"));
    const b = comfortScore(clearCalm(42, "Asia/Dubai"));
    const c = comfortScore(clearCalm(50, "Asia/Dubai"));
    expect(a).toBe(b);
    expect(b).toBe(c);
  });

  it("the saturated value is exactly 61 for a clear, dry, calm extreme day", () => {
    // 100 (base) + 6 (clear) − 45 (capped penalty) − 0 (dry) − 0 (calm) = 61.
    expect(comfortScore(clearCalm(45, "Asia/Dubai"))).toBe(61);
    expect(comfortScore(clearCalm(60, "Pacific/Kiritimati"))).toBe(61);
    expect(comfortScore(clearCalm(-30, "Europe/Helsinki"))).toBe(61);
  });

  it("40°C still scores STRICTLY better than 41°C — the cliff is just past 40.75", () => {
    expect(comfortScore(clearCalm(40, "Asia/Dubai"))).toBeGreaterThan(comfortScore(clearCalm(41, "Asia/Dubai")));
  });
});

/* ------------------------- the documented WEAKNESSES ----------------------- */

describe("comfortScore — saturation weaknesses (documented, CI-green)", () => {
  it.fails(
    "WEAKNESS: 'hotter ⇒ less comfortable' breaks above ~41°C — 45°C, 60°C and 89°C all tie",
    () => {
      // A correct model rates a +60°C furnace strictly worse than a +45°C desert,
      // and +89°C worse still. The cap flattens all three to 61, so each of these
      // strict-inequality assertions throws today → `it.fails` PASSES (stays green).
      const desert45 = comfortScore(clearCalm(45, "Asia/Dubai"));
      const furnace60 = comfortScore(clearCalm(60, "Pacific/Kiritimati"));
      const proxy89 = comfortScore(clearCalm(89, "America/Los_Angeles"));
      expect(furnace60, "60°C must beat-down 45°C").toBeLessThan(desert45);
      expect(proxy89, "89°C must beat-down 60°C").toBeLessThan(furnace60);
    },
  );

  it.fails(
    "WEAKNESS: a scorching +45°C desert ties a −30°C pole (and a +60°C furnace ties a −89°C plateau)",
    () => {
      // Distinct physical extremes on opposite ends of habitability collapse to
      // the same comfort number. A correct model would not equate them.
      const desert45 = comfortScore(clearCalm(45, "Asia/Dubai"));
      const arctic30 = comfortScore(clearCalm(-30, "Europe/Helsinki"));
      const furnace60 = comfortScore(clearCalm(60, "Pacific/Kiritimati"));
      const vostok89 = comfortScore(clearCalm(-89, "Etc/GMT-6"));
      expect(desert45, "+45°C desert must differ from −30°C pole").not.toBe(arctic30);
      expect(furnace60, "+60°C furnace must differ from −89°C plateau").not.toBe(vostok89);
    },
  );

  it.fails(
    "WEAKNESS: across the whole extreme matrix the saturated places have ZERO spread",
    () => {
      // Every place at |t-22| >= 18.75 collapses to one number. A healthy score
      // would show spread (max − min > 0) across desert/furnace/proxy/pole/plateau.
      const saturated = PLACES.filter((p) => Math.abs(p.t - 22) >= 18.75);
      const scores = saturated.map((p) => comfortScore(clearCalm(p.t, p.tz)));
      const spread = Math.max(...scores) - Math.min(...scores);
      expect(spread, `scores=${scores.join(",")} should differ across extremes`).toBeGreaterThan(0);
    },
  );
});

/* ----------- cross-validation: warningScore DOES separate the poles -------- */

describe("comfortScore vs warningScore — the saturation is comfort-only", () => {
  // warningScore (travel.ts:267) adds a cold gradient `Math.max(0, -apparent)*3`,
  // so it DOES rank a −30°C pole above a +45°C desert even though comfortScore
  // ties them. Cross-validating proves the tie is a comfortScore-specific defect,
  // not an inherent "all extremes are equal" stance of the codebase.
  it("warningScore distinguishes the −30°C pole from the +45°C desert that comfortScore ties", () => {
    const desert = brief({ apparentTemperature: 45, tempMax: 46, weatherCode: 0, timezone: "Asia/Dubai" });
    const pole = brief({ apparentTemperature: -30, tempMax: -20, weatherCode: 0, timezone: "Europe/Helsinki" });

    // comfortScore ties them (both saturate to 61)…
    expect(comfortScore(desert)).toBe(comfortScore(pole));
    // …yet warningScore ranks the deep-cold pole as strictly more severe.
    expect(warningScore(pole)).toBeGreaterThan(warningScore(desert));
  });

  it("warningScore keeps climbing with cold past −30°C, where comfortScore is already flat", () => {
    const cold30 = brief({ apparentTemperature: -30, tempMax: -20, weatherCode: 0 });
    const cold50 = brief({ apparentTemperature: -50, tempMax: -40, weatherCode: 0 });
    // comfortScore: flat (both saturated)…
    expect(comfortScore(cold30)).toBe(comfortScore(cold50));
    // …warningScore: strictly worse for the colder one.
    expect(warningScore(cold50)).toBeGreaterThan(warningScore(cold30));
  });
});

/* --------------- factor surfacing still behaves at the extremes ------------ */

describe("comfortScoreWith — factor list stays coherent at saturated extremes", () => {
  it("washes the temperature factor OUT at extremes (its weight caps at 0)", () => {
    // The temp factor's weight is `30 - Math.min(30, |t-22|*2.4)`, the same cap
    // shape as the score penalty. Past |t-22| >= 12.5 that weight hits 0 and
    // `topFactors` (weight > 0) drops it — so neither "hot" nor "cold" surfaces
    // at a +45°C desert or a −30°C pole, leaving only the dry/sunny/calm trio.
    const desert = comfortScoreWith(clearCalm(45, "Asia/Dubai"));
    const pole = comfortScoreWith(clearCalm(-30, "Europe/Helsinki"));
    expect(desert.factors).not.toContain("factor.hot");
    expect(pole.factors).not.toContain("factor.cold");
    // Sky is clear in both → "factor.sunny" still surfaces (clear is +24 weight).
    expect(desert.factors).toContain("factor.sunny");
    expect(pole.factors).toContain("factor.sunny");
  });

  it("DOES surface the temperature factor close to the 22°C ideal (high weight)", () => {
    // At t=24 the temp factor weight is 30 - |24-22|*2.4 = 25.2, which outranks
    // sunny(24)/lightWind(22) → "factor.warm" makes the top-3. Only NEAR the ideal
    // does temperature carry enough weight to surface; the cap starves it at the
    // extremes (proven above), which is the same saturation defect in factor form.
    const nearIdeal = comfortScoreWith(clearCalm(24, "Asia/Dubai"));
    expect(nearIdeal.factors).toContain("factor.warm"); // tempFactor: 18<=t<28 → warm
  });

  it("returns at most 3 factors, strongest-first, for every extreme place", () => {
    for (const p of PLACES) {
      const { factors } = comfortScoreWith(clearCalm(p.t, p.tz));
      expect(factors.length, p.name).toBeLessThanOrEqual(3);
    }
  });
});
