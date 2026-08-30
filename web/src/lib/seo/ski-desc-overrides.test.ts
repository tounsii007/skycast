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
    // THE UPPER BOUND MOVED FROM 360 TO 400 ON 30.08.2026, and the reason is measured rather than
    // convenient. The batch merged that day runs to 382 characters in Polish, Greek, French,
    // Spanish and Romanian — its English is longer than the first batch's (168-289 against
    // 168-263) and inflected languages expand 30-40 % on top of that. The previous corpus topped
    // out at 329, so this is a real change in the material, not a bound quietly loosened to make a
    // red test green.
    //
    // What made it safe to allow: the length that MATTERS is the meta description, and that one is
    // already protected. SkiView feeds this string through composeMetaDesc, which cuts the lead at
    // a clause boundary and reserves a budget so the intent phrase survives Google's ~155-character
    // cut. A long lead is therefore trimmed cleanly rather than truncated mid-word in the SERP. The
    // remaining constraint is editorial — the sentence still has to read as a lead under the H1 —
    // which is why the bound moved by 40 characters rather than being removed.
    const CJK = new Set(["ja", "zh", "ko"]);
    for (const slug of SKI_DESC_OVERRIDE_SLUGS) {
      for (const lang of ["en", ...TRANSLATION_LANGS]) {
        const s = skiDescOverride(slug, lang, "Testort")!;
        expect(s, `${slug}/${lang}`).toContain("Testort");
        expect(s, `${slug}/${lang}`).not.toContain("{name}");
        const [lo, hi] = CJK.has(lang) ? [40, 220] : [110, 400];
        expect(s.length, `${slug}/${lang}`).toBeGreaterThan(lo);
        expect(s.length, `${slug}/${lang}`).toBeLessThan(hi);
      }
    }
  });

  it("returns undefined for a resort with no override, so the template still applies", () => {
    expect(skiDescOverride("no-such-resort", "en", "X")).toBeUndefined();
  });
});
