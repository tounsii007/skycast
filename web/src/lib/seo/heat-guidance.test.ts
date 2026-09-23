import { describe, it, expect } from "vitest";
import { heatVerdict, HEAT_TOPICS } from "./heat-guidance";
import type { AirVerdict } from "./air-guidance";

const RANK: Record<AirVerdict, number> = { ok: 0, limit: 1, avoid: 2 };

describe("heatVerdict", () => {
  it("laesst bei keiner Hitzebelastung alles zu", () => {
    for (const t of HEAT_TOPICS) expect(heatVerdict(t, 0)).toBe("ok");
  });

  it("verschaerft sich mit der Stufe und nimmt nie zurueck", () => {
    for (const t of HEAT_TOPICS) {
      for (let lv = 1; lv <= 4; lv++) {
        expect(RANK[heatVerdict(t, lv)], `${t} @${lv}`).toBeGreaterThanOrEqual(RANK[heatVerdict(t, lv - 1)]);
      }
    }
  });

  it("trifft empfindliche Gruppen frueher als den Sport und den Sport frueher als das Draussensein", () => {
    expect(RANK[heatVerdict("sensitive", 1)]).toBeGreaterThan(RANK[heatVerdict("sport", 1)]);
    expect(RANK[heatVerdict("sport", 3)]).toBeGreaterThan(RANK[heatVerdict("outdoor", 3)]);
  });

  it("raet auf der obersten Stufe ueberall ab", () => {
    for (const t of HEAT_TOPICS) expect(heatVerdict(t, 4)).toBe("avoid");
  });

  it("faengt Stufen ausserhalb der Skala ab", () => {
    expect(heatVerdict("sport", -3)).toBe(heatVerdict("sport", 0));
    expect(heatVerdict("sport", 99)).toBe(heatVerdict("sport", 4));
  });
});
