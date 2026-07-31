import { describe, expect, it } from "vitest";
import { DICTS, localizedBlurb } from "./blurb-i18n";
import { tidyBlurb } from "./blurb-normalize";
import { beachSlugs, skiSlugs, resolveBeach, resolveSki } from "./curated";
import { TRANSLATION_LANGS } from "./i18n-seo";

// Guards the curated beach/ski blurb localization. localizedBlurb() falls back to the English
// blurb on a missing entry, so gaps are invisible at runtime — this test is the only thing that
// keeps every /beach and /ski view fully localized as new destinations are added. If it fails,
// a new destination's blurb was not translated into every SEO language; add the English key +
// translation to the listed src/lib/seo/blurb-locales/<lang>.ts files.

// The distinct English blurbs actually used by the curated beach + ski destinations.
const BLURBS = [
  ...new Set([
    ...beachSlugs().map((s) => resolveBeach(s)?.blurb),
    ...skiSlugs().map((s) => resolveSki(s)?.blurb),
  ].filter((b): b is string => Boolean(b))),
];

describe("beach/ski blurb localization coverage", () => {
  it("registers a dictionary for every SEO language", () => {
    for (const l of TRANSLATION_LANGS) expect(DICTS[l], l).toBeTruthy();
  });

  it("every SEO language translates every curated beach/ski blurb", () => {
    for (const l of TRANSLATION_LANGS) {
      const map = DICTS[l] ?? {};
      const missing = BLURBS.filter((b) => !map[b] || !String(map[b]).trim());
      expect(missing.length, `${l} missing ${missing.length} blurbs (e.g. ${JSON.stringify(missing.slice(0, 3))})`).toBe(0);
    }
  });

  it("no translation contains a raw ASCII double-quote", () => {
    const DQ = String.fromCharCode(34);
    const bad: string[] = [];
    for (const l of TRANSLATION_LANGS) {
      const map = DICTS[l] ?? {};
      for (const b of BLURBS) {
        const v = map[b];
        if (v && v.includes(DQ)) bad.push(`${l} / ${JSON.stringify(b)} → ${JSON.stringify(v)}`);
      }
    }
    expect(bad.length, `raw-quote values:\n${bad.join("\n")}`).toBe(0);
  });

  it("localizedBlurb returns English as-is and a real translation otherwise", () => {
    const sample = BLURBS[0];
    expect(localizedBlurb(sample, "en")).toBe(tidyBlurb(sample)); // English, dash-normalized
    expect(localizedBlurb(sample, "de")).toBe(tidyBlurb(DICTS.de![sample]));
    expect(localizedBlurb(undefined, "de")).toBe(""); // undefined → empty
    expect(localizedBlurb("not-a-real-blurb", "de")).toBe("not-a-real-blurb"); // unknown → fallback
  });
});
