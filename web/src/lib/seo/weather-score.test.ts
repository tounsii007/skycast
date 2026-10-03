import { describe, it, expect } from "vitest";
import { weatherScore, weatherScoreParts, weatherScoreLimiting, scoreLabel, scoreVerdict, scoreMargin, SCORE_PART_WEIGHTS, SCORE_TIE_MAX } from "./weather-score";
import { scoreLabel as travelScoreLabel } from "@/lib/travel";

describe("seo/weather-score", () => {
  it("scores a perfect day at ~100 and a cold wet day low", () => {
    expect(weatherScore({ tempMax: 24, precipProbMax: 0, weatherCode: 0 })).toBe(100);
    expect(weatherScore({ tempMax: 5, precipProbMax: 90, weatherCode: 61 })).toBeLessThan(35);
  });

  it("penalises heat, rain and clouds monotonically", () => {
    const perfect = weatherScore({ tempMax: 24, precipProbMax: 0, weatherCode: 0 });
    const hot = weatherScore({ tempMax: 38, precipProbMax: 0, weatherCode: 0 });
    const rainy = weatherScore({ tempMax: 24, precipProbMax: 80, weatherCode: 0 });
    const cloudy = weatherScore({ tempMax: 24, precipProbMax: 0, weatherCode: 3 });
    expect(hot).toBeLessThan(perfect);
    expect(rainy).toBeLessThan(perfect);
    expect(cloudy).toBeLessThan(perfect);
  });

  it("clamps to 0-100 and labels bands", () => {
    const s = weatherScore({ tempMax: -20, precipProbMax: 100, weatherCode: 95 });
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThanOrEqual(100);
    expect(scoreLabel(85)).toBe("Excellent");
    expect(scoreLabel(40)).toBe("Fair");
    expect(scoreLabel(10)).toBe("Poor");
  });
});

describe("seo/weather-score — Teile, Bänder, Abstand", () => {
  // Ein Sweep über den ganzen Eingaberaum: die Zerlegung darf die ausgelieferte Zahl nicht
  // verschieben. Ohne diese Zusicherung wäre jeder spätere Eingriff an den Teilen eine stille
  // Änderung an den /best-weather-Ranglisten, die denselben Wert sortieren.
  it("die Teile ergeben gewichtet exakt den Gesamtwert", () => {
    let checked = 0;
    for (let t = -25; t <= 50; t += 2.5) {
      for (const p of [0, 7, 23, 50, 77, 100]) {
        for (const c of [0, 1, 2, 3, 45, 51, 61, 71, 95]) {
          const input = { tempMax: t, precipProbMax: p, weatherCode: c };
          const parts = weatherScoreParts(input);
          const weighted = Math.round(
            Math.max(0, Math.min(100, parts.temp * SCORE_PART_WEIGHTS.temp + parts.dry * SCORE_PART_WEIGHTS.dry + parts.sky * SCORE_PART_WEIGHTS.sky)),
          );
          expect(weighted).toBe(weatherScore(input));
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(1500); // die Schleife läuft nicht leer
  });

  it("die Gewichte summieren sich zu 1", () => {
    const sum = Object.values(SCORE_PART_WEIGHTS).reduce((s, w) => s + w, 0);
    expect(sum).toBeCloseTo(1, 10);
  });

  // Die eigentliche Aussage des Bremsklotzes: gewichteter Verlust, nicht kleinster Rohwert.
  it("nennt den gewichteten Bremsklotz, nicht den kleinsten Teilwert", () => {
    // Trocken 45 (Verlust 0,35x55 = 19,25) gegen Himmel 15 (Verlust 0,20x85 = 17) — der
    // KLEINERE Rohwert ist der Himmel, der teurere Teil die Nässe.
    const l = weatherScoreLimiting({ tempMax: 24, precipProbMax: 55, weatherCode: 95 });
    expect(l.key).toBe("dry");
    expect(l.loss).toBeCloseTo(19.25, 6);
    // Und umgekehrt: an einem trockenen, bedeckten Tag ist es der Himmel.
    expect(weatherScoreLimiting({ tempMax: 24, precipProbMax: 0, weatherCode: 61 }).key).toBe("sky");
    // Ein kalter Tag wird von der Temperatur gebremst, auch wenn er trocken und klar ist.
    expect(weatherScoreLimiting({ tempMax: 2, precipProbMax: 0, weatherCode: 0 }).key).toBe("temp");
  });

  // Das Urteilswort muss Zahl für Zahl dieselben Bänder treffen wie lib/travel.ts scoreLabel —
  // sonst heißt dieselbe Zahl auf zwei Seiten der App zwei verschiedene Dinge.
  it("die Bänder sind deckungsgleich mit travel.scoreLabel", () => {
    for (let s = 0; s <= 100; s++) {
      expect(scoreVerdict(s).labelKey).toBe(travelScoreLabel(s).label);
      expect(scoreVerdict(s).color).toBe(travelScoreLabel(s).color);
    }
  });

  it("der Abstand hat vier Stufen und die Gleichstandsschwelle steht nur hier", () => {
    expect(scoreMargin(58, 58).key).toBe("tie");
    expect(scoreMargin(58, 61).key).toBe("tie");
    expect(scoreMargin(58, 62).key).toBe("slight");
    expect(scoreMargin(58, 72).key).toBe("slight");
    expect(scoreMargin(58, 73).key).toBe("clear");
    expect(scoreMargin(58, 87).key).toBe("clear");
    expect(scoreMargin(58, 88).key).toBe("decisive");
    expect(scoreMargin(81, 58).diff).toBe(23);
    expect(SCORE_TIE_MAX).toBe(4);
  });
});
