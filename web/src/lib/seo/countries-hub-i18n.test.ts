import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { COUNTRIES_HUB_L10N, countriesHubStrings } from "./countries-hub-i18n";
import { SEO_LANGS } from "./i18n-seo";

// The countries hub served an English <title> on every /<lang>/ URL because there was no localized
// twin and no localized copy. countries-hub-i18n now carries title/description/heading + the four
// FAQ entries in all 33 languages; these gates keep that complete and factually intact, because a
// missing language silently falls back to English under a hreflang that claims otherwise.

const CJK = new Set(["ja", "zh", "ko"]);
const scale = (lang: string, n: number) => (CJK.has(lang) ? Math.round(n * 0.4) : n);

// Digits can be Arabic-Indic (ar) or Persian (fa) — normalise before checking the facts.
const asciiDigits = (s: string) =>
  s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

describe("the countries hub speaks every SEO language", () => {
  it.each([...SEO_LANGS])("%s has a title, description, heading and four FAQ entries", (lang) => {
    const s = COUNTRIES_HUB_L10N[lang];
    expect(s, lang).toBeDefined();
    expect(s.metaTitle.length, `${lang} title`).toBeGreaterThan(scale(lang, 14));
    expect(s.metaDesc.length, `${lang} desc`).toBeGreaterThan(scale(lang, 70));
    expect(s.heading.length, `${lang} heading`).toBeGreaterThan(3);
    expect(s.faq.length, `${lang} faq count`).toBe(4);
    for (const { q, a } of s.faq) {
      expect(q.length, `${lang} q`).toBeGreaterThan(scale(lang, 10));
      expect(a.length, `${lang} a`).toBeGreaterThan(scale(lang, 60));
    }
  });

  it.each([...SEO_LANGS])("%s is real copy, not the English text", (lang) => {
    expect(countriesHubStrings(lang).metaTitle).not.toBe(countriesHubStrings("en").metaTitle);
    expect(countriesHubStrings(lang).heading).not.toBe(countriesHubStrings("en").heading);
    expect(countriesHubStrings(lang).faq[0].a).not.toBe(countriesHubStrings("en").faq[0].a);
  });

  it.each([...SEO_LANGS])("%s keeps the load-bearing facts (~200, 16-day, both data sources)", (lang) => {
    const s = COUNTRIES_HUB_L10N[lang];
    const all = asciiDigits([s.metaTitle, s.metaDesc, s.heading, ...s.faq.flatMap((f) => [f.q, f.a])].join(" "));
    expect(all, `${lang} ~200`).toMatch(/200|二百/);
    expect(all, `${lang} 16-day`).toMatch(/16/);
    expect(all, `${lang} Open-Meteo`).toContain("Open-Meteo");
    expect(all, `${lang} MET Norway`).toContain("MET Norway");
  });

  it("falls back to English for an unknown language", () => {
    expect(countriesHubStrings("xx").heading).toBe(countriesHubStrings("en").heading);
  });

  it("titles leave room for the brand suffix inside Google's window", () => {
    for (const lang of SEO_LANGS) {
      // " — Weathervio" is 13 chars; ~60 is the truncation point. CJK is measured in characters,
      // which map to wider glyphs, so allow them less headroom.
      const limit = CJK.has(lang) ? 30 : 47;
      expect(countriesHubStrings(lang).metaTitle.length, lang).toBeLessThanOrEqual(limit);
    }
  });
});

describe("Latin-script languages carry no look-alike Cyrillic/Greek characters", () => {
  const LATIN = ["de", "es", "fr", "it", "pt", "nl", "pl", "cs", "sk", "sl", "hr", "ro", "sv", "da", "nb", "fi", "et", "lv", "lt", "hu", "is", "tr", "ca", "vi"];
  const CYR_GR = /[Ѐ-ӿͰ-Ͽ]/;
  it.each(LATIN)("%s", (lang) => {
    const s = COUNTRIES_HUB_L10N[lang];
    const all = [s.metaTitle, s.metaDesc, s.heading, ...s.faq.flatMap((f) => [f.q, f.a])].join(" ");
    expect(CYR_GR.test(all), `${lang} has a Cyrillic/Greek look-alike`).toBe(false);
  });
});

describe("the countries hub has a localized twin wired into the proxy", () => {
  const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");
  it("the twin exists and uses the localized metadata + explorer lang prop", () => {
    const twin = read("src/app/(intl)/[lang]/weather-countries/page.tsx");
    expect(twin).toMatch(/countriesHubMetadata\(lang\)/);
    expect(twin).toMatch(/<CountriesExplorer[^>]*lang=\{seed\}/);
    expect(read("src/components/seo/CountriesExplorer.tsx")).toMatch(/lang \? tRoute : loc\.t/);
    expect(read("src/proxy.ts")).toMatch(/"weather-countries",/);
  });
});
