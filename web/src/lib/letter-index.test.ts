// The letter bar over the beach, ski, country and city hubs. It was a hard-coded A–Z: on /ar/… every
// country fell into an unreachable "#" behind 26 greyed-out Latin letters, and in Latin languages an
// accented initial (de Österreich, fr États-Unis, tr İtalya, cs Čína) had no button (15.09.2026).
import { describe, expect, it } from "vitest";
import { indexBucket, indexLetters, sortBuckets } from "./letter-index";
import { localizedCountry } from "./place-i18n";
import { SEO_LANGS } from "./seo/i18n-seo";

// Every region code ICU names, minus the aggregates and pseudo-locales no list on the site shows.
const NOT_COUNTRIES = new Set(["EU", "EZ", "UN", "QO", "XA", "XB", "ZZ"]);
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
        if (indexBucket(name, lang) === "#") unreachable.push(`${lang} ${cc} ${name}`);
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
