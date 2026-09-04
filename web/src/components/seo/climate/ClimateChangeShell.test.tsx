import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { City } from "@/lib/world-cities";
import { SITE_URL } from "@/lib/site";
import { viewPath } from "@/lib/seo/view-path";
import { CLIMATE_SUBPAGES, type SubSeg } from "@/lib/seo/climate-change";

// The chrome of the four climate-change sub-pages is where this page type does most of its
// internal linking: a breadcrumb rung, a four-tab strip and two explore chips, i.e. five to six
// links to /climate/<city> on EVERY sub-page in EVERY one of the 34 languages. It built them from
// slugify(city.name) while projectionMetadata's canonical had already moved to the store's
// curated exonym slug — so every page argued against its own canonical, and the data-less
// fallback minted a breadcrumb + WebPage on the alias as well.
//
// München: store slug "munich", slugify(name) "munchen". A city whose two spellings agree cannot
// tell the two rules apart, which is why the fixture is an exonym city.

// placeLd localizes the country too, so the stub has to answer for BOTH — a partial mock of a
// module the code under test grew a new import from fails at the call, not at the import.
vi.mock("@/lib/place-i18n", () => ({
  localizedCity: (n: string) => n,
  localizedCountry: (_cc: string, _l: string, fallback = "") => fallback,
}));
vi.mock("@/components/seo/SetPagePlace", () => ({ SetPagePlace: () => null }));
vi.mock("@/components/seo/FaqList", () => ({ FaqList: () => null }));
vi.mock("@/components/ads", () => ({ AdBanner: () => null, AdInArticle: () => null, AdMobileBanner: () => null }));

const { ClimateChangeShell, ClimateChangeFallback } = await import("./ClimateChangeShell");
const { projectionMetadata } = await import("@/lib/seo/climate-change");

const munich: City = { name: "München", slug: "munich", countryCode: "DE", lat: 48.14, lon: 11.58, pop: 1_512_000 };
/** Live-geocoded, no slug column — and slugify("桂城街道") is the EMPTY STRING, so the old
 *  `/climate/${citySlug(city)}` collapsed to "/climate/", the hub. */
const noSlug: City = { name: "桂城街道", countryCode: "CN", lat: 23.03, lon: 113.14, pop: 732_909 };

const shell = (city: City, opts: { lang?: string; active?: SubSeg; indexable?: boolean } = {}) =>
  renderToStaticMarkup(
    <ClimateChangeShell
      city={city}
      active={opts.active ?? "heat-risk"}
      h1="Heat risk"
      lead="Lead."
      modelCount={3}
      ld="[]"
      faqs={[]}
      lang={opts.lang ?? "en"}
      indexable={opts.indexable ?? true}
    >
      <p>body</p>
    </ClimateChangeShell>,
  );

/** The JSON-LD blocks a component emitted, parsed out of the rendered HTML. */
function ld(html: string): Array<Record<string, unknown>> {
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!m) throw new Error("no JSON-LD script in the rendered page");
  return JSON.parse(m[1]) as Array<Record<string, unknown>>;
}
const node = (blocks: Array<Record<string, unknown>>, type: string) => blocks.find((b) => b["@type"] === type);
function trailLeaf(blocks: Array<Record<string, unknown>>): string | undefined {
  const trail = node(blocks, "BreadcrumbList") as { itemListElement?: Array<{ item?: string }> } | undefined;
  return trail?.itemListElement?.at(-1)?.item;
}

describe("ClimateChangeShell — every link names the canonical place URL", () => {
  it("breadcrumb, all four tabs and both chips use the store slug, never slugify(name)", () => {
    const html = shell(munich);
    expect(html).toContain('href="/climate/munich"');
    for (const { seg } of CLIMATE_SUBPAGES) expect(html).toContain(`href="/climate/munich/${seg}"`);
    expect(html).toContain('href="/best-time-to-visit/munich"');
    expect(html).toContain('href="/weather/germany/munich"');
    expect(html).not.toContain("munchen");
  });

  it("the active tab is exactly the page's own canonical", () => {
    // The defect this file exists for is a page whose links disagree with its canonical tag. The
    // tab strip contains the page itself, so that one link is a direct equality check.
    for (const { seg } of CLIMATE_SUBPAGES) {
      const canonical = (projectionMetadata(seg, munich, true, "en").alternates as { canonical?: string }).canonical;
      expect(canonical).toBe(`${SITE_URL}/climate/munich/${seg}`);
      expect(shell(munich, { active: seg })).toContain(`href="${canonical!.slice(SITE_URL.length)}"`);
    }
  });

  it("appending the segment to the base path IS viewPath(view, place, sub)", () => {
    // The shell computes /climate/<city> once and appends the four segments rather than calling
    // viewPath four more times. That shortcut is only safe while the two agree — pinned here, as
    // the comment on subHref promises.
    const base = viewPath("climate", munich)!;
    for (const { seg } of CLIMATE_SUBPAGES) expect(`${base}/${seg}`).toBe(viewPath("climate", munich, seg));
  });

  it("carries the language prefix on every link (de)", () => {
    const html = shell(munich, { lang: "de" });
    expect(html).toContain('href="/de/climate/munich"');
    expect(html).toContain('href="/de/climate/munich/heat-risk"');
    expect(html).toContain('href="/de/best-time-to-visit/munich"');
    expect(html).toContain('href="/de/climate#methodology"');
  });

  it("drops every place link — but keeps the breadcrumb readable — when the place has no publishable slug", () => {
    const html = shell(noSlug);
    expect(html).not.toContain('href="/climate/"');
    expect(html).not.toContain('href="/best-time-to-visit/"');
    expect(html).not.toContain("/climate/heat-risk");
    // The rung is still NAMED, just not linked: a trail that loses its middle word reads as broken.
    expect(html).toContain("Climate");
    // The /weather rung is NOT built here — it is cityPath(), the same call projectionLd's rung 2
    // and placeLd's `url` make, so it is left alone on purpose rather than made to disagree with
    // them. Recorded, not asserted away: for a place with no publishable slug cityPath() collapses
    // to the COUNTRY hub (/weather/china), which is a real page but not this city. That belongs to
    // whoever owns lib/seo/place-format + lib/seo/jsonld, not to this shell.
    expect(html).toContain('href="/weather/china"');
  });

  it("still suppresses the tab strip and the gated chips below the 50k floor", () => {
    const html = shell(munich, { indexable: false });
    expect(html).not.toContain('href="/climate/munich/future"');
    expect(html).not.toContain('href="/best-time-to-visit/munich"');
    // The forecast chip is not gated — it is the city's primary page.
    expect(html).toContain('href="/weather/germany/munich"');
  });
});

describe("ClimateChangeFallback — its own JSON-LD states the same identity", () => {
  it("breadcrumb leaf and WebPage url equal the sub-page's canonical", () => {
    const html = renderToStaticMarkup(<ClimateChangeFallback city={munich} active="future" h1="H" lead="L" lang="en" />);
    const blocks = ld(html);
    const canonical = (projectionMetadata("future", munich, false, "en").alternates as { canonical?: string }).canonical;
    expect(canonical).toBe(`${SITE_URL}/climate/munich/future`);
    expect(trailLeaf(blocks)).toBe(canonical);
    expect(node(blocks, "WebPage")!.url).toBe(canonical);
    expect(html).toContain('href="/climate/munich"');
    expect(html).not.toContain("munchen");
  });

  it("emits Place only — no breadcrumb, no WebPage — where the URL is unstateable", () => {
    const html = renderToStaticMarkup(<ClimateChangeFallback city={noSlug} active="future" h1="H" lead="L" lang="en" />);
    const blocks = ld(html);
    expect(node(blocks, "BreadcrumbList")).toBeUndefined();
    expect(node(blocks, "WebPage")).toBeUndefined();
    expect(node(blocks, "City")).toBeDefined();
    expect(html).not.toContain('href="/climate/"');
  });
});
