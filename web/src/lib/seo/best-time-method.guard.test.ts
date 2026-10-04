// The /best-time-to-visit hub PUBLISHES its own method, in all 34 languages: a pleasant band in
// degrees, two weights in per cent, and a list of what the score deliberately leaves out. That
// copy is a promise, and a promise kept in a translation table drifts away from the constants it
// describes the moment someone improves the engine.
//
// It happened inside one session (04.10.2026). A first pass added wet days, sunshine, humidity
// and wind as scoring factors and reweighted temperature to 46 %, which quietly made FOUR
// sentences of the page's own description false — including a direct contradiction, since
// `bt.limits` says in every language that humidity and wind are not part of the score. The engine
// was brought back to the published two-factor method rather than four paragraphs being
// retranslated to license a 5 %-weight term.
//
// This guard reads the numbers out of the copy and compares them with the constants, so whichever
// side moves next, the other one fails. Same shape as the lapse-rate guard in the mountain
// vertical, and for the same reason.
import { describe, expect, it } from "vitest";
import { hubStrings } from "./hub-i18n";
import { SEO_LANGS } from "./i18n-seo";
import { FACTOR_WEIGHT, PLEASANT_HIGH, PLEASANT_LOW } from "./best-time-bands";

const en = hubStrings("en");

/** Every integer in a string, in order. */
const ints = (s: string): number[] => (s.match(/\d+/g) ?? []).map(Number);

describe("the published method and the engine agree", () => {
  it("the temperature paragraph names the pleasant band and the weight", () => {
    const n = ints(en("bt.f1"));
    expect(n, `bt.f1 should carry low, high, weight — got ${JSON.stringify(n)}`).toEqual([
      PLEASANT_LOW,
      PLEASANT_HIGH,
      Math.round(FACTOR_WEIGHT.warmth * 100),
    ]);
  });

  it("the rainfall paragraph names the remaining weight", () => {
    const n = ints(en("bt.f2"));
    expect(n).toContain(Math.round(FACTOR_WEIGHT.dry * 100));
  });

  it("the two weights are the whole score", () => {
    const sum = Object.values(FACTOR_WEIGHT).reduce((s, w) => s + w, 0);
    expect(sum).toBeCloseTo(1, 6);
    expect(Math.round(FACTOR_WEIGHT.warmth * 100) + Math.round(FACTOR_WEIGHT.dry * 100)).toBe(100);
  });

  // `bt.limits` promises that humidity, wind and short-lived extremes are NOT in the score. The
  // check is structural rather than textual: if the factor table ever grows a key for one of
  // them, the sentence is false in 34 languages at once.
  it("the score has no factor the page says it excludes", () => {
    const keys = Object.keys(FACTOR_WEIGHT);
    for (const forbidden of ["humidity", "wind", "sun", "sunshine", "extreme"]) {
      expect(keys, `bt.limits says the score excludes ${forbidden}`).not.toContain(forbidden);
    }
    expect(keys.sort()).toEqual(["dry", "warmth"]);
  });

  // The band is the thing a reader can check against the month tiles, so every language has to
  // name the same two degrees. (The WEIGHTS are not checked per language: several translations
  // phrase them without a numeral, e.g. "roughly three fifths", which is correct copy and would
  // fail a numeral comparison.)
  it.each([...SEO_LANGS])("%s names the same pleasant band", (lang) => {
    const n = ints(hubStrings(lang)("bt.f1"));
    expect(n.slice(0, 2), `${lang}: bt.f1 = ${hubStrings(lang)("bt.f1")}`).toEqual([PLEASANT_LOW, PLEASANT_HIGH]);
  });
});
