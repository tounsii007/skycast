import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// Server-render the rain-nowcast city page with mocked upstream data. The view had no SSR test at
// all until v1.34.55; it was added with the iteration that gave its two charts a voice, because
// the thing worth pinning is exactly what a render produces and a source grep cannot see — that
// the spoken passages carry the BANDS and TIMES, not just the word "sr-only".
const getNowcastCached = vi.hoisted(() => vi.fn());
vi.mock("@/lib/seo/nowcast-cached", () => ({ getNowcastCached }));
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
vi.mock("@/components/seo/CityRadarMap", () => ({ CityRadarMap: () => null }));

import { RainNowcast } from "@/components/seo/RainNowcast";

const city = { name: "Berlin", countryCode: "DE", lat: 52.52, lon: 13.4, slug: "berlin", pop: 3_600_000 } as never;
const T0 = Date.parse("2026-09-24T14:00:00Z");

/** A dry-then-wet-then-dry window: four wet quarter-hours in the middle, and two dry hours at the
 *  front. It exercises both spans and both pills at once. */
function shower() {
  return {
    stepMinutes: 15,
    degraded: false,
    startsInMin: 30,
    stopsInMin: 90,
    current: { rainingNow: false, precipMm: 0, phase: "none", intensity: "none", tempC: 14, humidity: 70 },
    steps: Array.from({ length: 8 }, (_, i) => ({
      time: new Date(T0 + i * 15 * 60_000).toISOString(),
      minFromNow: i * 15,
      precipMm: i >= 2 && i <= 5 ? 0.6 : 0,
      phase: i >= 2 && i <= 5 ? "rain" : "none",
    })),
    hours: Array.from({ length: 6 }, (_, i) => ({
      time: new Date(T0 + i * 3_600_000).toISOString(),
      probabilityPct: i < 2 ? 5 : i < 4 ? 70 : 10,
      precipMm: i >= 2 && i < 4 ? 1.2 : 0,
    })),
  };
}

async function render(lang: "en" | "de" = "en") {
  const el = await RainNowcast({ city, lang, slug: [] });
  return renderToStaticMarkup(el as never);
}

const spoken = (html: string) => [...html.matchAll(/class="sr-only">([^<]*)</g)].map((m) => m[1]);

describe("RainNowcast page (SSR)", () => {
  it("speaks the 15-minute timeline as bands with their clock times", async () => {
    getNowcastCached.mockResolvedValue(shower());
    const passages = spoken(await render());
    // Twelve pills at twelve heights are twelve nothings read aloud. The sentence collapses them
    // into the runs a reader would actually describe — not one number per step.
    expect(passages[0]).toMatch(/No rain .*Light rain .*No rain/);
    expect(passages[0]).toMatch(/\d{2}:\d{2}|\d{1,2}:\d{2}\s?(AM|PM)/);
  });

  it("speaks every hour of the probability row, with the amount where there is one", async () => {
    getNowcastCached.mockResolvedValue(shower());
    const passages = spoken(await render());
    expect(passages[1]).toContain("70 %");
    expect(passages[1]).toContain("1.2 mm");
    // All six hours, not a summary of them.
    expect((passages[1].match(/%/g) ?? []).length).toBe(6);
  });

  it("names the window total and the driest stretch", async () => {
    getNowcastCached.mockResolvedValue(shower());
    const html = await render();
    // 4 steps x 0.6 mm — the one number twelve bars cannot be read off.
    expect(html).toContain("Total");
    expect(html).toContain("2.4");
    // The counterpart to the peak pill: the longest run that stays plannably dry.
    expect(html).toContain("Driest stretch");
  });

  it("withholds the driest stretch when no run of hours stays dry", async () => {
    const wet = shower();
    wet.hours = wet.hours.map((hr) => ({ ...hr, probabilityPct: 80 }));
    getNowcastCached.mockResolvedValue(wet);
    const html = await render();
    expect(html).not.toContain("Driest stretch");
    expect(html).toContain("Peak"); // the rest of the card still stands
  });

  it("withholds the total when nothing falls in the window", async () => {
    const dry = shower();
    dry.steps = dry.steps.map((st) => ({ ...st, precipMm: 0, phase: "none" }));
    dry.startsInMin = null as never;
    dry.stopsInMin = null as never;
    getNowcastCached.mockResolvedValue(dry);
    const html = await render();
    expect(html).not.toContain(">Total<");
    expect(spoken(html)[0]).toContain("No rain");
  });

  it("speaks in the page language", async () => {
    getNowcastCached.mockResolvedValue(shower());
    const html = await render("de");
    expect(html).toContain("Summe");
    expect(html).toContain("Trockenste Strecke");
    expect(spoken(html)[0]).toContain("Leichter Regen");
    expect(html).not.toContain("nowcast."); // no raw i18n keys leaked
  });
});
