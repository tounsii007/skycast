import { describe, it, expect, vi } from "vitest";

// Server-render the flood-risk / river-weather page with mocked GloFAS data. Added with the
// iteration that gave its charts a voice (v1.34.56): the view draws an ensemble outlook, a
// monthly pattern and a 90-day hydrograph, and carried no sr-only at all — on a flood page the
// discharge curve is not decoration, it is the answer.
import { renderToStaticMarkup } from "react-dom/server";

const getFloodCached = vi.hoisted(() => vi.fn());
const getWarningsCached = vi.hoisted(() => vi.fn(async () => []));
const getFloodMembersCached = vi.hoisted(() => vi.fn(async () => null));
const getFloodDriversCached = vi.hoisted(() => vi.fn(async () => null));
vi.mock("@/lib/seo/air-cached", () => ({ getFloodCached, getWarningsCached, getFloodMembersCached, getFloodDriversCached }));
vi.mock("@/lib/db/seo", () => ({ topCitiesOf: vi.fn(async () => []) }));
vi.mock("@/lib/place-i18n", () => ({ localizedCity: (n: string) => n, localizedCountry: (_c: string, _l: string, fb: string) => fb }));
vi.mock("@/lib/seo/jsonld", () => ({ trailLd: () => ({}), placeLd: () => ({}), webPageLd: () => ({}), datasetLd: () => ({}), faqLd: () => ({}), jsonLdScript: () => "{}" }));
vi.mock("@/components/seo/SetPagePlace", () => ({ SetPagePlace: () => null }));
vi.mock("@/components/ads", () => ({ AdBanner: () => null, AdInArticle: () => null, AdMobileBanner: () => null }));
vi.mock("@/components/dashboard/MetricViz", () => ({ RingGauge: () => null }));

import { RiverFlood } from "@/components/seo/RiverFlood";


const city = { name: "Cologne", countryCode: "DE", lat: 50.94, lon: 6.96, slug: "cologne", pop: 1_080_000 } as never;
const D0 = Date.parse("2026-09-24T00:00:00Z");
const iso = (i: number) => new Date(D0 + i * 86_400_000).toISOString().slice(0, 10);

/** A river rising through the forecast window: the later days cross this cell's 2-year return
 *  level (4000 m³/s), so the outlook sentence has to change band partway through. */
function risingRiver() {
  return {
    lat: 50.94, lon: 6.96, snapDistanceKm: 0, units: "m³/s",
    current: 1200, currentDate: iso(0),
    trend7: 12, trend30: -4, trend90: 20,
    longTermMean: 1000, seasonalNormal: 1100, deviationPct: 9, percentile: 62,
    histMin: 400, histMax: 9000, p10: 700, p50: 1050, p90: 2400,
    climoStartYear: 1991, climoEndYear: 2020,
    monthlyNormal: Array.from({ length: 12 }, (_, i) => 900 + i * 40),
    monthlyHigh: Array.from({ length: 12 }, (_, i) => 1800 + i * 60),
    return2: 4000, return5: 6000, return20: 8000,
    risk: 0, forecastPeak: 4200, forecastPeakDate: iso(5), forecastPeakPercentile: 88,
    forecast: Array.from({ length: 10 }, (_, i) => ({
      date: iso(i), discharge: 1200 + i * 300, mean: 1200 + i * 300, median: 1200 + i * 300,
      min: 1000 + i * 250, max: 1500 + i * 400, p25: 1100 + i * 280, p75: 1400 + i * 350,
    })),
    past: Array.from({ length: 90 }, (_, i) => ({ date: iso(i - 90), discharge: 800 + (i % 30) * 25 })),
  };
}

async function render(lang: "en" | "de" = "en") {
  const el = await RiverFlood({ city, lang, slug: [], variant: "flood" } as never);
  return renderToStaticMarkup(el as never);
}

const spoken = (html: string) => [...html.matchAll(/class="sr-only">([^<]*)</g)].map((m) => m[1]);

describe("RiverFlood page (SSR)", () => {
  it("speaks all three charts", async () => {
    getFloodCached.mockResolvedValue(risingRiver());
    expect(spoken(await render())).toHaveLength(3);
  });

  it("bands each forecast day against this river's own return levels", async () => {
    getFloodCached.mockResolvedValue(risingRiver());
    const outlook = spoken(await render()).find((t) => t.includes("–")) ?? "";
    // The early days sit far below the 2-year level; the last ones cross it. A single flat band
    // across the whole window would mean the rule was never applied per day.
    expect(outlook).toContain("Low");
    expect(outlook).toContain("Elevated");
    expect(outlook).toContain("m³/s");
  });

  it("reads the hydrograph the way a reader would, not as ninety numbers", async () => {
    getFloodCached.mockResolvedValue(risingRiver());
    const past = spoken(await render()).find((t) => t.includes("Lowest")) ?? "";
    expect(past).toContain("Lowest");
    expect(past).toContain("Highest");
    // Four landmarks, not one entry per day.
    expect((past.match(/m³\/s/g) ?? []).length).toBe(4);
  });

  it("names all twelve months of the seasonal pattern", async () => {
    getFloodCached.mockResolvedValue(risingRiver());
    const season = spoken(await render()).find((t) => t.includes("January")) ?? "";
    expect(season).toContain("January");
    expect(season).toContain("December");
  });

  it("speaks in the page language", async () => {
    getFloodCached.mockResolvedValue(risingRiver());
    const passages = spoken(await render("de"));
    expect(passages.some((t) => t.includes("Tiefster Wert"))).toBe(true);
    expect(passages.some((t) => t.includes("Januar"))).toBe(true);
  });
});
