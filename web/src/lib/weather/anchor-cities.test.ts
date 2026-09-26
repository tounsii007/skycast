import { describe, it, expect } from "vitest";
import { ANCHOR_CITIES, DEFAULT_ANCHOR } from "./anchor-cities";
import { SUGGEST_CC } from "@/lib/seo/suggest-scope";

// Die Zeile "Aktuelle Werte in grossen Staedten" auf /weather-map ist eine Liste mit Links wie
// jede andere Vorschlagsreihe — also gilt hier derselbe Betreiberzuschnitt (26.09.2026). Die
// Daten stehen von Hand in anchor-cities.ts (sie tragen Koordinaten), darum prueft das hier ein
// Test statt eines Filters.
describe("ANCHOR_CITIES", () => {
  it("bleibt im Betreiberzuschnitt \u2014 keine chinesischen und keine fernen Ziele", () => {
    for (const c of ANCHOR_CITIES) expect(SUGGEST_CC.has(c.countryCode), `${c.name} (${c.countryCode})`).toBe(true);
    expect(ANCHOR_CITIES.some((c) => c.countryCode === "CN")).toBe(false);
  });

  it("bleibt ein Dutzend verschiedener Staedte mit brauchbaren Koordinaten", () => {
    expect(ANCHOR_CITIES).toHaveLength(12);
    expect(new Set(ANCHOR_CITIES.map((c) => c.name)).size).toBe(12);
    for (const c of ANCHOR_CITIES) {
      expect(Math.abs(c.lat), c.name).toBeLessThanOrEqual(90);
      expect(Math.abs(c.lon), c.name).toBeLessThanOrEqual(180);
      expect(c.countryCode, c.name).toMatch(/^[A-Z]{2}$/);
    }
    // Der Vorgabe-Anker der Ein-Stadt-Beispiele ist die erste Zeile und muss eine davon sein.
    expect(ANCHOR_CITIES).toContain(DEFAULT_ANCHOR);
  });
});
