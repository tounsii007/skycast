import { describe, it, expect } from "vitest";
import { CONTINENT_CITIES, CONTINENT_TOP, continentHeading, pairSeed, ringPick } from "./compare-continent-suggest";
import { tstr } from "@/lib/i18n-server";
import { continentOf, type Continent } from "@/lib/continents";
import { TRANSLATION_LANGS } from "./i18n-seo";
import { slugify, countrySlugFromCode } from "@/lib/slug";

// The seven phrases per language live in i18n-extra now; a test reads them like a server component.
const dict = (lang: string) => (key: string) => tstr(lang, key);

const LANGS = ["en", ...TRANSLATION_LANGS] as const;
const CONTINENTS: Continent[] = ["Europe", "Africa", "N.America", "S.America", "Asia", "Oceania", "Other"];

describe("compare continent suggestions", () => {
  it("ships a pool for every continent, big enough to rotate", () => {
    for (const c of CONTINENTS) {
      if (CONTINENT_TOP[c]) continue; // curated top list, shown in fixed order
      // 30 is the widest block the view renders; a pool at or below that could never rotate.
      expect(CONTINENT_CITIES[c].length, `${c} pool`).toBeGreaterThan(24);
    }
  });

  it("keeps Europe to Western Europe plus CH and GB, six shown with reserves behind them", () => {
    // Requested 11.09.2026: no Nordic, Eastern, Southern or Baltic capitals any more.
    const WEST = new Set(["FR", "GB", "DE", "NL", "CH", "BE", "AT", "LU"]);
    const pool = CONTINENT_CITIES.Europe;
    expect(pool.filter(([, cc]) => !WEST.has(cc))).toEqual([]);
    expect(CONTINENT_TOP.Europe).toBe(6);
    expect(pool.slice(0, 6).map(([, cc]) => cc)).toEqual(expect.arrayContaining(["CH", "GB"]));
    // Enough reserves that dropping the compared pair still leaves six pills.
    expect(pool.length).toBeGreaterThanOrEqual(8);
  });

  it("files every city under the continent of its own country", () => {
    // The whole point of the module: a Ugandan pair must not be offered "More European
    // comparisons". That only holds if the pools themselves are filed correctly.
    const misfiled: string[] = [];
    for (const c of CONTINENTS) {
      if (c === "Other") continue; // the worldwide fallback is deliberately mixed
      for (const [name, cc] of CONTINENT_CITIES[c]) {
        if (continentOf(cc) !== c) misfiled.push(`${name} (${cc}) is ${continentOf(cc)}, filed under ${c}`);
      }
    }
    expect(misfiled).toEqual([]);
  });

  it("gives every entry a resolvable country-scoped compare token", () => {
    // CompareView builds `<countrySlug>_<citySlug>`; a name that slugifies to nothing, or a
    // country code the slug table does not know, would link to a 404.
    const broken: string[] = [];
    for (const c of CONTINENTS) {
      for (const [name, cc] of CONTINENT_CITIES[c]) {
        const city = slugify(name);
        const cs = countrySlugFromCode(cc);
        if (!city || !cs) broken.push(`${c}: ${name} (${cc}) -> ${cs}_${city}`);
        if (/[^a-z0-9-]/.test(city)) broken.push(`${c}: ${name} -> non-ASCII slug ${city}`);
      }
    }
    expect(broken).toEqual([]);
  });

  it("has no duplicate city inside a pool", () => {
    for (const c of CONTINENTS) {
      const toks = CONTINENT_CITIES[c].map(([n, cc]) => `${cc}_${slugify(n)}`);
      expect(new Set(toks).size, `${c} duplicates`).toBe(toks.length);
    }
  });

  it("ships all seven headings in every SEO language", () => {
    const gaps: string[] = [];
    for (const lang of LANGS) {
      const t = dict(lang);
      // tstr answers the raw key when a language is missing one, so an unresolved key IS the gap.
      for (const c of CONTINENTS) {
        const v = t(`ccont.${c}`);
        if (!v.trim() || v === `ccont.${c}`) gaps.push(`${lang}.${c}`);
      }
    }
    expect(gaps).toEqual([]);
  });

  it("keeps the Europe heading each language already shipped", () => {
    // The old SUGGEST_LABELS.euro strings were reviewed copy; the move to a continent table
    // must not quietly retranslate them.
    expect(continentHeading(dict("de"), "Europe")).toBe("Weitere Vergleiche in Europa");
    expect(continentHeading(dict("tr"), "Europe")).toBe("Avrupa'da daha fazla karşılaştırma");
    expect(continentHeading(dict("hu"), "Europe")).toBe("További európai összehasonlítások");
  });

  it("writes each heading as a finished phrase, never a placeholder", () => {
    // A "{continent}" slot would ship broken grammar in the languages that inflect the noun
    // (fi/lv/lt/et), take an adjective (hu), or need an apostrophe (tr).
    const leaks: string[] = [];
    for (const lang of LANGS) {
      for (const c of CONTINENTS) {
        const s = dict(lang)(`ccont.${c}`);
        if (s && /\{\w+\}/.test(s)) leaks.push(`${lang}.${c}: ${s}`);
      }
    }
    expect(leaks).toEqual([]);
  });

  it("falls back to English for an unknown language", () => {
    expect(continentHeading(dict("xx"), "Africa")).toBe(dict("en")("ccont.Africa"));
  });

  it("rotates the window per pair but stays stable for one pair", () => {
    const pool = CONTINENT_CITIES.Africa;
    const a = ringPick(pool, 10, pairSeed("germany_berlin", "spain_palma"));
    const b = ringPick(pool, 10, pairSeed("germany_berlin", "spain_palma"));
    const c = ringPick(pool, 10, pairSeed("france_paris", "italy_rome"));
    expect(a).toEqual(b); // same pair, same links on every crawl
    expect(a).not.toEqual(c); // different pair, different slice
    expect(a).toHaveLength(10);
  });

  it("spreads the rotation across the whole pool, not just the head", () => {
    // A fixed slice is what left 82 of 123 sampled pages with a byte-identical list. Over many
    // pairs, every city in the pool has to show up somewhere.
    const pool = CONTINENT_CITIES.Asia;
    const seen = new Set<string>();
    for (let i = 0; i < 400; i++) {
      for (const [n] of ringPick(pool, 16, pairSeed(`a${i}`, `b${i}`))) seen.add(n);
    }
    expect(seen.size).toBe(pool.length);
  });

  it("returns the whole pool rather than throwing when it is shorter than the window", () => {
    expect(ringPick([1, 2, 3], 10, 7)).toEqual([1, 2, 3]);
    expect(ringPick([], 10, 7)).toEqual([]);
  });
});
