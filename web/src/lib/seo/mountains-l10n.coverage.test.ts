import { describe, it, expect } from "vitest";
import { MOUNTAIN_NAMES, MOUNTAIN_BLURBS, SUMMIT_LABEL_L10N, localizedMountainName, localizedMountainBlurb } from "./mountains-l10n";
import { MOUNTAINS } from "@/lib/mountains-data";
import { TRANSLATION_LANGS } from "./i18n-seo";

// Guards for the name/blurb localization. Blurbs must be complete for EVERY SEO language
// (German included — its native blurbs live in MOUNTAIN_BLURBS.de, no longer an English fallback);
// the nine non-Latin-script languages must carry a native name for (almost) every peak.
const NON_DE = TRANSLATION_LANGS.filter((l) => l !== "de");
const NON_LATIN = ["ru", "uk", "bg", "el", "ar", "fa", "ja", "zh", "ko"] as const;
const blurbSlugs = MOUNTAINS.filter((m) => m.blurb).map((m) => m.slug);
const noQuote = (v: string) => !v.includes('"');

describe("mountains-l10n coverage", () => {
  it("every SEO language (incl. German) translates all blurbs", () => {
    for (const l of TRANSLATION_LANGS) {
      const map = MOUNTAIN_BLURBS[l] ?? {};
      const missing = blurbSlugs.filter((s) => !map[s]);
      expect(missing.length, `${l} missing ${missing.length} blurbs (e.g. ${missing.slice(0, 3)})`).toBe(0);
    }
  });

  it("non-Latin-script languages carry native names for nearly every peak", () => {
    for (const l of NON_LATIN) {
      const map = MOUNTAIN_NAMES[l] ?? {};
      expect(Object.keys(map).length, `${l} names`).toBeGreaterThanOrEqual(MOUNTAINS.length - 3);
    }
  });

  it("no value contains a raw ASCII double-quote", () => {
    for (const maps of [MOUNTAIN_NAMES, MOUNTAIN_BLURBS, SUMMIT_LABEL_L10N]) {
      for (const [l, map] of Object.entries(maps)) {
        for (const [k, v] of Object.entries(map!)) expect(noQuote(v), `${l}/${k}`).toBe(true);
      }
    }
  });

  it("every non-DE language has both extra UI labels", () => {
    for (const l of NON_DE) {
      expect(SUMMIT_LABEL_L10N[l]?.["summit.profileHeading"], `${l} profileHeading`).toBeTruthy();
      expect(SUMMIT_LABEL_L10N[l]?.["summit.midShort"], `${l} midShort`).toBeTruthy();
    }
  });

  it("helpers fall back to English and resolve native names", () => {
    expect(localizedMountainName("everest", "Mount Everest", "en")).toBe("Mount Everest");
    expect(localizedMountainName("everest", "Mount Everest", "ja")).not.toBe("Mount Everest"); // エベレスト
    expect(localizedMountainName("everest", "Mount Everest", "nl")).toBe("Mount Everest"); // Latin → English
    expect(localizedMountainBlurb("everest", "Earth's highest point.", "en")).toBe("Earth's highest point.");
    expect(localizedMountainBlurb("nonexistent", undefined, "fr")).toBeUndefined();
  });
});
