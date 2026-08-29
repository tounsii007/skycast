import { describe, it, expect } from "vitest";
import { categorySitemapMeta, isForecastDrivenCategory, CONTENT_EPOCH, CITY_DAILY_CHUNKS } from "./lastmod";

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

  // The city stream is ordered population DESC, so the chunk index is a population rank band and
  // the daily promise can stop where the top cities do. Before 2026-08-29 all 33 chunks claimed
  // "changed yesterday" every night — 128 642 URLs making one identical claim, which ranks nothing
  // above anything. Measured over the 13 days to that date: Googlebot re-fetched Sorochinsk 20×,
  // Ovakışla 17× and Yuntdağ 16× while touching 455 of the 4 000 largest cities.
  describe("cities: only the top chunks keep the daily promise", () => {
    it("chunks inside the top band are daily + today", () => {
      for (let chunk = 0; chunk < CITY_DAILY_CHUNKS; chunk++) {
        const meta = categorySitemapMeta("cities", BUILD, chunk);
        expect(meta.changefreq, `cities-${chunk}`).toBe("daily");
        expect(meta.lastmod, `cities-${chunk}`).toBe("2026-07-14T00:00:00.000Z");
      }
    });

    it("the long tail falls back to the structural epoch and does not drift with the build", () => {
      for (const chunk of [CITY_DAILY_CHUNKS, CITY_DAILY_CHUNKS + 1, 32]) {
        const meta = categorySitemapMeta("cities", BUILD, chunk);
        expect(meta.changefreq, `cities-${chunk}`).toBe("weekly");
        expect(meta.lastmod, `cities-${chunk}`).toBe(`${CONTENT_EPOCH}T00:00:00.000Z`);
        // The point of the whole change: the tail's date must stop moving every night.
        expect(categorySitemapMeta("cities", new Date("2027-01-01T00:00:00Z"), chunk).lastmod)
          .toBe(meta.lastmod);
      }
    });

    it("an UNKNOWN chunk keeps the category answer (never guess a URL out of its freshness)", () => {
      expect(categorySitemapMeta("cities", BUILD).changefreq).toBe("daily");
      expect(categorySitemapMeta("cities", BUILD).lastmod).toBe("2026-07-14T00:00:00.000Z");
    });

    it("the chunk index changes nothing for any other category", () => {
      // Only `cities` is population-ordered; a chunk index anywhere else is just a slice number,
      // and reading it as a rank band would demote arbitrary URLs of an unordered corpus.
      for (const cat of ["variants", "air-quality", "pollen", "airports", "core", "news"]) {
        expect(categorySitemapMeta(cat, BUILD, 99).lastmod, cat).toBe(categorySitemapMeta(cat, BUILD).lastmod);
        expect(categorySitemapMeta(cat, BUILD, 99).changefreq, cat).toBe(categorySitemapMeta(cat, BUILD).changefreq);
      }
    });

    it("the whole category is still forecast-driven (this narrows a claim, it drops no URL)", () => {
      expect(isForecastDrivenCategory("cities")).toBe(true);
    });
  });
});
