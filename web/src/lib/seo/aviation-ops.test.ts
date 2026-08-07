import { describe, it, expect } from "vitest";
import { operability, delayRisk, aviationWarnings, metarStyle, sunWindows } from "./aviation-ops";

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

describe("metarStyle", () => {
  it("encodes wind, gust, visibility, cloud, temp/dew and QNH", () => {
    const code = metarStyle({
      station: "mir", windDir: 320, windKmh: 22, gustKmh: 41, visM: 20000,
      cloudPct: 30, ceilingFt: 3000, tempC: 24, dewC: 12, qnhHpa: 1015,
    });
    // 22 km/h ≈ 12 kt, 41 km/h ≈ 22 kt gust; 30% cloud ≈ FEW/SCT at 3000 ft = 030.
    expect(code).toMatch(/^MIR AUTO 320\d{2}G\d{2}KT 9999 (FEW|SCT)030 24\/12 Q1015$/);
  });
  it("calm wind → 00000KT and negative temps carry the M prefix", () => {
    const code = metarStyle({ station: "abc", windDir: 0, windKmh: 0, gustKmh: 0, visM: 800, cloudPct: 90, ceilingFt: 400, tempC: -3, dewC: -6, qnhHpa: 998 });
    expect(code).toContain("00000KT");
    expect(code).toContain("0800");
    expect(code).toContain("M03/M06");
    expect(code).toContain("Q0998");
  });
  it("no low cloud & good visibility → CAVOK", () => {
    const code = metarStyle({ station: "x", windDir: 90, windKmh: 10, gustKmh: 10, visM: 20000, cloudPct: 5, ceilingFt: Infinity, tempC: 20, dewC: 5, qnhHpa: 1013 });
    expect(code).toContain("CAVOK");
  });
});

describe("sunWindows", () => {
  it("golden/blue windows bracket sunrise & sunset; midday is day, no glare", () => {
    const w = sunWindows(360, 1200, 720); // rise 06:00, set 20:00, now 12:00
    expect(w.goldenAM).toEqual([360, 420]);
    expect(w.goldenPM).toEqual([1140, 1200]);
    expect(w.blueAM).toEqual([330, 360]);
    expect(w.isDay).toBe(true);
    expect(w.glare).toBe(false);
  });
  it("flags glare just after sunrise", () => {
    expect(sunWindows(360, 1200, 380).glare).toBe(true);
  });
});
