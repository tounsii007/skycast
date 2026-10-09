import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { SolarData, SolarHour } from "@/lib/solar";
import type { PageLang } from "@/lib/seo/i18n-seo";
import { ps } from "@/lib/seo/i18n-seo-pages";

// Server-render the whole solar city page (an async server component) with mocked upstream data,
// so a rendering regression in the page composition — not just the pure engine — is caught without
// a browser. We assert the key sections appear (headline yield, cloud loss, best-window, output
// curve, 7-day outlook, components, satellite panel, city-link mesh, FAQ) and that the graceful
// "unavailable" fallback renders when there is no data.

// ── Mocks: keep the render pure + offline ──────────────────────────────────────────
const getSolarCached = vi.hoisted(() => vi.fn());
const getSolarClimoCached = vi.hoisted(() => vi.fn());
vi.mock("@/lib/seo/solar-cached", () => ({ getSolarCached, getSolarClimoCached }));
vi.mock("@/lib/db/seo", () => ({
  topCitiesOf: vi.fn(async () => [
    { name: "Hamburg", countryCode: "DE", lat: 53.55, lon: 10.0, slug: "hamburg", pop: 1_800_000 },
    { name: "Munich", countryCode: "DE", lat: 48.14, lon: 11.58, slug: "munich", pop: 1_500_000 },
  ]),
}));
vi.mock("@/lib/place-i18n", () => ({
  localizedCity: (n: string) => n,
  localizedCountry: (_cc: string, _l: string, fb: string) => fb,
}));
vi.mock("@/lib/seo/jsonld", () => ({
  trailLd: () => ({}), placeLd: () => ({}), webPageLd: () => ({}), datasetLd: () => ({}), faqLd: () => ({}),
  jsonLdScript: () => "{}",
  // Stubbed with the shape the real one answers (`/<view>/<country>/<place>`), not with a constant:
  // the page treats a null here as "this place has no publishable URL" and drops its own url-bearing
  // JSON-LD, so a mock returning undefined would silently exercise the wrong branch.
  viewPagePath: (view: string) => `/${view}/germany/berlin`,
}));
vi.mock("@/components/seo/SetPagePlace", () => ({ SetPagePlace: () => null }));
vi.mock("@/components/dashboard/MetricViz", () => ({ RingGauge: () => null }));
vi.mock("@/components/ads", () => ({ AdBanner: () => null, AdInArticle: () => null, AdMobileBanner: () => null }));
vi.mock("@/components/seo/FaqList", () => ({
  FaqList: ({ faqs }: { faqs: Array<{ q: string; a: string }> }) => (
    <div data-faq>{faqs.map((f) => <h3 key={f.q}>{f.q}</h3>)}</div>
  ),
}));

const { SolarWeather } = await import("./SolarWeather");

const city = { name: "Berlin", countryCode: "DE", lat: 52.52, lon: 13.4, pop: 3_600_000 };

function bellDay(date: string, peak: number, cloud = 1): SolarHour[] {
  return Array.from({ length: 24 }, (_, hr) => {
    const x = (hr - 12) / 6;
    const clear = Math.max(0, peak * (1 - x * x));
    const day = clear > 0;
    return {
      time: `${date}T${String(hr).padStart(2, "0")}:00`,
      ghi: day ? clear * cloud : 0, ghiClear: day ? clear : 0,
      dni: day ? clear * cloud * 0.7 : 0, dhi: day ? clear * cloud * 0.3 : 0, gti: day ? clear * cloud * 1.05 : 0,
      cloudCover: (1 - cloud) * 100, temperature: 20, isDay: day,
    };
  });
}

function data(withSatellite: boolean): SolarData {
  const dates = ["2026-07-25", "2026-07-26", "2026-07-27", "2026-07-28"];
  const hours = dates.flatMap((d, i) => bellDay(d, 900, i === 1 ? 0.5 : 0.85));
  return {
    latitude: 52.52, longitude: 13.4, timezone: "Europe/Berlin", elevationM: 34, hours,
    days: dates.map((date) => ({ date, shortwaveSumMj: 18, sunshineSeconds: 8 * 3600, daylightSeconds: 15 * 3600 })),
    satellite: withSatellite
      ? [
          { time: "2026-07-25T11:00", ghi: 700, ghiClear: 820, forecastGhi: 560 },
          { time: "2026-07-25T12:00", ghi: 760, ghiClear: 900, forecastGhi: 620 },
          { time: "2026-07-25T13:00", ghi: 740, ghiClear: 880, forecastGhi: 600 },
        ]
      : null,
  };
}

async function render(props: { withSatellite?: boolean; lang?: PageLang }) {
  getSolarCached.mockResolvedValue(data(props.withSatellite ?? true));
  // A full 12-month GHI climatology so the "typical output & annual yield" panel renders.
  getSolarClimoCached.mockResolvedValue({ years: 3, monthlyGhiKwh: [1.2, 2.1, 3.4, 4.8, 6.0, 6.6, 6.4, 5.6, 4.2, 2.7, 1.5, 1.0] });
  const el = await SolarWeather({ city, lang: props.lang ?? "en", slug: ["germany", "berlin"] });
  return renderToStaticMarkup(el);
}

describe("SolarWeather page (SSR)", () => {
  it("renders all the key sections for a covered city", async () => {
    const html = await render({ withSatellite: true });
    expect(html).toContain("Solar Forecast for Berlin"); // H1
    expect(html).toContain("kWh/kWp"); // specific-yield headline unit
    expect(html).toContain("Cloud loss");
    expect(html).toContain("Best window for self-consumption");
    expect(html).toContain("<svg"); // the output curve
    expect(html).toContain("7-day production outlook");
    expect(html).toContain("Irradiance components now");
    expect(html).toContain("Satellite nowcast"); // covered → panel present
    expect(html).toContain("Solar power in Germany"); // country city-link mesh
    expect(html).toContain("Hamburg");
    expect(html).toContain("Solar power worldwide");
    expect(html).toContain("How much solar power will Berlin generate today?"); // FAQ
    expect(html).toContain("Performance ratio"); // modelled-array row
    expect(html).not.toContain("NaN");
    expect(html).not.toContain("{city}"); // no unresolved placeholders
    expect(html).not.toContain("solar."); // no raw i18n keys leaked
  });

  // Every curve on this page spoke exclusively through colour and area until v1.34.54: three
  // charts, zero sr-only. A screenreader got the headline tiles and then silence.
  it("speaks every chart: the day curve, the week and the monthly resource", async () => {
    const html = await render({ withSatellite: true });
    expect(html).toContain("sr-only");
    // The day curve names its peak and then reads the hours off itself.
    expect(html).toContain("Peak output");
    // The week names each day's yield AND its grade — the bar colour's own word. The grade words
    // are the page's OWN sky labels, not a parallel vocabulary: a day at 90 % of its clear-sky
    // potential was a clear day. That also keeps the outlook inside copy that already ships in
    // all 34 languages (solar-locales.coverage would reject a new solar.* key without them).
    expect(html).toMatch(/Sunshine[^<]*h[^<]*(Clear|Partly cloudy|Cloudy|Overcast)/);
    // The twelve monthly bars are twelve nothings without this.
    expect(html).toContain("January");
    expect(html).toContain("December");
  });

  it("colours the week by its sky class, not by position in the row", async () => {
    const html = await render({ withSatellite: true });
    // The fixture's Sunday is the cloudy day, so the row cannot be one flat colour. Before, every
    // bar but the first was the same tinted gold and length was the only signal.
    const barColours = new Set([...html.matchAll(/max-w-\[2\.75rem\][^"]*" style="height:[^;]*;background:([^"]*)"/g)].map((m) => m[1]));
    expect(barColours.size).toBeGreaterThan(1);
    // And the colours are the page's own sky ramp, which the tile at the top already uses.
    expect(html).toContain("var(--color-warn)");
  });

  it("omits the satellite panel where there is no coverage", async () => {
    const html = await render({ withSatellite: false });
    expect(html).not.toContain("Satellite nowcast");
    expect(html).toContain("kWh/kWp"); // rest of the page still renders
  });

  it("renders localized German copy end to end", async () => {
    const html = await render({ withSatellite: true, lang: "de" });
    // 1310c2ec (v1.39.64) hat das Produktwort gemessen gewechselt: „solarwetter " schlaegt in der
    // Autovervollstaendigung Staedte vor, „solar prognose <stadt>" gibt NICHTS. Die H1 kommt seit
    // dem aus `ANSICHT_H1` in de-city-copy.ts und nicht mehr aus `solar.h1` der gemeinsamen
    // Vorlage — die traegt das alte Wort weiter, weil sie auch /de/solar-weather/italy/rome
    // bedient. Darum die VOLLE H1 samt Land: der alte Erwartungswert war ein Praefix und haette
    // ein verlorenes `{country}` am Ende nicht gesehen.
    expect(html).toContain("Solarwetter für Berlin, Germany");
    expect(html).toContain("Wolkenverlust");
    expect(html).toContain("Bestes Fenster für Eigenverbrauch");
    expect(html).toContain("Performance Ratio"); // German PV usage keeps the English term, capitalised
    expect(html).not.toContain("solar.");
  });

  // The performance-ratio tile was a string literal until v1.26.75 and said "Performance ratio" on all
  // 34 language pages (seen on /ar/solar-weather/germany/berlin, 15.09.2026).
  it.each(["ar", "ja", "ru", "pl"] as const)("names the performance ratio in the page language (%s)", async (lang) => {
    const html = await render({ withSatellite: true, lang });
    const label = ps(lang, "solar.performanceRatio");
    expect(label).not.toBe(ps("en", "solar.performanceRatio"));
    expect(html).toContain(label);
    expect(html).not.toContain("Performance ratio");
  });

  it("shows the graceful fallback when data is unavailable", async () => {
    getSolarCached.mockResolvedValue(null);
    const el = await SolarWeather({ city, lang: "en", slug: ["germany", "berlin"] });
    const html = renderToStaticMarkup(el);
    expect(html).toContain("temporarily unavailable");
    // No chart: the only <svg> allowed is the view's own menu tile in the shared page header.
    expect(html.replace(/<header[\s\S]*?<\/header>/, "")).not.toContain("<svg");
  });
});
