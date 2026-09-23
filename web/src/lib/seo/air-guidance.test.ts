import { describe, it, expect } from "vitest";
import { airVerdict, AIR_TOPICS, type AirVerdict } from "./air-guidance";

const RANK: Record<AirVerdict, number> = { ok: 0, limit: 1, avoid: 2 };

describe("airVerdict — aus dem Band wird eine Handlung", () => {
  it("laesst im gruenen Band alle drei Fragen offen", () => {
    for (const t of AIR_TOPICS) expect(airVerdict(t, 0)).toBe("ok");
  });

  it("verschaerft sich mit dem Band und nimmt nie zurueck", () => {
    for (const t of AIR_TOPICS) {
      for (let b = 1; b <= 5; b++) {
        expect(RANK[airVerdict(t, b)], `${t} @${b}`).toBeGreaterThanOrEqual(RANK[airVerdict(t, b - 1)]);
      }
    }
  });

  it("trifft empfindliche Gruppen frueher als den Sport und den Sport frueher als das Lueften", () => {
    expect(RANK[airVerdict("sensitive", 1)]).toBeGreaterThan(RANK[airVerdict("sport", 1)]);
    expect(RANK[airVerdict("sport", 3)]).toBeGreaterThan(RANK[airVerdict("ventilation", 3)]);
  });

  it("raet im obersten Band ueberall ab", () => {
    for (const t of AIR_TOPICS) expect(airVerdict(t, 5)).toBe("avoid");
  });

  it("faengt Baender ausserhalb der Skala ab", () => {
    expect(airVerdict("sport", -2)).toBe(airVerdict("sport", 0));
    expect(airVerdict("sport", 99)).toBe(airVerdict("sport", 5));
  });
});
