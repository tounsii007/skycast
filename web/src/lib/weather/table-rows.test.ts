import { describe, it, expect } from "vitest";
import type { Forecast, HourPoint, DayPoint } from "@/lib/types";
import { hourlyRows, dailyRows } from "./table-rows";

const iso = (h: number) => `2026-07-14T${String(h).padStart(2, "0")}:00`;

function hour(h: number, o: Partial<HourPoint> = {}): HourPoint {
  return {
    time: iso(h),
    temperature: 20.6,
    weatherCode: 0,
    precipitationProbability: 40.4,
    isDay: true,
    windSpeed: 12.7,
    apparentTemperature: 20,
    windGusts: 15,
    humidity: 50,
    precipitation: 0.44,
    uvIndex: 3,
    cloudCover: 10,
    ...o,
  };
}

function fc(o: { current?: string; hourly?: HourPoint[]; daily?: Partial<DayPoint>[] }): Forecast {
  return {
    latitude: 0,
    longitude: 0,
    timezone: "UTC",
    current: {
      time: o.current ?? iso(12),
      temperature: 20,
      apparentTemperature: 20,
      weatherCode: 0,
      isDay: true,
      windSpeed: 10,
      windDirection: 180,
      windGusts: 15,
      humidity: 50,
      pressure: 1015,
      precipitation: 0,
      cloudCover: 10,
      uvIndex: 3,
      visibility: 20000,
    },
    hourly: o.hourly ?? Array.from({ length: 30 }, (_, i) => hour(i)),
    daily: (o.daily ?? [{}]).map((d, i) => ({
      date: `2026-07-${String(14 + i).padStart(2, "0")}`,
      weatherCode: 0,
      tempMax: 25.7,
      tempMin: 14.2,
      precipitationProbability: 30.6,
      precipitationSum: 1,
      sunrise: iso(6),
      sunset: iso(20),
      uvIndexMax: 5,
      windSpeedMax: 22.5,
      windGustsMax: 30,
      ...d,
    })),
  };
}

describe("hourlyRows", () => {
  it("starts from 'now', caps at n, rounds temp/prob/wind (0 dp) and precip (1 dp)", () => {
    const rows = hourlyRows(fc({ current: iso(12) }), 24);
    expect(rows.length).toBe(18); // hours 12..29 are >= now
    expect(rows[0].time).toBe("12:00");
    expect(rows[0].temp).toBe(21); // 20.6 → 21
    expect(rows[0].precipProb).toBe(40); // 40.4 → 40
    expect(rows[0].precip).toBe(0.4); // 0.44 → 0.4
    expect(rows[0].wind).toBe(13); // 12.7 → 13
  });

  it("honours the n cap", () => {
    expect(hourlyRows(fc({ current: iso(0) }), 6).length).toBe(6);
  });

  it("falls back to the array head when all hours are past-labelled", () => {
    const rows = hourlyRows(fc({ current: "2026-07-15T00:00", hourly: [hour(8), hour(9)] }), 24);
    expect(rows.map((r) => r.time)).toEqual(["08:00", "09:00"]);
  });
});

describe("dailyRows", () => {
  it("maps + rounds the first n days", () => {
    const rows = dailyRows(fc({ daily: [{}, {}, {}] }), 2);
    expect(rows.length).toBe(2);
    expect(rows[0]).toMatchObject({ date: "2026-07-14", tempMax: 26, tempMin: 14, precipProb: 31, wind: 23 });
  });
});
