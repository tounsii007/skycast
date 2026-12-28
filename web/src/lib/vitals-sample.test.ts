import { describe, expect, it } from "vitest";
import { normalizeVitalSample, vitalRouteFamily } from "./vitals-sample";

describe("bounded anonymous vitals", () => {
  it("sends only a known page family, never the city, query or arbitrary path", () => {
    expect(vitalRouteFamily("/de/weather/germany/berlin")).toBe("weather");
    expect(vitalRouteFamily("/someone@example.com")).toBe("other");
    expect(vitalRouteFamily("/")).toBe("home");
    expect(vitalRouteFamily("/de/weather-news/storm")).toBe("weather-news");
    expect(vitalRouteFamily("/fr/weather-cities/germany")).toBe("weather-cities");
  });
  it("drops identifiers and unbounded dimensions", () => {
    expect(normalizeVitalSample({ name: "LCP", rating: "good", value: 1200, routeFamily: "private-location", deviceClass: "fingerprint", id: "x" }))
      .toEqual({ name: "LCP", rating: "good", value: 1200, routeFamily: "other", deviceClass: "unknown" });
  });
  it.each([-1, NaN, Infinity, 120001, null, "1200"])("rejects invalid measurements: %s", (value) => {
    expect(normalizeVitalSample({ name: "LCP", rating: "good", value })).toBeNull();
  });
  it("bounds CLS independently and accepts old clients", () => {
    expect(normalizeVitalSample({ name: "CLS", rating: "good", value: 11 })).toBeNull();
    expect(normalizeVitalSample({ name: "CLS", rating: "good", value: 0.04 })?.deviceClass).toBe("unknown");
  });
});
