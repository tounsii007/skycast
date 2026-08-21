import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { hubStrings } from "./hub-i18n";
import { SEO_LANGS } from "./i18n-seo";

// Quality gate for the hand-written hub copy.
//
// Twice now a Cyrillic look-alike has slipped into a Latin-script translation — "normа" in Polish,
// "tabа" in Estonian — where the final letter is U+0430, not U+0061. It renders identically, so no
// human review catches it, but it breaks search matching for that word and marks the page as
// mixed-script to a crawler. The same class of bug produced "Víceденní" in Czech earlier.
//
// These checks run over the shipped strings, not the source file, so they also cover anything
// merged in from the generated locales.

const KEYS = [
  "bt.methodTitle", "bt.method", "bt.f1L", "bt.f1", "bt.f2L", "bt.f2", "bt.f3L", "bt.f3",
  "bt.limits", "bt.faqQ4", "bt.faqA4", "bt.faqQ5", "bt.faqA5",
  "dir.aboutTitle", "dir.about", "dir.pick1L", "dir.pick1", "dir.pick2L", "dir.pick2",
  "dir.pick3L", "dir.pick3", "dir.statCountries", "dir.statCities", "dir.statSearch",
  "dir.faqQ4", "dir.faqA4", "dir.faqQ5", "dir.faqA5",
];

// Languages written in the Latin alphabet — Cyrillic or Greek characters here are always a typo.
const LATIN_SCRIPT = new Set([
  "en", "de", "es", "fr", "it", "pt", "nl", "ca", "pl", "cs", "sk", "sl", "hr", "ro",
  "sv", "da", "nb", "fi", "et", "lv", "lt", "hu", "is", "tr", "vi",
]);
const CYRILLIC_OR_GREEK = /[Ѐ-ӿͰ-Ͽ]/;
// Cyrillic homoglyphs of Latin letters — the ones that actually cause this bug.
const HOMOGLYPHS = /[аеорсухАВЕКМНОРСТУХ]/;

describe("hub copy is written in the script its language uses", () => {
  it.each([...LATIN_SCRIPT])("%s contains no Cyrillic or Greek characters", (lang) => {
    const t = hubStrings(lang);
    const offenders = KEYS.filter((k) => CYRILLIC_OR_GREEK.test(t(k))).map((k) => {
      const hit = t(k).match(HOMOGLYPHS)?.[0] ?? t(k).match(CYRILLIC_OR_GREEK)?.[0];
      return `${k}: ${JSON.stringify(hit)} (U+${(hit ?? "").codePointAt(0)?.toString(16).toUpperCase()})`;
    });
    expect(offenders, `${lang} has a look-alike character`).toEqual([]);
  });
});

describe("the numbers in the methodology survive translation", () => {
  // These are claims about how the score is computed. A translation that drops or changes them
  // is not a style problem — it describes an algorithm the site does not run.
  it.each([...SEO_LANGS, "en"])("%s keeps the temperature band and the weighting", (lang) => {
    const t = hubStrings(lang);
    const digits = (s: string) => s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
                                   .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
    expect(digits(t("bt.f1")), `${lang} bt.f1 band`).toMatch(/20/);
    expect(digits(t("bt.f1")), `${lang} bt.f1 band`).toMatch(/28/);
    expect(digits(t("bt.f1")), `${lang} bt.f1 weight`).toMatch(/60/);
    expect(digits(t("bt.f2")), `${lang} bt.f2 weight`).toMatch(/40/);
  });

  it.each([...SEO_LANGS, "en"])("%s keeps the worked example URLs intact", (lang) => {
    // The FAQ answer shows two real paths; a translated slug would be a dead link in prose.
    const a = hubStrings(lang)("dir.faqA5");
    expect(a, lang).toContain("/weather/united-states/springfield");
    expect(a, lang).toContain("/weather/germany/springe");
  });
});

describe("the copy actually reaches the page", () => {
  const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

  it("the best-time hub renders the methodology block and five FAQ entries", () => {
    const src = read("src/components/seo/BestTimeHubView.tsx");
    for (const k of ["bt.methodTitle", "bt.method", "bt.f1L", "bt.f2L", "bt.f3L", "bt.limits"]) {
      expect(src, `BestTimeHubView is missing ${k}`).toContain(k);
    }
    // The view renders the FAQ through the shared FaqList over a 1..5 loop, so assert the
    // loop (same shape the JSON-LD test below asserts) rather than a single key literal.
    expect(src).toMatch(/\[1, 2, 3, 4, 5\][\s\S]*bt\.faqQ/);
  });

  it("the directory renders the coverage block and five FAQ entries", () => {
    const src = read("src/components/seo/CitiesDirectory.tsx");
    for (const k of ["dir.aboutTitle", "dir.about", "dir.pick1L", "dir.statCountries"]) {
      expect(src, `CitiesDirectory is missing ${k}`).toContain(k);
    }
    expect(src).toMatch(/\[1, 2, 3, 4, 5\][\s\S]*dir\.faqQ/);
  });

  it("both pages emit FAQ structured data for all five questions", () => {
    // faqLd() listing fewer questions than the page shows is merely incomplete; listing MORE is a
    // rich-result violation. Both now iterate 1..5, matching their views.
    expect(read("src/lib/seo/best-time-hub.ts")).toMatch(/\[1, 2, 3, 4, 5\]/);
    // The cities FAQ JSON-LD moved into the shared cities-hub module (citiesHubLd) when
    // /weather-cities gained its localized twin, so both routes emit the same five entries.
    expect(read("src/lib/seo/cities-hub.ts")).toMatch(/\[1, 2, 3, 4, 5\]/);
  });
});
