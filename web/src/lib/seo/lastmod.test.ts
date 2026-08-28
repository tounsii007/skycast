import { describe, it, expect } from "vitest";
import { categorySitemapMeta, isForecastDrivenCategory, CONTENT_EPOCH } from "./lastmod";

const BUILD = new Date("2026-07-14T15:37:00Z");

describe("categorySitemapMeta", () => {
  // `news` joined this set on 2026-08-28. It is the one category whose sitemap MEMBERSHIP is a
  // live gate rather than a deploy-time list (indexableNewsSlugs), so "monthly + editorial epoch"
  // was the wrong promise twice over: a heatwave page that only exists while the heatwave does,
  // advertised as changing once a month.
  it("forecast-driven categories are daily + today (real freshness)", () => {
    for (const cat of ["cities", "core", "air-quality", "pollen", "variants", "airports", "news"]) {
      const meta = categorySitemapMeta(cat, BUILD);
      expect(meta.changefreq, cat).toBe("daily");
      expect(meta.lastmod, cat).toBe("2026-07-14T00:00:00.000Z"); // start of UTC day
      expect(isForecastDrivenCategory(cat)).toBe(true);
    }
  });

  it("mostly-static categories are monthly + the editorial epoch (NOT today)", () => {
    // Reviewed family by family on 2026-08-28: the reference tier is everything with no live
    // component at all — climate normals, CMIP6 projections, summit geography, a closed
    // historical series, the app's own map views. `compare` LEFT this tier the same day; two
    // live forecasts on one page are not a monthly document.
    for (const cat of ["countries", "regions", "compare-picks", "events", "weather-records",
                       "climate", "climate-change", "climate-risk", "mountains",
                       "air-quality-history", "maps"]) {
      const meta = categorySitemapMeta(cat, BUILD);
      expect(meta.changefreq, cat).toBe("monthly");
      expect(meta.lastmod, cat).toBe(`${CONTENT_EPOCH}T00:00:00.000Z`);
    }
  });

  it("other structural categories are weekly + epoch", () => {
    // The middle tier: renders live data, but what RANKS on it is the structural copy. `compare`
    // joined it on 2026-08-28 from monthly; `climate` and `maps` left it for monthly the same day.
    for (const cat of ["compare", "travel", "ski", "beach", "best-time-to-visit", "outdoor", "faq", "history", "best-weather"]) {
      const meta = categorySitemapMeta(cat, BUILD);
      expect(meta.changefreq, cat).toBe("weekly");
      expect(meta.lastmod, cat).toBe(`${CONTENT_EPOCH}T00:00:00.000Z`);
    }
  });

  it("structural lastmod does NOT drift with the build/request time (truthfulness)", () => {
    const a = categorySitemapMeta("climate", new Date("2026-07-14T00:00:00Z"));
    const b = categorySitemapMeta("climate", new Date("2027-01-01T00:00:00Z"));
    expect(a.lastmod).toBe(b.lastmod); // same → we're not claiming daily edits
    expect(isForecastDrivenCategory("climate")).toBe(false);
    // …and the same for a category that MOVED tiers, so the move cannot smuggle in a drifting date.
    expect(categorySitemapMeta("compare", new Date("2026-07-14T00:00:00Z")).lastmod)
      .toBe(categorySitemapMeta("compare", new Date("2027-01-01T00:00:00Z")).lastmod);
  });

  it("a forecast category's lastmod DOES track the day", () => {
    expect(categorySitemapMeta("cities", new Date("2026-07-14T10:00:00Z")).lastmod).toBe("2026-07-14T00:00:00.000Z");
    expect(categorySitemapMeta("cities", new Date("2026-07-15T10:00:00Z")).lastmod).toBe("2026-07-15T00:00:00.000Z");
  });
});
