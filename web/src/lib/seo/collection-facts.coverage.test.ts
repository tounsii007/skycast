// Waechter fuer die Vorlagen der Sammel-Hubs (collection-facts-locales.ts).
//
// Vier Klassen, die diese Kampagne selbst produziert hat und die kein Leser zuverlaessig
// findet — deshalb stehen sie hier und nicht in einer Checkliste:
//
//  1. FEHLENDE SPRACHE. Eine Tabelle ohne Eintrag faellt still auf Englisch zurueck; auf
//     /ja/beach-weather/country/spain stuende dann ein englischer Absatz mitten im Japanischen.
//  2. FEHLENDER SCHLUESSEL. Faellt ein einzelner Fakt in einer Sprache aus, verschwindet der
//     Satz wortlos — die Seite wird kuerzer, ohne dass irgendetwas rot wird.
//  3. VERLORENER PLATZHALTER. Eine Vorlage, die `{warmT}` beim Uebersetzen verliert, rendert
//     einen Satz ohne die Zahl, um derentwillen er existiert.
//  4. FREMDE SCHRIFT. Beim Schreiben der 34 Tabellen ist mir ein koreanisches Zeichen
//     mitten in den chinesischen Satz geraten („这份名单북从…"). Genau dieselbe Klasse fand die
//     Gegenlesung am 18.09. im Estnischen („torми-"). Ein Skript findet das in Sekunden,
//     ein Leser erst beim dritten Lesen.
import { describe, it, expect } from "vitest";
import { COLLECTION_FACT_TEMPLATES } from "./collection-facts-locales";
import { SEO_LANGS } from "./i18n-seo";

const EN = COLLECTION_FACT_TEMPLATES.en;
const KEYS = Object.keys(EN);
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

/** Schriftbereiche, die in der jeweiligen Sprache NICHTS zu suchen haben. Bewusst grob: es
 *  geht um „kyrillisch mitten im Estnischen", nicht um Feinheiten. */
const SCRIPT = {
  cyrillic: /[Ѐ-ӿ]/u,
  greek: /[Ͱ-Ͽ]/u,
  arabic: /[؀-ۿ]/u,
  hangul: /[가-힯ᄀ-ᇿ]/u,
  kana: /[぀-ヿ]/u,
};
const CYRILLIC_LANGS = new Set(["ru", "uk", "bg"]);
const GREEK_LANGS = new Set(["el"]);
const ARABIC_LANGS = new Set(["ar", "fa"]);

describe("collection fact templates", () => {
  it("carries every SEO language", () => {
    const missing = SEO_LANGS.filter((l) => !COLLECTION_FACT_TEMPLATES[l]);
    expect(missing, `languages falling back to English: ${missing.join(", ")}`).toEqual([]);
  });

  it("carries every key in every language", () => {
    const gaps: string[] = [];
    for (const lang of SEO_LANGS) {
      const dict = COLLECTION_FACT_TEMPLATES[lang];
      if (!dict) continue;
      for (const k of KEYS) if (!dict[k]) gaps.push(`${lang}.${k}`);
    }
    expect(gaps, `missing templates: ${gaps.slice(0, 12).join(", ")}`).toEqual([]);
  });

  it("keeps every placeholder of the English source", () => {
    const broken: string[] = [];
    for (const lang of SEO_LANGS) {
      const dict = COLLECTION_FACT_TEMPLATES[lang];
      if (!dict) continue;
      for (const k of KEYS) {
        if (!dict[k]) continue;
        const want = placeholders(EN[k]).join(",");
        const got = placeholders(dict[k]).join(",");
        if (want !== got) broken.push(`${lang}.${k}: [${got}] statt [${want}]`);
      }
    }
    expect(broken, broken.slice(0, 10).join(" | ")).toEqual([]);
  });

  it("never mixes a foreign script into a language", () => {
    const hits: string[] = [];
    for (const lang of SEO_LANGS) {
      const dict = COLLECTION_FACT_TEMPLATES[lang];
      if (!dict) continue;
      for (const [k, v] of Object.entries(dict)) {
        // Ortsnamen kommen NICHT aus dieser Tabelle — hier steht nur Verbindungsprosa, also
        // darf jede fremde Schrift als Fehler gelten.
        if (SCRIPT.cyrillic.test(v) && !CYRILLIC_LANGS.has(lang)) hits.push(`${lang}.${k}: kyrillisch`);
        if (SCRIPT.greek.test(v) && !GREEK_LANGS.has(lang)) hits.push(`${lang}.${k}: griechisch`);
        if (SCRIPT.arabic.test(v) && !ARABIC_LANGS.has(lang)) hits.push(`${lang}.${k}: arabisch`);
        if (SCRIPT.hangul.test(v) && lang !== "ko") hits.push(`${lang}.${k}: hangul`);
        if (SCRIPT.kana.test(v) && lang !== "ja") hits.push(`${lang}.${k}: kana`);
      }
    }
    expect(hits, hits.slice(0, 10).join(" | ")).toEqual([]);
  });

  it("offers at least two phrasings for the sentences that fire on every page", () => {
    // Zaehlsatz und Nord-Sued-Spanne stehen auf praktisch jeder Sammel-Seite. Haetten sie nur
    // EINE Fassung, laesen sich zweihundert Laender-Hubs wieder gleich an — genau der Befund,
    // der diese Kampagne ausgeloest hat.
    const always = ["spanNS", "beach.count", "ski.count", "mountain.count", "surf.count", "city.count"];
    const thin: string[] = [];
    for (const lang of ["en", ...SEO_LANGS]) {
      const dict = COLLECTION_FACT_TEMPLATES[lang];
      if (!dict) continue;
      for (const k of always) {
        const forms = [dict[k], dict[`${k}.2`], dict[`${k}.3`]].filter(Boolean).length;
        if (forms < 2) thin.push(`${lang}.${k}: ${forms}`);
      }
    }
    expect(thin, thin.slice(0, 10).join(" | ")).toEqual([]);
  });
});
