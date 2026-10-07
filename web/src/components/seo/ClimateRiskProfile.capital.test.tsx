// /climate-risk NOW CARRIES AN EVERGREEN PLACE PARAGRAPH — rendered, not just available.
//
// Until 07.10.2026 this was the one LIVE, sitemap-advertised per-city family (priority 0.8, the
// same city floor as /climate) with no evergreen place-specific text from any layer at all — not
// even the latitude paragraph from city-vertical-context that every other secondary view has, in
// all 34 languages. `climate-risk` is not a ContextView, so it was not in that composer either.
//
// WHY THIS IS A RENDER TEST AND NOT A UNIT TEST. The function returning a good string proves
// nothing about the page: the previous iteration of this layer wired the weather title into one
// of the route's two branches and the guards were all green, because a guard that counts call
// sites cannot see which branch answers. /climate-risk cannot be fetched from the local dev
// server either — its single-segment resolve goes through the place store, so the page answers
// "location not found" locally whatever the code says. Rendering the component is the one proof
// available, and it covers BOTH branches: the full profile and the data-less fallback.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { City } from "@/lib/world-cities";
import type { ClimateRiskBrief } from "@/lib/climate-projection-server";

vi.mock("@/lib/db/seo", () => ({
  topCitiesOf: vi.fn(async () => []),
  topWorldCities: vi.fn(async () => []),
}));
// Verbatim, so an assertion on the paragraph cannot be satisfied by a translation table.
vi.mock("@/lib/place-i18n", () => ({
  localizedCountry: (_cc: string, _l: string, fb: string) => fb,
  localizedCity: (n: string) => n,
}));
vi.mock("@/lib/seo/climate-risk-cached", () => ({
  getClimateRiskCached: vi.fn(async () => null),
  getClimateRiskOutcomeCached: vi.fn(async () => ({ brief: null, upstreamOk: true })),
}));
vi.mock("@/components/seo/SetPagePlace", () => ({ SetPagePlace: () => null }));
vi.mock("@/components/ads", () => ({ AdBanner: () => null, AdInArticle: () => null, AdMobileBanner: () => null }));
vi.mock("@/components/seo/FaqList", () => ({ FaqList: () => null }));
vi.mock("@/components/seo/ViewHero", () => ({ ViewHero: () => null }));
vi.mock("@/components/ui/Flag", () => ({ Flag: () => null }));
vi.mock("@/components/ui/ScrubOverlay", () => ({ ScrubOverlay: () => null }));
vi.mock("@/components/ui/chart-tooltip", () => ({ HoverTip: () => null }));

const { ClimateRiskProfile, ClimateRiskFallback } = await import("./ClimateRiskProfile");
const { capitalCityCopy } = await import("@/lib/seo/capital-city-copy");

/** Munich as the place store holds it — one of the eleven curated non-capital world cities in
 *  the table, and it carries written prose, so the paragraph is expected to be there. */
const munich: City = { name: "München", slug: "munich", countryCode: "DE", lat: 48.14, lon: 11.58, pop: 1_512_000 };
/** A place the table does NOT carry: the paragraph must be absent, not improvised. */
const nowhere: City = { name: "Kleinkleckersdorf", slug: "kleinkleckersdorf", countryCode: "DE", lat: 50, lon: 10, pop: 4_000 };

/** The same shape ClimateRiskProfile.test.tsx uses — a partial one crashed the component on
 *  `brief.models.length`, which is a fair reminder that this file renders the real thing. */
function brief(): ClimateRiskBrief {
  return {
    model: "MRI_AGCM3_2_S",
    models: ["MRI_AGCM3_2_S", "EC_Earth3P_HR"],
    baselinePeriod: { start: 1991, end: 2020 },
    futurePeriod: { start: 2021, end: 2049 },
    warming: 1.8,
    computedAt: "2026-08-29T00:00:00.000Z",
    stripes: Array.from({ length: 40 }, (_, i) => ({ year: 1991 + i, temp: 9 + i * 0.04 })),
    metrics: [
      { key: "meanTemp", baseline: 9.5, future: 11.3, deltaAbs: 1.8, deltaPct: 19, trend: "strong-increase", sense: "adverse", unit: "°C", agreement: 1 },
      { key: "heat", baseline: 12, future: 28, deltaAbs: 16, deltaPct: 133, trend: "very-strong-increase", sense: "adverse", unit: "d/yr", agreement: 1 },
      { key: "frost", baseline: 90, future: 62, deltaAbs: -28, deltaPct: -31, trend: "strong-decrease", sense: "benign", unit: "d/yr", agreement: 0.5 },
    ],
  };
}

const expected = capitalCityCopy("climaterisk", "en", munich)!;

describe("the climate-risk page carries the place paragraph", () => {
  it("has one to render at all", () => {
    expect(expected).toBeTruthy();
    // The measured words of this view, which the shipped title did not carry: `climate change
    // in <city>` came back for 10 of 10 capitals as the FIRST autocomplete suggestion, while
    // the page's own phrase `<city> climate risk` drew suggestions for 8 of 24 — and then as
    // "climate risk map / assessment / jobs", a finance term.
    expect(expected.toLowerCase()).toMatch(/climate change|warmer|2050/);
    expect(expected).toContain("München");
  });

  it("renders it on the FULL profile", async () => {
    const html = renderToStaticMarkup(await ClimateRiskProfile({ city: munich, slug: "munich", brief: brief(), lang: "en" }));
    expect(html).toContain(expected.slice(0, 60));
  });

  it("renders it on the DATA-LESS FALLBACK, which is where it is worth most", () => {
    // A real indexable 200 with its own canonical. The best-time view taught this: a scripted
    // wiring reached only one of its two render paths, and the one it missed was the degraded
    // page — exactly where a paragraph of real place-specific text matters more, not less.
    const html = renderToStaticMarkup(ClimateRiskFallback({ city: munich, slug: "munich", lang: "en" }));
    expect(html).toContain(expected.slice(0, 60));
  });

  it("renders nothing extra for a place the table does not carry", async () => {
    expect(capitalCityCopy("climaterisk", "en", nowhere)).toBeUndefined();
    const full = renderToStaticMarkup(await ClimateRiskProfile({ city: nowhere, slug: "kleinkleckersdorf", brief: brief(), lang: "en" }));
    const fb = renderToStaticMarkup(ClimateRiskFallback({ city: nowhere, slug: "kleinkleckersdorf", lang: "en" }));
    for (const html of [full, fb]) {
      expect(html).not.toContain("Climate change in");
      expect(html).not.toContain("undefined");
    }
  });

  it("renders nothing for another language, even for a city the table carries", () => {
    // The gate is English-only. German places on the German page are de-city-copy's business,
    // and this family is not one of the views it covers — so a German /climate-risk page keeps
    // exactly what it had, which is the point of a narrow gate.
    for (const lang of ["de", "fr", "pt", "nl", "ja", "it", "es"]) {
      expect(capitalCityCopy("climaterisk", lang, munich), lang).toBeUndefined();
      const html = renderToStaticMarkup(ClimateRiskFallback({ city: munich, slug: "munich", lang }));
      expect(html, lang).not.toContain("Climate change in");
    }
  });
});
