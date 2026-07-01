import { describe, it, expect } from "vitest";
import { codeToKind, codeToLabel, windDirLabel, aqiBand, uvBand, fmtTemp } from "./weather";

describe("codeToKind (WMO → visual kind)", () => {
  it("maps codes to the right kind", () => {
    expect(codeToKind(0)).toBe("clear");
    expect(codeToKind(3)).toBe("cloudy");
    expect(codeToKind(45)).toBe("fog");
    expect(codeToKind(63)).toBe("rain");
    expect(codeToKind(75)).toBe("snow");
    expect(codeToKind(95)).toBe("storm");
  });
});

describe("codeToLabel is localized (language stays correct per locale)", () => {
  it("returns the condition in the requested language", () => {
    expect(codeToLabel(0, "de", true)).toBe("Sonnig");
    expect(codeToLabel(0, "en", true)).toBe("Sunny");
    expect(codeToLabel(0, "fr", true)).toBe("Ensoleillé");
    expect(codeToLabel(95, "de")).toBe("Gewitter");
    expect(codeToLabel(95, "en")).toBe("Thunderstorm");
    expect(codeToLabel(95, "fr")).toBe("Orage");
  });
  it("does not leak another language", () => {
    expect(codeToLabel(3, "en")).not.toMatch(/Bewölkt|Nuageux/);
    expect(codeToLabel(3, "fr")).not.toMatch(/Cloudy|Bewölkt/);
  });
});

describe("windDirLabel is localized", () => {
  it("uses locale compass letters", () => {
    expect(windDirLabel(0, "de")).toBe("N");
    expect(windDirLabel(90, "de")).toBe("O"); // Ost
    expect(windDirLabel(90, "en")).toBe("E"); // East
    expect(windDirLabel(270, "fr")).toBe("O"); // Ouest
    expect(windDirLabel(270, "en")).toBe("W");
  });
});

describe("aqiBand / uvBand thresholds + language", () => {
  it("bands AQI correctly", () => {
    expect(aqiBand(30, "de").label).toBe("Gut");
    expect(aqiBand(30, "en").label).toBe("Good");
    expect(aqiBand(120, "de").color).toBe("#f97316");
    expect(aqiBand(250, "en").label).toMatch(/unhealthy/i);
  });
  it("bands UV correctly", () => {
    expect(uvBand(1, "de").label).toBe("Niedrig");
    expect(uvBand(1, "en").label).toBe("Low");
    expect(uvBand(9, "de").color).toBe("#ef4444");
  });
});

describe("fmtTemp unit conversion", () => {
  it("converts °C to °F", () => {
    expect(fmtTemp(0, "c")).toBe("0°");
    expect(fmtTemp(0, "f")).toBe("32°");
    expect(fmtTemp(20, "f")).toBe("68°");
  });
});
