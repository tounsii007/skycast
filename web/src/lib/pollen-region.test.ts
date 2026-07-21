import { describe, it, expect } from "vitest";
import { hasPollenData, isPollenRegion, isPollenCoverage } from "./pollen-region";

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

// The coordinate check is what actually matters: coverage is a geographic box, not political.
describe("isPollenCoverage", () => {
  it("includes coordinates inside the CAMS European domain", () => {
    expect(isPollenCoverage(56.16, 10.2)).toBe(true); // Aarhus, DK — verified: real values
    expect(isPollenCoverage(40.42, -3.7)).toBe(true); // Madrid, ES mainland
    expect(isPollenCoverage(52.52, 13.4)).toBe(true); // Berlin, DE
    expect(isPollenCoverage(36.01, -5.6)).toBe(true); // Tarifa — southern tip of mainland Spain
  });

  it("excludes Spanish territory SOUTH of the domain (the Canary Islands)", () => {
    // Santa Cruz de Tenerife — ES by country, but 28.5°N: Open-Meteo returns all-null pollen.
    expect(isPollenCoverage(28.47, -16.25)).toBe(false);
    expect(isPollenCoverage(28.1, -15.4)).toBe(false); // Las Palmas de Gran Canaria
  });

  it("excludes clearly non-European coordinates", () => {
    expect(isPollenCoverage(37.77, -122.42)).toBe(false); // San Francisco
    expect(isPollenCoverage(-33.87, 151.2)).toBe(false); // Sydney
    expect(isPollenCoverage(37.72, -25.68)).toBe(false); // Azores — just west of the 25°W edge
  });

  it("is safe for missing coordinates", () => {
    expect(isPollenCoverage(undefined, undefined)).toBe(false);
    expect(isPollenCoverage(56, undefined)).toBe(false);
  });
});

describe("hasPollenData", () => {
  it("accepts zero as a real reading and rejects missing/all-null payloads", () => {
    expect(hasPollenData({ current: { pollen: { grass: 0, birch: undefined } } })).toBe(true);
    expect(hasPollenData({ current: { pollen: { grass: null, birch: undefined } } })).toBe(false);
    expect(hasPollenData(null)).toBe(false);
  });
});
