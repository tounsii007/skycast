import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { TRANSLATION_LANGS } from "./i18n-seo";
import { ps } from "./i18n-seo-pages";

// GENERIC completeness gate for FAQ copy.
//
// The per-family gates (faq-locales.coverage, airport-locales.coverage, history-locales.coverage,
// severe-locales.coverage, …) each hard-code a key list, so they only cover the keys someone
// remembered to add. That left roughly fifteen families — uv, nowcast, mountain, heatstress,
// farming, fire, confidence, windenergy, soaring, flood, river, climate.city, outdoor, records,
// aqi, pollen, surf, summit — complete in practice but ungated: the next new question could
// ship English-only in 33 markets and nothing would fail.
//
// This test derives the key list instead of listing it: every `*faq*` key in the English source
// of i18n-seo-pages must resolve NATIVELY in all 33 SEO languages. "Natively" means the resolved
// string differs from the English one — ps() falls back to English silently, so presence alone
// proves nothing.
//
// Deliberately excluded: keys whose English value is a bare placeholder run or a token so short
// that an identical translation is legitimate (a unit, a proper noun). Those are listed, not
// pattern-matched, so adding one is a visible decision.
const SHORT_OR_SYMBOLIC = new Set<string>([]);

const EN_SOURCE = readFileSync(resolve(__dirname, "i18n-seo-pages.ts"), "utf8");

/** Every `"…faq…": "…"` key in the EN block (the file's first object literal). */
function englishFaqKeys(): string[] {
  const start = EN_SOURCE.indexOf("const EN: Record<string, string> = {");
  expect(start, "EN block not found in i18n-seo-pages.ts").toBeGreaterThan(-1);
  const end = EN_SOURCE.indexOf("\n};", start);
  const block = EN_SOURCE.slice(start, end);
  const keys = [...block.matchAll(/^\s*"([A-Za-z0-9_.-]*faq[A-Za-z0-9_.]*)"\s*:/gim)].map((m) => m[1]);
  return [...new Set(keys)];
}

describe("FAQ copy is natively translated in every SEO language", () => {
  const KEYS = englishFaqKeys();

  it("finds a meaningful number of FAQ keys to check (guards the extractor itself)", () => {
    expect(KEYS.length).toBeGreaterThan(100);
  });

  it.each(TRANSLATION_LANGS)("%s has a native string for every FAQ key", (lang) => {
    const fallbacks = KEYS.filter((k) => {
      if (SHORT_OR_SYMBOLIC.has(k)) return false;
      const en = ps("en", k);
      // A key that does not resolve at all would return the key itself — caught below.
      if (en === k || en.length <= 12) return false;
      return ps(lang, k) === en;
    });
    expect(fallbacks, `${lang} falls back to English for: ${fallbacks.join(", ")}`).toEqual([]);
  });

  it("every extracted key actually resolves (no dead keys in the EN block)", () => {
    const dead = KEYS.filter((k) => ps("en", k) === k);
    expect(dead, `unresolvable FAQ keys: ${dead.join(", ")}`).toEqual([]);
  });

  it("no FAQ answer leaves an unsubstituted {placeholder} when given the usual vars", () => {
    // Not every key takes every var; passing the union is fine because ps() only replaces what
    // it finds. What this catches is a translation that INVENTED a placeholder the caller never
    // supplies — the failure mode that ships "{tempmax}" to a reader.
    const VARS = {
      city: "Berlin", country: "Germany", name: "Test", act: "hiking", score: "88", top: "Hiking",
      topScore: "78", band: "good", temp: "19 °C", precip: "30 %", wind: "12 km/h", bestDay: "Sat",
      summer: "40", n: "12", baseline: "2015–2024", month: "July", t: "19", coolMonth: "January",
      coolT: "1", warmMonth: "July", warmT: "19", swing: "18", wetMonth: "June", wetMm: "70",
      dryMonth: "February", dryMm: "30", hot: "38.1", hotDate: "3 Jul 2019", cold: "-15.2",
      coldDate: "9 Feb 2021", firstYear: "1979", slope: "0.42", total: "1.9", months: "May–September",
      forecastTo: "5 Sep", mean: "14", risk: "low", flow: "120", stand: "1.2 m", river: "Rhine",
      moisture: "24 %", peak: "8", time: "13:00", uv: "8", uvmax: "9", cat: "VFR", iata: "FRA",
      // /uv-index questions 2 and 3: the protection window and the sun elevation. They used to
      // take no vars at all — the answers were the WHO ladder and an abstract note, identical
      // under every city page.
      from: "09:00", to: "16:00", maxElev: "72", eqElev: "48",
      // /wind-energy question 2 ("why the wind at 120 m and not at the ground"): it used to take
      // no vars either — 62 words of methodology, identical under all 60,000 city pages. It now
      // closes with this site's own two readings and the factor between them.
      surface: "14 km/h", ratio: "1.8",
      // /heat-stress question 2 ("what is the wet-bulb temperature"): the definition is the
      // same everywhere, but how close this place gets to the 35 °C limit is not.
      gap: "9 °C", obs: "480 W/m²", fc: "510 W/m²",
      // /farming question 2 ("what is the water balance"): the definition is universal, the
      // number it defines is on the page and was not in the answer.
      balance: "-12.4 mm", rain: "18.0 mm", et0: "30.4 mm",
      // /mountain-weather question 2: the band heights the answer describes in the abstract.
      topBand: "5500 m", siteAlt: "1200 m",
      // /soaring-weather question 2 and /river-weather question 2: the day's deepening and
      // the river's seasonal swing, both named only in the site clause.
      morning: "800 m", gain: "1400 m", highMonth: "May", lowMonth: "September",
      // mountain region hubs, question 2: the list's altitude band and the spread the lapse rate implies.
      low: "1200 m", high: "4800 m", delta: "22 °C",
      // beach region hubs, question 3: the latitude span the answer appeals to.
      south: "36.0° N", north: "43.8° N",
      // /best-weather question 1: how far apart the two ends of the ranking sit today.
      span: "31",
      // /heat-stress question 3: how long this place holds its highest level ({level} exists above).
      hours: "6 hours",
      // /surf-weather question 2: the swell share the answer asks the reader to weigh.
      pct: "72 %",
      airport: "Frankfurt", nearClause: "", region: "Bavaria", cityLoc: "Berlin",
      // Family-specific vars: hydrology, marine, alpine, solar and air-quality answers each
      // interpolate their own measurements. Listed rather than pattern-matched so a NEW
      // placeholder in a translation still fails this test instead of being waved through.
      start: "2015", end: "2024", apparent: "17 °C", base: "80", break: "reef", cf: "34 %",
      count: "120", days: "3", freezing: "2400", height: "1.2", home: "Home", hub: "Alps",
      kwp: "4.6", level: "moderate", loss: "18 %", mountain: "Zugspitze", period: "11 s",
      quality: "good", skill: "intermediate", spot: "Nazaré", spread: "3.4", strength: "moderate",
      summitTemp: "-4 °C", valleyTemp: "6 °C", wave: "1.2", wetT: "24 °C", wet: "12",
      windT: "18 °C", window: "11:00–15:00", windy: "yes", yield: "4.2", summary: "Test summary",
      // The news topic template interpolates its localized topic label; the region hubs their
      // localized continent/country name.
      topic: "Heatwave in Europe",
      placeholder: "x",
    };
    const leaks: string[] = [];
    for (const lang of ["en", ...TRANSLATION_LANGS]) {
      for (const k of KEYS) {
        const out = ps(lang as never, k, VARS);
        const left = out.match(/\{[A-Za-z][A-Za-z0-9_]*\}/g);
        if (left) leaks.push(`${lang}.${k} → ${left.join(",")}`);
      }
    }
    expect(leaks, `unsubstituted placeholders:\n${leaks.slice(0, 20).join("\n")}`).toEqual([]);
  });
});
