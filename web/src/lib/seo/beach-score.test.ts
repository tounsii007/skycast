import { describe, expect, it } from "vitest";
import {
  BEACH_PART_WEIGHTS,
  BEACH_VERDICT_CUTS,
  beachScoreParts,
  beachVerdict,
  comfortBand,
  LIMITING_MIN_LOSS,
  showsLimiting,
} from "./beach-score";
import { scoreLabel } from "@/lib/travel";

describe("comfortBand", () => {
  it("is 100 inside the window and on both edges", () => {
    expect(comfortBand(24, 24, 32, 6)).toBe(100);
    expect(comfortBand(28, 24, 32, 6)).toBe(100);
    expect(comfortBand(32, 24, 32, 6)).toBe(100);
  });

  it("falls linearly outside and never below zero", () => {
    expect(comfortBand(22, 24, 32, 6)).toBe(88);
    expect(comfortBand(34, 24, 32, 6)).toBe(88);
    expect(comfortBand(-40, 24, 32, 6)).toBe(0);
  });
});

describe("beachVerdict", () => {
  it("matches the app-wide 0-100 bands (lib/travel scoreLabel)", () => {
    // Die Strandseite darf fuer dieselbe Zahl kein anderes Wort sagen als die Reisewetter-Seite.
    for (let s = 0; s <= 100; s++) {
      expect(`score.${beachVerdict(s).key}`).toBe(scoreLabel(s).label);
    }
  });

  it("names the cuts themselves as the better band", () => {
    expect(beachVerdict(80).key).toBe("excellent");
    expect(beachVerdict(79).key).toBe("great");
    expect(beachVerdict(65).key).toBe("great");
    expect(beachVerdict(50).key).toBe("good");
    expect(beachVerdict(35).key).toBe("fair");
    expect(beachVerdict(34).key).toBe("poor");
  });

  it("has a colour for every cut", () => {
    for (const c of BEACH_VERDICT_CUTS) expect(beachVerdict(c.at === -Infinity ? 0 : c.at).color).toMatch(/^(var|color-mix)\(/);
  });
});

describe("beachScoreParts", () => {
  it("weights sum to one, so the score cannot leave 0-100", () => {
    const sum = Object.values(BEACH_PART_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1, 10);
  });

  it("reproduces the Tulum reading of 03.10.2026", () => {
    const p = beachScoreParts({ airC: 26, waterC: 30, cloudPct: 93, waveM: 1.2 });
    expect(p.air).toBe(100);
    expect(p.water).toBe(88);
    expect(p.sun).toBe(7);
    expect(p.waves).toBe(52);
    expect(p.score).toBe(66);
  });

  it("names the WEIGHTED drag, not the smallest raw part", () => {
    // Sonne 7 kostet 0,25 x 93 = 23,25; Wellen 52 nur 0,15 x 48 = 7,2 — obwohl beide niedrig
    // sind, ist die Sonne der Bremsklotz.
    const p = beachScoreParts({ airC: 26, waterC: 30, cloudPct: 93, waveM: 1.2 });
    expect(p.limiting).toBe("sun");
    expect(p.limitingLoss).toBeCloseTo(23.25, 5);
  });

  it("can name waves when they are genuinely the drag", () => {
    const p = beachScoreParts({ airC: 28, waterC: 25, cloudPct: 0, waveM: 2.4 });
    expect(p.limiting).toBe("waves");
  });

  it("estimates the water from the air when there is no marine grid", () => {
    const p = beachScoreParts({ airC: 26, waterC: null, cloudPct: 0, waveM: null });
    expect(p.waterEstimated).toBe(true);
    expect(p.water).toBe(p.air);
    // Keine Wellenmessung heisst nicht spiegelglatt.
    expect(p.waves).toBe(80);
  });

  it("stays silent about the drag on a near-perfect day", () => {
    const p = beachScoreParts({ airC: 28, waterC: 25, cloudPct: 2, waveM: 0.2 });
    expect(p.score).toBeGreaterThanOrEqual(95);
    expect(showsLimiting(p)).toBe(false);
    expect(p.limitingLoss).toBeLessThan(LIMITING_MIN_LOSS);
  });

  it("speaks up once the drag is material", () => {
    const p = beachScoreParts({ airC: 26, waterC: 30, cloudPct: 93, waveM: 1.2 });
    expect(showsLimiting(p)).toBe(true);
  });

  it("is deterministic on a tie", () => {
    const a = beachScoreParts({ airC: 20, waterC: 18, cloudPct: 50, waveM: 1 });
    const b = beachScoreParts({ airC: 20, waterC: 18, cloudPct: 50, waveM: 1 });
    expect(a.limiting).toBe(b.limiting);
  });
});
