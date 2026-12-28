import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchWeather } = vi.hoisted(() => ({ fetchWeather: vi.fn() }));
vi.mock("@/lib/server/controlled-weather", () => ({ fetchControlledWeather: fetchWeather }));
vi.mock("@/lib/api-stats", () => ({ withApiCounter: (_endpoint: string, _method: string, handler: unknown) => handler }));

import { POST } from "./route";

function request(body: unknown, headers: HeadersInit = {}): Request {
  return new Request("https://weathervio.test/api/weather/forecast", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "content-type": "application/json", ...headers },
  });
}

beforeEach(() => fetchWeather.mockReset());

describe("controlled browser forecast", () => {
  it("uses the current profile and delivers no-store normalized data unchanged", async () => {
    const result = {
      current: { temperatureC: 4, humidity: null, uvIndex: undefined },
      forecast: { days: [], samples: [] },
    };
    fetchWeather.mockResolvedValue({ result });
    const req = request({ lat: 50.809, lon: 8.77, country: "de", timezone: "Europe/Berlin",
      provider: "untrusted", days: 16 });
    const response = await POST(req);

    expect(fetchWeather).toHaveBeenCalledExactlyOnceWith({
      lat: 50.809, lon: 8.77, country: "DE", timezone: "Europe/Berlin", days: 5, current: true, cacheOnly: false,
    }, req.signal);
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    const payload = await response.json();
    expect(payload.current.humidity).toBeNull();
    expect(payload.current).not.toHaveProperty("uvIndex");
  });

  it("binds prefetch to cache only and keeps an unavailable response out of caches", async () => {
    const response = await POST(request({ lat: -20, lon: 15 }, { "sec-purpose": "prefetch;prerender" }));
    expect(fetchWeather).toHaveBeenCalledWith(expect.objectContaining({ cacheOnly: true }), expect.any(AbortSignal));
    expect(response.status).toBe(204);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });

  it("rejects cross-origin browser use before any backend lookup", async () => {
    const body = { lat: 50.809, lon: 8.77 };
    const response = await POST(request(body, { origin: "https://elsewhere.test" }));
    expect(response.status).toBe(403);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect((await POST(request(body, { "sec-fetch-site": "same-site" }))).status).toBe(403);
    expect(fetchWeather).not.toHaveBeenCalled();
  });

  it.each([
    ["out of bounds", { lat: 91, lon: 0 }],
    ["string coordinates", { lat: "2", lon: 0 }],
    ["oversized body", { lat: 2, lon: 0, target: "x".repeat(1100) }],
    ["invalid country", { lat: 2, lon: 0, country: "DE-HE" }],
  ])("rejects %s before touching the quota path", async (_name, body) => {
    expect((await POST(request(body))).status).toBe(400);
    expect(fetchWeather).not.toHaveBeenCalled();
  });
});
