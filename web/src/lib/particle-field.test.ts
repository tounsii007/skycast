import { describe, it, expect } from "vitest";
import { advect } from "@/lib/particle-field";

// Deterministic proof that the wind-particle integration produces motion. The
// canvas animation can't be observed frame-by-frame in the headless preview
// (requestAnimationFrame is paused), so we verify the underlying motion here.
describe("advect (wind-particle motion)", () => {
  it("does not move with zero wind", () => {
    expect(advect(10, 50, 0, 0, 0.01)).toEqual([10, 50]);
  });

  it("moves east for +u and west for -u", () => {
    expect(advect(0, 0, 1, 0, 0.01)[0]).toBeGreaterThan(0);
    expect(advect(0, 0, -1, 0, 0.01)[0]).toBeLessThan(0);
  });

  it("moves north for +v and south for -v", () => {
    expect(advect(0, 0, 0, 1, 0.01)[1]).toBeGreaterThan(0);
    expect(advect(0, 0, 0, -1, 0.01)[1]).toBeLessThan(0);
  });

  it("scales the step linearly with k", () => {
    const small = advect(0, 0, 1, 1, 0.01);
    const big = advect(0, 0, 1, 1, 0.02);
    expect(big[0]).toBeCloseTo(2 * small[0], 10);
    expect(big[1]).toBeCloseTo(2 * small[1], 10);
  });

  it("applies the cos(lat) longitude correction (faster lng step away from equator)", () => {
    const atEquator = advect(0, 0, 1, 0, 0.01)[0]; // cos0 = 1   → 0.01
    const atMidLat = advect(0, 60, 1, 0, 0.01)[0]; // cos60 = .5 → 0.02
    expect(atEquator).toBeCloseTo(0.01, 12);
    expect(atMidLat).toBeCloseTo(2 * atEquator, 10);
  });

  it("floors the cos(lat) divisor at 0.2 near the poles (no runaway)", () => {
    // cos(89deg) ~ 0.017, far below 0.2, so the divisor clamps to 0.2.
    expect(advect(0, 89, 1, 0, 0.01)[0]).toBeCloseTo(0.05, 12); // 0.01 / 0.2
    expect(advect(0, 89.9, 1, 0, 0.01)[0]).toBeCloseTo(0.05, 12); // still clamped
  });

  it("traces a continuously moving path over 60 frames", () => {
    let lng = 0;
    let lat = 0;
    const xs: number[] = [];
    for (let i = 0; i < 60; i++) {
      [lng, lat] = advect(lng, lat, 1, 0.5, 0.01);
      xs.push(lng);
    }
    // Longitude increases every single frame — the particle never stalls.
    for (let i = 1; i < xs.length; i++) {
      expect(xs[i]).toBeGreaterThan(xs[i - 1]);
    }
    // …and after 60 frames it has visibly displaced from the origin.
    expect(lng).toBeGreaterThan(0.5);
    expect(lat).toBeCloseTo(0.3, 10);
  });
});
