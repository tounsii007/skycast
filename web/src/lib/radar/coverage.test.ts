import { describe, it, expect } from "vitest";
import { radarProviderIdFor } from "./coverage";

const CASES: Array<[string, number, number, string, string | null]> = [
  ["Berlin", 52.52, 13.405, "DE", "dwd"],
  ["Munich", 48.137, 11.575, "DE", "dwd"],
  ["Hamburg", 53.551, 9.994, "DE", "dwd"],
  ["Chicago", 41.878, -87.63, "US", "noaa"],
  ["New York", 40.713, -74.006, "US", "noaa"],
  ["Miami", 25.762, -80.192, "US", "noaa"],
  ["Seattle", 47.606, -122.332, "US", "noaa"],
  ["Toronto", 43.651, -79.383, "CA", "msc"],
  ["Montreal", 45.502, -73.567, "CA", "msc"],
  ["Vancouver", 49.283, -123.121, "CA", "msc"],
  ["Helsinki", 60.17, 24.938, "FI", "fmi"],
  ["Tampere", 61.498, 23.761, "FI", "fmi"],
  ["Paris", 48.857, 2.352, "FR", null],
  ["London", 51.507, -0.128, "GB", null],
  ["Istanbul", 41.008, 28.978, "TR", null],
  ["Dubai", 25.205, 55.271, "AE", null],
  ["Tokyo", 35.676, 139.65, "JP", null],
  ["Anchorage", 61.218, -149.9, "US", null],
  ["Honolulu", 21.307, -157.858, "US", null],
  ["Mexico City", 19.433, -99.133, "MX", null],
  ["Tijuana", 32.515, -117.038, "MX", null],
  ["Iqaluit", 63.749, -68.522, "CA", null],
  ["Stockholm", 59.329, 18.069, "SE", null],
];

describe("radarProviderFor — which licence-safe radar covers a city", () => {
  for (const [name, lat, lon, cc, want] of CASES) {
    it(`${name} → ${want ?? "none"}`, () => {
      expect(radarProviderIdFor(lat, lon, cc)).toBe(want);
    });
  }

  it("works without a country hint for places away from shared borders", () => {
    expect(radarProviderIdFor(52.52, 13.405)).toBe("dwd");
    expect(radarProviderIdFor(41.878, -87.63)).toBe("noaa");
    expect(radarProviderIdFor(43.651, -79.383)).toBe("msc");
    expect(radarProviderIdFor(60.17, 24.938)).toBe("fmi");
    expect(radarProviderIdFor(48.857, 2.352)).toBeNull();
  });

  it("breaks overlaps toward the national service (border twins)", () => {
    // Windsor, ON and Detroit, MI sit on both composites.
    expect(radarProviderIdFor(42.301, -83.036, "CA")).toBe("msc");
    expect(radarProviderIdFor(42.331, -83.046, "US")).toBe("noaa");
  });

  it("never grants radar for bad coordinates", () => {
    expect(radarProviderIdFor(Number.NaN, 13.4, "DE")).toBeNull();
    expect(radarProviderIdFor(95, 13.4, "DE")).toBeNull();
  });
});
