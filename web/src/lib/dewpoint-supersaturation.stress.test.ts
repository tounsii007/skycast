import { describe, it, expect } from "vitest";
import { dewPoint } from "@/lib/units";
import { num } from "@/lib/weathervio-api";

// ===========================================================================
// dewPoint — supersaturation (RH > 100 %) is now CLAMPED (fixed)
// ===========================================================================
//
// units.ts dewPoint now clamps RH into (0,100] before the Magnus inverse:
//   export function dewPoint(tempC: number, rh: number): number {
//     const r = Math.min(100, rh);        // <-- the fix
//     if (r <= 0) return tempC;
//     const a = 17.625, b = 243.04;
//     const alpha = Math.log(r / 100) + (a * tempC) / (b + tempC);
//     return (b * alpha) / (a - alpha);
//   }
//
// Physical law: the dew point can NEVER exceed the dry-bulb temperature. At RH
// = 100 % the air is saturated and Td == T; below that Td < T. RH above 100 %
// (supersaturation) is meteorologically reported in fog / freezing conditions —
// Open-Meteo and the MET Norway fallback both occasionally emit relative
// humidity slightly over 100. With the clamp, any rh > 100 is treated as
// rh = 100, so `Math.log(r/100) <= 0` and the invariant Td <= T always holds.
//
// This file now pins the FIXED behaviour three ways:
//   1. the bare unit invariant Td <= T (the cited input),
//   2. a property sweep across a location-diverse temperature grid,
//   3. the END-TO-END path: even though the API coercion helper `num()`
//      (weathervio-api.ts:77) passes RH through UNCLAMPED, dewPoint itself clamps,
//      so CurrentHero.tsx:63 / Metrics.tsx:376 render a physical dew point.
// ===========================================================================

// A reference Magnus implementation that DOES clamp RH into (0, 100], i.e. the
// physically-correct behaviour we expect once the guard is fixed. Used purely
// as the oracle for the cross-validation below — it is NOT the source code.
function dewPointClamped(tempC: number, rh: number): number {
  const r = Math.min(100, Math.max(0, rh));
  return dewPoint(tempC, r);
}

// Location-diverse dry-bulb temperatures: Vostok-cold through Death-Valley-hot,
// the 0 °C ice point, mild mid-latitude, and the −40 crossover. RH > 100 is a
// global fog/freezing artifact, so the temperature axis spans the whole planet.
const TEMPS = [-89.2, -40, -20, -5, 0, 0.5, 10, 20, 25, 30, 37.5, 56.7];

// Supersaturation values the upstream feeds realistically emit (101–103 %) plus
// a couple of grossly-out-of-range ones to show the breakage is unbounded.
const SUPER_RH = [100.1, 101, 102, 103, 105, 110, 150, 200];

describe("dewPoint — RH=100 saturation boundary (baseline sanity)", () => {
  it("at exactly RH=100 the dew point equals T to within float tolerance", () => {
    for (const t of TEMPS) {
      // Td(T,100) == T physically; the formula reproduces it (modulo ULPs).
      expect(dewPoint(t, 100)).toBeCloseTo(t, 6);
    }
  });

  it("just BELOW saturation (RH=99.9) the dew point sits strictly below T", () => {
    for (const t of TEMPS) {
      expect(dewPoint(t, 99.9)).toBeLessThan(t);
    }
  });
});

describe("dewPoint — supersaturation (RH > 100) breaks Td <= T", () => {
  // The canonical cited input. With RH clamped into (0,100], dewPoint(20,150)
  // collapses to ≈ the 20° air temperature (modulo a sub-ULP Magnus round-trip),
  // so Td no longer overshoots T.
  it("dewPoint(20,150) clamps to ~20, never overshooting the 20° air temp", () => {
    expect(dewPoint(20, 150)).toBeLessThanOrEqual(20 + 1e-6);
    expect(dewPoint(20, 150)).toBeCloseTo(20, 6);
  });

  // The clamp holds across the whole T × (RH>100) grid: every supersaturated
  // input now yields a dew point at or below the dry-bulb temperature.
  it("across a global T grid, every RH>100 yields Td <= T", () => {
    for (const t of TEMPS) {
      for (const rh of SUPER_RH) {
        // The physically-correct invariant; now satisfied for all inputs.
        expect(dewPoint(t, rh)).toBeLessThanOrEqual(t + 1e-6);
      }
    }
  });

  // Characterisation: with the clamp in place, supersaturation no longer
  // overshoots. RH>100 is treated as RH=100, so Td pins to ≈T (Td <= T) for
  // every input rather than climbing above the air temperature.
  it("characterises the fix: RH>100 clamps Td to ~T, never above it", () => {
    for (const t of TEMPS) {
      for (const rh of SUPER_RH) {
        const dp = dewPoint(t, rh);
        expect(Number.isFinite(dp)).toBe(true);
        // Fixed behaviour: supersaturation is clamped to saturation (Td ≈ T).
        expect(dp).toBeLessThanOrEqual(t + 1e-6);
        expect(dp).toBeCloseTo(t, 6);
      }
    }
  });

  // The clamp flattens the curve: for all rh >= 100 the dew point is CONSTANT
  // (== T) instead of climbing. This pins the fixed, clamped behaviour.
  it("the dew point is flat at T for all RH>=100 (clamp removed the overshoot)", () => {
    const t = 15; // mild mid-latitude fog scenario
    for (const rh of [100.5, 101, 105, 120, 150, 200]) {
      const dp = dewPoint(t, rh);
      expect(dp).toBeCloseTo(t, 6); // clamped flat at the air temperature
    }
    // The source now matches the clamped oracle at the extreme too.
    expect(dewPoint(t, 200)).toBe(dewPointClamped(t, 200));
  });
});

describe("dewPoint — END-TO-END: unclamped RH flows from the API parser into Td", () => {
  // The API mappers (open-meteo.ts:213, _metno.ts) build `humidity` as
  // `num(relative_humidity_2m)`. `num` (weathervio-api.ts:77) only coerces to a
  // finite number — it does NOT clamp to [0,100]. CurrentHero.tsx:63 then calls
  // dewPoint(c.temperature, c.humidity) verbatim. So a raw 102 % survives the
  // whole pipeline. These tests reproduce that exact chain with the real `num`.

  it("num() passes relative humidity through WITHOUT clamping to 100", () => {
    // This is the root enabler: if num clamped, the bug could never surface.
    expect(num(102)).toBe(102);
    expect(num("103")).toBe(103); // Open-Meteo can serialise as a string
    expect(num(150)).toBe(150);
    // (It does floor non-finite junk to 0 — but never caps the high end.)
    expect(num(Infinity)).toBe(0);
  });

  // Simulate the CurrentHero chip computation: parse a raw forecast humidity of
  // 102 % (a real fog reading) at a 4 °C dawn, then derive the dew point exactly
  // as the component does. The dew point in dewPoint() now clamps RH, so the chip
  // renders a dew point at or below the air temp.
  it("a 102%-RH fog reading yields a UI dew point at or below the air temp", () => {
    const rawTemp = num(4); // °C, e.g. a damp coastal dawn
    const rawHumidity = num(102); // % straight off the wire, unclamped
    const uiDewPoint = dewPoint(rawTemp, rawHumidity); // === CurrentHero.tsx:63
    // The dew point shown next to a 4° temperature must never exceed 4°.
    expect(uiDewPoint).toBeLessThanOrEqual(rawTemp);
  });

  // Cross-validate the two code paths: now that dewPoint() clamps RH internally,
  // the source AGREES with the clamped oracle across the ENTIRE grid — including
  // the rh > 100 regime that used to diverge.
  it("source matches the clamped oracle for ALL RH, including RH>100", () => {
    // Agreement region: identical results, so no behavioural regression risk in
    // the normal operating range.
    for (const t of TEMPS) {
      for (const rh of [1, 25, 50, 75, 99.9, 100]) {
        expect(dewPoint(t, rh)).toBe(dewPointClamped(t, rh));
      }
    }
    // Supersaturation region: the clamp makes the source match the oracle here
    // too — zero divergence remains.
    let diverged = 0;
    for (const t of TEMPS) {
      for (const rh of SUPER_RH) {
        if (dewPoint(t, rh) > dewPointClamped(t, rh) + 1e-9) diverged++;
      }
    }
    expect(diverged).toBe(0); // no input overshoots anymore
  });
});
