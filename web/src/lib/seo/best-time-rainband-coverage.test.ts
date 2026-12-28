// The rainfall card speaks its own language now.
//
// MEASURED 04.10.2026 on the live renders: `driestMonth`, `wettestMonth` and the four
// `rainBand.*` words existed in EN and DE only, and `bestTimeStrings` falls back per KEY — so on
// every one of the 32 other languages the two chips of the rainfall card read "Driest juillet",
// "Driest 7月", "Driest Temmuz", and the spoken band line read "janvier : Wet. février : Wet."
// Nothing errored and nothing looked broken; the card simply spoke English inside a page that
// claims, in its own hreflang, to be French.
//
// Six keys, thirty-two languages. The shape follows the German, which was the only translated
// one: the two CHIPS are noun phrases ("Trockenster Monat") because they stand in front of a
// month NAME and a bare superlative would have to agree with it — "Cea mai uscată lună" agrees
// with `lună`, which every language can do, while "Cea mai uscată" beside "ianuarie" cannot. The
// four BAND words are short standing labels, in the register each language uses for a weather
// readout: adverbial where that exists (pl "Sucho", ru "Сухо", cs "Sucho"), masculine singular
// where the label naturally agrees with the month (fr "Sec", es "Seco", it "Secco"), invariant in
// Turkish, the Finno-Ugric languages and CJK.
//
// Agent-authored, machine-first — refine via native review, like the sibling name tables.
import { describe, expect, it } from "vitest";
import { bestTimeStrings, hasBestTimeLocale } from "./best-time-i18n";
import { SEO_LANGS } from "./i18n-seo";

const KEYS = ["driestMonth", "wettestMonth", "rainBand.dry", "rainBand.light", "rainBand.wet", "rainBand.wettest"] as const;
// SEO_LANGS is already the list WITHOUT English — it is the set of languages that get a
// /<lang>/ route at all.
const OTHERS = [...SEO_LANGS];
const en = bestTimeStrings("en");

describe("the rainfall card is translated everywhere", () => {
  it("there are 33 other SEO languages to check", () => {
    expect(OTHERS.length).toBeGreaterThanOrEqual(33);
  });

  it.each(OTHERS)("%s carries all six keys, and none of them is the English string", (lang) => {
    expect(hasBestTimeLocale(lang), `${lang} has no best-time table at all`).toBe(true);
    const t = bestTimeStrings(lang);
    const english = KEYS.filter((k) => t(k) === en(k));
    expect(english, `${lang}: still falling back to English`).toEqual([]);
  });

  // A ladder whose rungs repeat is not a ladder: the spoken line reads them one after another
  // ("January: Dry. February: Light. … December: Wettest"), so two identical words would make two
  // different amounts of rain sound the same.
  it.each(OTHERS)("%s gives the four rain bands four distinct words", (lang) => {
    const t = bestTimeStrings(lang);
    const bands = ["rainBand.dry", "rainBand.light", "rainBand.wet", "rainBand.wettest"].map((k) => t(k));
    expect(new Set(bands).size, `${lang}: ${bands.join(" / ")}`).toBe(4);
  });

  // The chips sit beside a month name and a millimetre figure, in a row that wraps. Measured on
  // the rendered card: past roughly 28 characters the chip takes the whole line to itself.
  it.each(OTHERS)("%s keeps the two chip labels short enough for the row", (lang) => {
    const t = bestTimeStrings(lang);
    for (const k of ["driestMonth", "wettestMonth"] as const) {
      expect(t(k).length, `${lang}/${k}: "${t(k)}"`).toBeLessThanOrEqual(30);
    }
  });

  it("the band words stay short — they are chart labels, not sentences", () => {
    for (const lang of OTHERS) {
      const t = bestTimeStrings(lang);
      for (const k of ["rainBand.dry", "rainBand.light", "rainBand.wet", "rainBand.wettest"] as const) {
        expect(t(k).length, `${lang}/${k}: "${t(k)}"`).toBeLessThanOrEqual(24);
      }
    }
  });
});
