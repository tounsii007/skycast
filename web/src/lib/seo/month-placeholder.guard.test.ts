// A month name dropped into a sentence is a grammar bug in thirteen of the 34 languages.
//
// `Intl.DateTimeFormat(tag, { month: "long" })` answers the NOMINATIVE — "styczeń", "tammikuu",
// "Ιανουάριος". Czech, Slovak, Slovene, Croatian, Polish, Russian, Ukrainian, Lithuanian,
// Latvian, Finnish, Estonian, Hungarian and Greek all inflect a month after a preposition, so
// "w {month}" ships "w styczeń" where the language wants "w styczniu". The fix is never a case
// table — it is sentence construction: those languages get the month as a LABEL or a predicative
// ("the fullest month is X"), never governed by a preposition.
//
// compare-climate-facts.test.ts pins this for the comparison fact engine's own table. This file
// pins it for the WHOLE secondary-page locale surface, because the trap is not specific to that
// engine — every new sentence that names a month walks into it. It resolves through `ps()` rather
// than reading the locale files as text: deriving a block's language from the nearest `"xx": {`
// above it is how English once landed in the Latvian and Estonian blocks.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { TRANSLATION_LANGS } from "./i18n-seo";
import { ps } from "./i18n-seo-pages";

/** Languages whose month names change form after a preposition. */
const INFLECTS = ["cs", "sk", "sl", "hr", "pl", "ru", "uk", "lt", "lv", "fi", "et", "hu", "el"] as const;

/** Lower-case prepositions in those languages that govern a case — plus the Latin-script "i"/"í"
 *  ("and"/"in"), which are the short ones easiest to write by accident. */
const PREPOSITIONS = ["w", "v", "u", "na", "в", "у", "през", "σε", "στο", "στον", "στη", "στην", "i", "í"];

/** One preposition, whitespace, then any placeholder whose name ends in "month" — {month},
 *  {highMonth}, {lowMonth}, {peakMonth} — whatever the sentence author called it. The leading
 *  non-letter class is what keeps "i" from matching the tail of a word. */
const GOVERNED_MONTH = new RegExp(`(?:^|[^\\p{L}])(${PREPOSITIONS.join("|")})\\s+\\{[A-Za-z]*[Mm]onth\\}`, "u");

/** Every key the English master table defines. The shards translate this key set; a key missing
 *  from a shard falls back to English in `ps()`, which is safe to scan under any language. */
function allKeys(): string[] {
  const src = readFileSync(resolve(__dirname, "i18n-seo-pages.ts"), "utf8");
  const start = src.indexOf("const EN: Record<string, string> = {");
  const end = src.indexOf("\n};", start);
  return [...src.slice(start, end).matchAll(/^\s*"([A-Za-z0-9_.-]+)"\s*:/gim)].map((m) => m[1]);
}

describe("month placeholders", () => {
  const KEYS = allKeys();

  it("finds the keys it is supposed to police", () => {
    expect(KEYS.length).toBeGreaterThan(500);
  });

  it("never lets a preposition govern a month name in a language that inflects it", () => {
    const bad: string[] = [];
    for (const lang of INFLECTS) {
      if (!(TRANSLATION_LANGS as readonly string[]).includes(lang)) continue;
      for (const key of KEYS) {
        const tpl = ps(lang as Parameters<typeof ps>[0], key);
        if (!tpl.includes("onth}")) continue;
        if (GOVERNED_MONTH.test(tpl)) bad.push(`${lang}.${key}: ${tpl}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("still sees a month placeholder when one is there", () => {
    // The sweep is worthless if the key list quietly contains nothing that names a month.
    expect(KEYS.filter((k) => ps("en", k).includes("onth}")).length).toBeGreaterThan(0);
  });

  it("fires on a governed month and stays quiet on a predicative one", () => {
    // A guard nobody has watched fail is a guard nobody knows works.
    expect(GOVERNED_MONTH.test("Najwyższy stan w {month}.")).toBe(true);
    expect(GOVERNED_MONTH.test("Здесь в {highMonth} река полноводна.")).toBe(true);
    expect(GOVERNED_MONTH.test("Zde je nejvodnatější měsíc {highMonth}.")).toBe(false);
    expect(GOVERNED_MONTH.test("Here the fullest month is {highMonth}.")).toBe(false);
    // "i" must not match the tail of a word — "Tammi {lowMonth}" carries no preposition.
    expect(GOVERNED_MONTH.test("Tammi {lowMonth}.")).toBe(false);
  });
});
