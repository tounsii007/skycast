// Focused unit test for the adaptive frame-time budgeting helpers in ./perf.
//
// These are the "measure + throttle" primitives that drive the wind-particle
// canvas (see src/components/map/WeatherCanvas.tsx): `emaFrameMs` smooths the
// measured per-frame time, and `adaptiveParticleBudget` turns that measurement
// into the next work budget. The render loop is rAF-driven and cannot be
// exercised headlessly (jsdom has no real frame clock), so the *control logic*
// is proven here at the pure-function level instead of via live FPS.
//
// Runs in the default node env — no DOM/jsdom required.
import { describe, it, expect } from "vitest";
import { adaptiveParticleBudget, emaFrameMs, type BudgetOptions } from "./perf";

// Mirrors the live config in WeatherCanvas: ~40fps target, particle floor/ceil.
const OPTS: BudgetOptions = { target: 24, min: 500, max: 2400 };

// Defaults baked into the helper, restated so the assertions are self-checking.
const SHRINK = 0.92;
const GROW = 1.04;
const GROW_SLACK = 0.75;

describe("adaptiveParticleBudget — measure + throttle", () => {
  describe("SHRINKS when frameMs exceeds the target", () => {
    it("backs the budget off by the shrink step on a single slow frame", () => {
      const current = 2000;
      const next = adaptiveParticleBudget(current, OPTS.target + 16, OPTS);
      // Strictly smaller, and equal to the multiplicative shrink (rounded).
      expect(next).toBeLessThan(current);
      expect(next).toBe(Math.round(current * SHRINK));
    });

    it("shrinks monotonically while frames stay over target", () => {
      let b = OPTS.max;
      let prev = Infinity;
      for (let i = 0; i < 5; i++) {
        b = adaptiveParticleBudget(b, 40, OPTS);
        expect(b).toBeLessThan(prev); // each step is strictly smaller
        prev = b;
      }
    });

    it("treats frameMs barely over target as over budget (shrinks)", () => {
      // 24.001 > 24 → over budget, even though it is not in the grow zone.
      const next = adaptiveParticleBudget(1500, OPTS.target + 0.001, OPTS);
      expect(next).toBe(Math.round(1500 * SHRINK));
    });
  });

  describe("GROWS when frameMs is well under target", () => {
    it("grows the budget by the grow step on a single fast frame", () => {
      const current = 1000;
      // Comfortably under target*growSlack (24*0.75 = 18).
      const next = adaptiveParticleBudget(current, 8, OPTS);
      expect(next).toBeGreaterThan(current);
      expect(next).toBe(Math.round(current * GROW));
    });

    it("grows only past the growSlack dead-band edge, not just under target", () => {
      const slackEdge = OPTS.target * GROW_SLACK; // 18
      // Just *inside* the dead-band (>= slack edge) → no growth.
      expect(adaptiveParticleBudget(1000, slackEdge, OPTS)).toBe(1000);
      expect(adaptiveParticleBudget(1000, slackEdge + 0.01, OPTS)).toBe(1000);
      // Just *below* the slack edge → grows.
      expect(adaptiveParticleBudget(1000, slackEdge - 0.01, OPTS)).toBe(
        Math.round(1000 * GROW),
      );
    });

    it("grows monotonically while frames stay fast", () => {
      let b = OPTS.min;
      let prev = -Infinity;
      for (let i = 0; i < 5; i++) {
        b = adaptiveParticleBudget(b, 4, OPTS);
        expect(b).toBeGreaterThan(prev);
        prev = b;
      }
    });
  });

  describe("stays within the [min, max] clamps", () => {
    it("never drops below min, however many slow frames arrive", () => {
      let b = OPTS.max;
      for (let i = 0; i < 500; i++) b = adaptiveParticleBudget(b, 100, OPTS);
      expect(b).toBe(OPTS.min);
      // One more slow frame cannot push it under the floor.
      expect(adaptiveParticleBudget(b, 100, OPTS)).toBe(OPTS.min);
    });

    it("never rises above max, however many fast frames arrive", () => {
      let b = OPTS.min;
      for (let i = 0; i < 500; i++) b = adaptiveParticleBudget(b, 2, OPTS);
      expect(b).toBe(OPTS.max);
      // One more fast frame cannot push it over the ceiling.
      expect(adaptiveParticleBudget(b, 2, OPTS)).toBe(OPTS.max);
    });

    it("clamps an out-of-range starting budget into range", () => {
      expect(adaptiveParticleBudget(99999, 8, OPTS)).toBe(OPTS.max);
      expect(adaptiveParticleBudget(-100, 40, OPTS)).toBe(OPTS.min);
    });

    it("always returns an integer count within range for arbitrary inputs", () => {
      for (const frame of [2, 8, 16, 18, 24, 30, 50, 120]) {
        for (const cur of [501, 777, 1234.5, 2399]) {
          const next = adaptiveParticleBudget(cur, frame, OPTS);
          expect(Number.isInteger(next)).toBe(true);
          expect(next).toBeGreaterThanOrEqual(OPTS.min);
          expect(next).toBeLessThanOrEqual(OPTS.max);
        }
      }
    });
  });

  describe("is STABLE at the target (dead-band hold)", () => {
    it("holds the budget when frameMs equals the target exactly", () => {
      // target is NOT > target (no shrink) and NOT < target*slack (no grow).
      expect(adaptiveParticleBudget(1500, OPTS.target, OPTS)).toBe(1500);
    });

    it("holds anywhere in the dead-band [target*growSlack, target]", () => {
      for (const frame of [18, 19, 20, 22, 23.9, 24]) {
        expect(adaptiveParticleBudget(1500, frame, OPTS)).toBe(1500);
      }
    });

    it("converges to a fixed point and stays put once at the target", () => {
      // Drive it to a steady state at exactly the target, then confirm it does
      // not drift over many frames (no oscillation around the set-point).
      let b = 1800;
      for (let i = 0; i < 50; i++) b = adaptiveParticleBudget(b, OPTS.target, OPTS);
      expect(b).toBe(1800); // unchanged: the target sample never moves the budget
    });
  });

  describe("guards against garbage measurements", () => {
    it("ignores non-finite / non-positive frame samples and clamps current", () => {
      // A single bad sample (first frame, paused-tab resume, NaN dt) must never
      // collapse the budget — it returns the (clamped) current value.
      expect(adaptiveParticleBudget(1200, NaN, OPTS)).toBe(1200);
      expect(adaptiveParticleBudget(1200, 0, OPTS)).toBe(1200);
      expect(adaptiveParticleBudget(1200, -5, OPTS)).toBe(1200);
      expect(adaptiveParticleBudget(1200, Infinity, OPTS)).toBe(1200);
      // Still clamps an out-of-range current even on a garbage sample.
      expect(adaptiveParticleBudget(99999, NaN, OPTS)).toBe(OPTS.max);
      expect(adaptiveParticleBudget(1, NaN, OPTS)).toBe(OPTS.min);
    });
  });

  describe("custom shrink/grow/growSlack overrides", () => {
    it("uses caller-supplied step factors instead of the defaults", () => {
      const tuned: BudgetOptions = {
        target: 20,
        min: 100,
        max: 5000,
        shrink: 0.5,
        grow: 2,
        growSlack: 0.5, // grow zone is frameMs < 10
      };
      expect(adaptiveParticleBudget(1000, 40, tuned)).toBe(500); // 1000*0.5
      expect(adaptiveParticleBudget(1000, 5, tuned)).toBe(2000); // 1000*2
      expect(adaptiveParticleBudget(1000, 15, tuned)).toBe(1000); // dead-band hold
    });
  });
});

describe("emaFrameMs — the measurement that feeds the throttle", () => {
  it("seeds the average with the first valid sample", () => {
    expect(emaFrameMs(0, 16)).toBe(16);
    expect(emaFrameMs(NaN, 16)).toBe(16);
    expect(emaFrameMs(-1, 16)).toBe(16);
  });

  it("moves toward the new sample by the smoothing factor alpha", () => {
    // 10 + 0.5*(20-10) = 15
    expect(emaFrameMs(10, 20, 0.5)).toBe(15);
    // Default alpha (0.1): 10 + 0.1*(20-10) = 11
    expect(emaFrameMs(10, 20)).toBeCloseTo(11, 10);
  });

  it("ignores invalid samples and holds the previous average", () => {
    expect(emaFrameMs(12, 0)).toBe(12);
    expect(emaFrameMs(12, NaN)).toBe(12);
    expect(emaFrameMs(12, -3)).toBe(12);
    expect(emaFrameMs(12, Infinity)).toBe(12);
  });

  it("converges toward a sustained frame time over repeated samples", () => {
    // Start optimistic (8ms), then sustain slow 40ms frames: EMA must climb
    // toward 40 (the signal the throttle uses to shrink the budget).
    let ema = 8;
    for (let i = 0; i < 100; i++) ema = emaFrameMs(ema, 40, 0.1);
    expect(ema).toBeGreaterThan(39);
    expect(ema).toBeLessThanOrEqual(40);
  });

  it("composes with the budget: a sustained slow EMA shrinks the budget", () => {
    // End-to-end of the measure→throttle pipeline the loop runs every frame.
    let ema = 16;
    let budget = OPTS.max;
    for (let i = 0; i < 60; i++) {
      ema = emaFrameMs(ema, 45, 0.1); // device is consistently slow
      budget = adaptiveParticleBudget(budget, ema, OPTS);
    }
    expect(ema).toBeGreaterThan(OPTS.target); // measurement says "too slow"
    expect(budget).toBe(OPTS.min); // throttle backed all the way off
  });
});
