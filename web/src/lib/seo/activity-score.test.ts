import { describe, it, expect } from "vitest";
import { activityScore, activityBand, tempGate, ACTIVITIES } from "./activity-score";

const perfectFor = (temp: number) => ({ temp, windSpeed: 4, precipProb: 0, cloudCover: 5, weatherCode: 0 });

describe("seo/activity-score", () => {
  it("scores each activity high in its ideal band", () => {
    expect(activityScore("running", perfectFor(12))).toBeGreaterThan(90);
    expect(activityScore("cycling", perfectFor(20))).toBeGreaterThan(90);
    expect(activityScore("grilling", perfectFor(25))).toBeGreaterThan(90);
  });

  it("penalises rain, wind and cold/heat", () => {
    const base = activityScore("hiking", perfectFor(16));
    expect(activityScore("hiking", { ...perfectFor(16), precipProb: 90 })).toBeLessThan(base);
    expect(activityScore("hiking", { ...perfectFor(16), windSpeed: 40 })).toBeLessThan(base);
    expect(activityScore("hiking", perfectFor(-5))).toBeLessThan(base);
    expect(activityScore("hiking", perfectFor(38))).toBeLessThan(base);
  });

  it("cycling weights wind more than running does", () => {
    const windy = { temp: 18, windSpeed: 35, precipProb: 0, cloudCover: 10, weatherCode: 0 };
    const cyc = activityScore("cycling", windy);
    const run = activityScore("running", windy);
    // both drop, but cycling drops more for the same wind
    expect(cyc).toBeLessThan(run);
  });

  it("thunderstorms crater every activity", () => {
    for (const a of ACTIVITIES) {
      expect(activityScore(a, { temp: 22, windSpeed: 5, precipProb: 80, cloudCover: 90, weatherCode: 95 })).toBeLessThan(35);
    }
  });

  it("clamps to 0-100 and bands sensibly", () => {
    const s = activityScore("camping", { temp: -30, windSpeed: 80, precipProb: 100, cloudCover: 100, weatherCode: 99 });
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThanOrEqual(100);
    expect(activityBand(85)).toBe("excellent");
    expect(activityBand(45)).toBe("fair");
    expect(activityBand(10)).toBe("poor");
  });
});

// ── Waechter zum Temperatur-Tor (02.10.2026) ──────────────────────────────────────────────────
//
// Vorher war die Temperatur EIN Summand unter vieren. Drei perfekte Faktoren hoben damit jede
// Temperatur auf eine gute Note: ein trockener, klarer, windstiller Tag bei 43 Grad stand beim
// Wandern auf 69/100 und beim Grillen auf 76. Das ist nicht Geschmackssache, das ist falsch —
// und es war die Ursache dafuer, dass sich die fuenf Ranglisten glichen (ueber die ersten 30
// Plaetze zu 92 % dieselben Staedte).
describe("seo/activity-score — das Temperatur-Tor", () => {
  const dryClearCalm = (temp: number) => ({ temp, windSpeed: 2, precipProb: 0, cloudCover: 0, weatherCode: 0 });

  it("laesst perfekte Nebenbedingungen KEINE extreme Hitze schoenrechnen", () => {
    for (const a of ACTIVITIES) {
      // 43 Grad sind fuer keine dieser Taetigkeiten brauchbar, egal wie trocken und windstill.
      expect(activityScore(a, dryClearCalm(43)), a).toBeLessThan(40);
      expect(activityBand(activityScore(a, dryClearCalm(43))), a).toBe("poor");
    }
    // Und dasselbe nach unten: Grillen bei 5 Grad war vorher 74.
    expect(activityScore("grilling", dryClearCalm(5))).toBeLessThan(40);
  });

  it("aendert innerhalb des Wohlfuehlbands nichts", () => {
    // Das Tor ist dort genau 1 — ein perfekter Tag bleibt ein perfekter Tag.
    expect(tempGate(16, 10, 22)).toBe(1);
    expect(tempGate(10, 10, 22)).toBe(1);
    expect(tempGate(22, 10, 22)).toBe(1);
    expect(activityScore("hiking", dryClearCalm(16))).toBeGreaterThan(95);
    expect(activityScore("running", dryClearCalm(12))).toBeGreaterThan(95);
  });

  it("faellt weich ab, nicht als Kante", () => {
    // Ein Grad ueber dem Band ist kein anderer Tag.
    const inside = activityScore("camping", dryClearCalm(27));
    const justOver = activityScore("camping", dryClearCalm(28));
    expect(inside - justOver).toBeLessThan(8);
    // Je weiter hinaus, desto steiler — monoton fallend.
    const s = [28, 33, 38, 43].map((t) => activityScore("camping", dryClearCalm(t)));
    for (let i = 1; i < s.length; i++) expect(s[i], `${i}`).toBeLessThan(s[i - 1]);
  });

  it("trennt die fuenf Taetigkeiten bei DERSELBEN Lage wieder", () => {
    // Der eigentliche Zweck: bei 28 Grad trocken und klar ist Grillen ausgezeichnet und Laufen
    // schlecht. Vorher lagen alle fuenf zwischen 70 und 99 und die Ranglisten fielen zusammen.
    const warm = dryClearCalm(28);
    expect(activityScore("grilling", warm)).toBeGreaterThan(90);
    expect(activityScore("running", warm)).toBeLessThan(45);
    const scores = ACTIVITIES.map((a) => activityScore(a, warm));
    expect(Math.max(...scores) - Math.min(...scores)).toBeGreaterThan(50);
  });
});
