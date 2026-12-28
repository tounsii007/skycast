// Every curated holiday island must have a name in the nine SEO languages that render in a
// NON-LATIN script. There, an untranslated name is not a loanword — it is Latin letters standing
// in the middle of Cyrillic, Greek, Arabic, Persian or CJK copy, on the page's own H1, in its
// destination strip, in its OG card and in its JSON-LD.
//
// MEASURED 04.10.2026 over all 42 islands × 33 languages. Sardinia came back localized in 29 of
// them, Corsica in 29, Crete in 32 — and SICILY in two. The German destination strip read
// "Teneriffa, Mallorca, Ibiza, Gran Canaria, Lanzarote, Fuerteventura, Sardinien, Sicily,
// Korsika, Madeira": one English word among nine localized ones. Bali and Mallorca had the same
// hole in the seven non-Latin scripts. Twenty-one island × language pairs in all, and every
// missing form already existed in this repository — in a table the destination lookup does not
// read. See the block at the foot of lib/place-dest-exonyms.ts.
import { describe, expect, it } from "vitest";
import { localizedDestinationName } from "./destination-name";
import { ISLANDS } from "./travel-destinations";

/** The SEO languages whose script is not Latin. A Latin name inside one of these is always a bug. */
const NON_LATIN = ["zh", "ja", "ko", "ar", "fa", "el", "ru", "uk", "bg"] as const;

/** Latin letters, anywhere in the string. */
const hasLatin = (s: string) => /[A-Za-z]/.test(s);

describe("curated holiday islands read natively in the non-Latin scripts", () => {
  // Not running empty: if the list ever stops being exported or comes back short, the sweep below
  // would pass by checking nothing.
  it("the island list is there and is the full one", () => {
    expect(ISLANDS.length).toBeGreaterThanOrEqual(40);
    expect(ISLANDS.map((i) => i.slug)).toContain("sicily");
  });

  it.each(NON_LATIN)("%s", (lang) => {
    const latin = ISLANDS.map((i) => ({ slug: i.slug, got: localizedDestinationName(i.en, i.cc, lang, i.slug) }))
      .filter((r) => hasLatin(r.got))
      .map((r) => `${r.slug} → ${r.got}`);
    expect(latin, `${lang}: Latin script inside a non-Latin page`).toEqual([]);
  });

  // The three that were missing, named so a regression says which one came back.
  it.each([
    ["sicily", "Sicily", "IT"],
    ["bali", "Bali", "ID"],
    ["mallorca", "Mallorca", "ES"],
  ])("%s is localized in every SEO language that has a word for it", (slug, en, cc) => {
    for (const lang of NON_LATIN) {
      expect(localizedDestinationName(en, cc, lang, slug), `${slug}/${lang}`).not.toBe(en);
    }
  });

  // Sicily is the one with a full Latin-script row too — it is the example the header of
  // beach-names-l10n.ts cites, and for months the example was there and the row was not.
  it("Sicily reads Sizilien, Sicile, Sicilia … and not Sicily", () => {
    for (const [lang, want] of [["de", "Sizilien"], ["fr", "Sicile"], ["es", "Sicilia"], ["pl", "Sycylia"], ["tr", "Sicilya"]] as const) {
      expect(localizedDestinationName("Sicily", "IT", lang, "sicily"), lang).toBe(want);
    }
  });
});
