import { describe, it, expect } from "vitest";
import { summitContext } from "./summit-context";
import { localizedRangePhrase } from "./range-locatives";

// The prominence sentence named the range in ENGLISH inside Arabic and Persian prose — "في سلسلة
// Himalaya", "در رشته‌کوه Himalaya" — on every summit page whose record carries a prominence and a
// range (15.09.2026). The ar/fa templates now take {rangePhrase}, the range with its preposition
// from range-locatives, the table the auto-lead already reads.
describe("summitContext — no Latin range name in Arabic or Persian prose", () => {
  const RANGES = ["Himalaya", "Alps", "Andes", "Karakoram", "Pyrenees", "Aberdare Range"];
  // Several names so the hash picks the prominence sentence for some of them; the relief case is
  // left out (no valley height) so every paragraph is either prominence or daylight.
  const NAMES = ["Alpha", "Bravo", "Charlie", "Delta", "Echo", "Foxtrot", "Golf", "Hotel"];

  it("writes the range natively wherever the prominence sentence is chosen", () => {
    for (const lang of ["ar", "fa"] as const) {
      let prominence = 0;
      for (const range of RANGES) {
        for (const name of NAMES) {
          const text = summitContext(lang, { name, lat: 30, summitM: 4100, prominenceM: 1200, range, country: "X" }, "قمة", "بلد");
          expect(text, `${lang} ${range} ${name}`).not.toBeNull();
          if (text!.includes(localizedRangePhrase(range, lang))) prominence++;
          expect(/[A-Za-z]/.test(text!), `${lang} ${range} ${name}: ${text}`).toBe(false);
        }
      }
      // The check above only means something if the prominence sentence actually came up.
      expect(prominence, lang).toBeGreaterThan(0);
    }
  });

  it("tells another fact where the language has no phrase for the range", () => {
    // "Alaska Range" is one of the 304 ranges without an entry in range-locatives.
    for (const lang of ["ar", "fa"] as const) {
      for (const name of NAMES) {
        const text = summitContext(lang, { name, lat: 61, summitM: 6190, prominenceM: 6100, range: "Alaska Range", country: "X" }, "قمة", "بلد");
        expect(/[A-Za-z]/.test(text ?? ""), `${lang} ${name}: ${text}`).toBe(false);
      }
    }
  });

  it("does not say a peak rises above higher ground on its own mountain", () => {
    // "Ben Lomond" and "Palgong" are one-mountain "ranges" (ar "على جبل …"); for their own peaks
    // the prominence sentence became a tautology, so the Arabic/Persian page tells another fact.
    for (const lang of ["ar", "fa"] as const) {
      const phrase = localizedRangePhrase("Ben Lomond", lang);
      for (const name of NAMES) {
        const text = summitContext(lang, { name, lat: -41.5, summitM: 1572, prominenceM: 700, range: "Ben Lomond", country: "X" }, "قمة", "بلد") ?? "";
        expect(text.includes(phrase), `${lang} ${name}: ${text}`).toBe(false);
      }
    }
  });

  it("keeps the English name where the language's template still asks for it", () => {
    const en = summitContext("en", { name: "Alpha", lat: 30, summitM: 4100, prominenceM: 1200, range: "Himalaya", country: "Nepal" });
    const de = summitContext("de", { name: "Bravo", lat: 30, summitM: 4100, prominenceM: 1200, range: "Himalaya", country: "Nepal" });
    for (const text of [en, de]) if (text && /1[.,]?200/.test(text)) expect(text).toContain("Himalaya");
  });
});
