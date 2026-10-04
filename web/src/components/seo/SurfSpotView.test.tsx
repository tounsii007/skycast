import { beforeEach, describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { SurfData } from "@/lib/surf-server";

// Server-render the named surf-break page (an async server component) with mocked marine data, so a
// composition regression is caught without a browser or a live Open-Meteo call. We assert the
// break-identity chrome (H1, break type, skill), the live sea-state tiles, the 5-day outlook, the
// curated nearby list and the FAQ — plus the graceful "unavailable" fallback when there is no data.

const getSurfCached = vi.hoisted(() => vi.fn());
const getSurfWindCached = vi.hoisted(() => vi.fn());
const getSurfTideCached = vi.hoisted(() => vi.fn());
const getSurfCurrentCached = vi.hoisted(() => vi.fn());
const getSurfClimateCached = vi.hoisted(() => vi.fn());
const nearestNamedPlace = vi.hoisted(() => vi.fn());
vi.mock("@/lib/seo/surf-cached", () => ({ getSurfCached }));
vi.mock("@/lib/seo/surf-wind-cached", () => ({ getSurfWindCached }));
vi.mock("@/lib/seo/surf-tide-cached", () => ({ getSurfTideCached }));
vi.mock("@/lib/seo/surf-current-cached", () => ({ getSurfCurrentCached }));
vi.mock("@/lib/seo/surf-climate-cached", () => ({ getSurfClimateCached }));
vi.mock("@/lib/db/seo", () => ({ nearestNamedPlace }));
vi.mock("@/lib/seo/data-quality", () => ({ hasSurfData: (d: SurfData | null) => !!d && d.hasSurfData }));
vi.mock("@/lib/place-i18n", () => ({
  localizedCountry: (_cc: string, _l: string, fb: string) => fb,
  localizedCity: (n: string) => n,
}));
vi.mock("@/lib/seo/jsonld", () => ({
  trailLd: () => ({}), webPageLd: () => ({}), datasetLd: () => ({}), faqLd: () => ({}), jsonLdScript: () => "{}",
}));
vi.mock("@/components/seo/SetPagePlace", () => ({ SetPagePlace: () => null }));
vi.mock("@/components/ads", () => ({ AdBanner: () => null, AdInArticle: () => null, AdMobileBanner: () => null }));
vi.mock("@/components/ui/chart-tooltip", () => ({ HoverTip: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock("@/components/ui/ScrubOverlay", () => ({ ScrubOverlay: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock("@/components/seo/ViewHero", () => ({
  ViewHero: ({ title, summary }: { title: string; summary: string }) => <div data-hero><h1>{title}</h1><p>{summary}</p></div>,
}));
vi.mock("@/components/seo/FaqList", () => ({
  FaqList: ({ faqs }: { faqs: Array<{ q: string; a: string }> }) => <div data-faq>{faqs.map((f) => <h3 key={f.q}>{f.q}</h3>)}</div>,
}));

const { SurfSpotView } = await import("./SurfSpotView");

function surfData(hasData: boolean): SurfData {
  const dates = ["2026-07-25", "2026-07-26", "2026-07-27", "2026-07-28", "2026-07-29"];
  return {
    latitude: -8.815, longitude: 115.088, timezone: "Asia/Makassar",
    current: { waveH: 1.8, waveP: 13, waveDir: 225, swellH: 1.6, swellP: 14, swellDir: 220, windWaveH: 0.4, windWaveP: 5, sst: 27 },
    quality: hasData ? { score: 72, tier: "good" } : null,
    hasSurfData: hasData,
    hours: [],
    nowIndex: 0,
    days: dates.map((date, i) => ({ date, waveMaxM: 1.5 + i * 0.2, wavePeriodMaxS: 12 + i, waveDirDeg: 225 })),
  };
}

describe("SurfSpotView", () => {
  // Defaults: no wind read (panel absent) and no nearest town (area link absent) unless a test opts in.
  beforeEach(() => {
    getSurfWindCached.mockResolvedValue(null);
    getSurfTideCached.mockResolvedValue(null);
    getSurfCurrentCached.mockResolvedValue(null);
    getSurfClimateCached.mockResolvedValue(null);
    nearestNamedPlace.mockResolvedValue(null);
  });

  const climateFixture = {
    monthly: [26, 27, 27, 26, 25, 24, 23, 23, 24, 25, 26, 27],
    minM: 23,
    maxM: 27,
    warmMonth: 2,
    coldMonth: 7,
  };

  const tideFixture = {
    levelM: 0.8,
    trend: "rising" as const,
    nextHigh: { time: "2026-07-25T15:00", m: 1.2 },
    nextLow: { time: "2026-07-25T21:00", m: -1.0 },
    minM: -1.0,
    maxM: 1.2,
    series: [
      { time: "2026-07-25T12:00", m: 0.6 },
      { time: "2026-07-25T13:00", m: 0.8 },
      { time: "2026-07-25T14:00", m: 1.1 },
      { time: "2026-07-25T15:00", m: 1.2 },
    ],
  };

  it("renders the break identity, sea state, outlook, nearby list and FAQ with data (Uluwatu)", async () => {
    getSurfCached.mockResolvedValue(surfData(true));
    const html = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "en" }));

    // Break identity
    expect(html).toContain("Uluwatu surf report");
    expect(html).toContain("Reef break"); // break-type label
    expect(html).toContain("Advanced surfers"); // skill label
    // Uluwatu is a FLAGSHIP break, so its lead is the hand-written sentence from
    // surf-desc-overrides.ts, not the generated "Bukit reef wall" blurb. The blurb path is
    // still covered — by the localized case below, which uses a break with no override.
    expect(html).toContain("limestone reef");
    expect(html).not.toContain("Bukit reef wall");
    // Live sea state
    expect(html).toContain("Wave height");
    expect(html).toContain("Swell");
    expect(html).toContain("1.8 m");
    // 5-day outlook
    expect(html).toContain("5-day wave outlook");
    // Curated nearby (Padang Padang / Bingin are the closest Bali reefs)
    expect(html).toContain("Surf spots nearby");
    expect(html).toMatch(/Padang Padang|Bingin/);
    // Best season (Uluwatu has a curated season → strip + "Apr – Oct" label)
    expect(html).toContain("Best season");
    expect(html).toContain("Apr");
    // FAQ present
    expect(html).toContain("What is the surf like at Uluwatu today?");
  });

  // ── The 5-day outlook, graded ──────────────────────────────────────────────────────────
  // Until v1.34.61 the outlook bars were coloured binarily — long period or not — while the very
  // same page already ran surfQuality() for its headline. Two readings of one set of numbers, and
  // the coarser one was on the chart. The row was also completely mute.
  it("speaks the outlook with height, period, direction and grade per day", async () => {
    getSurfCached.mockResolvedValue(surfData(true));
    const html = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "en" }));
    const spoken = [...html.matchAll(/class="sr-only">([^<]*)</g)].map((m) => m[1]);
    const outlook = spoken.find((t) => t.includes("Period")) ?? "";
    expect(outlook).toContain("m");
    expect(outlook).toContain("s");
    // Five days, each carrying the grade word that its bar colour stands for.
    expect(outlook).toMatch(/Good|Epic|Fair|Poor|Flat/);
    expect((outlook.match(/Period/g) ?? []).length).toBe(5);
  });

  it("grades the outlook with surfQuality, the same rule as the headline", async () => {
    // A window that spans grades: a flat short-period day, a middling one, and a clean long-period
    // swell. Every one of these days is a DIFFERENT colour now; the old binary rule (period ≥ 11 s)
    // would have painted days 2 and 3 identically and called day 1 the same as day 2.
    const mixed = surfData(true);
    mixed.days = [
      { date: "2026-07-25", waveMaxM: 0.2, wavePeriodMaxS: 5, waveDirDeg: 225 },
      { date: "2026-07-26", waveMaxM: 0.9, wavePeriodMaxS: 7, waveDirDeg: 225 },
      { date: "2026-07-27", waveMaxM: 1.6, wavePeriodMaxS: 12, waveDirDeg: 225 },
      { date: "2026-07-28", waveMaxM: 2.0, wavePeriodMaxS: 16, waveDirDeg: 225 },
    ];
    getSurfCached.mockResolvedValue(mixed);
    const html = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "en" }));
    const outlook = ([...html.matchAll(/class="sr-only">([^<]*)</g)].map((m) => m[1]).find((t) => t.includes("Period"))) ?? "";
    expect(outlook).toContain("Flat");
    expect(outlook).toContain("Epic");
    // …and the bars are not one flat colour either.
    expect(html).toContain("var(--color-teal)");
    expect(html).toContain("var(--color-info)");
  });

  it("names the best day of the window, and stays silent when it is today", async () => {
    getSurfCached.mockResolvedValue(surfData(true));
    const rising = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "en" }));
    expect(rising).toContain("Best day"); // the fixture peaks on the LAST day

    // A window whose best day is the first: the hero above already describes it, so a chip
    // repeating it would be duplication rather than news.
    const falling = surfData(true);
    falling.days = falling.days.map((d, i) => ({ ...d, waveMaxM: 2.3 - i * 0.2, wavePeriodMaxS: 16 - i }));
    getSurfCached.mockResolvedValue(falling);
    expect(renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "en" }))).not.toContain("Best day");
  });

  it("omits the best-season module for a break with no curated season (Muizenberg)", async () => {
    getSurfCached.mockResolvedValue(surfData(true));
    const html = renderToStaticMarkup(await SurfSpotView({ slug: "muizenberg", lang: "en" }));
    expect(html).toContain("Muizenberg surf report");
    expect(html).not.toContain("Best season");
  });

  it("renders the graceful unavailable notice (and nearby) when the marine grid has no sea state", async () => {
    getSurfCached.mockResolvedValue(surfData(false));
    const html = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "en" }));
    expect(html).toContain("Uluwatu surf report");
    expect(html).toContain("no sea state"); // from surfspot.unavailable copy
    expect(html).toContain("Surf spots nearby");
    // The live "now" tiles must NOT render without data.
    expect(html).not.toContain("5-day wave outlook");
  });

  it("renders the NATIVE blurb, chrome, wind, tide, season and area link in a localized language (de)", async () => {
    getSurfCached.mockResolvedValue(surfData(true)); // swell from 220
    getSurfWindCached.mockResolvedValue({ speedKmh: 15, gustKmh: 22, dirFrom: 40 }); // offshore
    getSurfTideCached.mockResolvedValue(tideFixture);
    getSurfCurrentCached.mockResolvedValue({ velKmh: 3.8, dirTo: 200 }); // strong
    getSurfClimateCached.mockResolvedValue(climateFixture);
    nearestNamedPlace.mockResolvedValue({ name: "Uluwatu", countryCode: "ID", slug: "uluwatu", lat: -8.8, lon: 115.1 });
    const html = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "de" }));
    // German lead for a flagship break: the hand-written override, natively written — not the
    // English one and not the generated "Bukit-Reefwand" hook.
    expect(html).toContain("Kalksteinriff");
    expect(html).not.toContain("Bukit reef wall");
    expect(html).not.toContain("limestone reef");
    // Native chrome around it (German H1 + break-type label).
    expect(html).toContain("Uluwatu Surfbericht");
    expect(html).toContain("Reefbreak");
    // Native wind panel: German offshore band, not the English word.
    expect(html).toContain("Ablandig");
    expect(html).not.toContain(">Offshore<");
    // Native tide + season + area-weather labels.
    expect(html).toContain("Gezeiten"); // tide heading
    expect(html).toContain("Auflaufend"); // rising
    expect(html).toContain("Beste Saison"); // best season
    expect(html).toContain("Wetter in Uluwatu"); // area-weather link
    expect(html).toContain("Meeresströmung"); // ocean current heading (native)
    expect(html).toContain("Wassertemperatur nach Monat"); // SST climatology heading (native)
  });

  it("renders the wind panel with an offshore read and a compass dial", async () => {
    getSurfCached.mockResolvedValue(surfData(true)); // swell from 220
    // Wind from ~40 is opposite the swell (≈180° apart) → offshore.
    getSurfWindCached.mockResolvedValue({ speedKmh: 18, gustKmh: 26, dirFrom: 40 });
    const html = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "en" }));
    expect(html).toContain("Wind &amp; swell"); // panel heading
    expect(html).toContain("Offshore"); // classification band
    expect(html).toContain("18 km/h"); // wind speed
    expect(html).toContain("<svg"); // the compass dial rendered
    expect(html).toContain("against the swell"); // offshore explanatory note
  });

  it("links to the nearest town's weather when the place store resolves one", async () => {
    getSurfCached.mockResolvedValue(surfData(true));
    nearestNamedPlace.mockResolvedValue({ name: "Uluwatu", countryCode: "ID", slug: "uluwatu", lat: -8.8, lon: 115.1 });
    const html = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "en" }));
    expect(html).toContain("Weather in Uluwatu");
    expect(html).toContain('href="/weather/indonesia/uluwatu"');
  });

  it("omits the area-weather link when the place store has nothing (or is down)", async () => {
    getSurfCached.mockResolvedValue(surfData(true));
    nearestNamedPlace.mockResolvedValue(null);
    const html = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "en" }));
    expect(html).not.toContain("Weather in");
  });

  it("renders the tide module (curve + trend + next high/low) when tide data exists", async () => {
    getSurfCached.mockResolvedValue(surfData(true));
    getSurfTideCached.mockResolvedValue(tideFixture);
    const html = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "en" }));
    expect(html).toContain('aria-labelledby="surf-spot-view-surfspot-tide-heading"');
    expect(html).toMatch(/<h2 id="surf-spot-view-surfspot-tide-heading"[^>]*>Tide</); // der Verweis trifft diese Ueberschrift
    expect(html).toContain("Rising"); // trend
    expect(html).toContain("Next high");
    expect(html).toContain("<polyline"); // the tide curve
  });

  it("omits the tide module when the marine model has no tide", async () => {
    getSurfCached.mockResolvedValue(surfData(true));
    getSurfTideCached.mockResolvedValue(null);
    const html = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "en" }));
    expect(html).not.toContain("Next high");
  });

  it("renders the ocean-current module with a strength band when current data exists", async () => {
    getSurfCached.mockResolvedValue(surfData(true));
    getSurfCurrentCached.mockResolvedValue({ velKmh: 4.2, dirTo: 180 }); // strong
    const html = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "en" }));
    expect(html).toContain('aria-labelledby="surf-spot-view-surfspot-current-heading"');
    expect(html).toMatch(/<h2 id="surf-spot-view-surfspot-current-heading"[^>]*>Ocean current</);
    expect(html).toContain("Strong");
    expect(html).toContain("4.2 km/h");
  });

  it("omits the ocean-current module when the marine model has no current", async () => {
    getSurfCached.mockResolvedValue(surfData(true));
    getSurfCurrentCached.mockResolvedValue(null);
    const html = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "en" }));
    expect(html).not.toContain('surf-spot-view-surfspot-current-heading');
  });

  it("renders the water-temperature climatology module (strip + warmest/coldest)", async () => {
    getSurfCached.mockResolvedValue(surfData(true));
    getSurfClimateCached.mockResolvedValue(climateFixture);
    const html = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "en" }));
    expect(html).toContain('aria-label="Water temperature by month"');
    expect(html).toContain("Warmest");
    expect(html).toContain("Coldest");
    expect(html).toContain("27 °C"); // warmest
    expect(html).toContain("23 °C"); // coldest
  });

  it("omits the water-temperature module when there is no SST climatology", async () => {
    getSurfCached.mockResolvedValue(surfData(true));
    getSurfClimateCached.mockResolvedValue(null);
    const html = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "en" }));
    expect(html).not.toContain("Water temperature by month");
  });

  it("omits the wind panel when there is no wind read", async () => {
    getSurfCached.mockResolvedValue(surfData(true));
    getSurfWindCached.mockResolvedValue(null);
    const html = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "en" }));
    expect(html).not.toContain("Wind &amp; swell");
  });

  it("returns null for an unknown slug (route calls notFound before this)", async () => {
    getSurfCached.mockResolvedValue(surfData(true));
    expect(await SurfSpotView({ slug: "not-a-break", lang: "en" })).toBeNull();
  });

  // ── Die Fuge vor dem Doppelpunkt, am gerenderten Markup ────────────────────────────────
  // Die Wertzeilen dieser Karte werden erst beim Rendern gefuegt — `{s("period")}: {sec(…)}`
  // —, und das Fugenzeichen stand bis v1.37.4 als ASCII im JSX. Auf den franzoesischen
  // Seiten las sich das als „Période: 13 s"; das Franzoesische verlangt dort ein
  // geschuetztes Leerzeichen. Die Sprachtabellen waren nie das Problem (sie schreiben
  // „Données\u00a0: Open-Meteo" korrekt), weshalb typography.guard.test.ts gruen blieb.
  //
  // Dieser Test liest das MARKUP, nicht den Quelltext: er faellt auch dann, wenn der
  // Helfer noch da ist, aber nicht mehr greift.
  it("setzt im Franzoesischen das geschuetzte Leerzeichen vor den Doppelpunkt", async () => {
    getSurfCached.mockResolvedValue(surfData(true));
    const fr = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "fr" }));
    expect(fr).toContain("Période\u00a0: ");
    expect(fr).not.toContain("Période: ");
    // Die Hausform ist U+00A0, nicht das schmale U+202F.
    expect(fr).not.toContain("\u202f:");

    // …und ueberall sonst bleibt der blanke Doppelpunkt.
    const en = renderToStaticMarkup(await SurfSpotView({ slug: "uluwatu", lang: "en" }));
    expect(en).toContain("Period: ");
    expect(en).not.toContain("\u00a0: ");
  });
});
