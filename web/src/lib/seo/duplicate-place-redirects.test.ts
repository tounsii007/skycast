import { describe, it, expect } from "vitest";
import { DUPLICATE_PLACE_REDIRECTS } from "./duplicate-place-redirects";
import { SLUG_REDIRECTS } from "@/generated/slug-redirects";
import { canonicalPath, wouldRedirect } from "./canonical-path";
import { sitemapReady } from "./sitemap-gate";
import { cityPath } from "./place-format";
import type { City } from "@/lib/world-cities";

/**
 * Eine Adresse je Ort. Gemessen am 22.09.2026: 132 Paare doppelter Ortsseiten, beide in der
 * Sitemap, beide selbstkanonisch — siehe duplicate-place-redirects.ts.
 */
const city = (o: Partial<City> & { slug?: string }): City => ({ name: "X", countryCode: "DE", lat: 0, lon: 0, pop: 1000, ...o });

describe("DUPLICATE_PLACE_REDIRECTS — die Tabelle selbst", () => {
  it("fuehrt jede Doppelseite in EINEM Schritt ans Ziel (keine Kette, kein Selbstverweis)", () => {
    for (const [key, target] of DUPLICATE_PLACE_REDIRECTS) {
      const land = key.split("/")[0];
      expect(target, key).not.toBe(key.split("/")[1]);
      expect(DUPLICATE_PLACE_REDIRECTS.has(`${land}/${target}`), `${key} -> ${target} ist selbst umgeleitet`).toBe(false);
    }
  });

  it("hat die Form <Landslug>/<Ortsslug> -> <Ortsslug>", () => {
    for (const [key, target] of DUPLICATE_PLACE_REDIRECTS) {
      expect(key, key).toMatch(/^[a-z0-9-]+\/[a-z0-9-]+$/);
      expect(target, key).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("widerspricht der generierten Umbenennungstabelle nicht", () => {
    for (const key of DUPLICATE_PLACE_REDIRECTS.keys()) {
      expect(SLUG_REDIRECTS.has(key), key).toBe(false);
    }
  });
});

describe("301 fuer jede Form der Doppelseite", () => {
  it("die Wetterseite", () => {
    expect(canonicalPath("/weather/germany/bernau-bei-berlin")).toBe("/weather/germany/bernau");
    expect(canonicalPath("/weather/france/paris-13e-arrondissement")).toBe("/weather/france/paris-13-gobelins");
    expect(canonicalPath("/weather/france/marseille-13")).toBe("/weather/france/marseille-13e-arrondissement");
    expect(canonicalPath("/weather/australia/sydney-central-business-district")).toBe("/weather/australia/sydney");
  });

  it("Ansichten, Fachseiten und Sprachpraefixe", () => {
    expect(canonicalPath("/weather/germany/herford-stadt/hourly")).toBe("/weather/germany/herford/hourly");
    expect(canonicalPath("/pollen/spain/madrid-centro")).toBe("/pollen/spain/madrid");
    expect(canonicalPath("/de/weather/india/kallakkurichchi/14-days")).toBe("/de/weather/india/kallakurichi/14-days");
  });

  it("die bleibende Seite wird NICHT umgeleitet", () => {
    for (const [key, target] of DUPLICATE_PLACE_REDIRECTS) {
      const land = key.split("/")[0];
      expect(wouldRedirect(`/weather/${land}/${target}`), `${land}/${target}`).toBe(false);
    }
  });
});

describe("Sitemap und interne Links", () => {
  it("die Sitemap nennt nur die bleibende Seite", () => {
    const out = sitemapReady([
      { path: "/weather/germany/bernau", priority: 0.8 },
      { path: "/weather/germany/bernau-bei-berlin", priority: 0.8 },
      { path: "/weather/france/paris-13e-arrondissement", priority: 0.8 },
    ]).map((e) => e.path);
    expect(out).toEqual(["/weather/germany/bernau"]);
  });

  it("cityPath verlinkt direkt auf das Ziel, nicht auf die Umleitung", () => {
    expect(cityPath(city({ name: "Bernau bei Berlin", countryCode: "DE", slug: "bernau-bei-berlin" }))).toBe("/weather/germany/bernau");
    expect(cityPath(city({ name: "Bernau", countryCode: "DE", slug: "bernau" }))).toBe("/weather/germany/bernau");
    expect(cityPath(city({ name: "Madrid Centro", countryCode: "ES", slug: "madrid-centro" }))).toBe("/weather/spain/madrid");
  });
});
