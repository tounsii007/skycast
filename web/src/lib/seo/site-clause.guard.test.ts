// The sentences that make a definition belong to ONE place, checked as a set.
//
// Each of these keys is a clause appended to a placeholder-free definition so that the paragraph
// answers its own question for the place the reader is on. They are written 34 times each, by
// hand, and inserted into the locale shards by script — which is exactly the shape of edit that
// goes wrong quietly:
//
//   • ENGLISH LEAKAGE. The completeness gate notices an English fallback. It cannot notice a
//     NEIGHBOURING language: deriving a block's language from the nearest `"xx": {` above the
//     insertion point once put English into lv/et and a neighbour's sentence into cs/sk/sl, and
//     every gate stayed green. Here a duplicate value is the signal, whatever language it is in.
//   • SILENT SKIPS. The anchor key can be the last entry in its block and end without a comma.
//     An inserter that does not add one skips the block — all 32 of them, in one run, silently.
//     A count below 34 is that failure.
//   • A CLAUSE THAT SAYS NOTHING. The whole point is a value from this place's data. A site
//     clause with no placeholder left in it is a second invariant sentence wearing the name of
//     the fix.
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

/** Clauses whose place-specificity is a GUARD rather than an interpolated value.
 *
 *  `nowcast.faqA3Fine` renders only where the model actually carries the 15-minute series, and
 *  says so; where it does not, the answer keeps the general wording. That splits the pool in two
 *  instead of making every page distinct — a weaker result than the others, honestly, and it is
 *  listed here rather than hidden so the next pass can see it is unfinished business, not an
 *  oversight. */
const GUARD_ONLY = new Set(["nowcast.faqA3Fine"]);

const SEO = resolve(__dirname);

function localeFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return localeFiles(p);
    return name.endsWith(".ts") && !name.includes(".test.") ? [p] : [];
  });
}

/** Every value written for `key`, across all locale shards, in file order.
 *
 *  TWO SPELLINGS. Most shards write `"key": "value"`. region-hub-faq-locales.ts writes the value
 *  as a template literal instead — and a version of this guard that knew only the first spelling
 *  counted 1 entry where 34 existed, then reported the other 33 as missing. A checker that cannot
 *  read half the corpus reports absence, which is the most convincing kind of wrong. */
function valuesOf(key: string, files: string[]): string[] {
  const quoted = `"${key}": "`;
  const templated = `"${key}": ` + "`";
  const out: string[] = [];
  for (const file of files) {
    for (const line of readFileSync(file, "utf8").split("\n")) {
      const t = line.trim().replace(/,$/, "");
      if (t.startsWith(templated)) {
        out.push(t.slice(templated.length).replace(/`$/, ""));
        continue;
      }
      if (!t.startsWith(quoted)) continue;
      try {
        out.push(JSON.parse(t.slice(key.length + 3)) as string);
      } catch {
        out.push(""); // an unparsable value fails the checks below, which is the right outcome
      }
    }
  }
  return out;
}

/** Keys ending in a site-clause suffix, discovered rather than listed — a clause added next month
 *  is covered without anyone remembering to come back here. */
function siteClauseKeys(files: string[]): string[] {
  const found = new Set<string>();
  for (const file of files) {
    for (const m of readFileSync(file, "utf8").matchAll(/"([a-z][\w.]*\.faq[A-Za-z0-9]*(?:Site|Sat|Fine|Cover))":\s*["`]/g)) {
      found.add(m[1]);
    }
  }
  return [...found].sort();
}

describe("site clauses", () => {
  const FILES = localeFiles(SEO);
  const KEYS = siteClauseKeys(FILES);

  it("finds the clauses it is supposed to police", () => {
    expect(FILES.length).toBeGreaterThan(20);
    expect(KEYS.length).toBeGreaterThanOrEqual(13);
  });

  it("ships each clause in all 34 languages, each one different, each one carrying its value", () => {
    const bad: string[] = [];
    for (const key of KEYS) {
      const values = valuesOf(key, FILES);
      if (values.length !== 34) bad.push(`${key}: ${values.length} entries, expected 34`);
      const distinct = new Set(values).size;
      if (distinct !== values.length) {
        bad.push(`${key}: ${values.length - distinct} duplicate value(s) — a block got a foreign sentence`);
      }
      if (!GUARD_ONLY.has(key)) {
        const flat = values.filter((v) => !v.includes("{")).length;
        if (flat) bad.push(`${key}: ${flat} value(s) with no placeholder left`);
      }
    }
    expect(bad).toEqual([]);
  });
});
