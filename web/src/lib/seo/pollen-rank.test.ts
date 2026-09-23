import { describe, it, expect } from "vitest";
import { pollenRank, pollenLoad, RANK_COLOR } from "./pollen-rank";

describe("pollenLoad", () => {
  it("legt jede Bandgrenze auf ihr Viertel", () => {
    expect(pollenLoad(10)).toBeCloseTo(0.25, 6);
    expect(pollenLoad(30)).toBeCloseTo(0.5, 6);
    expect(pollenLoad(100)).toBeCloseTo(0.75, 6);
  });

  it("deckt sich mit der Einstufung — dieselben Grenzen, keine zweite Quelle", () => {
    for (const g of [0.4, 3, 9.9, 10, 22, 29.9, 30, 70, 99.9, 100, 300, 1200]) {
      const rank = pollenRank(g);
      const quarter = Math.min(3, Math.floor(pollenLoad(g) / 0.25));
      expect(quarter, `g=${g}`).toBe(Math.max(0, rank - 1));
    }
  });

  it("bleibt in [0,1] und waechst monoton", () => {
    let prev = -1;
    for (const g of [0, 1, 9, 10, 25, 30, 60, 100, 400, 2000]) {
      const pos = pollenLoad(g);
      expect(pos).toBeGreaterThanOrEqual(prev);
      expect(pos).toBeLessThanOrEqual(1);
      prev = pos;
    }
  });

  it("behandelt fehlende und unsinnige Werte als leer", () => {
    expect(pollenLoad(null)).toBe(0);
    expect(pollenLoad(undefined)).toBe(0);
    expect(pollenLoad(Number.NaN)).toBe(0);
    expect(pollenLoad(-5)).toBe(0);
  });

  it("haelt die Rampe fuenfstufig — kein Rang ohne Farbe", () => {
    expect(RANK_COLOR).toHaveLength(5);
  });
});
