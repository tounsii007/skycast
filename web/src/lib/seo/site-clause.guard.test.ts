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

/** A key that names a site clause, anchored. NOT the `g` form used for discovery below: a global
 *  regex carries `lastIndex` between `.test()` calls and would skip every other key. */
const CLAUSE_KEY = /^[a-z][\w.]*\.faq[A-Za-z0-9]*(?:Site|Sat|Fine|Cover)$/;

/** The key list AND every key's values, from ONE pass over the corpus.
 *
 *  TWO SPELLINGS. Most shards write `"key": "value"`. region-hub-faq-locales.ts writes the value
 *  as a template literal instead — and a version of this guard that knew only the first spelling
 *  counted 1 entry where 34 existed, then reported the other 33 as missing. A checker that cannot
 *  read half the corpus reports absence, which is the most convincing kind of wrong.
 *
 *  WHY ONE PASS. The first version read the whole locale corpus once PER KEY: `valuesOf` reopened
 *  and re-split every shard for each clause it checked, so thirteen clauses meant fourteen full
 *  reads. That is why this file passed in 12 s alone and TIMED OUT at 20 s inside a full-suite
 *  run — a red test that reads as a broken guard when nothing is broken. It is also quadratic in
 *  the one direction this codebase grows: every new fact engine adds BOTH a locale shard and a
 *  batch of clauses, so files × keys climbs on both axes at once. Bucketing by key while reading
 *  each file once makes it linear.
 *
 *  Discovery still scans the WHOLE file rather than only the value lines this parses. That is
 *  deliberate: a key whose value line is malformed is then still discovered, and reported as
 *  missing entries. Deriving the key list from the lines that parsed successfully would hide
 *  exactly the defect the count check exists to catch. */
function collectClauses(files: string[]): { keys: string[]; values: Map<string, string[]> } {
  const found = new Set<string>();
  const values = new Map<string, string[]>();
  const push = (key: string, value: string) => {
    const row = values.get(key);
    if (row) row.push(value);
    else values.set(key, [value]);
  };

  for (const file of files) {
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/"([a-z][\w.]*\.faq[A-Za-z0-9]*(?:Site|Sat|Fine|Cover))":\s*["`]/g)) {
      found.add(m[1]);
    }
    for (const line of src.split("\n")) {
      const t = line.trim().replace(/,$/, "");
      if (!t.startsWith('"')) continue;
      const i = t.indexOf('": ');
      if (i < 0) continue;
      const key = t.slice(1, i);
      if (!CLAUSE_KEY.test(key)) continue;
      const rest = t.slice(i + 3);
      if (rest.startsWith("`")) {
        push(key, rest.slice(1).replace(/`$/, ""));
      } else if (rest.startsWith('"')) {
        try {
          push(key, JSON.parse(rest) as string);
        } catch {
          push(key, ""); // an unparsable value fails the checks below, which is the right outcome
        }
      }
    }
  }
  // A key found by discovery but carrying no parsable value line must still reach the count check.
  for (const key of found) if (!values.has(key)) values.set(key, []);
  return { keys: [...found].sort(), values };
}

describe("site clauses", () => {
  const FILES = localeFiles(SEO);
  const { keys: KEYS, values: VALUES } = collectClauses(FILES);

  it("finds the clauses it is supposed to police", () => {
    expect(FILES.length).toBeGreaterThan(20);
    expect(KEYS.length).toBeGreaterThanOrEqual(13);
  });

  it("ships each clause in all 34 languages, each one different, each one carrying its value", () => {
    const bad: string[] = [];
    for (const key of KEYS) {
      const values = VALUES.get(key) ?? [];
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
