import { describe, it, expect } from "vitest";
import type { City } from "@/lib/world-cities";
import { SITE_URL } from "@/lib/site";
import { slugify } from "@/lib/slug";
import { projectionMetadata, projectionLd } from "@/lib/seo/climate-change";

/**
 * The per-city climate-change sub-pages must name the URL the SITEMAP lists — the store's
 * CANONICAL slug — and never slugify(name).
 *
 * Measured live on 29.08.2026, before this was fixed: /climate/munich answered 200 and declared
 * /climate/munchen its canonical, while sitemap-source.ts advertises /climate/munich (and
 * /climate/nuremberg → /climate/nurnberg, and every other exonym city). The hreflang cluster is
 * built from that same path, so the wrong URL went out 35 times per page as a CRAWL instruction
 * on top of the one canonical.
 *
 * The second shape is worse: /climate/369490429 canonicalised to https://weathervio.com/climate/ —
 * the HUB — because slugify("桂城街道") is the empty string and `/climate/${""}` collapses to the
 * directory. 732,909 inhabitants, indexable, in the sitemap, pointing at a listing page.
 */

/** München carries the curated exonym slug; slugify(name) would be "munchen". */
const munich: City = { name: "München", countryCode: "DE", lat: 48.14, lon: 11.58, pop: 1_512_491, slug: "munich" };

/** A place whose name slugifies to NOTHING and that arrives without a slug column — the
 *  live-geocoded shape. Every stored row has a publishable slug (7,391,669 checked 29.08.2026),
 *  so this is the guard case, not an everyday one. */
const noSlug: City = { name: "桂城街道", countryCode: "CN", lat: 23.02, lon: 113.13, pop: 732_909 };

const canonicalOf = (m: { alternates?: { canonical?: unknown } | null }): string | undefined =>
  m.alternates?.canonical == null ? undefined : String(m.alternates.canonical);

describe("projectionMetadata canonicalises to the store slug", () => {
  it("the premise: what the old slugify(name) path produced for these two places", () => {
    // Without these two facts the assertions below are just tautologies.
    expect(slugify(munich.name)).toBe("munchen"); // ≠ the store slug the sitemap lists
    expect(slugify(noSlug.name)).toBe(""); // `/climate/${""}` IS `/climate/`, the hub
  });

  it("uses the DB slug, not slugify(name) — /climate/munich, never /climate/munchen", () => {
    const m = projectionMetadata("future", munich, true, "en");
    expect(canonicalOf(m)).toBe(`${SITE_URL}/climate/munich/future`);
    expect(JSON.stringify(m)).not.toContain("munchen");
  });

  it("carries the SAME corrected path through every hreflang alternate", () => {
    const langs = projectionMetadata("heat-risk", munich, true, "en").alternates?.languages ?? {};
    const hrefs = Object.values(langs) as string[];
    // 35 = x-default + en + all 33 SEO languages (hasClimateLocale is complete, measured
    // 29.08.2026) — i.e. one wrong canonical used to become 35 wrong crawl instructions.
    expect(hrefs).toHaveLength(35);
    for (const href of hrefs) expect(href).toContain("/climate/munich/heat-risk");
  });

  it("prefixes the page language and keeps the English path as the cluster base", () => {
    expect(canonicalOf(projectionMetadata("future", munich, true, "de"))).toBe(`${SITE_URL}/de/climate/munich/future`);
  });

  it("names NO URL when the place has no publishable slug — never the /climate hub", () => {
    const m = projectionMetadata("future", noSlug, true, "en");
    expect(canonicalOf(m)).toBeUndefined();
    expect(m.alternates).toBeUndefined();
    expect(m.openGraph?.url).toBeUndefined();
    // A page whose own URL cannot be stated has no business in the index; `follow` keeps it a
    // normal crawlable page for the visitor already on it.
    expect(m.robots).toEqual({ index: false, follow: true });
    expect(JSON.stringify(m)).not.toContain(`${SITE_URL}/climate/`);
  });
});

describe("projectionLd puts ONE place identity in the BreadcrumbList", () => {
  it("the /weather crumb and the /climate crumb agree on the slug", () => {
    const ld = projectionLd("future", munich, "H1", "desc", [], ["Mean temperature"], "en");
    expect(ld).toContain("/weather/germany/munich");
    expect(ld).toContain("/climate/munich");
    expect(ld).toContain("/climate/munich/future");
    // The old shape: crumb 2 from cityPath (store slug), crumb 3 + leaf from slugify(name).
    expect(ld).not.toContain("munchen");
  });

  it("drops the path-bearing nodes rather than pointing them at the hub", () => {
    const ld = projectionLd("future", noSlug, "H1", "desc", [{ q: "q", a: "a" }], [], "en");
    expect(ld).not.toContain("/climate/");
    expect(ld).toContain("FAQPage");
  });
});
