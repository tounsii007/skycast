import { describe, it, expect } from "vitest";
import {
  weatherInfo,
  weatherKind,
  conditionLabel,
  localizedCondition,
  kindAccent,
} from "@/lib/weather-codes";
import type { WeatherKind } from "@/lib/types";

// WMO weather interpretation codes (Open-Meteo) → label / short / kind, plus the
// localized condition strings and the per-kind accent color. Pure data, so this
// just pins the mapping contract every gauge/chip/icon relies on.

describe("weatherInfo / weatherKind", () => {
  it("maps representative codes across all kinds", () => {
    expect(weatherInfo(0)).toEqual({ label: "Clear sky", short: "Clear", kind: "clear" });
    expect(weatherInfo(2).kind).toBe("partly");
    expect(weatherInfo(3).kind).toBe("cloudy");
    expect(weatherInfo(45).kind).toBe("fog");
    expect(weatherInfo(53).kind).toBe("drizzle");
    expect(weatherInfo(63).kind).toBe("rain");
    expect(weatherInfo(73).kind).toBe("snow");
    expect(weatherInfo(95).kind).toBe("thunder");
  });

  it("treats freezing rain (66/67) as rain and snow grains (77) as snow", () => {
    expect(weatherKind(66)).toBe("rain");
    expect(weatherKind(77)).toBe("snow");
    expect(weatherKind(86)).toBe("snow"); // heavy snow showers
    expect(weatherKind(82)).toBe("rain"); // violent rain showers
  });

  it("falls back to the Unknown/cloudy entry for unmapped codes", () => {
    expect(weatherInfo(7)).toEqual({ label: "Unknown", short: "—", kind: "cloudy" });
    expect(weatherInfo(-1).kind).toBe("cloudy");
    expect(weatherKind(999)).toBe("cloudy");
  });

  it("covers every WMO code Open-Meteo can emit (no throw, valid kind)", () => {
    const kinds: WeatherKind[] = [
      "clear", "partly", "cloudy", "fog", "drizzle", "rain", "snow", "thunder",
    ];
    for (let code = 0; code <= 99; code++) {
      expect(kinds).toContain(weatherKind(code));
    }
  });
});

describe("conditionLabel / localizedCondition", () => {
  it("returns the English label by default", () => {
    expect(conditionLabel("rain")).toBe("Rain");
    expect(conditionLabel("thunder", "en")).toBe("Thunderstorm");
  });

  it("localizes into a supported language", () => {
    expect(conditionLabel("rain", "de")).toBe("Regen");
    expect(conditionLabel("snow", "fr")).toBe("Neige");
    expect(conditionLabel("clear", "es")).toBe("Despejado");
  });

  it("falls back to English for an unknown locale", () => {
    expect(conditionLabel("fog", "zz")).toBe("Fog");
  });

  it("maps a WMO code straight to a localized string", () => {
    expect(localizedCondition(0, "de")).toBe("Klar"); // code 0 → clear → de
    expect(localizedCondition(95, "fr")).toBe("Orage"); // thunder → fr
    expect(localizedCondition(61, "en")).toBe("Rain");
  });
});

describe("kindAccent", () => {
  it("differs between day and night for clear/partly skies", () => {
    expect(kindAccent("clear", true)).not.toBe(kindAccent("clear", false));
    expect(kindAccent("partly", true)).not.toBe(kindAccent("partly", false));
  });

  it("is day-independent for the overcast kinds", () => {
    expect(kindAccent("cloudy", true)).toBe(kindAccent("cloudy", false));
    expect(kindAccent("rain", true)).toBe(kindAccent("rain", false));
  });

  it("returns a hex color for every kind and a safe default", () => {
    const kinds: WeatherKind[] = [
      "clear", "partly", "cloudy", "fog", "drizzle", "rain", "snow", "thunder",
    ];
    for (const k of kinds) expect(kindAccent(k)).toMatch(/^#[0-9a-f]{6}$/i);
    // Defaults to day = true and the cloudy accent for an unexpected value.
    expect(kindAccent("cloudy")).toBe(kindAccent("nonsense" as WeatherKind));
  });
});
