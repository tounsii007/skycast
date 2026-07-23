import { describe, it, expect } from "vitest";
import { hubStrings, hasHubLocale } from "./hub-i18n";
import { SEO_LANGS } from "./i18n-seo";

// Coverage gate for the vertical-hub copy (dir.*, bt.*, beach.*, ski.*, cmp.*).
//
// hasHubLocale() is all-or-nothing per LANGUAGE, but hubStrings() falls back per KEY. A language
// that has 20 of 28 dir.* keys therefore counts as "localized" — it gets a self-canonical and an
// hreflang claiming Spanish — while eight paragraphs silently render in English. Nothing errors,
// nothing looks broken locally; the page just half-speaks the language it advertises.
//
// So: every SEO language must carry every key of the hub families below, and none of them may be
// the English string sitting in the table by accident.

const FAMILIES = ["dir.", "bt."] as const;
const LANGS = [...SEO_LANGS];

// Proper nouns and units that are legitimately identical across languages — a Latvian "ERA5" is
// not an untranslated string. Anything shorter than this is not worth flagging either way.
const MIN_LEN = 24;

function keysOf(prefix: string): string[] {
  const en = hubStrings("en");
  // The EN table is the source of truth for which keys must exist; enumerate via the known
  // suffixes rather than reaching into the module's private map.
  const known = [
    "metaTitle", "metaDesc", "h1", "intro", "crumb", "faqTitle",
    "faqQ1", "faqA1", "faqQ2", "faqA2", "faqQ3", "faqA3", "faqQ4", "faqA4", "faqQ5", "faqA5",
    ...(prefix === "bt."
      ? ["methodTitle", "method", "f1L", "f1", "f2L", "f2", "f3L", "f3", "limits"]
      : ["aboutTitle", "about", "pick1L", "pick1", "pick2L", "pick2", "pick3L", "pick3",
         "statCountries", "statCities", "statSearch"]),
  ];
  return known.map((k) => `${prefix}${k}`).filter((k) => en(k) !== k);
}

describe.each(FAMILIES)("%s copy exists in every SEO language", (prefix) => {
  const keys = keysOf(prefix);

  it("the English source has the full key set", () => {
    expect(keys.length).toBeGreaterThanOrEqual(prefix === "bt." ? 25 : 27);
  });

  it.each(LANGS)("%s resolves every key", (lang) => {
    expect(hasHubLocale(lang), `${lang} has no hub locale at all`).toBe(true);
    const t = hubStrings(lang);
    const missing = keys.filter((k) => t(k) === k);
    expect(missing, `${lang} falls through to the raw key`).toEqual([]);
  });

  it.each(LANGS)("%s is translated, not English left in place", (lang) => {
    const t = hubStrings(lang);
    const en = hubStrings("en");
    const untranslated = keys.filter((k) => en(k).length >= MIN_LEN && t(k) === en(k));
    expect(untranslated, `${lang} silently serves the English copy`).toEqual([]);
  });
});

describe("the enriched sections say something a link list cannot", () => {
  it("the best-time method text names the inputs and their weighting", () => {
    const t = hubStrings("en");
    // The claims here must match evalMonth() in BestTimeView: ~62 % temperature, ~38 % rainfall,
    // 20–28 °C ideal band, four score bands, ten complete years of ERA5.
    expect(t("bt.method")).toMatch(/ten complete years/i);
    expect(t("bt.f1")).toMatch(/20 and 28|20–28/);
    expect(t("bt.f1")).toMatch(/60\s?%/);
    expect(t("bt.f2")).toMatch(/40\s?%/);
    expect(t("bt.f3")).toMatch(/ideal, good, fair/i);
  });

  it("the best-time page admits what the score ignores", () => {
    // E-E-A-T: a methodology section that only lists strengths reads as marketing.
    expect(hubStrings("en")("bt.limits")).toMatch(/humidity|crowds|prices/i);
  });

  it("the directory explains why a town may be absent", () => {
    const t = hubStrings("en");
    expect(t("dir.about")).toMatch(/not the full catalogue/i);
    expect(t("dir.faqA4")).toMatch(/search/i);
  });

  it("both hubs carry five FAQ entries, matching their JSON-LD", () => {
    for (const p of FAMILIES) {
      const t = hubStrings("en");
      for (const n of [1, 2, 3, 4, 5]) {
        expect(t(`${p}faqQ${n}`), `${p}faqQ${n}`).not.toBe(`${p}faqQ${n}`);
        expect(t(`${p}faqA${n}`).length, `${p}faqA${n}`).toBeGreaterThan(60);
      }
    }
  });
});
