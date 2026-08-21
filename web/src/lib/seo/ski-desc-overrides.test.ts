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

  it("substitutes the localized resort name and stays a single lead sentence", () => {
    for (const slug of SKI_DESC_OVERRIDE_SLUGS) {
      for (const lang of ["en", "de", "ja", "ar"]) {
        const s = skiDescOverride(slug, lang, "Testort")!;
        expect(s).toContain("Testort");
        expect(s).not.toContain("{name}");
        // Long enough to be prose, short enough to still work as a lead under the H1.
        expect(s.length, `${slug}/${lang}`).toBeGreaterThan(60);
        expect(s.length, `${slug}/${lang}`).toBeLessThan(340);
      }
    }
  });

  it("returns undefined for a resort with no override, so the template still applies", () => {
    expect(skiDescOverride("no-such-resort", "en", "X")).toBeUndefined();
  });
});
