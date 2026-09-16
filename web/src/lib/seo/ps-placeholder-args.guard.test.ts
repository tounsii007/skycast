// A page-string with a {placeholder}, looked up WITHOUT the values to fill it, ships the braces.
//
// Found live on 17.09.2026: every /weather-records/<country> page asked "How are the weather
// extremes in {country} measured?" — in the visible FAQ and in the FAQPage JSON-LD, all 34
// languages. faq-entity.guard pinned that the STRING names the country; nothing pinned that the
// CALL passes it (`p("records.faq.measuredQ")`, while the answer next to it got `{ country }`).
//
// This walks the source for `p("key")` and `ps(lang, "key")` calls with no second argument and
// resolves each key through ps("en"): a key that exists and still holds a {placeholder} is a call
// that forgot its values. Keys ps() does not know (a local `p` over another dictionary) resolve to
// themselves and are skipped.
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { ps } from "./i18n-seo-pages";

const SRC = resolve(__dirname, "../..");

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name !== "node_modules" && !name.startsWith(".")) walk(full, out);
    } else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name)) {
      out.push(full);
    }
  }
  return out;
}

/** `p("key")` or `ps(anything, "key")` — closed right after the key, i.e. without values. */
const CALL = /\bp\(\s*"([\w.-]+)"\s*\)|\bps\(\s*[\w.]+\s*,\s*"([\w.-]+)"\s*\)/g;

describe("page strings with placeholders get their values", () => {
  it("no p()/ps() call looks up a {placeholder} string without values", () => {
    const misses: string[] = [];
    for (const file of walk(SRC)) {
      const text = readFileSync(file, "utf8");
      for (const m of text.matchAll(CALL)) {
        const key = m[1] ?? m[2];
        const en = ps("en", key);
        if (en === key) continue;
        const hole = en.match(/\{[a-zA-Z]\w*\}/);
        if (!hole) continue;
        const line = text.slice(0, m.index).split("\n").length;
        misses.push(`${relative(SRC, file)}:${line} ${key} leaves ${hole[0]}`);
      }
    }
    expect(misses, misses.join("\n")).toEqual([]);
  });

  // The guard must be able to fail: the call as it stood before the fix.
  it("recognises the original miss", () => {
    const sample = `{ q: p("records.faq.measuredQ"), a: p("records.faq.measuredA", { country }) }`;
    const keys = [...sample.matchAll(CALL)].map((m) => m[1] ?? m[2]);
    expect(keys).toEqual(["records.faq.measuredQ"]);
    expect(ps("en", "records.faq.measuredQ")).toMatch(/\{country\}/);
  });
});
