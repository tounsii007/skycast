import { describe, it, expect } from "vitest";
import { SKIN } from "./skins";
import type { WeatherKind } from "./types";

const KINDS: WeatherKind[] = ["clear", "cloudy", "rain", "storm", "snow", "fog"];

describe("SKIN — per-condition hero styling", () => {
  it("covers exactly the six weather kinds", () => {
    expect(Object.keys(SKIN).sort()).toEqual([...KINDS].sort());
  });

  it("gives every kind a complete, non-empty style set", () => {
    for (const kind of KINDS) {
      const s = SKIN[kind];
      expect(s).toBeDefined();
      for (const key of ["overlay", "glow", "tint", "bg"] as const) {
        expect(typeof s[key]).toBe("string");
        expect(s[key].length).toBeGreaterThan(0);
      }
      // overlay + bg are gradients; glow is an rgba colour
      expect(s.overlay).toContain("gradient");
      expect(s.bg).toContain("gradient");
      expect(s.glow).toMatch(/rgba?\(/);
    }
  });

  it("uses distinct backgrounds per kind (no copy-paste)", () => {
    const bgs = KINDS.map((k) => SKIN[k].bg);
    expect(new Set(bgs).size).toBe(bgs.length);
  });
});
