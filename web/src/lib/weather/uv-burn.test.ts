import { describe, it, expect } from "vitest";
import { burnMinutes, burnUrgency, SKIN_TYPES, SKIN_NUMERAL, type SkinType } from "./uv-burn";

describe("burnMinutes", () => {
  it("trifft die gaengigen Richtwerte: heller Typ verbrennt bei UV 9 in einer Viertelstunde", () => {
    expect(burnMinutes(9, 1)).toBe(15);
    expect(burnMinutes(9, 3)).toBe(26);
    expect(burnMinutes(9, 6)).toBe(74);
  });

  it("halbiert sich, wenn der Index sich verdoppelt", () => {
    const at4 = burnMinutes(4, 2) as number;
    const at8 = burnMinutes(8, 2) as number;
    expect(at8).toBeCloseTo(at4 / 2, 0);
  });

  it("gibt dem dunkleren Typ bei jedem Index mehr Zeit", () => {
    for (const uvi of [3, 6, 8, 11]) {
      const mins = SKIN_TYPES.map((t) => burnMinutes(uvi, t) as number);
      for (let i = 1; i < mins.length; i++) expect(mins[i], `UV ${uvi}, Typ ${i + 1}`).toBeGreaterThan(mins[i - 1]);
    }
  });

  it("schweigt, wo die Frage sich nicht stellt", () => {
    expect(burnMinutes(null, 1)).toBeNull();
    expect(burnMinutes(0.4, 1)).toBeNull();
    expect(burnMinutes(Number.NaN, 1)).toBeNull();
  });

  it("kennt jeden Fitzpatrick-Typ und seine Ziffer", () => {
    expect(SKIN_TYPES).toHaveLength(6);
    for (const t of SKIN_TYPES) {
      expect(burnMinutes(6, t)).toBeGreaterThan(0);
      expect(SKIN_NUMERAL[t as SkinType]).toMatch(/^[IV]+$/);
    }
  });
});

describe("burnUrgency", () => {
  it("steigt, je kuerzer die Zeit bleibt", () => {
    expect(burnUrgency(90)).toBe(0);
    expect(burnUrgency(45)).toBe(1);
    expect(burnUrgency(20)).toBe(2);
    expect(burnUrgency(10)).toBe(3);
  });

  it("bleibt gelassen, wo es keine Dauer gibt", () => {
    expect(burnUrgency(null)).toBe(0);
  });
});
