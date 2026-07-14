import { describe, it, expect } from "vitest";
import { categorySitemapMeta, isForecastDrivenCategory, CONTENT_EPOCH } from "./lastmod";

const BUILD = new Date("2026-07-14T15:37:00Z");

describe("categorySitemapMeta", () => {
  it("forecast-driven categories are daily + today (real freshness)", () => {
    for (const cat of ["cities", "core", "air-quality", "pollen", "variants", "airports"]) {
      const meta = categorySitemapMeta(cat, BUILD);
      expect(meta.changefreq, cat).toBe("daily");
      expect(meta.lastmod, cat).toBe("2026-07-14T00:00:00.000Z"); // start of UTC day
      expect(isForecastDrivenCategory(cat)).toBe(true);
    }
  });

  it("mostly-static categories are monthly + the editorial epoch (NOT today)", () => {
    for (const cat of ["countries", "regions", "compare", "compare-picks", "events", "news", "weather-records"]) {
      const meta = categorySitemapMeta(cat, BUILD);
      expect(meta.changefreq, cat).toBe("monthly");
      expect(meta.lastmod, cat).toBe(`${CONTENT_EPOCH}T00:00:00.000Z`);
    }
  });

  it("other structural categories are weekly + epoch", () => {
    for (const cat of ["climate", "travel", "ski", "beach", "best-time-to-visit", "maps", "outdoor", "faq", "history", "best-weather"]) {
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
  });

  it("a forecast category's lastmod DOES track the day", () => {
    expect(categorySitemapMeta("cities", new Date("2026-07-14T10:00:00Z")).lastmod).toBe("2026-07-14T00:00:00.000Z");
    expect(categorySitemapMeta("cities", new Date("2026-07-15T10:00:00Z")).lastmod).toBe("2026-07-15T00:00:00.000Z");
  });
});
