import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// The geolocation-gated app views (map, long-range, severe, copilot) render only client-side,
// so their server HTML had no forecast values — a crawler saw a description of weather, not
// weather. ViewExampleForecast fills that with a fixed-anchor SSR table. These tests pin that it
// renders real figures for each variant, and degrades to nothing (never throws) when the upstream
// is down — the view must still ship its intro and FAQ.

const getForecastDirect = vi.hoisted(() => vi.fn());
vi.mock("@/lib/forecast-server", () => ({ getForecastDirect }));
vi.mock("@/lib/seo/air-cached", () => ({ timezoneForCoords: vi.fn(async () => "Europe/London") }));
// ExampleUntilLocated reads useLocation(), which needs a provider we do not mount in a
// static render. Stub the wrapper to a passthrough so the SSR content (what a crawler
// sees on first paint, before location resolves) is what these tests measure.
vi.mock("@/components/dashboard/ExampleUntilLocated", () => ({
  ExampleUntilLocated: ({ children }: { children: React.ReactNode }) => children,
}));

const { ViewExampleForecast } = await import("./ViewExampleForecast");

/** A forecast with `n` daily entries carrying every field the variants read. */
function forecast(n: number) {
  return {
    timezone: "Europe/London",
    current: { temperature: 14, weatherCode: 3 },
    // hasForecastData requires a valid current + hourly + daily; give it a minimal hourly array.
    hourly: Array.from({ length: 24 }, (_, i) => ({
      time: `2026-08-01T${String(i).padStart(2, "0")}:00`, temperature: 14, weatherCode: 3,
    })),
    daily: Array.from({ length: n }, (_, i) => ({
      date: `2026-08-${String(i + 1).padStart(2, "0")}`,
      weatherCode: 61,
      tempMax: 21 + i,
      tempMin: 12 + i,
      precipitationProbability: 40,
      windSpeedMax: 18,
      windGustsMax: 34,
      uvIndexMax: 5,
    })),
  };
}

const render = (el: React.ReactNode) => renderToStaticMarkup(el as React.ReactElement);

beforeEach(() => getForecastDirect.mockReset());

describe("renders real forecast values per variant", () => {
  it("hazard shows wind, gusts, rain and UV", async () => {
    getForecastDirect.mockResolvedValue(forecast(10));
    const html = render(await ViewExampleForecast({ variant: "hazard" }));
    expect(html).toContain("18 km/h"); // wind
    expect(html).toContain("34 km/h"); // gusts
    expect(html).toContain("40%");     // rain probability
    expect(html).toMatch(/>Gusts</);
  });

  it("outlook shows highs and lows for a two-week span", async () => {
    getForecastDirect.mockResolvedValue(forecast(14));
    const html = render(await ViewExampleForecast({ variant: "outlook", days: 14 }));
    expect(html).toContain("21°"); // first high
    expect(html).toContain("12°"); // first low
    expect((html.match(/<tr/g) ?? []).length).toBe(15); // header + 14 days
  });

  it("conditions shows a compact daily strip — WITH the rain column", async () => {
    getForecastDirect.mockResolvedValue(forecast(10));
    const html = render(await ViewExampleForecast({ variant: "conditions" }));
    expect(html).toContain("21°");
    expect(html).toContain("18 km/h");
    // Der Niederschlag ist hier keine Zierde: `conditions` ist das SSR-Ersatzstueck auf
    // /rain-nowcast ("Minute-by-minute precipitation"), /hourly-weather ("rain probability")
    // und /weather-map ("Live precipitation radar"). Ohne diese Spalte kuendigen drei Hubs
    // Regen an und liefern im HTML keinen einzigen Regenwert (Befund 11.10.2026).
    expect(html).toContain("40%");
  });

  it("names the anchor city so the example is not mistaken for the user's place", async () => {
    getForecastDirect.mockResolvedValue(forecast(10));
    const html = render(await ViewExampleForecast({ variant: "conditions" }));
    // Die Ueberschrift traegt den Ort — der englische Satz „Example for London, United Kingdom —
    // allow location above …" ist am 02.10.2026 weggefallen, weil es ihn in keiner der drei
    // Sprachtabellen gibt und er eine neue Zeichenkette in 34 Sprachen gekostet haette.
    expect(html).toMatch(/London/);
  });

  it("uebersetzt Spalten, Wochentage und Wetterlage in die Sprache der Seite", async () => {
    getForecastDirect.mockResolvedValue(forecast(10));
    const en = render(await ViewExampleForecast({ variant: "hazard", lang: "en" }));
    getForecastDirect.mockResolvedValue(forecast(10));
    const de = render(await ViewExampleForecast({ variant: "hazard", lang: "de" }));
    // Genau der Befund, gegen den das hier steht: /de trug dieselbe englische Tabelle.
    expect(en).toMatch(/>Gusts</);
    expect(de).toMatch(/>Böen</);
    expect(de).not.toMatch(/>Gusts</);
    expect(de).not.toMatch(/>Conditions</);
    // Und die erste Spalte, die am laengsten englisch blieb: die Wochentage.
    expect(de).toMatch(/>(Mo|Di|Mi|Do|Fr|Sa|So)</);
    expect(de).not.toMatch(/>(Mon|Tue|Wed|Thu|Fri|Sat|Sun)</);
  });
});

describe("degrades without throwing", () => {
  it("renders nothing when the upstream is unavailable", async () => {
    // The component catches a rejected fetch and returns null. We drive that through the FIRST
    // awaited call in the try (the zone lookup) so no getForecastDirect promise is left dangling
    // for Vitest to flag as unhandled — a runner artefact, not a component fault.
    const { timezoneForCoords } = await import("@/lib/seo/air-cached");
    (timezoneForCoords as unknown as ReturnType<typeof vi.fn>).mockImplementationOnce(async () => {
      throw new Error("upstream down");
    });
    await expect(ViewExampleForecast({ variant: "hazard" })).resolves.toBeNull();
  });

  it("renders nothing when the forecast has no days", async () => {
    getForecastDirect.mockResolvedValue(forecast(0));
    expect(render(await ViewExampleForecast({ variant: "outlook" }))).toBe("");
  });

  it("renders nothing when the forecast has no usable data", async () => {
    getForecastDirect.mockResolvedValue({ timezone: "UTC", current: null, hourly: [], daily: [] });
    expect(render(await ViewExampleForecast({ variant: "conditions" }))).toBe("");
  });
});
