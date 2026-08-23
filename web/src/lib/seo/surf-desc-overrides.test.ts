// The flagship tier on /surf-spots. Mirrors ski-desc-overrides.test.ts, and guards the same two
// silent failures: a slug that no longer resolves to a break (the override then never renders and
// nobody notices), and a language that quietly falls back to English.
//
// Surf was the only one of the four curated verticals with NO coverage at all — 0 of 308 breaks
// carried a hand-written lead, measured 22.08.2026, while mountains are finished at 1550/1550.
import { describe, it, expect } from "vitest";
import { surfDescOverride, SURF_DESC_OVERRIDE_SLUGS } from "./surf-desc-overrides";
import { SURF_SPOTS } from "./surf-spots";
import { slugify } from "@/lib/slug";
import { TRANSLATION_LANGS } from "./i18n-seo";

const SPOT_SLUGS = new Set((SURF_SPOTS as ReadonlyArray<{ name: string }>).map((s) => slugify(s.name)));

describe("surf flagship lead sentences", () => {
  it("every override slug resolves to a curated break", () => {
    // The slugs were computed with the canonical slugify rather than guessed — Teahupoʻo becomes
    // "teahupo-o", because the okina folds to a hyphen.
    const orphans = SURF_DESC_OVERRIDE_SLUGS.filter((s) => !SPOT_SLUGS.has(s));
    expect(orphans, "override slugs with no matching break").toEqual([]);
    expect(SURF_DESC_OVERRIDE_SLUGS.length).toBeGreaterThanOrEqual(8);
  });

  it("ships a native sentence in every language, not an English fallback", () => {
    const gaps: string[] = [];
    for (const slug of SURF_DESC_OVERRIDE_SLUGS) {
      const en = surfDescOverride(slug, "en", "X");
      expect(en, `${slug}: no English lead`).toBeTruthy();
      for (const lang of TRANSLATION_LANGS) {
        const s = surfDescOverride(slug, lang, "X");
        if (!s || s === en) gaps.push(`${slug}/${lang}`);
      }
    }
    expect(gaps).toEqual([]);
  });

  it("substitutes the break name and stays a single lead sentence", () => {
    for (const slug of SURF_DESC_OVERRIDE_SLUGS) {
      for (const lang of ["en", "de", "ja", "ar", "fi"]) {
        const s = surfDescOverride(slug, lang, "Teststelle")!;
        expect(s).toContain("Teststelle");
        expect(s).not.toContain("{name}");
        // Long enough to be prose, short enough to still work as a lead under the H1.
        expect(s.length, `${slug}/${lang}`).toBeGreaterThan(60);
        expect(s.length, `${slug}/${lang}`).toBeLessThan(340);
      }
    }
  });

  it("describes the break's mechanism, not today's conditions", () => {
    // These sentences sit on a page whose every other number changes hourly. A lead that
    // mentioned the swell running or the wind direction would be contradicted by the forecast
    // beside it within a day — and would stop being the crawl-stable sentence it exists to be.
    const FORECASTY = /\b(today|tomorrow|currently|right now|this week|forecast|heute|morgen|aujourd|hoy)\b/i;
    const offenders = SURF_DESC_OVERRIDE_SLUGS.flatMap((slug) =>
      ["en", "de", "fr", "es"].map((lang) => ({ slug, lang, s: surfDescOverride(slug, lang, "X")! }))
        .filter(({ s }) => FORECASTY.test(s))
        .map(({ slug, lang }) => `${slug}/${lang}`),
    );
    expect(offenders).toEqual([]);
  });

  it("keeps the break's own proper nouns untranslated", () => {
    // "Supertubes", "Back Bowls", "Pipeline" are names, not descriptions. A translation that
    // rendered them literally would be describing a different place.
    expect(surfDescOverride("jeffreys-bay", "de", "X")).toMatch(/Supertubes/);
    expect(surfDescOverride("jeffreys-bay", "ja", "X")).toMatch(/Supertubes|スーパーチューブス/);
  });

  it("returns undefined for a break with no override, so the template still applies", () => {
    expect(surfDescOverride("no-such-break", "en", "X")).toBeUndefined();
  });

  it("resolves the Korean particle instead of shipping the form-field bracket", () => {
    // 은(는) / 이(가) is how Korean FORMS mark a blank someone else will fill in — 신청인은(는).
    // In running prose it is the single most recognizable machine-generated tell, and three
    // independent native readers (reader, copy editor, localization engineer) all called it
    // "reads-machine-made" on these exact strings. It hedges against an unknown that does not
    // exist here: SurfSpotView passes spot.name, a compile-time constant per slug, so the
    // particle is knowable when the sentence is written.
    //
    // Two fixes are legitimate and both appear in this file: hard-code the right allomorph
    // (by the Korean READING — "Pipeline" is 파이프라인, batchim ㄴ, so 은, NOT 는), or put a
    // Korean head noun after the bare placeholder so it carries the particle ("{name} 파도는").
    const BRACKET = /[은이을와][(（][는가를과][)）]|\(으\)로/;
    const offenders = SURF_DESC_OVERRIDE_SLUGS
      .map((slug) => ({ slug, s: surfDescOverride(slug, "ko", "X")! }))
      .filter(({ s }) => BRACKET.test(s))
      .map(({ slug }) => slug);
    expect(offenders, "Korean entries still carrying the bracketed particle").toEqual([]);
  });

  it("never glues a Korean particle straight onto the placeholder", () => {
    // The complement of the rule above: a bare particle written directly after {name} is only
    // correct if it matches how THAT break's name is read in Korean. Nothing enforces the
    // reading, so the safe form is a space plus a Korean head noun. Where a particle IS glued
    // on, this test pins the exact expected allomorph so a rename cannot silently invalidate it.
    const GLUED: Record<string, string> = {
      // Pipeline → 파이프라인 → 받침 ㄴ → 은. The one consonant-final reading in the file.
      pipeline: "은",
      uluwatu: "는", "jeffreys-bay": "는", mundaka: "는", cloudbreak: "는",
      supertubos: "는", "teahupo-o": "는", "lower-trestles": "는",
      nazare: "가", hossegor: "가",
    };
    for (const slug of SURF_DESC_OVERRIDE_SLUGS) {
      const s = surfDescOverride(slug, "ko", "{{X}}")!;
      const m = s.match(/\{\{X\}\}(.)/);
      if (!m) continue;
      const next = m[1];
      if (/[\s\u3000]/.test(next)) continue;            // freier Platzhalter — immer sicher
      expect(GLUED[slug], `${slug}: particle "${next}" glued to the name with no pinned reading`).toBe(next);
    }
  });
});
