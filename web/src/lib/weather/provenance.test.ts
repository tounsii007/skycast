import { describe, it, expect } from "vitest";
import { buildProvenance, provenanceLine, modelAssessmentDisclaimer } from "./provenance";

const NOW = new Date("2026-07-14T12:00:00Z");

describe("buildProvenance", () => {
  it("computes data age in minutes and the multi-model flag", () => {
    const p = buildProvenance({ providers: ["Open-Meteo"], models: ["ICON", "GFS", "ECMWF"], fetchedAt: "2026-07-14T11:18:00Z", forecastHorizonHours: 240, historicalSource: "ERA5 reanalysis" }, NOW);
    expect(p.dataAgeMinutes).toBe(42);
    expect(p.multiModel).toBe(true);
    expect(p.forecastHorizonHours).toBe(240);
    expect(p.historicalSource).toBe("ERA5 reanalysis");
  });

  it("single-model is not multiModel; fallback fields only when used", () => {
    const p = buildProvenance({ providers: ["MET Norway"], models: [], fetchedAt: NOW.toISOString(), fallbackUsed: true, fallbackReason: "Open-Meteo 429" }, NOW);
    expect(p.multiModel).toBe(false);
    expect(p.dataAgeMinutes).toBe(0);
    expect(p.fallbackUsed).toBe(true);
    expect(p.fallbackReason).toBe("Open-Meteo 429");
  });

  it("does not surface a fallback reason when no fallback was used", () => {
    const p = buildProvenance({ providers: ["Open-Meteo"], models: ["ICON"], fetchedAt: NOW.toISOString(), fallbackReason: "ignored" }, NOW);
    expect(p.fallbackUsed).toBe(false);
    expect(p.fallbackReason).toBeNull();
  });

  it("null data age for an unparseable timestamp (never NaN)", () => {
    const p = buildProvenance({ providers: ["Open-Meteo"], models: [], fetchedAt: "not-a-date" }, NOW);
    expect(p.dataAgeMinutes).toBeNull();
  });
});

describe("provenanceLine + disclaimer", () => {
  it("renders a localized source line (en/de)", () => {
    const p = buildProvenance({ providers: ["Open-Meteo"], models: ["ICON", "GFS"], fetchedAt: "2026-07-14T11:30:00Z" }, NOW);
    expect(provenanceLine(p, "en")).toContain("Source: Open-Meteo");
    expect(provenanceLine(p, "en")).toContain("30 min ago");
    expect(provenanceLine(p, "de")).toContain("Quelle: Open-Meteo");
    expect(provenanceLine(p, "de")).toContain("vor 30 Min.");
  });

  it("separates a model assessment from an official warning", () => {
    expect(modelAssessmentDisclaimer("en")).toMatch(/does not replace an official warning/);
    expect(modelAssessmentDisclaimer("de")).toMatch(/keine amtliche Warnung/);
  });
});
