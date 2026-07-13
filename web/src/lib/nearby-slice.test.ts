import { describe, it, expect } from "vitest";
import { isDistrict, sliceNearby, type NearbyCandidate } from "./nearby-slice";
import type { Destination } from "./travel-data";

const cand = (name: string, km: number): NearbyCandidate => ({ dest: { name } as unknown as Destination, km });
const names = (d: Destination[]) => d.map((x) => x.name);

describe("isDistrict — city-subunit heuristic", () => {
  it("flags real city districts / arrondissements", () => {
    expect(isDistrict("Paris 19")).toBe(true);
    expect(isDistrict("Paris 19 Buttes-Chaumont")).toBe(true); // number mid-name
    expect(isDistrict("Wien 01")).toBe(true);
    expect(isDistrict("Marseille 13e Arrondissement")).toBe(true);
    expect(isDistrict("Wien 23. Bezirk")).toBe(true);
    expect(isDistrict("Manhattan Borough")).toBe(true);
    expect(isDistrict("Warszawa Dzielnica Wola")).toBe(true);
  });

  it("does NOT flag ordinary standalone cities", () => {
    for (const c of ["Versailles", "Reims", "München", "San Francisco", "Los Angeles", "Rio de Janeiro"]) {
      expect(isDistrict(c)).toBe(false);
    }
  });

  it("does NOT flag real towns whose NAME is a commemorative date (N de Month)", () => {
    // Argentina/Latin America has many real towns named after independence dates —
    // "9 de Julio" (~35k), "25 de Mayo", "3 de Febrero", "1 de Mayo". A bare 1–2 digit
    // number must not demote them below real cities in the Nearby ranking.
    for (const c of ["9 de Julio", "25 de Mayo", "3 de Febrero", "1 de Mayo"]) {
      expect(isDistrict(c)).toBe(false);
    }
  });
});

describe("sliceNearby — cheap ring slice + fallbacks", () => {
  const list = [
    cand("A", 10), cand("B", 30), cand("C", 60), cand("D", 90), cand("Paris 19", 15),
  ];

  it("selects the ring (minKm, radiusKm] — different cities as the radius grows", () => {
    expect(names(sliceNearby(list, 50, { minKm: 0 }))).toEqual(["A", "B", "Paris 19"]);
    // Next ring 50–100 reveals DIFFERENT cities, not the nearest set again.
    expect(names(sliceNearby(list, 100, { minKm: 50 }))).toEqual(["C", "D"]);
  });

  it("orders full cities before city sub-units within a ring", () => {
    // A (10) and Paris 19 (15) are both in 0–50, but the district sorts last.
    expect(names(sliceNearby(list, 50))).toEqual(["A", "B", "Paris 19"]);
  });

  it("widens an EMPTY ring to everything within the radius", () => {
    // Ring 50–60 is empty (A,B are below 50, none in 50–60); widen to ≤60 → A,B.
    expect(names(sliceNearby([cand("A", 10), cand("B", 30)], 60, { minKm: 50 })))
      .toEqual(["A", "B"]);
  });

  it("falls back to the nearest few when nothing is within the radius", () => {
    const far = [cand("X", 500), cand("Y", 700), cand("Z", 900)];
    // radius 50 → nothing within → nearest RELAX_COUNT (all 3 here), never blank.
    expect(names(sliceNearby(far, 50))).toEqual(["X", "Y", "Z"]);
  });

  it("never lists a place beyond the radius as within it (unless it's the relax fallback)", () => {
    const res = sliceNearby([cand("A", 10), cand("Far", 999)], 50);
    expect(res.map((d) => d.name)).toEqual(["A"]); // Far is excluded, A is within
  });

  it("caps the result at max", () => {
    const many = Array.from({ length: 40 }, (_, i) => cand(`c${i}`, i + 1));
    expect(sliceNearby(many, 100, { max: 5 })).toHaveLength(5);
  });
});
