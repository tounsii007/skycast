import { describe, it, expect } from "vitest";
import { SUMMIT_LOCALES } from "./summit-locales";
import { SUMMIT_LABEL_L10N } from "./mountains-l10n";
import { EN_PAGE_STRINGS } from "./i18n-seo-pages";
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

  // GEGEN DIE QUELLE, nicht die Sprachen untereinander.
  //
  // Die drei Zusicherungen oben vergleichen jede Sprache mit der ERSTEN Sprache. Ein
  // summit.*-Schluessel, der in EN steht und in KEINER der 32 Sprachen, faellt dabei durch:
  // alle 32 fehlen ihn einvernehmlich, `refKeys` kennt ihn gar nicht, der Test bleibt gruen.
  // Genau so standen `summit.freshTotal` ("Fresh snow") und `summit.snowiestDay` ("Most snow")
  // auf 32 Sprachen ENGLISCH im Wochenausblick jeder Gipfelseite — 1.550 Gipfel x 32 Sprachen,
  // gemessen am 03.10.2026. Siehe auch beach-locales.coverage.test.ts, wo dieselbe Luecke
  // 32 Sprachen lang offenstand.
  it("jeder englische summit.*-Schluessel steht in allen 32 Sprachen", () => {
    const enSummitKeys = Object.keys(EN_PAGE_STRINGS).filter((k) => k.startsWith("summit."));
    // Nicht leerlaufen: ohne diese Zusicherung ist eine leere Schluesselliste ein gruener Test.
    expect(enSummitKeys.length, "EN traegt summit.*-Schluessel").toBeGreaterThan(100);
    for (const l of EXPECTED) {
      const covered = new Set([
        ...Object.keys(SUMMIT_LOCALES[l] ?? {}),
        ...Object.keys(SUMMIT_LABEL_L10N[l] ?? {}),
      ]);
      const missing = enSummitKeys.filter((k) => !covered.has(k));
      expect(missing, `${l} fehlen summit.*-Schluessel`).toEqual([]);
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
