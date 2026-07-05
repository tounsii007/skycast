import { describe, it, expect } from "vitest";
import { hourlyCsvHeader, hourlyCsvRows } from "./hourly-export";
import { hourlyStrings } from "./hourly-i18n";
import { windDirLabel } from "./weather";
import { getDict } from "@/i18n/dictionaries";
import type { DetailedHour } from "./types";

const hour = (over: Partial<DetailedHour> = {}): DetailedHour => ({
  time: "2026-07-05T14:00",
  temperature: 22.4,
  apparentTemperature: 20.6,
  weatherCode: 3,
  isDay: true,
  precipitation: 0.84,
  precipitationProbability: 60,
  windSpeed: 14.5,
  windGusts: 33.2,
  windDirection: 270,
  pressure: 1012.6,
  humidity: 71,
  dewPoint: 12.9,
  cloudCover: 88,
  visibility: 24000,
  uvIndex: 4.6,
  freezingLevel: 3500,
  ...over,
});

describe("hourlyCsvHeader", () => {
  it("has one entry per exported column (13)", () => {
    expect(hourlyCsvHeader(hourlyStrings("en"), getDict("en"))).toHaveLength(13);
  });

  it("leads with the time column and ends with UV", () => {
    const h = hourlyCsvHeader(hourlyStrings("en"), getDict("en"));
    expect(h[0]).toBe("Time");
    expect(h[h.length - 1]).toBe("UV");
  });

  it("annotates columns with their unit", () => {
    const h = hourlyCsvHeader(hourlyStrings("en"), getDict("en")).join("|");
    expect(h).toContain("(°C)");
    expect(h).toContain("(mm)");
    expect(h).toContain("(hPa)");
    expect(h).toContain("(km)");
  });

  it("localizes the header (German differs from English)", () => {
    const en = hourlyCsvHeader(hourlyStrings("en"), getDict("en"));
    const de = hourlyCsvHeader(hourlyStrings("de"), getDict("de"));
    expect(de[0]).toBe("Uhrzeit");
    expect(de).not.toEqual(en);
  });
});

describe("hourlyCsvRows", () => {
  it("emits one row per hour with 13 columns", () => {
    const rows = hourlyCsvRows([hour(), hour()], "en");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveLength(13);
  });

  it("formats time as HH:MM and rounds temperatures", () => {
    const [r] = hourlyCsvRows([hour()], "en");
    expect(r[0]).toBe("14:00");
    expect(r[1]).toBe(22); // 22.4 → 22
    expect(r[2]).toBe(21); // 20.6 → 21
  });

  it("keeps precipitation at one decimal and probability as an integer", () => {
    const [r] = hourlyCsvRows([hour()], "en");
    expect(r[3]).toBe(60);
    expect(r[4]).toBe("0.8");
  });

  it("combines wind speed and localized direction", () => {
    const [r] = hourlyCsvRows([hour({ windSpeed: 14.5, windDirection: 270 })], "en");
    expect(r[5]).toBe(`15 ${windDirLabel(270, "en")}`);
  });

  it("converts visibility from metres to kilometres", () => {
    const [r] = hourlyCsvRows([hour({ visibility: 24000 })], "en");
    expect(r[11]).toBe("24.0");
  });

  it("rounds gusts, pressure, dew point and UV", () => {
    const [r] = hourlyCsvRows([hour()], "en");
    expect(r[6]).toBe(33);   // gusts
    expect(r[7]).toBe(1013); // pressure 1012.6
    expect(r[9]).toBe(13);   // dew point 12.9
    expect(r[12]).toBe(5);   // uv 4.6
  });

  it("returns an empty array for no hours", () => {
    expect(hourlyCsvRows([], "en")).toEqual([]);
  });
});
