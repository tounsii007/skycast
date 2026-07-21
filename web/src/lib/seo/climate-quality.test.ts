import { describe, expect, it } from "vitest";
import { hasClimateData } from "./climate-quality";

const months = (value: number | null) => Array.from({ length: 12 }, () => value);

describe("hasClimateData", () => {
  it("accepts a complete twelve-month climate payload", () => {
    expect(hasClimateData({ monthlyTempNormal: months(12), monthlyPrecipNormal: months(44) })).toBe(true);
  });

  it("accepts partial polar or sparse records only when both series retain six real months", () => {
    const sparse = [...Array.from({ length: 6 }, () => 1), ...Array.from({ length: 6 }, () => null)];
    expect(hasClimateData({ monthlyTempNormal: sparse, monthlyPrecipNormal: sparse })).toBe(true);
  });

  it("rejects empty, malformed and mostly-null upstream shells", () => {
    expect(hasClimateData(null)).toBe(false);
    expect(hasClimateData({})).toBe(false);
    expect(hasClimateData({ monthlyTempNormal: months(null), monthlyPrecipNormal: months(20) })).toBe(false);
    expect(hasClimateData({ monthlyTempNormal: [1, 2], monthlyPrecipNormal: months(20) })).toBe(false);
  });
});
