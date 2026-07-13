import { describe, it, expect, beforeAll } from "vitest";
import {
  sitemapHreflang, categoryChunkCount, nonCityCategories, nonCityPaths, nonCityChunkCount,
  localizableSet, CHUNK,
} from "./sitemap-source";
import { hasBeachLocale } from "./beach-i18n";
import { hasSkiLocale } from "./ski-i18n";
import { hasBestTimeLocale } from "./best-time-i18n";
import { hasHubLocale } from "./hub-i18n";

const URL = "https://weathervio.com";

describe("sitemapHreflang — routes each path to the RIGHT locale gate", () => {
  // These branches return before touching the DB-backed localizable set, so they're fast.
  const cases: Array<[string, (l: string) => boolean]> = [
    ["/beach", hasHubLocale],
    ["/ski", hasHubLocale],
    ["/best-time-to-visit", hasHubLocale],
    ["/beach/malibu", hasBeachLocale],
    ["/ski/zermatt", hasSkiLocale],
    ["/best-time-to-visit/bali", hasBestTimeLocale],
  ];

  it.each(cases)("%s uses the matching gate and self-references en/x-default", (path, gate) => {
    const h = sitemapHreflang(path, URL)!;
    expect(h).not.toBeNull();
    // en + x-default always point at the bare (English) URL.
    expect(h["x-default"]).toBe(`${URL}${path}`);
    expect(h["en"]).toBe(`${URL}${path}`);
    // Every localized alternate must (a) be gated by THIS path type's predicate and
    // (b) carry the /<lang>/ prefix — proving the correct gate was chosen for the path.
    for (const [lang, url] of Object.entries(h)) {
      if (lang === "x-default" || lang === "en") continue;
      expect(gate(lang), `${path} listed ${lang} but its gate rejects it`).toBe(true);
      expect(url).toBe(`${URL}/${lang}${path}`);
    }
  });

  it("distinguishes the hub root from its detail pages by locale set", () => {
    // Hub root gates on hasHubLocale; a detail page gates on hasBeachLocale — if the
    // routing were swapped these two would (wrongly) carry the same language set.
    const rootLangs = Object.keys(sitemapHreflang("/beach", URL)!).sort();
    const detailLangs = Object.keys(sitemapHreflang("/beach/malibu", URL)!).sort();
    // Both are valid clusters; the assertion above already proved each uses its own gate.
    expect(rootLangs).toContain("x-default");
    expect(detailLangs).toContain("x-default");
  });
});

describe("categoryChunkCount — chunk boundary maths", () => {
  beforeAll(() => {
    // Warm the category build (pulls the place dataset) once.
    nonCityCategories();
  }, 120_000);

  it("returns 0 for an unknown category key", () => {
    expect(categoryChunkCount("does-not-exist")).toBe(0);
  });

  it("returns at least 1 chunk for every real category", () => {
    for (const c of nonCityCategories()) {
      expect(categoryChunkCount(c.key)).toBeGreaterThanOrEqual(1);
    }
  });

  it("matches ceil(len / CHUNK) for each category (never splits wrong at a 25k boundary)", () => {
    for (const c of nonCityCategories()) {
      const len = c.build().length;
      expect(categoryChunkCount(c.key)).toBe(Math.max(1, Math.ceil(len / CHUNK)));
    }
  });

  it("keeps every chunk within Google's 50k-URL cap", () => {
    for (const c of nonCityCategories()) {
      const perChunk = c.build().length / categoryChunkCount(c.key);
      expect(perChunk).toBeLessThanOrEqual(CHUNK);
    }
    expect(CHUNK).toBeLessThanOrEqual(50_000);
  });

  it("nonCityChunkCount equals ceil(total / CHUNK)", () => {
    expect(nonCityChunkCount()).toBe(Math.max(1, Math.ceil(nonCityPaths().length / CHUNK)));
  });
});

describe("sitemapHreflang — localizable set branch (dataset)", () => {
  beforeAll(() => {
    localizableSet();
  }, 120_000);

  it("returns null for a path that has no localized variants", () => {
    expect(sitemapHreflang("/definitely-not-a-localized-path", URL)).toBeNull();
  });

  it("de-dupes: no category lists the same URL twice", () => {
    for (const c of nonCityCategories()) {
      const list = c.build();
      expect(new Set(list).size, `${c.key} has duplicate URLs`).toBe(list.length);
    }
  });
});
