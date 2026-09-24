import { describe, it, expect, vi } from "vitest";

// Server-render the air-quality-history page with mocked reanalysis data. Added with the iteration
// that gave its charts a voice (v1.34.57). This view was the worst case of the Tier-2 audit: a
// monthly bar row, a 24-hour row, three guideline rails and a 365-cell year calendar, and not one
// spoken sentence between them.
import { renderToStaticMarkup } from "react-dom/server";

const getAirHistoryCached = vi.hoisted(() => vi.fn());
vi.mock("@/lib/seo/air-cached", () => ({ getAirHistoryCached }));
vi.mock("@/lib/forecast-server", async (orig) => ({ ...(await orig() as object), getAirAnnualMeans: vi.fn(async () => []) }));
vi.mock("@/lib/db/seo", () => ({ topCitiesOf: vi.fn(async () => []) }));
vi.mock("@/lib/place-i18n", () => ({ localizedCity: (n: string) => n, localizedCountry: (_c: string, _l: string, fb: string) => fb }));
vi.mock("@/lib/seo/jsonld", () => ({ trailLd: () => ({}), placeLd: () => ({}), webPageLd: () => ({}), datasetLd: () => ({}), faqLd: () => ({}), jsonLdScript: () => "{}", viewPagePath: (v: string) => `/${v}/germany/berlin` }));
vi.mock("@/components/seo/SetPagePlace", () => ({ SetPagePlace: () => null }));
vi.mock("@/components/ads", () => ({ AdBanner: () => null, AdInArticle: () => null, AdMobileBanner: () => null }));
vi.mock("@/components/dashboard/MetricViz", () => ({ RingGauge: () => null }));

import { AirQualityHistory } from "@/components/seo/AirQualityHistory";


const city = { name: "Berlin", countryCode: "DE", lat: 52.52, lon: 13.4, slug: "berlin", pop: 3_600_000 } as never;

/** A year whose days fall in three different AQI bands, so the calendar's tally has something to
 *  distribute, and a monthly series that crosses a band boundary partway through the year. */
function history() {
  const days = Array.from({ length: 365 }, (_, i) => ({
    date: new Date(Date.UTC(2025, 0, 1) + i * 86_400_000).toISOString().slice(0, 10),
    usAqi: i % 5 === 0 ? 120 : i % 3 === 0 ? 75 : 30,
  }));
  return {
    firstYear: 2013, lastYear: 2025, hoursSampled: 105_000,
    overall: { pm25: 12.4, pm10: 19.8, no2: 22.1, o3: 55 },
    monthly: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, pm25: 8 + i * 1.5, usAqi: 40 + i })),
    yearly: Array.from({ length: 5 }, (_, i) => ({ year: 2021 + i, pm25: 14 - i * 0.5, usAqi: 50 - i, samples: 8760, complete: i < 4 })),
    hourOfDay: Array.from({ length: 24 }, (_, i) => ({ hour: i, pm25: 9 + (i % 12) })),
    calendar: days,
    trend: { direction: "improving", totalChange: -2.1, pctChange: -15, r2: 0.6 },
  };
}

async function render(lang: "en" | "de" = "en") {
  const el = await AirQualityHistory({ city, lang, slug: [] } as never);
  return renderToStaticMarkup(el as never);
}

const spoken = (html: string) => [...html.matchAll(/class="sr-only">([^<]*)</g)].map((m) => m[1]);

describe("AirQualityHistory page (SSR)", () => {
  it("speaks the guideline rails, the months, the day cycle and the calendar", async () => {
    getAirHistoryCached.mockResolvedValue(history());
    expect(spoken(await render())).toHaveLength(4);
  });

  it("gives every month its band, not just its height", async () => {
    getAirHistoryCached.mockResolvedValue(history());
    const months = spoken(await render()).find((t) => t.startsWith("Jan")) ?? "";
    // The fixture rises through the year, so the sentence has to change band partway: a single
    // band for all twelve would mean the rating was never applied per month.
    expect(months).toContain("Good");
    expect(months).toContain("Moderate");
    expect(months).toContain("Dec");
  });

  it("summarises the calendar as a distribution, not as 365 read-outs", async () => {
    getAirHistoryCached.mockResolvedValue(history());
    const tally = spoken(await render()).find((t) => /^\w+: \d+\./.test(t)) ?? "";
    // 365 cells each already carry their own label; read one after another they are noise. What a
    // heatmap actually says is how the year was distributed across the bands.
    expect(tally).toMatch(/Good: \d+/);
    expect(tally).toMatch(/Moderate: \d+/);
    // The counts are days, and they add up to the days that HAVE a reading — not to 365 blindly.
    const total = [...tally.matchAll(/: (\d+)/g)].reduce((sum, m) => sum + Number(m[1]), 0);
    expect(total).toBe(365);
  });

  it("places each pollutant against both its guideline marks", async () => {
    getAirHistoryCached.mockResolvedValue(history());
    const rails = spoken(await render()).find((t) => t.startsWith("PM2.5")) ?? "";
    expect(rails).toContain("PM10");
    expect(rails).toContain("NO₂");
    expect(rails).toContain("within guideline");
  });

  it("speaks in the page language", async () => {
    getAirHistoryCached.mockResolvedValue(history());
    const passages = spoken(await render("de"));
    // Built entirely from keys that were already translated into all 34 SEO languages — the
    // iteration deliberately added none, since air-history-i18n.test gates every new one.
    expect(passages.join(" ")).toContain("µg/m³");
    expect(passages.some((t) => t.startsWith("Jan"))).toBe(true);
  });
});
