import { describe, it, expect } from "vitest";
import { operability, delayRisk, aviationWarnings } from "./aviation-ops";

// Calm, clear, warm day at an airport: everything green, no delay, no warnings.
const CALM = { windKmh: 8, gustKmh: 12, visM: 20000, precipMm: 0, weatherCode: 0, tempC: 22 };

describe("operability (takeoff/landing status)", () => {
  it("calm & clear → green, no reasons", () => {
    const r = operability(CALM);
    expect(r.level).toBe(0);
    expect(r.reasons).toEqual([]);
  });

  it("a thunderstorm is critical (red) and named", () => {
    const r = operability({ ...CALM, weatherCode: 95 });
    expect(r.level).toBe(2);
    expect(r.reasons).toContain("thunderstorm");
  });

  it("strong gusts alone push to red", () => {
    // 80 km/h gust ≈ 43 kt ≥ 40 kt critical band.
    const r = operability({ ...CALM, gustKmh: 80 });
    expect(r.level).toBe(2);
    expect(r.reasons[0]).toBe("gusts");
  });

  it("marginal visibility (≈2.5 SM) is amber, not red", () => {
    const r = operability({ ...CALM, visM: 4000 });
    expect(r.level).toBe(1);
    expect(r.reasons).toContain("visibility");
  });

  it("freezing precipitation is always critical (icing)", () => {
    expect(operability({ ...CALM, weatherCode: 66, tempC: 0 }).level).toBe(2);
  });
});

describe("delayRisk", () => {
  it("calm → very low (0)", () => {
    expect(delayRisk(CALM).level).toBe(0);
  });
  it("thunderstorm → high (3)", () => {
    expect(delayRisk({ ...CALM, weatherCode: 95 }).level).toBe(3);
  });
  it("fog with <1 SM visibility → high (3)", () => {
    expect(delayRisk({ ...CALM, visM: 800, weatherCode: 45 }).level).toBe(3);
  });
});

describe("aviationWarnings", () => {
  it("calm → none", () => {
    expect(aviationWarnings(CALM)).toEqual([]);
  });
  it("thunderstorm + heat → both, severe first", () => {
    const w = aviationWarnings({ ...CALM, weatherCode: 95, tempC: 39 });
    expect(w.map((x) => x.key)).toContain("thunderstorm");
    expect(w.map((x) => x.key)).toContain("heat");
    expect(w[0].level).toBe(2);
  });
  it("dense fog (<500 m) → severe fog warning", () => {
    const w = aviationWarnings({ ...CALM, visM: 300, weatherCode: 45 });
    expect(w.find((x) => x.key === "fog")?.level).toBe(2);
  });
});
