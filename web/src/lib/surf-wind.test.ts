import { describe, expect, it } from "vitest";
import { windShore, bearingDelta } from "./surf-wind";

describe("bearingDelta", () => {
  it("is the smallest angle between two compass bearings (0..180)", () => {
    expect(bearingDelta(0, 0)).toBe(0);
    expect(bearingDelta(10, 350)).toBe(20); // across north
    expect(bearingDelta(0, 180)).toBe(180);
    expect(bearingDelta(90, 270)).toBe(180);
    expect(bearingDelta(350, 10)).toBe(20);
  });
});

describe("windShore", () => {
  it("classifies wind OPPOSITE the swell as offshore (clean)", () => {
    // Swell from the W (270); wind from the E (90) → blowing back out to sea → offshore.
    const r = windShore(90, 270)!;
    expect(r.shore).toBe("offshore");
    expect(r.angle).toBe(180);
    expect(r.score).toBe(1);
  });

  it("classifies wind ALIGNED with the swell as onshore (messy)", () => {
    // Swell from the W (270); wind also from the W (270) → blowing toward shore → onshore.
    const r = windShore(270, 270)!;
    expect(r.shore).toBe("onshore");
    expect(r.angle).toBe(0);
    expect(r.score).toBe(0);
  });

  it("classifies a perpendicular wind as cross-shore", () => {
    // Swell from 270, wind from 0 → 90° apart → cross.
    expect(windShore(0, 270)!.shore).toBe("cross");
  });

  it("uses the cross-offshore / cross-onshore bands between", () => {
    expect(windShore(270 - 130, 270)!.shore).toBe("cross-offshore"); // angle 130
    expect(windShore(270 - 50, 270)!.shore).toBe("cross-onshore"); // angle 50
  });

  it("real break: Pipeline (N-facing, swell from ~340) with a S wind is offshore", () => {
    // North Shore swell from NNW ~340; a southerly wind (~180) grooms it → offshore.
    expect(windShore(180, 340)!.shore).toBe("offshore");
  });

  it("returns null when either bearing is missing (flat sea / no swell direction)", () => {
    expect(windShore(null, 270)).toBeNull();
    expect(windShore(90, null)).toBeNull();
    expect(windShore(90, undefined)).toBeNull();
    expect(windShore(Number.NaN, 270)).toBeNull();
  });

  it("score decreases monotonically from offshore to onshore", () => {
    const off = windShore(90, 270)!.score; // 1
    const xoff = windShore(140, 270)!.score;
    const cross = windShore(0, 270)!.score;
    const on = windShore(270, 270)!.score; // 0
    expect(off).toBeGreaterThan(xoff);
    expect(xoff).toBeGreaterThan(cross);
    expect(cross).toBeGreaterThan(on);
  });
});
