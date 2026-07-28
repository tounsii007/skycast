import { describe, it, expect } from "vitest";
import { SUMMIT_LOCALES } from "./summit-locales";
import { TRANSLATION_LANGS } from "./i18n-seo";

// Drift guard for the native summit.* translations (iter 2). EN + DE are authored inline in
// i18n-seo-pages.ts; every OTHER SEO language must carry the full summit.* key set with matching
// placeholders, so a /<lang>/mountains page never renders an English fallback or a literal
// "{mountain}". Regenerate summit-locales.ts (scratchpad/assemble-summit-locales.mjs) if this fails.
const EXPECTED = TRANSLATION_LANGS.filter((l) => l !== "de"); // 32 languages
const langs = Object.keys(SUMMIT_LOCALES);
const refKeys = Object.keys(SUMMIT_LOCALES[langs[0] as keyof typeof SUMMIT_LOCALES] ?? {}).sort();
const ph = (s: string) => (s.match(/\{[a-zA-Z]+\}/g) || []).sort().join(",");

describe("summit-locales coverage", () => {
  it("covers exactly the 32 non-EN/DE SEO languages", () => {
    expect(langs.sort()).toEqual([...EXPECTED].sort());
  });

  it("every language carries the full key set (96)", () => {
    expect(refKeys.length).toBeGreaterThanOrEqual(90);
    for (const l of langs) {
      const keys = Object.keys(SUMMIT_LOCALES[l as keyof typeof SUMMIT_LOCALES]!).sort();
      expect(keys, `lang ${l}`).toEqual(refKeys);
    }
  });

  it("placeholders are identical across languages for every key", () => {
    for (const k of refKeys) {
      const want = ph(SUMMIT_LOCALES[langs[0] as keyof typeof SUMMIT_LOCALES]![k]);
      for (const l of langs) {
        expect(ph(SUMMIT_LOCALES[l as keyof typeof SUMMIT_LOCALES]![k]), `${l} / ${k}`).toBe(want);
      }
    }
  });

  it("no value contains a raw ASCII double-quote or is empty", () => {
    for (const l of langs) {
      for (const [k, v] of Object.entries(SUMMIT_LOCALES[l as keyof typeof SUMMIT_LOCALES]!)) {
        expect(v.trim().length, `${l} / ${k} empty`).toBeGreaterThan(0);
        expect(v.includes('"'), `${l} / ${k} has ASCII quote`).toBe(false);
      }
    }
  });
});
