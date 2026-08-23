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

  // Partial coverage is SAFE (English shows through) but it is not INVISIBLE: a language that
  // stops at term 80 would silently ship 29 English terms inside otherwise native markup, which
  // is the exact defect this whole campaign has been closing. So a language that is present at
  // all must be complete.
  it("every language present covers the whole vocabulary", () => {
    const gaps: string[] = [];
    for (const [lang, table] of Object.entries(DS_VAR_LOCALES)) {
      const missing = DS_VARS_EN.filter((t) => !table[t]);
      if (missing.length) gaps.push(`${lang} is missing ${missing.length}: ${missing.slice(0, 4).join(" | ")}`);
    }
    expect(gaps, gaps.join(" ;; ")).toEqual([]);
  });

  // Terms that are the SAME string in every language on purpose: an acronym, a stability index
  // that is a proper noun in meteorology, and a slash-joined token list. Everything else that
  // comes back byte-identical to its English key is a translator who skipped a row.
  const IDENTICAL_BY_DESIGN = new Set(["CAPE (J/kg)", "Lifted index", "Ensemble min/median/max"]);

  // Per-language coincidences: the correct translation happens to BE the English string. Listed
  // one by one rather than exempted globally, so the same term staying English in a language
  // where it should not is still a failure.
  const SAME_WORD_IN = new Set(["fr: Ozone O₃ (µg/m³)", "cs: UV index", "sk: UV index"]);

  it("no translation is a copy of its English key", () => {
    const echoes: string[] = [];
    for (const [lang, table] of Object.entries(DS_VAR_LOCALES)) {
      for (const [en, loc] of Object.entries(table)) {
        if (IDENTICAL_BY_DESIGN.has(en) || SAME_WORD_IN.has(`${lang}: ${en}`)) continue;
        // A units-only term may legitimately match; one with a translatable word may not.
        const words = en.replace(/\(.*?\)/g, "");
        if (loc === en && /[A-Za-z]{4,}/.test(words)) echoes.push(`${lang}: ${en}`);
      }
    }
    expect(echoes, `untranslated entries: ${echoes.join(" | ")}`).toEqual([]);
  });

  // Cyrillic and Latin share letter SHAPES (о/o, а/a, е/e, с/c, д…), so a stray character from
  // the wrong script is invisible on the page and only shows up as a word no search engine can
  // match. Writing sl and ru in the same sitting is exactly how one gets into the other — it
  // happened twice in this file's first draft.
  const CYRILLIC_SCRIPT = new Set(["ru", "uk", "bg"]);

  it("no Latin-script language contains Cyrillic, and no Cyrillic one is written in Latin words", () => {
    const mixed: string[] = [];
    for (const [lang, table] of Object.entries(DS_VAR_LOCALES)) {
      for (const [en, loc] of Object.entries(table)) {
        // CAPE and "Lifted index" are Latin in every language, Cyrillic ones included.
        if (IDENTICAL_BY_DESIGN.has(en)) continue;
        const hasCyrillic = /[Ѐ-ӿ]/.test(loc);
        // Cyrillic languages legitimately carry Latin unit symbols and model acronyms, so they
        // are only checked in the other direction: they must contain SOME Cyrillic.
        if (!CYRILLIC_SCRIPT.has(lang) && hasCyrillic) mixed.push(`${lang}: ${loc}`);
        if (CYRILLIC_SCRIPT.has(lang) && !hasCyrillic && /[a-z]{4,}/i.test(loc.replace(/\(.*?\)/g, ""))) {
          mixed.push(`${lang}: ${loc}`);
        }
      }
    }
    expect(mixed, `mixed-script entries: ${mixed.join(" | ")}`).toEqual([]);
  });

  it("falls through to English for an unknown language and an unknown term", () => {
    expect(dsVars("xx", ["Air temperature (°C)"])).toEqual(["Air temperature (°C)"]);
    expect(dsVars("de", ["Not a real term"])).toEqual(["Not a real term"]);
  });
});
