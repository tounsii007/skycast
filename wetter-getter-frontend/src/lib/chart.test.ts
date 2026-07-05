import { describe, it, expect } from "vitest";
import { pointIndex } from "./chart";

describe("pointIndex — nearest data-point for a pointer ratio", () => {
  it("returns 0 for degenerate series", () => {
    expect(pointIndex(0.5, 0)).toBe(0);
    expect(pointIndex(0.5, 1)).toBe(0);
  });
  it("maps the ends to first and last index", () => {
    expect(pointIndex(0, 10)).toBe(0);
    expect(pointIndex(1, 10)).toBe(9);
  });
  it("rounds to the nearest interior point", () => {
    expect(pointIndex(0.5, 3)).toBe(1); // 0.5 * 2 = 1
    expect(pointIndex(0.25, 5)).toBe(1); // 0.25 * 4 = 1
  });
  it("clamps out-of-range ratios into [0, count-1]", () => {
    expect(pointIndex(-3, 5)).toBe(0);
    expect(pointIndex(2, 5)).toBe(4);
  });
});
