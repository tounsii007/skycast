import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { DS_VARS_EN, DS_VAR_LOCALES, dsVars } from "./dataset-variables";

// The vocabulary and its call sites have to stay in step in BOTH directions: a new term added
// to a view must land in the table (or it can never be translated, and nobody would notice),
// and a translated term whose English key was since reworded must not sit in the table
// silently doing nothing.

const ROOT = join(process.cwd(), "src");

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if ((p.endsWith(".ts") || p.endsWith(".tsx")) && !p.includes(".test.")) out.push(p);
  }
  return out;
}

/** Every string literal inside a `dsVars(lang, [...])` argument, with the file it came from. */
function usedTerms(): Array<{ term: string; file: string }> {
  const out: Array<{ term: string; file: string }> = [];
  for (const file of walk(ROOT)) {
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/dsVars\(\s*\w+\s*,\s*\[([^\]]*)\]/g)) {
      for (const t of m[1].matchAll(/"([^"]+)"/g)) {
        out.push({ term: t[1], file: relative(ROOT, file).split(sep).join("/") });
      }
    }
  }
  return out;
}

describe("Dataset measurement vocabulary", () => {
  const used = usedTerms();
  const known = new Set(DS_VARS_EN);

  it("finds the call sites at all", () => {
    expect(used.length).toBeGreaterThan(100);
  });

  it("every term a view passes is in the vocabulary", () => {
    const strays = used.filter((u) => !known.has(u.term)).map((u) => `${u.file}: ${u.term}`);
    expect(strays, `terms missing from DS_VARS_EN: ${strays.join(" | ")}`).toEqual([]);
  });

  it("the vocabulary has no dead entries", () => {
    const live = new Set(used.map((u) => u.term));
    const dead = DS_VARS_EN.filter((t) => !live.has(t));
    expect(dead, `terms in DS_VARS_EN nothing passes: ${dead.join(" | ")}`).toEqual([]);
  });

  it("no translation is keyed on a term that no longer exists", () => {
    const stale: string[] = [];
    for (const [lang, table] of Object.entries(DS_VAR_LOCALES)) {
      for (const key of Object.keys(table)) if (!known.has(key)) stale.push(`${lang}: ${key}`);
    }
    expect(stale, `translations keyed on unknown terms: ${stale.join(" | ")}`).toEqual([]);
  });

  it("falls through to English for an unknown language and an unknown term", () => {
    expect(dsVars("xx", ["Air temperature (°C)"])).toEqual(["Air temperature (°C)"]);
    expect(dsVars("de", ["Not a real term"])).toEqual(["Not a real term"]);
  });
});
