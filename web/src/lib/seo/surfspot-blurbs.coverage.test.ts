import { describe, expect, it } from "vitest";
import { SURFSPOT_BLURBS, localizedSurfBlurb } from "./surfspot-blurbs";
import { tidyBlurb } from "./blurb-normalize";
import { SURF_SPOTS } from "./surf-spots";
import type { PageLang } from "./i18n-seo";

// Guard the surf-break blurb localization: every SEO language must carry a non-empty translation for
// every curated blurb, or a localized page would fall back to an English hook mid-page.

const ALL_SEO_LANGS: PageLang[] = [
  "de", "nl", "sv", "da", "nb", "is", "fr", "es", "it", "pt", "ro", "ca",
  "pl", "ru", "uk", "cs", "sk", "hr", "sl", "bg", "lt", "lv", "et", "fi",
  "hu", "el", "ja", "zh", "ko", "vi", "ar", "fa", "tr",
];

// The distinct blurbs actually used by the curated breaks.
const BLURBS = [...new Set(SURF_SPOTS.map((s) => s.blurb))];

describe("surf-break blurb localization coverage", () => {
  it("covers all 33 SEO languages", () => {
    for (const l of ALL_SEO_LANGS) expect(SURFSPOT_BLURBS[l], l).toBeTruthy();
    expect(Object.keys(SURFSPOT_BLURBS).sort()).toEqual([...ALL_SEO_LANGS].sort());
  });

  it("every language has a non-empty translation for every curated blurb", () => {
    for (const l of ALL_SEO_LANGS) {
      const map = SURFSPOT_BLURBS[l]!;
      for (const b of BLURBS) {
        const t = map[b];
        expect(t, `${l} / "${b}"`).toBeTruthy();
        expect(String(t).trim().length, `${l} / "${b}"`).toBeGreaterThan(0);
      }
    }
  });

  it("localizedSurfBlurb returns English as-is and a real translation otherwise", () => {
    const sample = BLURBS[0];
    expect(localizedSurfBlurb(sample, "en")).toBe(tidyBlurb(sample)); // English, dash-normalized
    expect(localizedSurfBlurb(sample, "de")).toBe(tidyBlurb(SURFSPOT_BLURBS.de![sample]));
    expect(localizedSurfBlurb(undefined, "de")).toBe(""); // undefined → empty
    expect(localizedSurfBlurb("not-a-blurb", "de")).toBe("not-a-blurb"); // unknown → fallback
  });
});
