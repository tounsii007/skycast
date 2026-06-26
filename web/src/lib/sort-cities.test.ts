import { describe, it, expect } from "vitest";
import { sortCities } from "./sort-cities";

const C = (name: string, lat: number, lon: number) => ({ name, lat, lon, path: `/p/${name}`, cc: "DE" });
const cities = [C("Berlin", 52.5, 13.4), C("Aachen", 50.8, 6.1), C("Cologne", 50.9, 6.9)];
const temps = {
  "52.5,13.4": { min: 10, max: 22 }, // Berlin
  "50.9,6.9": { min: 12, max: 28 }, // Cologne (warmest)
  // Aachen has NO temp entry
};

describe("sortCities", () => {
  it("sorts by name A→Z", () => {
    const out = sortCities(cities, temps, "name").map((c) => c.name);
    expect(out).toEqual(["Aachen", "Berlin", "Cologne"]);
  });

  it("sorts by daily-high temperature, warmest first", () => {
    const out = sortCities(cities, temps, "temp").map((c) => c.name);
    // Cologne (28) > Berlin (22) > Aachen (no temp → last)
    expect(out).toEqual(["Cologne", "Berlin", "Aachen"]);
  });

  it("pushes cities without a temp entry to the end of the temp view", () => {
    const out = sortCities(cities, temps, "temp");
    expect(out[out.length - 1].name).toBe("Aachen");
  });

  it("uses the provided nameOf accessor (localized display name)", () => {
    const loc: Record<string, string> = { Cologne: "Köln", Aachen: "Aix", Berlin: "Berlin" };
    const out = sortCities(cities, temps, "name", (c) => loc[c.name]).map((c) => c.name);
    // Aix(Aachen) < Berlin < Köln(Cologne)
    expect(out).toEqual(["Aachen", "Berlin", "Cologne"]);
  });

  it("does not mutate the input array", () => {
    const input = [...cities];
    sortCities(input, temps, "name");
    expect(input.map((c) => c.name)).toEqual(["Berlin", "Aachen", "Cologne"]);
  });

  it("handles an undefined temp map (all unknown → original order kept)", () => {
    const out = sortCities(cities, undefined, "temp").map((c) => c.name);
    expect(out).toEqual(["Berlin", "Aachen", "Cologne"]);
  });
});
