import { describe, expect, it } from "vitest";
import { dayCounts, longestDryStreak, longestWetStreak, type IndexDay } from "./history-indices";

const day = (i: number, precipitationSum: number, tempMax = 18, tempMin = 8): IndexDay => ({
  date: `2026-09-${String(i + 1).padStart(2, "0")}`,
  tempMax,
  tempMin,
  precipitationSum,
});

describe("longestDryStreak", () => {
  it("nimmt die laengste trockene Strecke, nicht die erste", () => {
    const d = [0, 0, 5, 0, 0, 0, 2].map((mm, i) => day(i, mm));
    expect(longestDryStreak(d)).toEqual({ from: 3, to: 5, days: 3 });
  });

  it("zaehlt Spurenwerte unter 1 mm als trocken", () => {
    const d = [0.4, 0.9, 3].map((mm, i) => day(i, mm));
    expect(longestDryStreak(d)).toEqual({ from: 0, to: 1, days: 2 });
  });

  it("laeuft bis ans Ende der Reihe", () => {
    const d = [8, 0, 0].map((mm, i) => day(i, mm));
    expect(longestDryStreak(d)).toEqual({ from: 1, to: 2, days: 2 });
  });

  it("gibt null zurueck, wenn es an jedem Tag geregnet hat", () => {
    expect(longestDryStreak([3, 4].map((mm, i) => day(i, mm)))).toBeNull();
    expect(longestDryStreak([])).toBeNull();
  });

  it("unterbricht Trockenstrecken bei fehlendem Niederschlagswert und fehlendem Kalendertag", () => {
    const d = [day(0, 0), { ...day(1, 0), precipitationSum: null }, day(2, 0), day(4, 0), day(5, 0)];
    expect(longestDryStreak(d)).toEqual({ from: 3, to: 4, days: 2 });
  });
});

describe("longestWetStreak", () => {
  it("findet die laengste Strecke mit Regen an jedem Tag", () => {
    const d = [2, 0, 4, 6, 1, 0].map((mm, i) => day(i, mm));
    expect(longestWetStreak(d)).toEqual({ from: 2, to: 4, days: 3 });
  });

  it("gibt null zurueck, wenn es trocken blieb", () => {
    expect(longestWetStreak([0, 0.5].map((mm, i) => day(i, mm)))).toBeNull();
  });
});

describe("dayCounts", () => {
  it("zaehlt Regen-, Frost-, Eis-, Sommer- und heisse Tage nach den ueblichen Schwellen", () => {
    const d: IndexDay[] = [
      day(0, 1, 31, 18), // Regentag, heisser Tag (und damit Sommertag)
      day(1, 0, 26, 12), // Sommertag
      day(2, 0, 4, -2), // Frosttag
      day(3, 0, -1, -6), // Eistag (und Frosttag)
      day(4, 0.5, 18, 6), // nichts davon
    ];
    expect(dayCounts(d)).toEqual({ wet: 1, frost: 2, ice: 1, summer: 2, hot: 1 });
  });

  it("zaehlt einen heissen Tag auch als Sommertag - so ist der Index definiert", () => {
    expect(dayCounts([day(0, 0, 33, 20)])).toMatchObject({ summer: 1, hot: 1 });
  });

  it("uebergeht Luecken statt sie als 0 zu zaehlen", () => {
    const d = [{ date: "x", tempMax: Number.NaN, tempMin: Number.NaN, precipitationSum: 0 }];
    expect(dayCounts(d)).toEqual({ wet: 0, frost: 0, ice: 0, summer: 0, hot: 0 });
  });
});
