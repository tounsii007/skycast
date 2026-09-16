import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { SOLAR_PS_LOCALES } from "./solar-locales";
import { SEO_LANGS } from "./i18n-seo";
import { ps } from "./i18n-seo-pages";

// Guard the /solar-weather page copy. SolarWeather.tsx asks ps() for every word it shows, and ps()
// falls back to English without a sound — so a key that one language lacks renders an English tile
// label on that language's page, and a label written as a string literal renders English on all 34.
// Both happened: "Performance ratio" sat as a literal in the modelled-array row until v1.26.75
// (found on /ar/solar-weather/germany/berlin, 15.09.2026).
//
// German lives inline in i18n-seo-pages.ts; every other SEO language has its block in
// solar-locales.ts, which is why that file must cover exactly SEO_LANGS without "de".

const COMPONENT = readFileSync(resolve(__dirname, "../../components/seo/SolarWeather.tsx"), "utf8");

/** Every literal "solar.…" key in the page — passed to ps() directly, through a ternary
 *  (orientation.south/north) or from a tile list ({ key: "solar.dni" }). */
const USED = [...new Set([...COMPONENT.matchAll(/"(solar\.[A-Za-z0-9.]+)"/g)].map((m) => m[1]))].sort();

const placeholders = (s: string): string[] => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort();

describe("solar-weather page copy", () => {
  it("reads the component it claims to guard", () => {
    // 59 literal keys at the time of writing; a scan that stops matching must not pass as "all fine".
    expect(USED.length).toBeGreaterThan(50);
    expect(USED).toContain("solar.performanceRatio");
  });

  it("has a block for every SEO language except German, which is inline", () => {
    expect(Object.keys(SOLAR_PS_LOCALES).sort()).toEqual(SEO_LANGS.filter((l) => l !== "de").sort());
  });

  it("defines every key the page renders in English and German", () => {
    for (const k of USED) {
      expect(ps("en", k), `en / ${k}`).not.toBe(k);
      expect(ps("de", k), `de / ${k}`).not.toBe(k);
    }
  });

  it("gives every other language its own string for every key the page renders", () => {
    for (const [lang, dict] of Object.entries(SOLAR_PS_LOCALES)) {
      const missing = USED.filter((k) => !(k in dict));
      expect(missing, lang).toEqual([]);
    }
  });

  // A SUBSET, not the same set: fi and is open solar.faqA3Sat with "Täällä" / "Hér" (here) instead
  // of {city}, because the bare name after a locative would have to be declined. Dropping a slot
  // can be a translation decision; a slot English never fills renders as raw "{…}" on the page.
  it("uses no placeholder that the English copy does not fill", () => {
    for (const k of USED) {
      const known = placeholders(ps("en", k));
      const extra = (s: string) => placeholders(s).filter((p) => !known.includes(p));
      expect(extra(ps("de", k)), `de / ${k}`).toEqual([]);
      for (const [lang, dict] of Object.entries(SOLAR_PS_LOCALES)) {
        if (k in dict) expect(extra(dict[k]), `${lang} / ${k}`).toEqual([]);
      }
    }
  });

  // The French solar.faqA3Sat had two backslashes before u00a0 in source until v1.26.75, so its value
  // held a real backslash and /fr/solar-weather showed the escape as text — in the FAQ and in the
  // FAQPage JSON-LD. typography.guard.test.ts unescapes the source before it looks and cannot see it.
  it("carries no literal backslash in any value", () => {
    const backslash = String.fromCharCode(92);
    const bad: string[] = [];
    for (const k of USED) for (const lang of ["en", "de"] as const) if (ps(lang, k).includes(backslash)) bad.push(`${lang} / ${k}`);
    for (const [lang, dict] of Object.entries(SOLAR_PS_LOCALES)) {
      for (const [k, v] of Object.entries(dict)) if (v.includes(backslash)) bad.push(`${lang} / ${k}`);
    }
    expect(bad).toEqual([]);
  });

  it("passes no literal text as a tile label", () => {
    expect(COMPONENT).toMatch(/<Tile\s/);
    expect(COMPONENT.match(/<Tile\s[^>]*?\blabel=["'`]/g) ?? []).toEqual([]);
  });
});
