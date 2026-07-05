import { describe, it, expect } from "vitest";
import { hourlyCsvHeader, hourlyCsvRows, type HourlyCsvLabels } from "./hourly-export";
import { hourlyTableStrings } from "./hourly-table-i18n";
import type { HourPoint } from "./types";

const LABELS: HourlyCsvLabels = {
  time: "Time", temp: "Temperature", feels: "Feels like", rainChance: "Chance of rain",
  precip: "Precipitation", wind: "Wind", gusts: "Gusts", pressure: "Pressure",
  humidity: "Humidity", cloud: "Cloud cover", visibility: "Visibility", uv: "UV",
};

const hour = (over: Partial<HourPoint> = {}): HourPoint => ({
  time: "2026-07-05T14:00",
  temperature: 22.4,
  weatherCode: 3,
  precipitationProbability: 60.6,
  isDay: true,
  windSpeed: 14.5,
  apparentTemperature: 20.6,
  windGusts: 33.2,
  humidity: 71.4,
  precipitation: 0.84,
  uvIndex: 4.6,
  cloudCover: 88.2,
  pressure: 1012.6,
  visibility: 24000,
  ...over,
});

describe("hourlyCsvHeader", () => {
  it("has one entry per exported column (12)", () => {
    expect(hourlyCsvHeader(LABELS)).toHaveLength(12);
  });

  it("leads with time and ends with UV", () => {
    const h = hourlyCsvHeader(LABELS);
    expect(h[0]).toBe("Time");
    expect(h[h.length - 1]).toBe("UV");
  });

  it("annotates columns with their unit", () => {
    const joined = hourlyCsvHeader(LABELS).join("|");
    expect(joined).toContain("(°C)");
    expect(joined).toContain("(mm)");
    expect(joined).toContain("(hPa)");
    expect(joined).toContain("(km)");
  });

  it("localizes via hourlyTableStrings (German differs)", () => {
    const de = hourlyTableStrings("de");
    const h = hourlyCsvHeader({ ...LABELS, time: de.time, temp: de.temp, rainChance: de.rainChance });
    expect(h[0]).toBe("Uhrzeit");
    expect(h.join("|")).toContain("Temperatur (°C)");
  });
});

describe("hourlyCsvRows", () => {
  it("emits one row per hour with 12 columns", () => {
    const rows = hourlyCsvRows([hour(), hour()]);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveLength(12);
  });

  it("formats time as HH:MM and rounds temperatures + probability", () => {
    const [r] = hourlyCsvRows([hour()]);
    expect(r[0]).toBe("14:00");
    expect(r[1]).toBe(22); // 22.4
    expect(r[2]).toBe(21); // 20.6
    expect(r[3]).toBe(61); // 60.6 → 61
  });

  it("keeps precipitation at one decimal", () => {
    expect(hourlyCsvRows([hour()])[0][4]).toBe("0.8");
  });

  it("rounds wind, gusts, pressure, humidity, cloud and uv", () => {
    const [r] = hourlyCsvRows([hour()]);
    expect(r[5]).toBe(15);   // wind 14.5
    expect(r[6]).toBe(33);   // gusts 33.2
    expect(r[7]).toBe(1013); // pressure 1012.6
    expect(r[8]).toBe(71);   // humidity 71.4
    expect(r[9]).toBe(88);   // cloud 88.2
    expect(r[11]).toBe(5);   // uv 4.6
  });

  it("converts visibility from metres to kilometres", () => {
    expect(hourlyCsvRows([hour({ visibility: 24000 })])[0][10]).toBe("24.0");
  });

  it("degrades optional pressure/visibility to empty cells when absent", () => {
    const [r] = hourlyCsvRows([hour({ pressure: undefined, visibility: undefined })]);
    expect(r[7]).toBe("");
    expect(r[10]).toBe("");
  });

  it("treats a zero/unpopulated pressure as absent (never a bogus 0 hPa)", () => {
    expect(hourlyCsvRows([hour({ pressure: 0 })])[0][7]).toBe("");
  });

  it("returns an empty array for no hours", () => {
    expect(hourlyCsvRows([])).toEqual([]);
  });
});
