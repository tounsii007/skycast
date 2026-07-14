import { describe, it, expect } from "vitest";
import { buildVitalsDimensions, auditVitalsDimensions, isUnsafeValue, routeFamilyFromPath } from "./vitals-dimensions";

describe("buildVitalsDimensions", () => {
  it("keeps the safe segmentation dimensions", () => {
    const d = buildVitalsDimensions({ routeFamily: "weather-city", locale: "de", deviceClass: "mobile", adsEnabled: true, cacheStatus: "HIT", consentState: "granted" });
    expect(d).toMatchObject({ routeFamily: "weather-city", locale: "de", deviceClass: "mobile", adsEnabled: true, cacheStatus: "HIT", consentState: "granted" });
  });

  it("drops undefined values", () => {
    const d = buildVitalsDimensions({ routeFamily: "map", country: undefined });
    expect("country" in d).toBe(false);
  });
});

describe("privacy guards", () => {
  it("isUnsafeValue flags emails + precise coordinates", () => {
    expect(isUnsafeValue("user@example.com")).toBe(true);
    expect(isUnsafeValue("52.5200")).toBe(true); // 4 decimals → precise geo
    expect(isUnsafeValue("4g")).toBe(false);
    expect(isUnsafeValue("DE")).toBe(false);
  });

  it("auditVitalsDimensions flags forbidden keys + unsafe values", () => {
    const problems = auditVitalsDimensions({ userId: "abc", lat: "52.52", locale: "de" });
    expect(problems.some((p) => p.includes("forbidden key"))).toBe(true);
    expect(problems.length).toBeGreaterThanOrEqual(1);
  });

  it("built dimensions are always clean (no forbidden keys / unsafe values survive)", () => {
    // Even if a caller passes junk, the builder must not emit it.
    const dirty = { routeFamily: "weather-city", email: "a@b.com", latitude: "52.5200", locale: "en" } as Record<string, unknown>;
    const d = buildVitalsDimensions(dirty as never);
    expect(auditVitalsDimensions(d)).toEqual([]);
  });
});

describe("routeFamilyFromPath", () => {
  it("strips the locale prefix and returns the first segment (or home)", () => {
    expect(routeFamilyFromPath("/weather/germany/berlin")).toBe("weather");
    expect(routeFamilyFromPath("/de/weather/deutschland/berlin")).toBe("weather");
    expect(routeFamilyFromPath("/")).toBe("home");
    expect(routeFamilyFromPath("/map")).toBe("map");
  });
});
