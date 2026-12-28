import { afterEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => vi.stubEnv("WEATHERVIO_BACKEND_ORIGIN", "http://127.0.0.1:9"));
vi.mock("@/lib/api/internal-auth", () => ({
  INTERNAL_API_CONFIGURED: true,
  INTERNAL_ACCEPT_HEADERS: { accept: "application/json" },
}));

import { controlledWeatherMetadata } from "./ControlledWeather";

const city = { name: "Fixture", countryCode: "DE", lat: 50.809, lon: 8.77, pop: 75000, timezone: "Europe/Berlin" };

afterEach(() => vi.unstubAllGlobals());

describe("controlled weather index metadata", () => {
  it("uses only the shared cache and counts available forecast days", async () => {
    const fetch = vi.fn<(url: string, options: RequestInit) => Promise<Response>>(async () => Response.json({
      validUntil: "2099-12-13T23:59:00Z",
      forecast: {
        days: [{ minC: 0, maxC: 4 }, { minC: null, maxC: null }, { minC: -1, maxC: 5 }],
        samples: [],
      },
    }));
    vi.stubGlobal("fetch", fetch);
    await expect(controlledWeatherMetadata(city, "14-days")).resolves.toEqual({ available: true, days: 2 });
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe("http://127.0.0.1:9/api/v1/controlled-weather/forecast");
    expect(options.cache).toBe("no-store");
    expect(JSON.parse(String(options.body))).toMatchObject({ days: 14, current: false, cacheOnly: true });
  });

  it("keeps the existing data gate closed for expired or missing data", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ validUntil: "2000-01-01T00:00:00Z" })));
    await expect(controlledWeatherMetadata(city)).resolves.toEqual({ available: false, days: 0 });
  });
});
