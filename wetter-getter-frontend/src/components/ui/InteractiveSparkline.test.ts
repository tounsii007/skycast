import { describe, it, expect } from "vitest";
import { pointIndex } from "@/lib/chart";

describe("pointIndex — maps a pointer position to the nearest chart point", () => {
  it("returns the first point at the left edge, last at the right", () => {
    expect(pointIndex(0, 24)).toBe(0);
    expect(pointIndex(1, 24)).toBe(23);
  });
  it("rounds to the nearest point in the middle", () => {
    expect(pointIndex(0.5, 25)).toBe(12); // exact middle of 0..24
    expect(pointIndex(0.5, 24)).toBe(12); // round(0.5*23)=round(11.5)=12
  });
  it("clamps out-of-range ratios", () => {
    expect(pointIndex(-0.3, 10)).toBe(0);
    expect(pointIndex(1.7, 10)).toBe(9);
  });
  it("handles degenerate inputs", () => {
    expect(pointIndex(0.5, 1)).toBe(0);
    expect(pointIndex(0.5, 0)).toBe(0);
  });
  it("picks a plausible index across a 24h AQI series", () => {
    // pointer at ~09:00 of a 24-point series (ratio ≈ 9/23)
    expect(pointIndex(9 / 23, 24)).toBe(9);
    expect(pointIndex(18 / 23, 24)).toBe(18);
  });
});
