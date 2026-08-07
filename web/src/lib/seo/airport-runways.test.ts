import { describe, it, expect } from "vitest";
import { airportRunways, runwayWind, activeRunway, type Runway } from "./airport-runways";

// A runway 06/24: low end heads 060°, high end 240°.
const RW_06_24: Runway = { le: "06", he: "24", leHdg: 60, heHdg: 240, lenFt: 10000 };
// A crossing runway 15/33: 150° / 330°.
const RW_15_33: Runway = { le: "15", he: "33", leHdg: 150, heHdg: 330, lenFt: 8000 };

describe("airportRunways (OurAirports data)", () => {
  it("returns ICAO + elevation + runways for a served airport (BER)", () => {
    const d = airportRunways("BER");
    expect(d).toBeTruthy();
    expect(d!.icao).toBe("EDDB");
    expect(typeof d!.elevFt).toBe("number");
    expect(d!.rwy && d!.rwy.length).toBeGreaterThan(0);
    // Every runway carries two end headings.
    for (const r of d!.rwy!) {
      expect(Number.isFinite(r.leHdg)).toBe(true);
      expect(Number.isFinite(r.heHdg)).toBe(true);
    }
  });
  it("is case-insensitive on the IATA code", () => {
    expect(airportRunways("ber")?.icao).toBe("EDDB");
  });
  it("returns null for an unknown code", () => {
    expect(airportRunways("zzz")).toBeNull();
  });
});

describe("runwayWind — head/cross/tailwind on the active end", () => {
  it("wind straight down the runway → all headwind, ~zero crosswind", () => {
    const w = runwayWind(RW_06_24, 60, 20); // wind from 060°, 20 kt
    expect(w.endIdent).toBe("06"); // use the 06 end (into wind)
    expect(w.headwindKt).toBeCloseTo(20, 1);
    expect(w.crosswindKt).toBeCloseTo(0, 1);
    expect(w.side).toBe("none");
  });
  it("wind 90° across → full crosswind, ~zero head/tailwind", () => {
    const w = runwayWind(RW_06_24, 150, 20); // 150° is 90° off the 060° heading
    expect(w.crosswindKt).toBeCloseTo(20, 1);
    expect(Math.abs(w.headwindKt)).toBeLessThan(0.5);
    expect(w.side).toBe("right");
  });
  it("picks the reciprocal end when the wind favours it (tailwind avoided)", () => {
    const w = runwayWind(RW_06_24, 240, 15); // wind from 240° → use 24 end
    expect(w.endIdent).toBe("24");
    expect(w.headwindKt).toBeCloseTo(15, 1);
  });
  it("crosswind side is read off the active end", () => {
    // Wind from 030°: the 06 end has the headwind, and 030° sits to its LEFT.
    const w = runwayWind(RW_06_24, 30, 10);
    expect(w.endIdent).toBe("06");
    expect(w.side).toBe("left");
    // Wind from 090°: still the 06 end, but now the crosswind comes from the RIGHT.
    expect(runwayWind(RW_06_24, 90, 10).side).toBe("right");
  });
});

describe("activeRunway — best runway across the airport", () => {
  it("chooses the runway most aligned with the wind", () => {
    const best = activeRunway([RW_06_24, RW_15_33], 150, 18);
    expect(best).toBeTruthy();
    // Wind from 150° aligns with the 15 end → 15/33 runway, near-zero crosswind.
    expect(best!.runway.le).toBe("15");
    expect(best!.wind.endIdent).toBe("15");
    expect(best!.wind.crosswindKt).toBeCloseTo(0, 1);
  });
  it("returns null with no runways", () => {
    expect(activeRunway([], 200, 10)).toBeNull();
  });
});
