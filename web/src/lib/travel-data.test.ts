import { describe, it, expect } from "vitest";
import {
  AFRICA,
  ASIA,
  BEACHES,
  CITIES,
  COLDEST,
  HISTORIC,
  HOTTEST,
  INDUSTRIAL,
  ISLANDS,
  LAKE,
  MIDDLE_EAST,
  MOUNTAINS,
  PARTY,
  SKI,
  TOWNS,
  WORLDCUP,
  type Destination,
} from "@/lib/travel-data";

// Curated travel-destination datasets that feed the "best weather today" boards.
// Pure data, but it drives forecast fan-out + flag rendering, so a corrupt entry
// (bad coords, missing code, accidental dupes) would silently break a whole tab.
// These checks lock the dataset's structural integrity across EVERY list.

const ALL: [string, Destination[]][] = [
  ["cities", CITIES],
  ["towns", TOWNS],
  ["beaches", BEACHES],
  ["ski", SKI],
  ["historic", HISTORIC],
  ["lake", LAKE],
  ["worldcup", WORLDCUP],
  ["industrial", INDUSTRIAL],
  ["mountains", MOUNTAINS],
  ["middleEast", MIDDLE_EAST],
  ["africa", AFRICA],
  ["asia", ASIA],
  ["hottest", HOTTEST],
  ["coldest", COLDEST],
  ["party", PARTY],
  ["islands", ISLANDS],
];

describe("travel-data destination lists", () => {
  for (const [name, list] of ALL) {
    describe(name, () => {
      it("is a non-empty list", () => {
        expect(list.length).toBeGreaterThan(0);
      });

      it("has valid coordinates and ISO-3166 alpha-2 country codes", () => {
        for (const d of list) {
          expect(d.name.length).toBeGreaterThan(0);
          expect(d.country.length).toBeGreaterThan(0);
          expect(d.countryCode).toMatch(/^[A-Z]{2}$/);
          expect(d.lat).toBeGreaterThanOrEqual(-90);
          expect(d.lat).toBeLessThanOrEqual(90);
          expect(d.lon).toBeGreaterThanOrEqual(-180);
          expect(d.lon).toBeLessThanOrEqual(180);
          // Reject the (0,0) "null island" placeholder — always a data error.
          expect(d.lat === 0 && d.lon === 0).toBe(false);
        }
      });

      it("has no duplicate destination names within the list", () => {
        const names = list.map((d) => d.name);
        expect(new Set(names).size).toBe(names.length);
      });
    });
  }

  it("excludes Israel (countryCode IL) from EVERY list by design", () => {
    for (const [name, list] of ALL) {
      expect(list.some((d) => d.countryCode === "IL"), `${name} must not contain IL`).toBe(false);
    }
  });

  it("attaches a blurb to the themed lists (beaches/ski/towns/...) but not plain cities", () => {
    expect(CITIES.every((d) => d.blurb === undefined)).toBe(true);
    expect(BEACHES.every((d) => typeof d.blurb === "string" && d.blurb.length > 0)).toBe(true);
    expect(SKI.every((d) => typeof d.blurb === "string")).toBe(true);
    expect(TOWNS.every((d) => typeof d.blurb === "string" && d.blurb.length > 0)).toBe(true);
  });
});
