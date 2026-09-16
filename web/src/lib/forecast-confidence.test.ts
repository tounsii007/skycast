import { describe, expect, it } from "vitest";
import { confidenceFromSpread, confidenceLabelKey } from "./forecast-confidence";

describe("confidenceFromSpread", () => {
  it("classifies the model temperature spread", () => {
    expect(confidenceFromSpread(undefined)).toBe("unknown");
    expect(confidenceFromSpread(Number.NaN)).toBe("unknown");
    expect(confidenceFromSpread(-1)).toBe("unknown");
    // 0 was "unknown" too until 16.09.2026, so the badge vanished exactly when the models agreed
    // best. A missing spread is `undefined` now: the blend leaves the key out, the backend sends null.
    expect(confidenceFromSpread(0)).toBe("high");
    expect(confidenceFromSpread(0.8)).toBe("high");
    expect(confidenceFromSpread(1.5)).toBe("medium");
    expect(confidenceFromSpread(2.9)).toBe("medium");
    expect(confidenceFromSpread(3.5)).toBe("low");
    expect(confidenceFromSpread(6)).toBe("low");
  });
  it("maps levels to i18n keys", () => {
    expect(confidenceLabelKey("high")).toBe("conf.high");
    expect(confidenceLabelKey("unknown")).toBe("conf.unknown");
  });
});
