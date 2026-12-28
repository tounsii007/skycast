import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api/internal-auth", () => ({ INTERNAL_API_CONFIGURED: false, INTERNAL_ACCEPT_HEADERS: {} }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("controlled weather in prebuilt HTML", () => {
  it("selects the controlled renderer in production even before runtime secrets exist", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("WEATHERVIO_BACKEND_ORIGIN", "");
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const { controlledWeatherUi, fetchControlledWeather } = await import("./controlled-weather");
    expect(controlledWeatherUi).toBe(true);
    expect(await fetchControlledWeather({ lat: 50.809, lon: 8.77, days: 5, current: true, cacheOnly: false })).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
});
