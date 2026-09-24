import { describe, expect, it } from "vitest";
import { countAtLeast, dryRuns, longestRun, planableDays, temperaturePhases, wetRuns } from "./longrange-phases";

describe("temperaturePhases", () => {
  it("findet den warmen und den kuehlen Abschnitt relativ zum Mittel des Zeitraums", () => {
    const p = temperaturePhases([20, 21, 20, 10, 9, 10]);
    expect(p).toEqual([
      { kind: "warm", from: 0, to: 2, deltaK: 5.3 },
      { kind: "cold", from: 3, to: 5, deltaK: -5.3 },
    ]);
  });

  it("erfindet keinen Abschnitt aus einem halben Grad", () => {
    expect(temperaturePhases([15, 15.4, 14.6, 15.2])).toEqual([]);
  });

  it("verwirft einen einzelnen Ausreisser - ein Tag ist kein Abschnitt", () => {
    // Ein warmer Tag zwischen kuehlen; die kuehle Strecke davor und danach zaehlt je einzeln.
    const p = temperaturePhases([10, 10, 30, 10, 10]);
    expect(p.every((x) => x.to - x.from + 1 >= 2)).toBe(true);
    expect(p.some((x) => x.kind === "warm")).toBe(false);
  });

  it("bleibt bei zu kurzer Reihe leer", () => {
    expect(temperaturePhases([12])).toEqual([]);
    expect(temperaturePhases([])).toEqual([]);
  });
});

describe("wetRuns / dryRuns", () => {
  it("fasst nasse Tage zusammen und nennt ihre mittlere Wahrscheinlichkeit", () => {
    expect(wetRuns([10, 60, 80, 10, 90])).toEqual([{ from: 1, to: 2, meanProb: 70 }]);
  });

  it("laesst einen Zwischentag die Strecke nicht beenden, wenn er im Graubereich liegt", () => {
    expect(wetRuns([60, 40, 70])).toEqual([{ from: 0, to: 2, meanProb: 57 }]);
  });

  it("zaehlt trockene Strecken mit derselben Mindestlaenge", () => {
    expect(dryRuns([10, 20, 80, 10])).toEqual([{ from: 0, to: 1, meanProb: 15 }]);
  });

  it("nennt einen einzelnen nassen Tag keine Strecke", () => {
    expect(wetRuns([10, 90, 10])).toEqual([]);
  });
});

describe("longestRun", () => {
  it("nimmt die laengste und bei Gleichstand die fruehere", () => {
    expect(longestRun([{ from: 0, to: 1, meanProb: 10 }, { from: 5, to: 9, meanProb: 10 }, { from: 12, to: 16, meanProb: 10 }]))
      .toEqual({ from: 5, to: 9, meanProb: 10 });
  });

  it("gibt null zurueck, wenn es keine gibt", () => {
    expect(longestRun([])).toBeNull();
  });
});

describe("planableDays", () => {
  it("zaehlt die Tage, bis der Kegel zu breit wird", () => {
    expect(planableDays([2, 3, 5, 9, 4], 6)).toBe(3);
  });

  it("gibt die ganze Reihe zurueck, wenn sie schmal bleibt", () => {
    expect(planableDays([1, 2, 3], 6)).toBe(3);
  });

  it("gibt 0 zurueck, wenn schon der erste Tag zu breit ist - dann gibt es nichts zu planen", () => {
    expect(planableDays([12, 1, 1], 6)).toBe(0);
    expect(planableDays([], 6)).toBe(0);
  });

  it("bricht an einer Luecke ab statt sie zu ueberspringen", () => {
    expect(planableDays([2, Number.NaN, 2], 6)).toBe(1);
  });
});

describe("countAtLeast", () => {
  it("zaehlt die Tage an oder ueber der Schwelle", () => {
    expect(countAtLeast([10, 50, 80, 49], 50)).toBe(2);
  });

  it("ignoriert Luecken", () => {
    expect(countAtLeast([Number.NaN, 90], 50)).toBe(1);
  });
});
