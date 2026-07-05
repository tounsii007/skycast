import { describe, it, expect } from "vitest";
import { convertWind, fmtTempUnit } from "./weather";

describe("convertWind — km/h ↔ mph", () => {
  it("passes km/h through unchanged", () => {
    expect(convertWind(100)).toBe(100);
    expect(convertWind(0, "kmh")).toBe(0);
  });
  it("converts to mph with the standard factor", () => {
    expect(convertWind(100, "mph")).toBeCloseTo(62.1371, 3);
    expect(convertWind(50, "mph")).toBeCloseTo(31.0686, 3);
  });
});

describe("fmtTempUnit — rounded value with explicit unit", () => {
  it("formats Celsius by default", () => {
    expect(fmtTempUnit(0)).toBe("0°C");
    expect(fmtTempUnit(21.4)).toBe("21°C");
    expect(fmtTempUnit(21.6)).toBe("22°C");
  });
  it("converts to Fahrenheit on request", () => {
    expect(fmtTempUnit(0, "f")).toBe("32°F");
    expect(fmtTempUnit(100, "f")).toBe("212°F");
    expect(fmtTempUnit(-40, "f")).toBe("-40°F");
  });
});
