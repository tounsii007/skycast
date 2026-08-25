// The UV x country and pollen x country matrix this site promises, locked as data.
//
// These twelve pages are the ones a reader arrives at from a query like "UV index Peru" or
// "pollen Hungary": each is a whole-country ranking whose whole behaviour is one BUNDESLAND_TOPICS
// row. A row is easy to delete, rename or re-kind by accident, and nothing else would notice —
// the page would simply 404 or start ranking the wrong metric.
//
// The last case is the one worth having. Four of these pages used to share a single sentence with
// only the country name swapped ("The strongest UV in X right now is in {city}, at UV {value}..."),
// which is precisely the near-duplicate pattern that keeps a cluster of pages out of the index.
// Asserting that no two of them share a lead IN ANY LANGUAGE stops that from creeping back the
// next time someone fills a gap by copying the neighbour.

import { describe, it, expect } from "vitest";
import { BUNDESLAND_TOPICS, BUNDESLAND_SLUGS, BUNDESLAND_METRIC, bundeslandHasLocale, bundeslandCopy, siblingBundesland, BUNDESLAND_SITEMAP_SLUGS } from "./bundesland-news";
import { TRANSLATION_LANGS } from "./i18n-seo";
import { NEWS_TOPICS, NEWS_DEFS, isAnyNewsSlug } from "@/components/seo/WeatherNewsView";

const REQUESTED: Array<[string, "uv" | "pollen"]> = [
  ["uv-index-australia", "uv"], ["uv-index-new-zealand", "uv"], ["uv-index-bolivia", "uv"],
  ["uv-index-peru", "uv"], ["uv-index-chile", "uv"],
  ["pollen-hungary", "pollen"], ["pollen-france", "pollen"], ["pollen-poland", "pollen"],
  ["pollen-sweden", "pollen"], ["pollen-norway", "pollen"], ["pollen-denmark", "pollen"], ["pollen-finland", "pollen"],
];

describe("requested UV x country and pollen x country matrix", () => {
  it("every requested pair exists, routes and carries the right metric", () => {
    for (const [slug, kind] of REQUESTED) {
      const t = BUNDESLAND_TOPICS.find((x) => x.slug === slug);
      expect(t, `${slug} missing`).toBeTruthy();
      expect(t!.wholeCountry, `${slug} not whole-country`).toBe(true);
      expect(BUNDESLAND_METRIC[t!.kind], `${slug} metric`).toBe(kind);
      expect(BUNDESLAND_SLUGS).toContain(slug);
      expect(isAnyNewsSlug(slug), `${slug} does not route`).toBe(true);
      expect(BUNDESLAND_SITEMAP_SLUGS, `${slug} not sitemapped`).toContain(slug);
    }
  });

  it("Germany's pollen ranking is the national topic", () => {
    expect(NEWS_TOPICS).toContain("pollen-germany");
    expect(NEWS_DEFS["pollen-germany"].metric).toBe("pollen");
    expect(NEWS_DEFS["pollen-germany"].geo).toBe("germany");
  });

  it("every requested pair renders a native lead in all SEO languages", () => {
    for (const [slug] of REQUESTED) {
      const t = BUNDESLAND_TOPICS.find((x) => x.slug === slug)!;
      for (const l of TRANSLATION_LANGS) {
        expect(bundeslandHasLocale(t, l), `${slug}/${l} not localized`).toBe(true);
        const c = bundeslandCopy(t, l);
        const lead = c.lead({ city: "Testville", value: 7, count: 12 });
        expect(lead, `${slug}/${l} lead lost {city}`).toContain("Testville");
        expect(lead, `${slug}/${l} lead lost {count}`).toContain("12");
        expect(lead.includes("{"), `${slug}/${l} lead has an unfilled token`).toBe(false);
        expect(c.title.length, `${slug}/${l} title empty`).toBeGreaterThan(5);
      }
    }
  });

  it("the seven new topics land in a healthy onward cluster", () => {
    for (const slug of ["uv-index-peru", "pollen-hungary", "pollen-poland", "pollen-sweden", "pollen-norway", "pollen-denmark", "pollen-finland"]) {
      const t = BUNDESLAND_TOPICS.find((x) => x.slug === slug)!;
      expect(siblingBundesland(t).length, `${slug} onward cluster too small`).toBeGreaterThanOrEqual(4);
    }
  });

  it("no two requested pages share a lead sentence in any language", () => {
    for (const l of ["en", ...TRANSLATION_LANGS]) {
      const seen = new Map<string, string>();
      for (const [slug] of REQUESTED) {
        const t = BUNDESLAND_TOPICS.find((x) => x.slug === slug)!;
        const lead = bundeslandCopy(t, l).lead({ city: "X", value: 1, count: 2 });
        const prev = seen.get(lead);
        expect(prev, `${l}: ${slug} shares its lead with ${prev}`).toBeUndefined();
        seen.set(lead, slug);
      }
    }
  });
});
