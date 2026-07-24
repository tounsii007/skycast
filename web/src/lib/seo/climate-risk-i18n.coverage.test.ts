import { describe, it, expect } from "vitest";
import { CR_I18N } from "@/lib/seo/climate-risk-i18n";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";

// Every climate-risk language must be a COMPLETE native dict: same key structure as English,
// same {placeholder} tokens in every value (so no interpolation breaks), and no blank strings.
// tsc already enforces the CrStrings shape; this adds the placeholder + non-empty + full-SEO
// coverage guarantees a type can't express.

const PLACEHOLDER = /\{[a-zA-Z]\w*\}/g;
const placeholders = (s: string) => [...s.matchAll(PLACEHOLDER)].map((m) => m[0]).sort();

/** Flatten a dict to path → string for the (two-level) CrStrings shape. */
function flatten(obj: Record<string, unknown>, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "string") out[path] = v;
    else if (v && typeof v === "object") Object.assign(out, flatten(v as Record<string, unknown>, path));
  }
  return out;
}

const enFlat = flatten(CR_I18N.en as unknown as Record<string, unknown>);
const enPaths = Object.keys(enFlat).sort();

describe("climate-risk translations are complete for every language", () => {
  it("English is the canonical base with the expected shape", () => {
    expect(enPaths.length).toBeGreaterThan(70); // ~90 leaf strings
    expect(enFlat["metrics.heat.label"]).toBeTruthy();
    expect(enFlat["trend.stable.word"]).toBeTruthy();
  });

  it("every SEO language has a native climate-risk dict", () => {
    const missing = (SEO_LANGS as readonly string[]).filter((l) => !(l in CR_I18N));
    expect(missing, `climate-risk not translated for: ${missing.join(", ")}`).toEqual([]);
  });

  for (const lang of Object.keys(CR_I18N)) {
    describe(lang, () => {
      const flat = flatten(CR_I18N[lang] as unknown as Record<string, unknown>);
      it("has exactly the English key set", () => {
        expect(Object.keys(flat).sort()).toEqual(enPaths);
      });
      it("preserves every placeholder token and is never blank", () => {
        for (const path of enPaths) {
          const v = flat[path];
          expect(v?.trim(), `${lang}.${path} is blank`).toBeTruthy();
          expect(placeholders(v ?? ""), `${lang}.${path} placeholders differ from English`).toEqual(placeholders(enFlat[path]));
        }
      });
    });
  }
});
