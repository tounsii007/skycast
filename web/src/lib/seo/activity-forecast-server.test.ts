import { expect, it, vi, afterEach } from "vitest";
const fetcher = vi.hoisted(() => vi.fn());
vi.mock("@/lib/server/upstream", () => ({ ssrFetch: fetcher }));
vi.mock("@/lib/server/kv-cache", () => ({ RANK_BRIEFS_TTL: 1800, cachedJson: (_key: string, _ttl: number, load: () => unknown) => load() }));
vi.mock("@/lib/build-flags", () => ({ SKIP_DETAIL_PRERENDER: false }));
vi.mock("@/app/api/_upstream", () => ({ OM: { forecast: "https://fixture.invalid/forecast" }, applyOpenMeteoKey: (url: string) => url }));
import { getActivityForecasts, parseActivityForecast } from "./activity-forecast-server";

afterEach(() => vi.clearAllMocks());
const raw = { current: { time: "2026-10-15T11:15" }, timezone: "Europe/Berlin", hourly: {
  time: ["2026-10-15T12:00"], temperature_2m: [20], wind_speed_10m: [8],
  precipitation_probability: [0], cloud_cover: [10], weather_code: [1], is_day: [1],
} };
it("batches the same hourly data for all activities and keeps missing-city alignment", async () => {
  fetcher.mockResolvedValue(new Response(JSON.stringify([raw, null])));
  const result = await getActivityForecasts([{ lat: 52, lon: 13 }, { lat: 48, lon: 11 }]);
  expect(fetcher).toHaveBeenCalledOnce();
  const url = new URL(fetcher.mock.calls[0][0]);
  expect(url.searchParams.get("latitude")).toBe("52,48");
  expect(url.searchParams.get("forecast_days")).toBe("3");
  expect(url.searchParams.get("hourly")).toContain("precipitation_probability");
  expect(result[0]?.hours[0].temp).toBe(20);
  expect(result[1]).toBeNull();
});
it("never turns a missing weather measurement into a perfect zero-rain hour", () => {
  const result = parseActivityForecast({ ...raw, hourly: { ...raw.hourly, precipitation_probability: [null] } });
  expect(result?.hours[0].precipProb).toBeNaN();
});
it("propagates upstream failure for the page recovery state", async () => {
  fetcher.mockResolvedValue(new Response("offline", { status: 503 }));
  await expect(getActivityForecasts([{ lat: 52, lon: 13 }])).rejects.toThrow("unavailable");
});
