import { describe, expect, it, vi } from "vitest";
import { legacyWeatherProxy, legacyWeatherTarget } from "./weather-egress";
import { ssrFetch } from "./upstream";

describe("legacy weather egress", () => {
  it("finds old mirrors, keyed customer targets and provider-domain subdomains", () => {
    expect(legacyWeatherTarget("https://customer-api.open-meteo.com./v1/forecast")).toBe(true);
    expect(legacyWeatherTarget(new Request("https://api.weatherapi.com/v1/forecast.json?key=synthetic-secret"))).toBe(true);
    expect(legacyWeatherTarget(new URL("https://data.weather.gov.hk/weatherAPI/opendata/weather.php"))).toBe(true);
  });
  it("allows internal backend traffic and avoids matches in the request path", () => {
    expect(legacyWeatherTarget("http://api:8080/api/v1/controlled-weather/forecast")).toBe(false);
    expect(legacyWeatherTarget("https://weatherapi.com.example.test/open-meteo.com")).toBe(false);
  });
  it("blocks legacy backend relay paths without blocking controlled forecasts", () => {
    expect(legacyWeatherProxy("http://api:8080/api/v1/om/forecast")).toBe(true);
    expect(legacyWeatherProxy("http://api:8080/api/v1/ext/met-no")).toBe(true);
    expect(legacyWeatherProxy("http://api:8080/api/v1/ext/data?url=https%3A%2F%2Fapi.weather.gov%2Ffoo")).toBe(true);
    expect(legacyWeatherProxy("http://api:8080/api/v1/controlled-weather/forecast")).toBe(false);
  });
  it("fails closed during prerender without relying on process instrumentation", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    try {
      const response = await ssrFetch("https://api.open-meteo.com/v1/forecast");
      expect(response.status).toBe(503);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
