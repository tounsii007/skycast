// The letter bar over the beach, ski, country and city hubs. It was a hard-coded A–Z: on /ar/… every
// country fell into an unreachable "#" behind 26 greyed-out Latin letters, and in Latin languages an
// accented initial (de Österreich, fr États-Unis, tr İtalya, cs Čína) had no button (15.09.2026).
import { describe, expect, it } from "vitest";
import { indexBucket, indexLetters, sortBuckets } from "./letter-index";
import { localizedCountry } from "./place-i18n";
import { SEO_LANGS } from "./seo/i18n-seo";

// Every region code ICU names, minus the aggregates and pseudo-locales no list on the site shows.
//
// CQ joined that list on 08.10.2026, and the reason matters more than the entry: it is NOT a new
// country. CQ is an *exceptionally reserved* ISO 3166-1 code for Sark, reserved at the request of
// the United Kingdom and, in ISO's own words, not endorsed for general use — the same category as
// the EU already in this set. It reached CLDR through Emoji 16.0, which gave the island a flag, and
// from there into `Intl.DisplayNames`, which is what this list is generated from. So the test began
// failing without a line of this repo changing: ICU data drift, not a regression.
//
// It cannot reach any bar on the site either way. The country grids are fed by the place store
// (`allCountriesDetailed`), and Sark's places carry GG — the Bailiwick of Guernsey — not CQ. And
// CLDR has no name for it in ANY language: measured over all 273 codes ICU knows, CQ is the ONLY
// one with no native spelling in el, ru, uk, bg, ar, fa, ja or ko, so `localizedCountry` falls back
// to the English "Sark" and a Greek or Japanese bar has no letter for it.
const NOT_COUNTRIES = new Set(["EU", "EZ", "UN", "QO", "XA", "XB", "ZZ", "CQ"]);
const en = new Intl.DisplayNames(["en"], { type: "region" });
const CODES: string[] = [];
for (let a = 65; a <= 90; a++) {
  for (let b = 65; b <= 90; b++) {
    const cc = String.fromCharCode(a, b);
    let name: string | undefined;
    try {
      name = en.of(cc);
    } catch {
      name = undefined;
    }
    if (name && name !== cc && !NOT_COUNTRIES.has(cc)) CODES.push(cc);
  }
}

describe("letter index", () => {
  it("files every country under a letter of the bar, in every language that has one", () => {
    expect(CODES.length).toBeGreaterThan(240);
    const unreachable: string[] = [];
    for (const lang of ["en", ...SEO_LANGS]) {
      if (!indexLetters(lang)) continue;
      for (const cc of CODES) {
        const name = localizedCountry(cc, lang, en.of(cc));
        if (indexBucket(name, lang) === "#") {
          // Ob CLDR die Sprache ueberhaupt kennt, entscheidet, welcher Fix der richtige ist:
          // fehlt der Name, ist es Datendrift (reservierter Code -> NOT_COUNTRIES); ist er da und
          // faellt doch ins "#", fehlt dem Alphabet in letter-index.ts ein Buchstabe.
          let cldr: string | undefined;
          try {
            cldr = new Intl.DisplayNames([lang], { type: "region", fallback: "none" }).of(cc);
          } catch {
            cldr = undefined;
          }
          unreachable.push(`${lang} ${cc} ${name}${cldr ? "" : " [CLDR hat keinen Namen — reservierter Code? dann in NOT_COUNTRIES]"}`);
        }
      }
    }
    expect(unreachable).toEqual([]);
  });

  it.each([
    ["Österreich", "de", "O"],
    ["Österrike", "sv", "Ö"],
    ["Østrig", "da", "Ø"],
    ["États-Unis", "fr", "E"],
    ["Îles Salomon", "fr", "I"],
    ["İtalya", "tr", "İ"],
    ["Irak", "tr", "I"],
    ["Čína", "cs", "Č"],
    ["Ťažko", "sk", "T"],
    ["Țările de Jos", "ro", "Ț"],
    ["Ēģipte", "lv", "Ē"],
    ["Ypatingas", "lt", "I"],
    ["Ấn Độ", "vi", "Â"],
    ["Đức", "vi", "Đ"],
    ["Úc", "vi", "U"],
    ["Італія", "uk", "І"],
    ["Ёлка", "ru", "Е"],
    ["Άγιος Μαρίνος", "el", "Α"],
    ["أستراليا", "ar", "ا"],
    ["إيطاليا", "ar", "ا"],
    ["آيسلندا", "ar", "ا"],
    ["آلمان", "fa", "آ"],
    ["اتریش", "fa", "ا"],
    ["كويت", "fa", "ک"],
    ["日本", "ja", "ナ"],
    ["南極", "ja", "ナ"],
    ["南アフリカ", "ja", "マ"],
    ["ガーナ", "ja", "カ"],
    ["ヴァヌアツ", "ja", "ア"],
    ["パラオ", "ja", "ハ"],
    ["대한민국", "ko", "ㄷ"],
    ["까오슝", "ko", "ㄱ"],
    ["«Brasil»", "pt", "B"],
    ["", "de", "#"],
  ])("%s (%s) → %s", (name, lang, bucket) => {
    expect(indexBucket(name, lang)).toBe(bucket);
  });

  it("gives Chinese no bar at all", () => {
    expect(indexLetters("zh")).toBeNull();
    expect(indexBucket("中国", "zh")).toBe("#");
  });

  it("orders present letters by the language's alphabet, with # last", () => {
    expect(sortBuckets(["І", "#", "А", "Є"], "uk")).toEqual(["А", "Є", "І", "#"]);
    expect(sortBuckets(["ی", "آ", "پ", "ب"], "fa")).toEqual(["آ", "ب", "پ", "ی"]);
    expect(sortBuckets(["Ö", "A", "Å"], "sv")).toEqual(["A", "Å", "Ö"]);
  });

  it("never shows one letter twice", () => {
    for (const lang of ["en", ...SEO_LANGS]) {
      const letters = indexLetters(lang);
      if (letters) expect(new Set(letters).size, lang).toBe(letters.length);
    }
  });
});
