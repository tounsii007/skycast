import { describe, it, expect } from "vitest";
import { RANGE_LOCATIVE, localizedRangeName, rangePhraseIn, isSingleMountainRange } from "./range-locatives";

// /ar/mountains/everest printed "Himalaya" twice inside Arabic copy — the meta line under the hero
// and the "more in …" heading (probe of 15.09.2026). There is no range-name table; Arabic and Persian
// build the locative as a bare preposition before the name, so the name is read off that phrase.
describe("localizedRangeName", () => {
  it("reads the Arabic and Persian name off the locative phrase", () => {
    expect(localizedRangeName("Himalaya", "ar")).toBe("جبال الهيمالايا");
    expect(localizedRangeName("Himalaya", "fa")).toBe("هیمالیا");
    expect(localizedRangeName("Alps", "ar")).toBe("جبال الألب");
  });

  it("also takes the Arabic على off a single-mountain phrase", () => {
    expect(localizedRangeName("Ben Lomond", "ar")).toBe("جبل بن لوموند");
  });

  it("keeps the English name where the phrase inflects it, and for a range it does not know", () => {
    expect(localizedRangeName("Himalaya", "ru")).toBe("Himalaya");
    expect(localizedRangeName("Himalaya", "de")).toBe("Himalaya");
    expect(localizedRangeName("Himalaya", "en")).toBe("Himalaya");
    expect(localizedRangeName("No Such Range", "ar")).toBe("No Such Range");
  });

  it("gives the language's own phrase, and null rather than English where it has none", () => {
    // 304 of the 621 ranges in the mountain dataset have no entry at all (15.09.2026); the old
    // fallback printed "in the Alaska Range" inside Arabic, German or Chinese copy.
    expect(rangePhraseIn("Himalaya", "ar")).toBe(RANGE_LOCATIVE.ar?.Himalaya);
    expect(rangePhraseIn("Himalaya", "de")).toBe("im Himalaya");
    expect(rangePhraseIn("Alaska Range", "ar")).toBeNull();
    expect(rangePhraseIn("Alaska Range", "de")).toBeNull();
    expect(rangePhraseIn("Alaska Range", "en")).toBe("in the Alaska Range");
  });

  it("knows the one-mountain 'ranges' from the Arabic column's على", () => {
    expect(isSingleMountainRange("Ben Lomond")).toBe(true);
    expect(isSingleMountainRange("Palgong")).toBe(true);
    expect(isSingleMountainRange("Himalaya")).toBe(false);
    expect(isSingleMountainRange("Alaska Range")).toBe(false);
  });

  it("yields a non-empty name free of Latin letters for every range in ar and fa", () => {
    for (const lang of ["ar", "fa"] as const) {
      const ranges = Object.keys(RANGE_LOCATIVE[lang] ?? {});
      expect(ranges.length).toBeGreaterThan(300);
      for (const range of ranges) {
        const name = localizedRangeName(range, lang);
        expect(name.trim().length > 0 && !/[A-Za-z]/.test(name), `${range} [${lang}] = ${name}`).toBe(true);
      }
    }
  });
});
