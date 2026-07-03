import { describe, expect, it } from "vitest";
import { haversineKm } from "./utils";

describe("haversineKm — the coordinate gate behind correct city photos", () => {
  it("is ~0 for identical points", () => {
    expect(haversineKm(48.14, 11.58, 48.14, 11.58)).toBeLessThan(0.01);
  });

  it("rejects a same-name place in another country (Monastir IT vs Monastir TN)", () => {
    // Monastir, Sardinia (IT) vs Monastir, Tunisia — must be far beyond the 75 km gate.
    const d = haversineKm(39.13, 9.03, 35.78, 10.83);
    expect(d).toBeGreaterThan(400);
  });

  it("rejects California (US) vs the German 'Kalifornien' beach", () => {
    // California centroid vs Kalifornien (Schönberg, Baltic Sea, DE) — ~9000 km.
    const d = haversineKm(54.43, 10.37, 37.0, -119.0);
    expect(d).toBeGreaterThan(5000);
  });

  it("accepts the same city within a metro radius (< 75 km)", () => {
    // A place centroid vs its Wikidata article a few km away stays within the gate.
    expect(haversineKm(48.137, 11.575, 48.10, 11.60)).toBeLessThan(75);
  });

  it("computes a known distance (Berlin↔Paris ≈ 878 km) within tolerance", () => {
    const d = haversineKm(52.52, 13.405, 48.8566, 2.3522);
    expect(d).toBeGreaterThan(850);
    expect(d).toBeLessThan(900);
  });
});
