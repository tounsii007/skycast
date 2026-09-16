import { describe, it, expect } from "vitest";
import { localizedCity } from "./place-i18n";
import { QUALIFIED_NAME_EXONYMS } from "./place-major-exonyms";

// Probe of 16.09.2026: a qualified German name was built from the base exonym plus the Latin
// qualifier in every language — ar "فرانكفورت am Main", ru "Франкфурт am Main", ja "フランクフルト am
// Main" — and lt/lv, whose base row already reads "prie Maino", printed "Frankfurtas prie Maino am Main"
// and named Frankfurt (Oder) "Frankfurtas prie Maino (Oder)".
const NON_LATIN = new Set(["zh", "ja", "ko", "ar", "fa", "el", "ru", "uk", "bg"]);

describe("qualified place names outside Latin script", () => {
  it("serves every cell of the table, for the place in its own country", () => {
    const misses: string[] = [];
    for (const [name, byLang] of Object.entries(QUALIFIED_NAME_EXONYMS)) {
      const cc = name.startsWith("Klagenfurt") ? "AT" : "DE";
      for (const [lang, value] of Object.entries(byLang)) {
        const got = localizedCity(name, lang, cc);
        if (got !== value) misses.push(`${name} [${lang}] → ${got}`);
      }
    }
    expect(misses).toEqual([]);
  });

  it("carries no Latin letter in a non-Latin language", () => {
    for (const [name, byLang] of Object.entries(QUALIFIED_NAME_EXONYMS)) {
      for (const [lang, value] of Object.entries(byLang)) {
        if (NON_LATIN.has(lang)) expect(/[A-Za-zÀ-ɏ]/.test(value), `${name} [${lang}] ${value}`).toBe(false);
      }
    }
  });

  it("keeps the two Frankfurts apart in every language", () => {
    for (const lang of ["ar", "fa", "ru", "uk", "bg", "el", "ja", "zh", "ko", "lt", "lv", "de", "fr"]) {
      expect(localizedCity("Frankfurt (Oder)", lang, "DE"), lang).not.toBe(localizedCity("Frankfurt am Main", lang, "DE"));
    }
    expect(localizedCity("Frankfurt am Main", "lt", "DE")).not.toContain("am Main");
    expect(localizedCity("Frankfurt (Oder)", "lv", "DE")).not.toContain("Mainas");
  });

  it("leaves the Latin-script languages building the name as before", () => {
    expect(localizedCity("Frankfurt am Main", "fr", "DE")).toBe("Francfort am Main");
    expect(localizedCity("Frankfurt am Main", "de", "DE")).toBe("Frankfurt am Main");
    expect(localizedCity("Ludwigshafen am Rhein", "es", "DE")).toBe("Ludwigshafen am Rhein");
  });
});
