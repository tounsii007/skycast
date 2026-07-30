import { describe, it, expect } from "vitest";
import { buildLongRange } from "./long-range";
import type { Forecast } from "@/lib/types";
import type { Climate } from "@/lib/climate";

function forecast(startIso: string, n: number): Forecast {
  const daily = Array.from({ length: n }, (_, i) => {
    const d = new Date(`${startIso}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + i);
    return {
      date: d.toISOString().slice(0, 10),
      weatherCode: 1,
      tempMax: 26 + (i % 3),
      tempMin: 15 + (i % 2),
      precipitationProbability: 20 + i,
      precipitationSum: 1,
      sunrise: "",
      sunset: "",
      uvIndexMax: 6,
      windSpeedMax: 12,
      windGustsMax: 20,
    };
  });
  return { latitude: 48, longitude: 11, timezone: "UTC", daily } as unknown as Forecast;
}

const climate = {
  // Jan…Dec mean-temp normals; Aug (idx 7)=25, Sep (idx 8)=20.
  monthlyTempNormal: [1, 2, 6, 10, 15, 19, 23, 25, 20, 13, 7, 2],
  monthlyPrecipNormal: [40, 40, 50, 50, 70, 80, 70, 61, 55, 50, 45, 45],
} as unknown as Climate;

describe("buildLongRange", () => {
  it("returns the model-forecast days (capped at 16) + 4 climatological outlook weeks", () => {
    const lr = buildLongRange(forecast("2025-08-01", 15), climate)!;
    expect(lr).not.toBeNull();
    expect(lr.days.length).toBe(15);
    expect(lr.days[0].date).toBe("2025-08-01");
    expect(lr.days[0].precipProb).toBe(20);
    expect(lr.forecastTo).toBe("2025-08-15");
    // Outlook weeks start the day AFTER the last forecast day.
    expect(lr.outlook.length).toBe(4);
    expect(lr.outlook[0].from).toBe("2025-08-16");
    expect(lr.outlook[0].normalMeanC).toBe(25); // August normal
    expect(lr.outlook[3].normalMeanC).toBe(20); // slips into September
    expect(lr.outlook[0].normalPrecipMm).toBeCloseTo((61 * 7) / 30.4, 1);
    expect(lr.outlook[0].label).toMatch(/Aug/);
    expect(lr.outlookTo).toBe(lr.outlook[3].to);
  });

  it("caps forecast at 16 days when more are supplied", () => {
    const lr = buildLongRange(forecast("2025-08-01", 20), climate)!;
    expect(lr.days.length).toBe(16);
  });

  it("yields an empty outlook when no climate normals are available (forecast still shown)", () => {
    const lr = buildLongRange(forecast("2025-08-01", 15), null)!;
    expect(lr.days.length).toBe(15);
    expect(lr.outlook).toEqual([]);
    expect(lr.outlookTo).toBeNull();
  });

  it("returns null without a usable forecast", () => {
    expect(buildLongRange(null, climate)).toBeNull();
    expect(buildLongRange(forecast("2025-08-01", 3), climate)).toBeNull();
  });
});
