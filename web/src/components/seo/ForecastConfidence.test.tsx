import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// Server-render the forecast-confidence page with a mocked ensemble. Added with the iteration that
// gave its two charts a voice (v1.34.58). The uncertainty cone is an aria-hidden <svg>, so it was
// completely mute; the rain row spoke only through bar height.
const getEnsembleCached = vi.hoisted(() => vi.fn());
vi.mock("@/lib/seo/ensemble-cached", () => ({ getEnsembleCached }));
vi.mock("@/lib/db/seo", () => ({ topCitiesOf: vi.fn(async () => []) }));
vi.mock("@/lib/place-i18n", () => ({
  localizedCity: (n: string) => n,
  localizedCountry: (_cc: string, _l: string, fb: string) => fb,
}));
vi.mock("@/lib/seo/jsonld", () => ({
  trailLd: () => ({}), placeLd: () => ({}), webPageLd: () => ({}), datasetLd: () => ({}), faqLd: () => ({}),
  jsonLdScript: () => "{}",
  viewPagePath: (view: string) => `/${view}/germany/berlin`,
}));
vi.mock("@/components/seo/SetPagePlace", () => ({ SetPagePlace: () => null }));
vi.mock("@/components/ads", () => ({ AdBanner: () => null, AdInArticle: () => null, AdMobileBanner: () => null }));

import { ForecastConfidence } from "@/components/seo/ForecastConfidence";

const city = { name: "Berlin", countryCode: "DE", lat: 52.52, lon: 13.4, slug: "berlin", pop: 3_600_000 } as never;
const D0 = Date.parse("2026-09-24T00:00:00Z");
const iso = (i: number) => new Date(D0 + i * 86_400_000).toISOString().slice(0, 10);

/** Confidence that holds for three days, breaks on the fourth, and RECOVERS on the fifth — the
 *  case that separates "reliable through" from "count every good day". */
function ensemble(levels: Array<"high" | "medium" | "low">) {
  return {
    latitude: 52.52, longitude: 13.4, timezone: "Europe/Berlin",
    memberCount: 31, model: "GEFS",
    nearTermSpread: 1.8, nearTermConfidence: "high",
    days: levels.map((c, i) => ({
      date: iso(i),
      tHighMedian: 20 - i, tLowMedian: 11 - i,
      tHighP10: 18 - i - i, tHighP90: 22 - i + i,
      tSpread: 2 + i,
      rainProb: i / 10, rainMedianMm: i * 0.8,
      confidence: c,
    })),
  };
}

async function render(levels: Array<"high" | "medium" | "low">, lang: "en" | "de" = "en") {
  getEnsembleCached.mockResolvedValue(ensemble(levels));
  const el = await ForecastConfidence({ city, lang, slug: [] } as never);
  return renderToStaticMarkup(el as never);
}

const spoken = (html: string) => [...html.matchAll(/class="sr-only">([^<]*)</g)].map((m) => m[1]);

describe("ForecastConfidence page (SSR)", () => {
  it("speaks the cone's own content — the p10–p90 band per day", async () => {
    const passages = spoken(await render(["high", "high", "medium", "low", "high"]));
    // The medians and the level are already in the table below, and that table IS their spoken
    // form. What only the cone carries is the band, so that is what the sentence adds.
    expect(passages[0]).toContain("range");
    expect(passages[0]).toMatch(/\d+°/);
  });

  it("speaks the rain row including the amount, which the table does not carry", async () => {
    const passages = spoken(await render(["high", "high", "medium", "low", "high"]));
    const rain = passages.find((t) => t.includes("mm")) ?? "";
    expect(rain).toContain("%");
    expect(rain).toContain("Median rainfall");
  });

  it("stops the reliable stretch at the FIRST break, not the last good day", async () => {
    // Day 4 recovers to "high" in this fixture. A forecast that is trustworthy Mon–Wed, wrong on
    // Thu and fine again on Fri is trustworthy through Wed — counting Friday would be cherry-picking.
    const html = await render(["high", "high", "medium", "low", "high"]);
    expect(html).toContain("Reliable through");
    const wd = new Intl.DateTimeFormat("en", { weekday: "short" }).format(new Date(`${iso(2)}T12:00:00`));
    expect(html).toContain(wd);
  });

  it("says so plainly when even the first day is uncertain", async () => {
    const html = await render(["low", "high", "high"]);
    expect(html).toContain("Even the near term is genuinely uncertain here.");
    expect(html).not.toContain("Reliable through");
  });

  it("speaks in the page language", async () => {
    const html = await render(["high", "medium", "low"], "de");
    expect(html).toContain("Verlässlich bis");
    expect(html).not.toContain("confidence."); // no raw i18n keys leaked
  });
});
