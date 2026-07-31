import { describe, it, expect } from "vitest";
import * as TD from "@/lib/travel-data";
import { localizedBlurb, TRAVEL_BLURB_DICTS, TRAVEL_BLURB_LANGS } from "./travel-blurbs";
import { tidyBlurb } from "./seo/blurb-normalize";
import { TRANSLATION_LANGS } from "./seo/i18n-seo";

// The distinct English travel-card taglines actually used across every Destination array in
// travel-data.ts. localizedBlurb() silently falls back to English on a miss, so this coverage
// test is the only guard that keeps each rolled-out locale's /travel captions fully localized.
const BLURBS = [
  ...new Set(
    Object.values(TD as Record<string, unknown>)
      .flatMap((v) => (Array.isArray(v) ? v : []))
      .map((d) => (d as { blurb?: string })?.blurb)
      .filter((b): b is string => typeof b === "string" && b.length > 0),
  ),
];

describe("travel-card blurb localization coverage", () => {
  it("covers every SEO translation language (33/33)", () => {
    const covered = new Set<string>(TRAVEL_BLURB_LANGS);
    const missing = TRANSLATION_LANGS.filter((l) => !covered.has(l));
    expect(missing, `travel-blurb locales missing: ${JSON.stringify(missing)}`).toEqual([]);
  });

  it("has a non-empty blurb set and at least one rolled-out locale", () => {
    expect(BLURBS.length).toBeGreaterThan(1000);
    expect(TRAVEL_BLURB_LANGS.length).toBeGreaterThan(0);
  });

  it("every rolled-out locale translates every travel tagline", () => {
    for (const l of TRAVEL_BLURB_LANGS) {
      const map = TRAVEL_BLURB_DICTS[l] ?? {};
      const missing = BLURBS.filter((b) => !map[b] || !String(map[b]).trim());
      expect(missing.length, `${l} missing ${missing.length} blurbs (e.g. ${JSON.stringify(missing.slice(0, 3))})`).toBe(0);
    }
  });

  it("no rolled-out translation contains a raw ASCII double-quote", () => {
    const DQ = String.fromCharCode(34);
    const bad: string[] = [];
    for (const l of TRAVEL_BLURB_LANGS) {
      const map = TRAVEL_BLURB_DICTS[l] ?? {};
      for (const b of BLURBS) {
        const v = map[b];
        if (v && v.includes(DQ)) bad.push(`${l} / ${JSON.stringify(b)}`);
      }
    }
    expect(bad.length, `raw-quote values:\n${bad.join("\n")}`).toBe(0);
  });

  it("localizedBlurb returns English as-is and a real translation otherwise", () => {
    expect(localizedBlurb(undefined, "de")).toBe("");
    expect(localizedBlurb("not-a-real-blurb", "de")).toBe("not-a-real-blurb"); // unknown → fallback
    const sample = BLURBS[0];
    expect(localizedBlurb(sample, "en")).toBe(tidyBlurb(sample)); // English, dash-normalized
    const l = TRAVEL_BLURB_LANGS[0];
    expect(localizedBlurb(sample, l)).toBe(tidyBlurb(TRAVEL_BLURB_DICTS[l]![sample]));
  });
});
