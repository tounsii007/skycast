// The words behind a weak month. Every one is borrowed from a vertical that already carries it
// in 34 languages, so the test's job is to pin WHICH word, not whether it exists.
import { describe, expect, it } from "vitest";
import { evalMonth, type MonthInput } from "./best-time-bands";
import { bestTimeStrings } from "./best-time-i18n";
import { dominantLimit, factorLabels, limitLabel } from "./best-time-factor-labels";

const row = (o: Partial<MonthInput>): MonthInput => ({ mean: null, rain: null, ...o });
const en = bestTimeStrings("en");

describe("factorLabels", () => {
  it("names both factors from this page's own month tags", () => {
    expect(factorLabels("en")).toEqual({ warmth: en("tag.Hot"), dry: en("tag.Rainy") });
  });

  it("every SEO language resolves both, and not to the key", () => {
    for (const lang of ["de", "fr", "ja", "ar", "tr", "pl"]) {
      const f = factorLabels(lang);
      expect(f.warmth, lang).not.toMatch(/^tag\./);
      expect(f.dry, lang).not.toMatch(/^tag\./);
    }
  });
});

describe("limitLabel", () => {
  // Santorini in January: a 14 °C day, held back by sitting under the pleasant band. With
  // `tag.Cold` as the word the row read "Pleasant · Cold" — two band words side by side that a
  // reader takes for a contradiction. `tag.Cool` is the milder one and never a tag on the same
  // row, because the engine suppresses the warmth limit on a month already tagged Cold.
  it("the cold side says Cool, not Cold", () => {
    const e = evalMonth(0, row({ mean: 12, high: 14, rain: 48 }), 54);
    expect(e.tag).toBe("Pleasant");
    expect(e.limitingSide).toBe("cold");
    expect(limitLabel("en", e)).toBe(en("tag.Cool"));
    expect(limitLabel("en", e)).not.toBe(en("tag.Cold"));
  });

  it("a month that is already tagged Cold says nothing", () => {
    const e = evalMonth(0, row({ mean: 2, high: 5, rain: 30 }), 60);
    expect(e.tag).toBe("Cold");
    expect(limitLabel("en", e)).toBeNull();
  });

  it("rain is named where it is not already the tag", () => {
    const e = evalMonth(2, row({ mean: 24, high: 27, rain: 110 }), 400);
    expect(e.tag).not.toBe("Rainy");
    expect(limitLabel("en", e)).toBe(en("tag.Rainy"));
  });

  it("an ideal month names nothing", () => {
    expect(limitLabel("en", evalMonth(5, row({ mean: 22, high: 25, rain: 8 }), 200))).toBeNull();
  });
});

describe("dominantLimit", () => {
  it("picks the reason most of a block's months share", () => {
    const cool = [10, 11, 9].map((high, i) => evalMonth(i, row({ mean: high - 3, high, rain: 20 }), 60));
    expect(dominantLimit("en", cool)).toBe(en("tag.Cool"));
  });

  it("is null when no month in the block has a reason", () => {
    const fine = [25, 26, 24].map((high, i) => evalMonth(i, row({ mean: high - 3, high, rain: 8 }), 60));
    expect(dominantLimit("en", fine)).toBeNull();
  });

  it("is deterministic on a tie — the same input always gives the same word", () => {
    const mixed = [
      evalMonth(0, row({ mean: 9, high: 12, rain: 15 }), 400),
      evalMonth(1, row({ mean: 24, high: 27, rain: 110 }), 400),
    ];
    const first = dominantLimit("en", mixed);
    for (let i = 0; i < 5; i++) expect(dominantLimit("en", mixed)).toBe(first);
  });
});
