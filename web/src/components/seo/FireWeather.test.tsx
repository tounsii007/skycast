import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// Server-render the fire-weather page with mocked upstream data. Added with the iteration that
// gave the 7-day danger row a voice (v1.34.59): the bars were colour-banded but silent, and both
// reads a week of fire-danger bars is actually consulted for had to be counted off them by eye.
const getFireCached = vi.hoisted(() => vi.fn());
vi.mock("@/lib/seo/fire-cached", () => ({ getFireCached }));
vi.mock("@/lib/db/seo", () => ({ topCitiesOf: vi.fn(async () => []) }));
vi.mock("@/lib/place-i18n", () => ({
  localizedCity: (n: string) => n,
  localizedCountry: (_cc: string, _l: string, fb: string) => fb,
}));
vi.mock("@/lib/seo/jsonld", () => ({
  trailLd: () => ({}), placeLd: () => ({}), webPageLd: () => ({}), datasetLd: () => ({}), faqLd: () => ({}),
  jsonLdScript: () => "{}",
  viewPagePath: (view: string) => `/${view}/spain/seville`,
}));
vi.mock("@/components/seo/SetPagePlace", () => ({ SetPagePlace: () => null }));
vi.mock("@/components/ads", () => ({ AdBanner: () => null, AdInArticle: () => null, AdMobileBanner: () => null }));

import { FireWeather } from "@/components/seo/FireWeather";

const city = { name: "Seville", countryCode: "ES", lat: 37.39, lon: -5.99, slug: "seville", pop: 690_000 } as never;
const D0 = Date.parse("2026-09-24T00:00:00Z");
const iso = (i: number) => new Date(D0 + i * 86_400_000).toISOString().slice(0, 10);

/** Scores that rise into "high" mid-week and peak on day 4 — so the two chips point at
 *  DIFFERENT days and neither can be faked by taking the first or the last column. */
function fireWeek(scores: number[], bands: Array<"low" | "moderate" | "high" | "veryHigh" | "extreme">) {
  return {
    latitude: 37.39, longitude: -5.99, timezone: "Europe/Madrid",
    current: { tempC: 34, rhPct: 22, windKmh: 18, gustKmh: 31, vpdKpa: 3.1, isDay: true },
    daysSinceRain: 12,
    score: scores[0], danger: bands[0],
    days: scores.map((sc, i) => ({
      date: iso(i),
      tMaxC: 30 + i, rhMinPct: 30 - i * 2, windMaxKmh: 15 + i,
      precipSumMm: 0, daysSinceRain: 12 + i,
      score: sc, danger: bands[i],
    })),
  };
}

async function render(lang: "en" | "de" = "en") {
  const el = await FireWeather({ city, lang, slug: [] } as never);
  return renderToStaticMarkup(el as never);
}

const spoken = (html: string) => [...html.matchAll(/class="sr-only">([^<]*)</g)].map((m) => m[1]);
const wd = (i: number) => new Intl.DateTimeFormat("en", { weekday: "short" }).format(new Date(`${iso(i)}T12:00:00`));

const RISING = () => fireWeek([30, 45, 62, 88, 70, 55, 40], ["low", "moderate", "high", "veryHigh", "high", "moderate", "moderate"]);

describe("FireWeather page (SSR)", () => {
  it("speaks the week with each day's score, band and the drivers behind it", async () => {
    getFireCached.mockResolvedValue(RISING());
    const week = spoken(await render())[0] ?? "";
    expect(week).toContain("Very high");
    expect(week).toContain("Humidity");
    expect(week).toContain("Wind");
    // Seven days, not a summary of them.
    expect((week.match(/°C/g) ?? []).length).toBe(7);
  });

  it("names the worst day by score, not by band", async () => {
    getFireCached.mockResolvedValue(RISING());
    const html = await render();
    expect(html).toContain("Worst day");
    // Day 3 (88) is the peak. Day 2 and day 4 are both "high", so a band-first rule would have
    // picked the wrong column — inside one band the higher score is the day you do not grill on.
    expect(html).toContain(wd(3));
  });

  it("names the day danger first crosses into high, and not the peak day", async () => {
    getFireCached.mockResolvedValue(RISING());
    const html = await render();
    expect(html).toContain("High danger from");
    expect(html).toContain(wd(2)); // first "high" is day 2, the peak is day 3
  });

  it("withholds the crossing chip when today is already high", async () => {
    // The headline tile above already says so; repeating it in a chip is duplication, not news.
    getFireCached.mockResolvedValue(fireWeek([88, 70, 60, 50, 40, 35, 30], ["veryHigh", "high", "high", "moderate", "moderate", "low", "low"]));
    const html = await render();
    expect(html).not.toContain("High danger from");
    expect(html).toContain("Worst day"); // the rest of the card still stands
  });

  it("speaks in the page language", async () => {
    getFireCached.mockResolvedValue(RISING());
    const html = await render("de");
    expect(html).toContain("Schlimmster Tag");
    expect(html).toContain("Hohe Gefahr ab");
    expect(html).not.toContain("fire.");
  });
});
