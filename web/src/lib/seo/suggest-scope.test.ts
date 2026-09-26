import { describe, it, expect } from "vitest";
import { SUGGEST_CC, inSuggestScope } from "./suggest-scope";
import { POPULAR_CITIES_BY_REGION } from "./popular-cities";
import { regionSpreadCities } from "./discovery-links";
import { LINKABLE_CITIES } from "@/lib/travel-data";

// Der Zuschnitt ist eine Betreiberentscheidung (26.09.2026), keine Ableitung — also steht er
// hier als Probe und nicht nur als Kommentar. Ohne sie verschiebt der naechste Zusatz in
// travel-data oder popular-cities die Vorschlagsbloecke still wieder zurueck.
describe("SUGGEST_CC", () => {
  it("is Westeuropa + GB + USA/Kanada + Japan, und ausdruecklich ohne China", () => {
    for (const cc of ["DE", "FR", "ES", "IT", "NL", "BE", "AT", "CH", "PT", "IE", "GB", "US", "CA", "JP"]) {
      expect(inSuggestScope(cc), cc).toBe(true);
    }
    for (const cc of ["CN", "HK", "TW", "IN", "PK", "RU", "UA", "BR", "AE", "TR", "AU"]) {
      expect(inSuggestScope(cc), cc).toBe(false);
    }
    expect(inSuggestScope(undefined)).toBe(false);
    // Das Set selbst, damit eine Erweiterung nicht unbemerkt durch das Praedikat rutscht.
    expect(SUGGEST_CC.has("CN")).toBe(false);
    expect(SUGGEST_CC.size).toBe(16);
  });

  // Der Weltweit-Streifen zeigt bis zu fuenf, die Reihen der Luftqualitaetsseite bis zu neun:
  // der Vorrat muss deutlich darueber liegen, sonst wiederholt jede Seite dieselbe Handvoll.
  it("laesst den kuratierten Staedten genug Vorrat fuer die Streifen", () => {
    const inScope = LINKABLE_CITIES.filter((c) => inSuggestScope(c.countryCode));
    expect(inScope.length).toBeGreaterThanOrEqual(24);
    expect(new Set(inScope.map((c) => c.countryCode)).size).toBeGreaterThanOrEqual(10);
  });

  // ViewExplore zieht die eine Haelfte seines 24er-Rasters aus regionSpreadCities. Nach dem
  // Zuschnitt tragen nur noch Europa, Nordamerika und Asien (Tokio, Osaka) Eintraege — mit drei
  // je Region bleibt trotzdem ein knappes Dutzend uebrig.
  it("laesst dem Staedte-Raster nach dem Filter noch eine halbe Fuellung", () => {
    const spread = regionSpreadCities("air-quality", 3, (p) => inSuggestScope(p.cc));
    expect(spread.length).toBeGreaterThanOrEqual(8);
    expect(spread.some((p) => p.cc === "JP")).toBe(true);
    expect(spread.some((p) => p.cc === "CN")).toBe(false);
  });

  it("der kuratierte Regionen-Vorrat traegt in jeder erlaubten Region Eintraege", () => {
    const byRegion = Object.fromEntries(
      POPULAR_CITIES_BY_REGION.map((r) => [r.region, r.cities.filter((c) => inSuggestScope(c.cc)).length]),
    );
    expect(byRegion["Europe"]).toBeGreaterThanOrEqual(6);
    expect(byRegion["North America"]).toBeGreaterThanOrEqual(4);
    expect(byRegion["Asia"]).toBeGreaterThanOrEqual(2);
  });
});
