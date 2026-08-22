import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// "a {p}% chance" renders "a 8% chance", "a 80% chance", "a 18% chance" — all wrong. The English
// indefinite article follows the SOUND of the next word, and eight, eighty, eighteen and eleven
// all open with a vowel. Measured live on 22.08.2026: every /solar-weather page said "at a 80%
// performance ratio", and /outdoor-weather pages said "a 8 % chance of rain".
//
// The cure is not a runtime a/an helper but a rewording: put the article in front of the NOUN
// ("a spread of {swing} hours", "a performance ratio of {pr}", "the chance of rain is {p} %"),
// which is correct for every value and needs no logic. This test keeps the construct from
// coming back — including in the templates this repo generates itself.
const ROOT = join(__dirname, "..");

/** Interpolated slots that always carry a number. */
const NUMERIC =
  /^(p|prob|pr|n|count|days|hours|temp|min|max|hum|cloud|uv|aqi|pct|percent|num|total|wet|mm|gust|score|swing|maxDay|minDay|maxElev|eqElev|amount|value|spread|range)$/;

/** An article, then a numeric slot, then a unit — the shape that renders wrong. */
const ARTICLE_THEN_NUMBER = /\b(an?) \{(\w+)\}\s*(?:%|-hour|-day|-minute|°)/g;

/** Words that mark a line as English prose rather than another language's dictionary entry —
 *  "a" is a real word in Italian, Slovenian, Croatian and Portuguese, so the sweep would drown
 *  in false positives without this. */
const ENGLISH =
  /\b(the|of|and|with|is|are|chance|hour|day|rain|swing|spread|ratio|assume|expect|about|around|today|year)\b/i;
const NON_ENGLISH_LETTERS = /[À-ÿčćšžđığşĞİŞÇÖÜ]/;

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...sourceFiles(p));
    else if (/\.tsx?$/.test(e.name) && !/\.test\./.test(e.name)) out.push(p);
  }
  return out;
}

describe("English prose never puts an indefinite article in front of a number", () => {
  it("finds a plausible number of source files to sweep", () => {
    expect(sourceFiles(ROOT).length, "src tree moved?").toBeGreaterThan(200);
  });

  it("no English string reads \"a {number}%\"", () => {
    const offenders: string[] = [];
    for (const file of sourceFiles(ROOT)) {
      readFileSync(file, "utf8").split(/\r?\n/).forEach((line, i) => {
        if (!ENGLISH.test(line) || NON_ENGLISH_LETTERS.test(line)) return;
        for (const m of line.matchAll(ARTICLE_THEN_NUMBER)) {
          if (!NUMERIC.test(m[2])) continue;
          offenders.push(`${file.split(/[\\/]/).slice(-2).join("/")}:${i + 1}  "${m[0].trim()}"`);
        }
      });
    }
    expect(offenders.slice(0, 10)).toEqual([]);
  });

  it("still recognises the shape it is meant to catch", () => {
    // A guard on the guard: if the regex ever stops matching, the sweep above passes on nothing.
    const sample = 'x: "There is a {p} % chance of rain and a {swing}-hour spread."';
    const found = [...sample.matchAll(ARTICLE_THEN_NUMBER)].map((m) => m[2]);
    expect(found).toEqual(["p", "swing"]);
  });
});
