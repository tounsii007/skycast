import { describe, it, expect } from "vitest";
import { defaultStatsTab } from "./StatsChart";
import type { DayPoint } from "@/lib/types";

// Die Wetterstatistik oeffnete ueberall mit der Temperaturkurve — auch dort, wo die Temperatur
// die langweiligste der drei Kurven ist. Diese Datei haelt fest, wonach sich das jetzt richtet.
// Es geht dabei nicht um Schoenheit: welche Kurve zuerst dasteht, entscheidet, was ein Leser
// ueber den Ort erfaehrt, wenn er nur einmal hinsieht.

// weatherCode 0 = klar, 3 = bedeckt, 61 = Regen, 51 = Niesel, 95 = Gewitter, 71 = Schnee.
const tag = (code: number, hoch: number): DayPoint => ({
  date: "2026-06-18",
  weatherCode: code,
  tempMax: hoch,
  tempMin: hoch - 8,
  precipitationProbability: 0,
  precipitationSum: 0,
  sunrise: "2026-06-18T05:10",
  sunset: "2026-06-18T21:41",
  uvIndexMax: 5,
  windSpeedMax: 12,
  windGustsMax: 12,
});

describe("defaultStatsTab", () => {
  it("waehlt die Temperatur, wo sie die Geschichte ist", () => {
    // Palermo im Juli: warm und trocken.
    expect(defaultStatsTab([tag(0, 31), tag(0, 33), tag(3, 30), tag(0, 32)])).toBe("temp");
  });

  it("waehlt den Niederschlag, wo es die meiste Zeit regnet", () => {
    // Bergen im November: drei von vier Tagen nass.
    expect(defaultStatsTab([tag(61, 12), tag(51, 11), tag(95, 13), tag(0, 12)])).toBe("precip");
  });

  it("laesst einen einzelnen Schauer keinen Regenort machen", () => {
    // Ein nasser Tag unter vier ist Wetter, kein Klima. Die MEHRHEIT entscheidet.
    expect(defaultStatsTab([tag(61, 24), tag(0, 26), tag(0, 25), tag(3, 24)])).toBe("temp");
  });

  it("waehlt den Niederschlag auch, wenn es bloss kalt ist", () => {
    // Trocken, aber im Mittel unter 8 °C — der untersten Temperaturstufe dieser App. Bei
    // Frost sagt die Regen-/Schneekurve mehr als drei Tage lang dieselbe kalte Zahl.
    expect(defaultStatsTab([tag(0, 3), tag(3, 5), tag(0, 2), tag(3, 6)])).toBe("precip");
  });

  it("nimmt die Kante von fact-levels, nicht eine eigene", () => {
    // 8 °C ist dort die Grenze kalt|mild. Darunter Niederschlag, darauf und darueber nicht —
    // eine zweite Zahl fuer dasselbe Wort waere eine zweite Wahrheit.
    expect(defaultStatsTab([tag(0, 7), tag(0, 7)])).toBe("precip");
    expect(defaultStatsTab([tag(0, 8), tag(0, 8)])).toBe("temp");
  });

  it("faellt ohne Daten auf die Temperatur zurueck", () => {
    expect(defaultStatsTab(undefined)).toBe("temp");
    expect(defaultStatsTab([])).toBe("temp");
  });
});
