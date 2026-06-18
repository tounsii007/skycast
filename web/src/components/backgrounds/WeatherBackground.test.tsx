// @vitest-environment jsdom
//
// Covers the P5 change to the Precipitation canvas: it now carries the same
// adaptive frame-time particle budget the wind-flow canvas uses, so weak
// devices down-throttle the ambient rain/snow toward a subtle floor instead of
// always paying the fixed full-quality count.
//
// The rAF render loop itself cannot run headlessly (jsdom has no real frame
// clock, and `<canvas>.getContext("2d")` is null without the optional native
// canvas package), so — exactly as the wind canvas does in src/lib/perf.test.ts
// — the *control logic* is proven at the pure-function level against this
// component's exact budget params, and a smoke render confirms the effect wires
// up without throwing.
import { render, cleanup } from "@testing-library/react";
import { afterEach, beforeAll, describe, it, expect, vi } from "vitest";
import { adaptiveParticleBudget, emaFrameMs } from "@/lib/perf";
import WeatherBackground from "./WeatherBackground";

// jsdom has no 2D canvas backend; force getContext to return null so the
// Precipitation effect deterministically takes its `if (!ctx) return` path
// (the rAF loop can't run headlessly anyway). Keeps the smoke render quiet and
// version-independent.
beforeAll(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});

afterEach(cleanup);

// Re-derive the budget the component builds per precipitation kind: the fixed
// count becomes the CEIL, the adaptive FLOOR is 40% of it, ~40fps target.
const budgetFor = (ceil: number) => ({
  target: 24,
  min: Math.round(ceil * 0.4),
  max: ceil,
});

// CEIL per kind, mirroring `snow ? 90 : heavy ? 260 : 150` in the component.
const KINDS = {
  drizzle: 150, // !snow, !heavy
  rain: 260, // !snow, heavy
  snow: 90, // snow
} as const;

describe("Precipitation adaptive particle budget", () => {
  it("derives a subtle 40% floor under the full-quality ceiling for each kind", () => {
    expect(budgetFor(KINDS.drizzle).min).toBe(60); // 150 → 60
    expect(budgetFor(KINDS.rain).min).toBe(104); // 260 → 104
    expect(budgetFor(KINDS.snow).min).toBe(36); // 90 → 36
    // The floor must stay a meaningful fraction of the ceiling — the effect
    // thins out on weak devices, it does not disappear.
    for (const ceil of Object.values(KINDS)) {
      const { min, max } = budgetFor(ceil);
      expect(min).toBeGreaterThan(max * 0.3);
      expect(min).toBeLessThan(max);
    }
  });

  it("down-throttles to the floor on a sustained-slow device", () => {
    for (const ceil of Object.values(KINDS)) {
      const opts = budgetFor(ceil);
      // Device consistently misses the ~40fps budget (45ms/frame).
      let ema = 16;
      let count: number = ceil;
      for (let i = 0; i < 200; i++) {
        ema = emaFrameMs(ema, 45, 0.1);
        count = adaptiveParticleBudget(count, ema, opts);
      }
      expect(count).toBe(opts.min); // backed all the way off to the floor
    }
  });

  it("recovers back to the full ceiling once frames are comfortably fast", () => {
    for (const ceil of Object.values(KINDS)) {
      const opts = budgetFor(ceil);
      let ema = 30;
      let count = opts.min;
      for (let i = 0; i < 200; i++) {
        ema = emaFrameMs(ema, 6, 0.1); // well under target*growSlack (18ms)
        count = adaptiveParticleBudget(count, ema, opts);
      }
      expect(count).toBe(opts.max); // climbed back to full quality
    }
  });

  it("ignores a single garbage frame (e.g. a paused-tab resume) — no collapse", () => {
    const opts = budgetFor(KINDS.rain);
    // A huge resume dt or NaN must not shrink the live count.
    expect(adaptiveParticleBudget(opts.max, Infinity, opts)).toBe(opts.max);
    expect(adaptiveParticleBudget(opts.max, NaN, opts)).toBe(opts.max);
    // The EMA likewise holds steady across an invalid sample.
    expect(emaFrameMs(20, NaN)).toBe(20);
  });
});

describe("WeatherBackground smoke render", () => {
  it("mounts a precipitation kind without throwing", () => {
    // getContext("2d") is null in jsdom, so the canvas effect early-returns;
    // this just proves the new budget wiring doesn't crash on mount/unmount.
    const { container, unmount } = render(<WeatherBackground kind="rain" isDay={false} />);
    expect(container.querySelector("canvas")).not.toBeNull();
    unmount();
  });

  it("mounts the snow kind without throwing", () => {
    const { container } = render(<WeatherBackground kind="snow" isDay />);
    expect(container.querySelector("canvas")).not.toBeNull();
  });
});
