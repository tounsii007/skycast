import { describe, it, expect } from "vitest";
import { LOCALES } from "@/lib/i18n";
import { COVERAGE } from "@/lib/copilot-i18n";

// Every code the UI can switch to. The on-device copilot rule engine
// (the degraded, no-LLM path) renders prose from these tables, so a locale that
// is present in LOCALES but missing here leaks English prose to the user — the
// exact gap that left Persian (fa) half-translated. Keep this list authoritative.
const LANGS = LOCALES.map((l) => l.code);

// Locales we deliberately serve from English in the copilot rule engine. Empty
// today (all 30 are covered); if a code is ever intentionally dropped, document
// it here with a reason so the assertions below stay green on purpose, not by
// accident.
// ja/zh/ko/vi ship machine-first UI translations but NOT the on-device copilot
// rule-engine prose (PHRASES/COND/…). The copilot serves them from English on the
// degraded path and from the LLM provider on the online path; their rule-engine
// prose is a deliberate later batch. (en-US is aliased to en, so it IS covered.)
const EXCLUDED = new Set<string>(["ja", "zh", "ko", "vi"]);
const EXPECTED = LANGS.filter((c) => !EXCLUDED.has(c));

const { SUPPORTED, COND, UVB, AQIB, POLLEN, KEYWORDS, PHRASES } = COVERAGE;

// The per-locale prose/word tables, by the name used in copilot-i18n.ts.
const DICT_TABLES: [string, Record<string, Record<string, string>>][] = [
  ["COND", COND],
  ["UVB", UVB],
  ["AQIB", AQIB],
  ["POLLEN", POLLEN],
  ["PHRASES", PHRASES],
];

describe("copilot rule-engine tables cover every UI locale", () => {
  it("LOCALES lists 34 unique languages", () => {
    expect(LANGS.length).toBe(34);
    expect(new Set(LANGS).size).toBe(34);
  });

  it("SUPPORTED lists every locale (so CopilotL10n keeps the language instead of falling back to en)", () => {
    const missing = EXPECTED.filter((c) => !SUPPORTED.has(c));
    expect(missing, `SUPPORTED is missing: ${missing.join(", ")}`).toEqual([]);
    // Guard against SUPPORTED quietly drifting ahead of LOCALES too.
    const stray = [...SUPPORTED].filter((c) => !LANGS.includes(c));
    expect(stray, `SUPPORTED lists codes absent from LOCALES: ${stray.join(", ")}`).toEqual([]);
  });

  it.each(DICT_TABLES)("%s has an entry for every locale", (name, table) => {
    const missing = EXPECTED.filter((c) => !table[c]);
    expect(missing, `${name} is missing language(s): ${missing.join(", ")}`).toEqual([]);
  });

  it.each(DICT_TABLES)("%s gives every locale every English key (no silent English fallback)", (name, table) => {
    const enKeys = Object.keys(table.en);
    for (const lang of EXPECTED) {
      const dict = table[lang] ?? {};
      const missing = enKeys.filter((k) => !(k in dict));
      expect(missing, `${name}.${lang} would fall back to English for: ${missing.join(", ")}`).toEqual([]);
    }
  });

  it("KEYWORDS gives every locale every English intent bucket", () => {
    const enIntents = Object.keys(KEYWORDS.en);
    for (const lang of EXPECTED) {
      const dict = KEYWORDS[lang] ?? {};
      const missing = enIntents.filter((k) => !(k in dict) || dict[k].length === 0);
      expect(missing, `KEYWORDS.${lang} is missing/empty intents: ${missing.join(", ")}`).toEqual([]);
    }
  });

  it("no translated value is blank", () => {
    for (const [name, table] of DICT_TABLES) {
      for (const lang of EXPECTED) {
        for (const [k, v] of Object.entries(table[lang] ?? {})) {
          expect(v.trim(), `${name}.${lang}.${k} is blank`).not.toBe("");
        }
      }
    }
  });

  it("PHRASES placeholders survive translation in every locale", () => {
    // A dropped {placeholder} renders a literal "{prob}" / "{aqi}" to the user.
    const checks: [string, string[]][] = [
      ["s.rain", ["{prob}", "{label}", "{when}"]],
      ["a.outdoor", ["{verdict}", "{score}", "{cond}", "{temp}", "{wind}", "{spd}"]],
      ["a.air", ["{cat}", "{aqi}", "{pm}"]],
      ["a.tomorrow", ["{cond}", "{min}", "{max}", "{prob}"]],
    ];
    for (const lang of EXPECTED) {
      for (const [key, phs] of checks) {
        const phrase = PHRASES[lang]?.[key] ?? "";
        for (const ph of phs) {
          expect(phrase, `PHRASES.${lang}.${key} dropped ${ph}`).toContain(ph);
        }
      }
    }
  });
});
