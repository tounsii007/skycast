import { describe, it, expect } from "vitest";
import { smoothPath } from "@/lib/smooth";

// Typed helper so the literal tuples satisfy `readonly [number, number][]`.
const P = (...pts: [number, number][]) => pts;

describe("smoothPath", () => {
  it("returns an empty string for no points", () => {
    expect(smoothPath([])).toBe("");
  });

  it("returns a single move for one point", () => {
    expect(smoothPath(P([1, 2]))).toBe("M1.00,2.00");
  });

  it("returns a straight line for exactly two points", () => {
    expect(smoothPath(P([0, 0], [10, 5]))).toBe("M0.00,0.00 L10.00,5.00");
  });

  it("emits one cubic bézier per segment for 3+ points", () => {
    const d = smoothPath(P([0, 0], [10, 10], [20, 0], [30, 10]));
    expect(d.startsWith("M0.00,0.00")).toBe(true);
    expect((d.match(/C/g) ?? []).length).toBe(3); // n-1 segments
  });

  it("starts at the first point and ends exactly at the last", () => {
    const d = smoothPath(P([0, 0], [10, 10], [20, 5], [40, 8]));
    expect(d.startsWith("M0.00,0.00")).toBe(true);
    expect(d.trimEnd().endsWith("40.00,8.00")).toBe(true);
  });

  it("rounds every coordinate to 2 decimals (no jittery long decimals)", () => {
    const d = smoothPath(P([0.123, 0.456], [1.789, 2.111], [3, 4]));
    expect(d).toContain("M0.12,0.46");
    expect(d).not.toMatch(/\d\.\d{3,}/);
  });

  it("is deterministic and tension-dependent", () => {
    const pts = P([0, 0], [10, 6], [20, 0]);
    expect(smoothPath(pts, 0)).toBe(smoothPath(pts, 0)); // stable
    expect(smoothPath(pts, 0)).not.toBe(smoothPath(pts, 0.16)); // tension matters
  });

  it("does not overshoot the data envelope on a monotonic run (low tension)", () => {
    // A rising series shouldn't dip below the first y or above the last with the
    // small default tension — guards against wild control-point overshoot.
    const d = smoothPath(P([0, 10], [10, 8], [20, 6], [30, 2]), 0.16);
    const ys = [...d.matchAll(/[ML C]?[\d.]+,([\d.]+)/g)].map((m) => Number(m[1]));
    expect(Math.max(...ys)).toBeLessThanOrEqual(10.5);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(1.5);
  });
});
