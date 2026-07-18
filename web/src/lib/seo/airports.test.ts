import { describe, it, expect } from "vitest";
import { airportByIata, airportPath, allAirportPaths, airportCount, topAirportParams, nearbyAirports } from "./airports";

describe("seo/airports", () => {
  it("resolves major airports by IATA (case-insensitive)", () => {
    const fra = airportByIata("fra");
    expect(fra?.countryCode).toBe("DE");
    expect(fra?.name).toBeTruthy();
    expect(airportByIata("JFK")?.countryCode).toBe("US");
    expect(airportByIata("LHR")?.countryCode).toBe("GB");
    expect(airportByIata("zzzz")).toBeNull();
  });

  it("builds lowercase /airport/<iata> paths", () => {
    const fra = airportByIata("fra")!;
    expect(airportPath(fra)).toBe("/airport-weather/fra");
  });

  it("exposes the full airport set for the sitemap", () => {
    const paths = allAirportPaths();
    expect(paths.length).toBe(airportCount());
    expect(paths.length).toBeGreaterThan(5000);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toContain("/airport-weather/fra");
  });

  it("returns curated hubs for SSG + nearby airports for linking", () => {
    expect(topAirportParams(10).length).toBe(10);
    const fra = airportByIata("fra")!;
    const near = nearbyAirports(fra.lat, fra.lon, 5, "fra");
    expect(near).toHaveLength(5);
    expect(near.every((a) => a.iata.toLowerCase() !== "fra")).toBe(true);
  });
});
