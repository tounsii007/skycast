import { beforeEach, describe, expect, it, vi } from "vitest";

const upstream = vi.hoisted(() => ({ resolve: vi.fn(), geocode: vi.fn(), forecast: vi.fn() }));
vi.mock("@/lib/db/seo", () => ({ resolveCityLoose: upstream.resolve }));
vi.mock("@/lib/seo/resolve-city-server", () => ({ resolveCityServer: upstream.geocode }));
vi.mock("@/lib/forecast-server", () => ({ getForecastDirect: upstream.forecast }));

import { GET } from "./route";

const widget = (place = "germany/berlin") =>
  GET(new Request("https://weathervio.com/embed/weather?place=" + encodeURIComponent(place)));

describe("weather widget error status", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns a cacheable noindex 404 for an invalid or unknown place without calling weather", async () => {
    upstream.resolve.mockResolvedValue(null);
    upstream.geocode.mockResolvedValue(null);
    for (const place of ["germany/unknown", "https://example.com/berlin"]) {
      const response = await widget(place);
      expect(response.status).toBe(404);
      expect(response.headers.get("x-robots-tag")).toContain("noindex");
      expect(response.headers.get("cache-control")).toBe("public, max-age=300");
    }
    expect(upstream.forecast).not.toHaveBeenCalled();
  });

  it.each(["provider error", "missing temperature"])("returns a temporary response for a known place with %s", async (failure) => {
    upstream.resolve.mockResolvedValue({ city: { lat: 52.52, lon: 13.405, timezone: "Europe/Berlin" } });
    if (failure === "provider error") upstream.forecast.mockRejectedValue(new Error("provider unavailable"));
    else upstream.forecast.mockResolvedValue({ current: { temperature: NaN } });

    const response = await widget();
    expect(response.status).toBe(503);
    expect(response.headers.get("retry-after")).toBe("60");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("x-robots-tag")).toContain("noindex");
    expect(upstream.forecast).toHaveBeenCalledWith(52.52, 13.405, 1800, "Europe/Berlin");
    expect(upstream.geocode).not.toHaveBeenCalled();
  });
});
