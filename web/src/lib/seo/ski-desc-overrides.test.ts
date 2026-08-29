// The flagship tier on /ski-weather. Every entry here replaces the two-word "{name} is known for
// {blurb}." lead on a resort people search by name, so the guards are about the two ways it can
// silently stop working: a slug that no longer resolves to a resort (the override then never
// renders and nobody notices), and a language that quietly falls back to English.
import { describe, it, expect } from "vitest";
import { skiDescOverride, SKI_DESC_OVERRIDE_SLUGS } from "./ski-desc-overrides";
import { curatedSlug } from "./curated";
import { SKI } from "@/lib/travel-data";
import { TRANSLATION_LANGS } from "./i18n-seo";

const SKI_SLUGS = new Set(SKI.map((r) => curatedSlug(r.name)));

describe("ski flagship lead sentences", () => {
  it("every override slug resolves to a curated resort", () => {
    const orphans = SKI_DESC_OVERRIDE_SLUGS.filter((s) => !SKI_SLUGS.has(s));
    expect(orphans, "override slugs with no matching resort").toEqual([]);
    expect(SKI_DESC_OVERRIDE_SLUGS.length).toBeGreaterThanOrEqual(8);
  });

  it("ships a native sentence in every language, not an English fallback", () => {
    const gaps: string[] = [];
    for (const slug of SKI_DESC_OVERRIDE_SLUGS) {
      const en = skiDescOverride(slug, "en", "X");
      expect(en, `${slug}: no English lead`).toBeTruthy();
      for (const lang of TRANSLATION_LANGS) {
        const s = skiDescOverride(slug, lang, "X");
        if (!s || s === en) gaps.push(`${slug}/${lang}`);
      }
    }
    expect(gaps).toEqual([]);
  });

  it("substitutes the localized resort name and stays a single lead sentence, in EVERY language", () => {
    // This used to sample four languages — en, de, ja, ar — against one band of 60 to 340. Both
    // halves were wrong, and each hid the other.
    //
    // The sample excluded exactly the extremes. Measured across all 2,414 values on 29.08.2026, the
    // four checked languages span 62-304 while the corpus spans 51-329: Chinese runs SHORTER than
    // the floor the test asserts (51 characters, against a stated minimum of 60) and Greek runs to
    // 329, eleven characters under a ceiling nobody was testing it against. Neither ever failed,
    // because neither language was ever measured.
    //
    // And one band for all scripts cannot be right: CJK carries far more meaning per character, so
    // 51 Chinese characters is a full sentence, not a fragment. Two bands, both taken from the
    // corpus with headroom — CJK 51-165 measured, 40-220 asserted; everything else 138-329
    // measured, 110-360 asserted.
    const CJK = new Set(["ja", "zh", "ko"]);
    for (const slug of SKI_DESC_OVERRIDE_SLUGS) {
      for (const lang of ["en", ...TRANSLATION_LANGS]) {
        const s = skiDescOverride(slug, lang, "Testort")!;
        expect(s, `${slug}/${lang}`).toContain("Testort");
        expect(s, `${slug}/${lang}`).not.toContain("{name}");
        const [lo, hi] = CJK.has(lang) ? [40, 220] : [110, 360];
        expect(s.length, `${slug}/${lang}`).toBeGreaterThan(lo);
        expect(s.length, `${slug}/${lang}`).toBeLessThan(hi);
      }
    }
  });

  it("returns undefined for a resort with no override, so the template still applies", () => {
    expect(skiDescOverride("no-such-resort", "en", "X")).toBeUndefined();
  });
});
