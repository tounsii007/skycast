import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// Server-render an airport page with a mocked forecast. Added with the iteration that gave the
// page a MODEL rather than only a reading (v1.34.65): it stated the flight category for right now
// and stopped, while the hourly series it already held carries the four quantities that category
// is derived from.
const getForecastCached = vi.hoisted(() => vi.fn());
vi.mock("@/lib/seo/air-cached", async (orig) => ({
  ...(await orig() as object),
  getForecastCached,
  timezoneForCoords: vi.fn(async () => "Europe/Berlin"),
}));
vi.mock("@/components/seo/SetPagePlace", () => ({ SetPagePlace: () => null }));
vi.mock("@/components/ads", () => ({ AdBanner: () => null, AdInArticle: () => null, AdMobileBanner: () => null }));
vi.mock("@/lib/seo/jsonld", async (orig) => ({ ...(await orig() as object), jsonLdScript: () => "{}" }));

import { AirportWeatherView } from "@/components/seo/AirportWeatherView";

const T0 = "2026-09-24T12:00";
const hourIso = (i: number) => `2026-09-24T${String(12 + i).padStart(2, "0")}:00`;

/** `visibility` in metres per hour. A low ceiling needs a small temp/dew spread AND ≥50 % cloud —
 *  estimateCeilingFt returns Infinity below that, which is what "no ceiling" means. */
function forecast(hours: Array<{ visM: number; tempC?: number; humidity?: number; cloud?: number }>) {
  return {
    latitude: 50.03, longitude: 8.56, timezone: "Europe/Berlin",
    current: {
      time: T0, temperature: 14, humidity: 70, weatherCode: 3, windSpeed: 12, windDirection: 250,
      windGusts: 18, cloudCover: 60, pressure: 1014, visibility: hours[0].visM, uvIndex: 2,
      apparentTemperature: 13, precipitation: 0, isDay: true,
    },
    hourly: hours.map((h, i) => ({
      time: hourIso(i),
      temperature: h.tempC ?? 14, humidity: h.humidity ?? 70, weatherCode: 3,
      precipitationProbability: 10, isDay: true, windSpeed: 12, windDirection: 250,
      apparentTemperature: 13, windGusts: 18, precipitation: 0, uvIndex: 2,
      cloudCover: h.cloud ?? 60, pressure: 1014, visibility: h.visM,
    })),
    daily: Array.from({ length: 4 }, (_, i) => ({
      date: `2026-09-${24 + i}`, tempMax: 17, tempMin: 9, weatherCode: 3, precipitationProbability: 10,
      precipitationSum: 0, windSpeedMax: 20, uvIndexMax: 3,
      sunrise: `2026-09-${24 + i}T07:10`, sunset: `2026-09-${24 + i}T19:20`,
    })),
  };
}

async function render(hours: Parameters<typeof forecast>[0], lang: "en" | "de" = "en") {
  getForecastCached.mockResolvedValue(forecast(hours));
  return renderToStaticMarkup((await AirportWeatherView({ iata: "FRA", lang })) as never);
}

const spoken = (html: string) => [...html.matchAll(/class="sr-only">([^<]*)</g)].map((m) => m[1]);

/** Good visibility, then fog rolling in from the fourth hour. */
const FOGGING_IN = [
  { visM: 20_000 }, { visM: 18_000 }, { visM: 16_000 },
  { visM: 2_000 }, { visM: 1_200 }, { visM: 900 },
];
// Genuinely clear: good visibility AND under 50 % cloud, which is what "no ceiling" means —
// estimateCeilingFt returns Infinity below that. With 60 % cloud and a 5 K spread the ceiling
// lands near 2200 ft, which is MVFR however far you can see.
const CLEAR_ALL = Array.from({ length: 6 }, () => ({ visM: 20_000, cloud: 20 }));

describe("AirportWeatherView (SSR)", () => {
  it("works the category out for each coming hour, not just for now", async () => {
    const line = spoken(await render(FOGGING_IN)).find((t) => /VFR/.test(t)) ?? "";
    // The sentence leads with the turn, then reads all six hours — seven mentions in total.
    // The lead is the point: a screenreader user gets the answer before the list, not after it.
    expect(line).toMatch(/^\d{2}:\d{2}: (MVFR|IFR|LIFR)\. /);
    expect((line.match(/\d{2}:\d{2}: (VFR|MVFR|IFR|LIFR)/g) ?? []).length).toBe(7);
    // Fog drops it out of VFR — a row that never changes would mean the hourly data was ignored.
    expect(line).toMatch(/\b(MVFR|IFR|LIFR)\b/);
  });

  it("names the hour the category turns", async () => {
    const html = await render(FOGGING_IN);
    // Visibility collapses at the fourth hour of the window, which is 15:00 here.
    expect(html).toContain("15:00");
  });

  it("stays silent about a turn when the category holds all window", async () => {
    const html = await render(CLEAR_ALL);
    const line = spoken(html).find((t) => /VFR/.test(t)) ?? "";
    // Every hour VFR, and — the point of the case — no flip chip to name.
    expect((line.match(/\bVFR\b/g) ?? []).length).toBe(6);
    expect(line).not.toMatch(/\b(MVFR|IFR|LIFR)\b/);
  });

  it("drops the card entirely where the model reports no hourly visibility", async () => {
    // The met.no fallback carries no visibility. flightCategory() would then assume 10 SM for
    // every hour and draw a flat green wall that measures nothing — a confidence the data does
    // not support, on a page pilots read.
    const html = await render(Array.from({ length: 6 }, () => ({ visM: 0 })));
    expect(spoken(html).some((t) => /\d{2}:\d{2}: (VFR|MVFR|IFR|LIFR)/.test(t))).toBe(false);
  });

  it("carries the estimate caveat on the outlook, not only on the tile", async () => {
    const html = await render(FOGGING_IN);
    expect(html).toContain("not an official METAR/TAF");
  });
});
