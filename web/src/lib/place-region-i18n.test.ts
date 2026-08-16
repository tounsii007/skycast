import { describe, it, expect } from "vitest";
import { localizedRegion } from "@/lib/place-i18n";
import { EU_REGION_EXONYMS } from "@/lib/place-region-exonyms";

// The place store carries admin1 in English, and Intl.DisplayNames has no subdivision data,
// so the region rung of the breadcrumb read "Deutschland / Bavaria / München" on every
// localized page — and "State of Berlin", which is not the region's name in any language.
describe("localizedRegion", () => {
  it("translates a region into the page language", () => {
    expect(localizedRegion("Bavaria", "de")).toBe("Bayern");
    expect(localizedRegion("Styria", "de")).toBe("Steiermark");
    expect(localizedRegion("Lombardy", "de")).toBe("Lombardei");
    expect(localizedRegion("Lesser Poland", "de")).toBe("Kleinpolen");
    expect(localizedRegion("Bavaria", "fr")).toBe("Bavière");
    expect(localizedRegion("Andalusia", "nl")).toBe("Andalusië");
  });

  it("strips the English administrative wrapper the source data adds", () => {
    expect(localizedRegion("State of Berlin", "de")).toBe("Berlin");
    expect(localizedRegion("State of Berlin", "en")).toBe("Berlin");
    expect(localizedRegion("Province of Milan", "en")).toBe("Milan");
    expect(localizedRegion("Free State of Saxony", "de")).toBe("Sachsen");
    expect(localizedRegion("Zeeland Province", "en")).toBe("Zeeland");
  });

  it("resolves a regional locale onto its base language", () => {
    expect(localizedRegion("Bavaria", "de-AT")).toBe("Bayern");
  });

  it("falls back to English, never to a key or an empty string", () => {
    // No row for this region → keep its own name rather than blanking the breadcrumb.
    expect(localizedRegion("Kanagawa", "de")).toBe("Kanagawa");
    // Row exists but the language does not → English.
    expect(localizedRegion("Vorarlberg", "ja")).toBe("Vorarlberg");
    expect(localizedRegion("", "de")).toBe("");
    expect(localizedRegion(undefined, "de")).toBe("");
  });

  it("is idempotent — localizing an already-localized name keeps it", () => {
    expect(localizedRegion(localizedRegion("Bavaria", "de"), "de")).toBe("Bayern");
    expect(localizedRegion(localizedRegion("Tuscany", "it"), "it")).toBe("Toscana");
  });

  it("has a German value and a unique English key in every row", () => {
    const seen = new Set<string>();
    for (const row of EU_REGION_EXONYMS) {
      expect(row.en, `row without an en key: ${JSON.stringify(row)}`).toBeTruthy();
      expect(row.de, `${row.en} has no German form`).toBeTruthy();
      expect(seen.has(row.en.toLowerCase()), `duplicate row for ${row.en}`).toBe(false);
      seen.add(row.en.toLowerCase());
      for (const [lang, value] of Object.entries(row)) {
        expect(value.trim(), `${row.en}.${lang} is blank`).not.toBe("");
      }
    }
  });
});
