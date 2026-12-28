import { describe, expect, it } from "vitest";
import { controlledCondition } from "./controlled-weather-label";
import { conditionLabel } from "./weather-codes";

describe("controlled weather condition labels", () => {
  it("uses the language-independent provider code for each locale", () => {
    for (const lang of ["de", "en", "fr", "ar"]) {
      expect(controlledCondition("WeatherAPI.com", "1276", lang, {})).toBe(conditionLabel("thunder", lang));
    }
    expect(controlledCondition("MET Norway", "clearsky_night", "de", { clearsky: 0 })).toBe(conditionLabel("clear", "de"));
  });
  it("leaves missing, ambiguous or unknown conditions unknown", () => {
    expect(controlledCondition("WeatherAPI.com", "1063", "de", {})).toBeNull();
    expect(controlledCondition("WeatherAPI.com", "9999", "en", {})).toBeNull();
    expect(controlledCondition("MET Norway", null, "en", {})).toBeNull();
  });
});
