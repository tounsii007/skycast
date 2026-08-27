import { describe, it, expect } from "vitest";
import { sortCities } from "./sort-cities";

const C = (name: string, lat: number, lon: number) => ({ name, lat, lon, path: `/p/${name}`, cc: "DE" });
const cities = [C("Berlin", 52.5, 13.4), C("Aachen", 50.8, 6.1), C("Cologne", 50.9, 6.9)];
const temps = {
  "52.5,13.4": { min: 10, max: 22 }, // Berlin
  "50.9,6.9": { min: 12, max: 28 }, // Cologne (warmest)
  // Aachen has NO temp entry
};

// Einwohnerzahlen fuer die Groessen-Modi. Emden traegt pop 0 — in der Ortsdatenbank heisst das
// "keine Angabe", nicht "menschenleer", und genau daran haengt auch die Sitemap-Auswahl.
const P = (name: string, lat: number, lon: number, pop?: number) => ({ name, lat, lon, pop, path: `/p/${name}`, cc: "DE" });
const sized = [P("Hamburg", 53.5, 10.0, 1_800_000), P("Emden", 53.4, 7.2, 0), P("Passau", 48.6, 13.5, 52_000)];

describe("sortCities — Groesse und Temperatur in beide Richtungen", () => {
  it("sortiert nach Einwohnerzahl, groesste zuerst", () => {
    expect(sortCities(sized, undefined, "pop-desc").map((c) => c.name)).toEqual(["Hamburg", "Passau", "Emden"]);
  });

  it("sortiert nach Einwohnerzahl, kleinste zuerst — pop 0 gilt als UNBEKANNT", () => {
    // Emden darf die Liste NICHT anfuehren: 0 ist eine Datenluecke, keine Kleinstadt.
    expect(sortCities(sized, undefined, "pop-asc").map((c) => c.name)).toEqual(["Passau", "Hamburg", "Emden"]);
  });

  it("sortiert nach Tageshoechstwert, kaelteste zuerst — ohne Messwert ans Ende", () => {
    // Aachen hat keinen Eintrag und steht auch bei aufsteigender Sortierung hinten.
    expect(sortCities(cities, temps, "temp-asc").map((c) => c.name)).toEqual(["Berlin", "Cologne", "Aachen"]);
  });

  it("temp-desc verhaelt sich wie der Alias temp", () => {
    const a = sortCities(cities, temps, "temp").map((c) => c.name);
    const b = sortCities(cities, temps, "temp-desc").map((c) => c.name);
    expect(a).toEqual(b);
  });

  it("bricht Gleichstand alphabetisch, damit die Reihenfolge stabil bleibt", () => {
    const tie = [P("Zwickau", 50.7, 12.5, 90_000), P("Aalen", 48.8, 10.1, 90_000)];
    expect(sortCities(tie, undefined, "pop-desc").map((c) => c.name)).toEqual(["Aalen", "Zwickau"]);
  });

  it("laesst die Eingabe unveraendert", () => {
    const before = sized.map((c) => c.name);
    sortCities(sized, undefined, "pop-asc");
    expect(sized.map((c) => c.name)).toEqual(before);
  });
});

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
