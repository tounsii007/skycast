import { afterEach, describe, expect, it, vi } from "vitest";
import { readControlledWeather } from "./controlled-weather";

const place = { lat: 50.809, lon: 8.77, countryCode: "DE" };

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("WetterGetter controlled forecasts", () => {
  it("keeps metadata and background callers in the backend cache", async () => {
    vi.stubEnv("BACKEND_URL", "http://api.test/api/v1/");
    vi.stubEnv("SKYCAST_INTERNAL_API_TOKEN", "fixture-only");
    const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetch);
    expect(await readControlledWeather(place, { cacheOnly: true })).toBeNull();
    expect(fetch).toHaveBeenCalledExactlyOnceWith("http://api.test/api/v1/controlled-weather/forecast",
      expect.objectContaining({ method: "POST", cache: "no-store", redirect: "error",
        body: JSON.stringify({ ...place, countryCode: undefined, country: "DE", days: 5, current: true, cacheOnly: true }) }));
  });

  it("refuses an expired forecast and has no legacy provider fallback", async () => {
    vi.stubEnv("BACKEND_URL", "http://api.test/api/v1");
    vi.stubEnv("SKYCAST_INTERNAL_API_TOKEN", "fixture-only");
    const fetch = vi.fn().mockResolvedValue(Response.json({
      validUntil: new Date(Date.now() - 1).toISOString(),
      forecast: { samples: [], days: [] }, source: { url: "https://weatherapi.com/" },
    }));
    vi.stubGlobal("fetch", fetch);
    expect(await readControlledWeather(place, { days: 14, current: false })).toBeNull();
    expect(fetch).toHaveBeenCalledExactlyOnceWith("http://api.test/api/v1/controlled-weather/forecast",
      expect.objectContaining({ body: JSON.stringify({ lat: place.lat, lon: place.lon, country: "DE",
        days: 14, current: false, cacheOnly: false }) }));
  });
});
