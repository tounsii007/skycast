// Guards the two things the composer exists to keep true at the same time, which pull against
// each other inside a 160-character budget:
//
//   1. the snippet OPENS with this place's own sentence (so 308 breaks stop sharing one row), and
//   2. the template's search-intent phrase ("Live surf report for …") still SURVIVES the clamp.
//
// A regression in either direction is silent: nobody notices a description that got shorter, and
// nobody notices one that lost the words the query matches.
import { describe, it, expect } from "vitest";
import { clampMeta, composeMetaDesc, fitMetaDesc } from "./meta-description";
import { surfDescOverride, SURF_DESC_OVERRIDE_SLUGS } from "./surf-desc-overrides";
import { skiDescOverride, SKI_DESC_OVERRIDE_SLUGS } from "./ski-desc-overrides";
import { TRANSLATION_LANGS } from "./i18n-seo";

// The real templates, at their real lengths — a short one (ski) and the longest (summit).
const SKI_BASE = "Live ski weather for Zermatt, Switzerland: snow depth, fresh snowfall this week, temperature and conditions on the slopes.";
const SURF_BASE = "Live surf report for Pipeline, United States: wave height and period, swell versus wind-wave, sea-surface temperature and a coarse surf-quality read, plus a 5-day wave forecast.";
const SUMMIT_BASE = "Summit weather for Mont Blanc (4808 m), France: temperature and wind at the real summit height, freezing level, snow line, hiking/climbing/ski scores with the best window, hazard index and a multi-day outlook.";

describe("clampMeta", () => {
  it("leaves a short string alone", () => {
    expect(clampMeta("short", 160)).toBe("short");
  });

  it("cuts a space-using script at a word boundary", () => {
    const out = clampMeta(`${"word ".repeat(50)}end`, 60);
    expect(out.length).toBeLessThanOrEqual(60);
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toMatch(/\s…$/);
  });

  it("hard-cuts a script without spaces rather than returning almost nothing", () => {
    const out = clampMeta("東".repeat(200), 60);
    expect(out.length).toBeLessThanOrEqual(60);
    expect(out.length).toBeGreaterThan(50);
  });
});

describe("fitMetaDesc", () => {
  // The real /climate-risk subtitle shape: two sentences, the whole thing far past 160.
  const LONG_EN =
    "Explore the long-term climate risks for any place on Earth: heat, tropical nights, drought, flooding, wildfire and sea-level rise. " +
    "Each hazard is scored for today and projected to 2050 using regionally downscaled CMIP6 climate models.";

  it("leaves a description that fits alone", () => {
    expect(fitMetaDesc("A short subtitle.", 160)).toBe("A short subtitle.");
  });

  it("ends on the last whole sentence that fits, without an ellipsis", () => {
    const out = fitMetaDesc(LONG_EN, 160);
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith("sea-level rise.")).toBe(true);
  });

  it("falls back to a clause break with an ellipsis when no sentence fits", () => {
    const s = `Live weather maps for ${"every region, ".repeat(12)}updated hourly`;
    const out = fitMetaDesc(s, 160);
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toMatch(/[,\s]…$/);
  });

  it("uses the CJK full stop as a sentence end", () => {
    const s = `${"気".repeat(120)}。${"候".repeat(100)}。`;
    const out = fitMetaDesc(s, 160);
    expect(out).toBe(`${"気".repeat(120)}。`);
  });

  it("never returns a stub: a boundary before 70 % of the budget is not used", () => {
    // A whole sentence of ~100 characters would fit — and would be flagged "too short" by Bing.
    const s = `${"A fairly ordinary opening sentence about the weather map. ".repeat(2).trim()} ${"word ".repeat(40)}`;
    const out = fitMetaDesc(s, 160);
    expect(out.length).toBeGreaterThanOrEqual(112);
    expect(out.length).toBeLessThanOrEqual(160);
  });
});

describe("composeMetaDesc", () => {
  it("falls back to the plain clamped template when the place has no lead", () => {
    expect(composeMetaDesc(undefined, SKI_BASE)).toBe(clampMeta(SKI_BASE));
    expect(composeMetaDesc(null, SKI_BASE)).toBe(clampMeta(SKI_BASE));
    expect(composeMetaDesc("   ", SKI_BASE)).toBe(clampMeta(SKI_BASE));
  });

  it("keeps a short lead whole and joins it to the template", () => {
    const out = composeMetaDesc("Turquoise atolls", SKI_BASE);
    expect(out.startsWith("Turquoise atolls — Live ski weather for Zermatt")).toBe(true);
  });

  it("never exceeds the snippet budget", () => {
    for (const base of [SKI_BASE, SURF_BASE, SUMMIT_BASE]) {
      for (const slug of SURF_DESC_OVERRIDE_SLUGS) {
        for (const lang of TRANSLATION_LANGS) {
          const out = composeMetaDesc(surfDescOverride(slug, lang, "Pipeline"), base);
          expect(out.length, `${slug}/${lang}`).toBeLessThanOrEqual(160);
        }
      }
    }
  });

  it("keeps the template's intent phrase alive under the longest real leads", () => {
    // This is the whole point of the budget. "Live surf report for" / "Summit weather for" is
    // what makes the snippet answer the query; a lead long enough to push it out of the 160
    // characters would have traded a duplicate-but-relevant snippet for an irrelevant unique one.
    for (const [base, intent] of [
      [SURF_BASE, "Live surf report for"],
      [SUMMIT_BASE, "Summit weather for"],
      [SKI_BASE, "Live ski weather for"],
    ] as const) {
      for (const slug of SURF_DESC_OVERRIDE_SLUGS) {
        for (const lang of ["en", "de", "fr", "es", "pt", "it"]) {
          const out = composeMetaDesc(surfDescOverride(slug, lang, "Pipeline"), base);
          expect(out, `${slug}/${lang}`).toContain(intent);
        }
      }
    }
  });

  it("opens with the place's own words, not the shared template", () => {
    const a = composeMetaDesc(surfDescOverride("pipeline", "en", "Pipeline"), SURF_BASE);
    const b = composeMetaDesc(surfDescOverride("uluwatu", "en", "Uluwatu"), SURF_BASE);
    expect(a.slice(0, 40)).not.toBe(b.slice(0, 40));
    expect(a.startsWith("Pipeline")).toBe(true);
    expect(a).not.toMatch(/^Live surf report/);
  });

  it("cuts an over-long lead at a clause boundary, not mid-word", () => {
    // A clause reads as a finished thought. An ellipsis inside a noun phrase reads as a bug.
    const lead = "Pipeline breaks over a shallow, three-tiered lava reef barely a hundred metres from the sand, which is why a swell that has crossed 4,000 kilometres of open Pacific stands up and throws.";
    const out = composeMetaDesc(lead, SURF_BASE);
    expect(out).toContain("metres from the sand — Live surf report for");
    expect(out).not.toContain("sand,…");
  });

  it("does not treat the comma inside a number as a clause end", () => {
    const lead = "The reef sits 4,000 metres out and the swell arrives unbroken across the whole shelf edge, which is what makes it work.";
    const out = composeMetaDesc(lead, SURF_BASE);
    expect(out).not.toContain("The reef sits 4 —");
    expect(out.startsWith("The reef sits 4,000 metres out")).toBe(true);
  });

  it("shortens the LEAD and never the template's opening", () => {
    const lead = "x".repeat(400);
    const out = composeMetaDesc(lead, SURF_BASE);
    expect(out).toContain(" — Live surf report for Pipeline");
    expect(out.length).toBeLessThanOrEqual(160);
  });

  it("still yields a usable lead in the CJK and RTL leads, which are far denser", () => {
    // Japanese/Chinese leads are 60–90 characters — they fit whole, so nothing should be cut.
    for (const slug of SKI_DESC_OVERRIDE_SLUGS) {
      for (const lang of ["ja", "zh", "ko", "ar", "fa"]) {
        const lead = skiDescOverride(slug, lang, "Zermatt")!;
        const out = composeMetaDesc(lead, SKI_BASE);
        expect(out.length, `${slug}/${lang}`).toBeLessThanOrEqual(160);
        expect(out.startsWith(lead.slice(0, 12)), `${slug}/${lang}`).toBe(true);
      }
    }
  });

  it("gives every flagship break a description distinct from every other one", () => {
    // The measurable form of the thin-content complaint: before this, all 308 shared one string.
    const all = SURF_DESC_OVERRIDE_SLUGS.map((s) => composeMetaDesc(surfDescOverride(s, "en", s), SURF_BASE));
    expect(new Set(all).size).toBe(all.length);
  });
});
