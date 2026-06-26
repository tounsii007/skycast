import { describe, it, expect } from "vitest";
import { isPollenRegion } from "./pollen-region";

// Open-Meteo pollen (CAMS) only covers Europe — this gate hides the Pollen menu
// entry elsewhere so it never shows a permanent "no data".
describe("isPollenRegion", () => {
  it("returns true for European countries with coverage", () => {
    for (const cc of ["DE", "FR", "GB", "IT", "ES", "UA", "IS", "GR"]) {
      expect(isPollenRegion(cc)).toBe(true);
    }
  });

  it("returns false outside Europe", () => {
    for (const cc of ["US", "JP", "AU", "BR", "CN", "ZA", "IN"]) {
      expect(isPollenRegion(cc)).toBe(false);
    }
  });

  it("is case-insensitive", () => {
    expect(isPollenRegion("de")).toBe(true);
    expect(isPollenRegion("fr")).toBe(true);
  });

  it("is safe for empty / undefined input", () => {
    expect(isPollenRegion("")).toBe(false);
    expect(isPollenRegion(undefined)).toBe(false);
  });
});
