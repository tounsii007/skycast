import { describe, it, expect, vi, beforeEach } from "vitest";

// Open-Meteo's air-quality API is the SOLE pollen source and is easily rate-limited (429). A single
// non-ok used to throw → the pollen/AQI page rendered "keine Pollendaten" and ISR-cached that empty
// page — even for cities that DO have pollen (Lahinch: grass 65). The 429s are intermittent, so the
// fetch now RETRIES; these lock that.

const ssrFetch = vi.fn();
vi.mock("@/lib/server/upstream", () => ({ ssrFetch: (...a: unknown[]) => ssrFetch(...a) }));
// _metno is imported by forecast-server; stub so the module loads without its real deps.
vi.mock("@/app/api/_metno", () => ({
  fetchMetNoForecast: vi.fn(), fetchMetNoBriefs: vi.fn(), fetchMetNoBriefsSparse: vi.fn(),
}));

import { getAirQualityDirect } from "./forecast-server";

const okAir = () => ({
  ok: true,
  json: async () => ({ current: { time: "2026-07-16T12:00", us_aqi: 20, pm2_5: 5, pm10: 8, ozone: 60, nitrogen_dioxide: 10, sulphur_dioxide: 2, carbon_monoxide: 100 } }),
});

beforeEach(() => ssrFetch.mockReset());

describe("getAirQualityDirect — rate-limit retry", () => {
  it("returns data on a clean first response", async () => {
    ssrFetch.mockResolvedValue(okAir());
    const aq = await getAirQualityDirect(52.9, -9.3);
    expect(aq).toBeTruthy();
    expect(ssrFetch).toHaveBeenCalledTimes(1);
  });

  it("RETRIES past an intermittent 429 instead of caching an empty page", async () => {
    ssrFetch
      .mockResolvedValueOnce({ ok: false, status: 429 })
      .mockResolvedValueOnce({ ok: false, status: 429 })
      .mockResolvedValueOnce(okAir());
    const aq = await getAirQualityDirect(52.9, -9.3);
    expect(aq).toBeTruthy();
    expect(ssrFetch).toHaveBeenCalledTimes(3);
  });

  it("retries a transient throw (circuit open / timeout) too", async () => {
    ssrFetch
      .mockRejectedValueOnce(new Error("circuit_open"))
      .mockResolvedValueOnce(okAir());
    const aq = await getAirQualityDirect(52.9, -9.3);
    expect(aq).toBeTruthy();
    expect(ssrFetch).toHaveBeenCalledTimes(2);
  });

  it("throws only after all attempts are exhausted (caller degrades to 'keine Daten')", async () => {
    ssrFetch.mockResolvedValue({ ok: false, status: 429 });
    await expect(getAirQualityDirect(52.9, -9.3)).rejects.toThrow(/air_429/);
    expect(ssrFetch).toHaveBeenCalledTimes(3);
  });
});
