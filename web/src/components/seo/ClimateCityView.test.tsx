import { beforeEach, describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { Climate } from "@/lib/climate";
import { COPY_UNDER_REVISION } from "@/lib/seo/climate-city-facts";

// Server-render the per-city climate page (an async server component) with a mocked ERA5 brief, so
// a composition/localization regression is caught without a browser or a live climate pull. We
// assert the identity chrome (breadcrumb, H1, summary), the monthly-average bars, the records grid,
// the typical-year threshold days, the warming trend and the FAQ — plus the graceful fallback when
// there is no usable climate data, and that a localized language renders NATIVE copy.

// resolveCityLooseAny, not resolveCityLoose: the view moved to the resolver WITH the recovery
// chain (v1.23.67), so the mock has to sit on the same module the component imports.
const resolveCityLoose = vi.hoisted(() => vi.fn());
const getClimateCached = vi.hoisted(() => vi.fn());
const hasClimateData = vi.hoisted(() => vi.fn());
// NearbyInView is an ASYNC server component (it queries the place store for neighbours). This file
// renders through the synchronous renderToStaticMarkup, which cannot await a nested async child —
// it suspends and React reports "A component suspended while responding to synchronous input",
// failing every test in the file. Stub it like the other server children below; the component has
// its own coverage.
vi.mock("@/components/seo/NearbyInView", () => ({ NearbyInView: () => null }));
vi.mock("@/lib/seo/resolve-city-server", () => ({ resolveCityLooseAny: resolveCityLoose }));
vi.mock("@/lib/seo/climate-cached", () => ({ getClimateCached }));
vi.mock("@/lib/seo/climate-quality", () => ({ hasClimateData }));
vi.mock("@/lib/place-i18n", () => ({
  localizedCountry: (_cc: string, _l: string, fb: string) => fb,
  localizedCity: (n: string) => n,
}));
vi.mock("@/lib/seo/jsonld", () => ({
  trailLd: () => ({}), placeLd: () => ({}), webPageLd: () => ({}), datasetLd: () => ({}), faqLd: () => ({}), jsonLdScript: () => "{}",
}));
vi.mock("@/components/seo/SetPagePlace", () => ({ SetPagePlace: () => null }));
vi.mock("@/components/ads", () => ({ AdBanner: () => null, AdInArticle: () => null, AdMobileBanner: () => null }));
vi.mock("@/components/seo/AnimatedBars", () => ({
  AnimatedBars: ({ bars, unit }: { bars: Array<{ label: string; value: number }>; unit: string }) => (
    <div data-bars>{bars.map((b) => <span key={b.label}>{b.label}:{b.value}{unit}</span>)}</div>
  ),
}));
vi.mock("@/components/seo/FaqList", () => ({
  FaqList: ({ faqs }: { faqs: Array<{ q: string; a: string }> }) => <div data-faq>{faqs.map((f) => <h3 key={f.q}>{f.q}</h3>)}</div>,
}));

const { ClimateCityView } = await import("./ClimateCityView");

const rec = (date: string, value: number) => ({ date, value, top: [{ date, value }] });

function climate(): Climate {
  return {
    latitude: 48.14, longitude: 11.58, timezone: "Europe/Berlin",
    baseline: "1991–2020", refYear: 2025, refYearDays: 365,
    monthlyTempNormal: [0, 1, 5, 9, 14, 17, 19, 18, 14, 9, 4, 1],
    monthlyPrecipNormal: Array(12).fill(60),
    monthlyTempThisYear: Array(12).fill(10),
    monthlyAnomaly: Array(12).fill(0.5),
    annualAnomaly: 1.2, anomalyClass: "above",
    refYearPrecip: 720, baselinePrecip: 640, precipAnomalyPct: 13,
    warmest: rec("2019-06-26", 37.1),
    coldest: rec("1996-12-27", -18.2),
    wettest: rec("2016-06-01", 51),
    warmestNight: rec("2015-07-04", 21.6),
    coldestDay: rec("1997-01-01", -8),
    biggestSwing: rec("2011-04-10", 19),
    degreeDaysYear: { hdd: 0, cdd: 0 } as unknown as Climate["degreeDaysYear"],
    degreeDaysNormal: { hdd: 0, cdd: 0 } as unknown as Climate["degreeDaysNormal"],
    thresholdYear: { frost: 90, ice: 20, summer: 40, hot: 8, tropicalNights: 2 },
    thresholdNormal: { frost: 92, ice: 21, summer: 38, hot: 7, tropicalNights: 1 },
    trend: { annualMeans: [], slopePerDecade: 0.42, r2: 0.6, totalChange: 1.9, firstYear: 1979, lastYear: 2024 },
  };
}

const munich = { city: { name: "Munich", countryCode: "DE", lat: 48.14, lon: 11.58 }, countrySlug: "germany", citySlug: "munich" };

describe("ClimateCityView", () => {
  beforeEach(() => {
    resolveCityLoose.mockResolvedValue(munich);
    hasClimateData.mockReturnValue(true);
  });

  it("renders identity chrome, monthly bars, records, typical-year, trend and FAQ (Munich, en)", async () => {
    getClimateCached.mockResolvedValue(climate());
    const html = renderToStaticMarkup(await ClimateCityView({ slug: "munich", lang: "en" }));
    // Identity
    expect(html).toContain("Climate of Munich, Germany"); // H1
    expect(html).toContain("Average monthly temperature"); // bars heading
    expect(html).toContain("Jul:19°"); // localized month bar
    // Records
    expect(html).toContain("Hottest day");
    expect(html).toContain("37°C");
    expect(html).toContain("Warmest night");
    // Typical year threshold days (hot=7 present, tropicalNights=1 present)
    expect(html).toContain("A typical year in Munich");
    expect(html).toContain("Hot days");
    expect(html).toContain("Frost nights");
    // Trend
    expect(html).toContain("Long-term warming trend");
    expect(html).toContain("+0.42");
    // FAQ present
    expect(html).toContain("What is the climate like in Munich?");
    expect(html).toContain("What is the hottest month in Munich?");
  });

  // The twelve monthly bars were the only place on this page that carries the monthly means —
  // the record tiles, the typical-year counters and the warming stripes each say something else.
  // Mute, they did not merely duplicate a gap, they WERE the gap (v1.34.67).
  it("speaks the twelve monthly means, which nothing else on the page carries", async () => {
    const html = renderToStaticMarkup(await ClimateCityView({ slug: "munich", lang: "en" }));
    const spoken = [...html.matchAll(/class="sr-only">([^<]*)</g)].map((m) => m[1]);
    const months = spoken.find((t) => t.startsWith("January")) ?? "";
    expect(months).toContain("January");
    expect(months).toContain("December");
    expect((months.match(/°C/g) ?? []).length).toBe(12);
  });

  it("renders the derived fact paragraph, and drops it when the data supports nothing", async () => {
    // The engine and its 34 sentence files can be perfect and still reach no reader if the view
    // stops calling them. A typecheck cannot see that — an unused import compiles — so the wiring
    // is pinned here, in the only place that actually renders the component.
    //
    // The Munich fixture fires three of the five families: its twelve equal precipitation normals
    // put a quarter of the year in the wettest quarter (rainEven), its coldest day tops out at
    // −8 °C (cappedFreezing), and its trend reaches R² 0.6 across 45 years (fitClear). Its degree
    // days are zeroes, so `load` stays silent — which is the correct behaviour for absent data and
    // not an oversight in the fixture.
    getClimateCached.mockResolvedValue(climate());
    const html = renderToStaticMarkup(await ClimateCityView({ slug: "munich", lang: "en" }));
    if (COPY_UNDER_REVISION) {
      // The copy failed an adversarial meteorology review on 29.08.2026 and the paragraph is off
      // site-wide until it is rewritten. Asserting the ABSENCE keeps this test meaningful in the
      // meantime and makes the flag impossible to leave on by accident — remove it and the two
      // checks below start enforcing again.
      expect(html).not.toContain("never rose above freezing");
      return;
    }
    expect(html).toContain("never rose above freezing");
    expect(html).toContain("R²");

    // And the other half of the contract: silence where there is nothing worth saying. A trend too
    // short to read, an ordinary rainfall year and a coldest day that is merely cool.
    const dull = climate();
    dull.trend = { annualMeans: [], slopePerDecade: 0.42, r2: 0.25, totalChange: 1.9, firstYear: 2010, lastYear: 2024 };
    dull.monthlyPrecipNormal = [30, 30, 40, 50, 70, 90, 100, 95, 70, 50, 40, 35];
    dull.coldestDay = rec("1997-01-01", 6);
    dull.biggestSwing = rec("2011-04-10", 18);
    getClimateCached.mockResolvedValue(dull);
    const quiet = renderToStaticMarkup(await ClimateCityView({ slug: "munich", lang: "en" }));
    expect(quiet).not.toContain("never rose above freezing");
    expect(quiet).not.toContain("R²");
  });

  it("omits threshold tiles with a sub-1 average (ice/tropical stay if ≥1)", async () => {
    const c = climate();
    c.thresholdNormal = { frost: 0, ice: 0, summer: 40, hot: 8, tropicalNights: 0 };
    getClimateCached.mockResolvedValue(c);
    const html = renderToStaticMarkup(await ClimateCityView({ slug: "munich", lang: "en" }));
    expect(html).toContain("Summer days");
    expect(html).not.toContain("Frost nights");
    expect(html).not.toContain("Ice days");
  });

  it("renders the graceful fallback (no records/bars) when climate data is unusable", async () => {
    getClimateCached.mockResolvedValue(null);
    hasClimateData.mockReturnValue(false);
    const html = renderToStaticMarkup(await ClimateCityView({ slug: "munich", lang: "en" }));
    expect(html).toContain("Climate of Munich, Germany"); // H1 still there
    expect(html).not.toContain("Average monthly temperature"); // bars section absent
    expect(html).not.toContain("Hottest day");
  });

  it("renders NATIVE German copy in de (chrome + FAQ), not English", async () => {
    getClimateCached.mockResolvedValue(climate());
    const html = renderToStaticMarkup(await ClimateCityView({ slug: "munich", lang: "de" }));
    expect(html).toContain("Klima von Munich, Germany"); // H1 (native)
    expect(html).not.toContain("Climate of Munich, Germany");
    expect(html).toContain('dir="ltr"');
  });

  it("marks RTL direction for Arabic", async () => {
    getClimateCached.mockResolvedValue(climate());
    const html = renderToStaticMarkup(await ClimateCityView({ slug: "munich", lang: "ar" }));
    expect(html).toContain('dir="rtl"');
  });
});
