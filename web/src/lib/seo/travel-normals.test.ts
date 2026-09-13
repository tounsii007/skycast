import { describe, it, expect } from "vitest";
import { mapTravelNormals, TRAVEL_DAILY } from "./travel-normals";

describe("mapTravelNormals", () => {
  it("averages wind and humidity per month and turns sunshine seconds into hours", () => {
    const n = mapTravelNormals({
      daily: {
        time: ["2020-07-01", "2020-07-02", "2021-07-01", "2020-01-01"],
        wind_speed_10m_max: [10, 20, 30, 5],
        sunshine_duration: [36000, 18000, 27000, 3600],
        relative_humidity_2m_mean: [60, 70, 80, 90],
      },
    });
    expect(n).not.toBeNull();
    expect(n!.windMax[6]).toBe(20);
    expect(n!.sunHours[6]).toBe(7.5);
    expect(n!.humidity[6]).toBe(70);
    expect(n!.windMax[0]).toBe(5);
    expect(n!.sunHours[0]).toBe(1);
    // A month without data is a gap, not a zero.
    expect(n!.windMax[3]).toBeNull();
  });

  it("skips null samples instead of counting them as zero", () => {
    const n = mapTravelNormals({
      daily: { time: ["2020-05-01", "2020-05-02"], wind_speed_10m_max: [null, 12], sunshine_duration: [null, 7200], relative_humidity_2m_mean: [50, null] },
    });
    expect(n!.windMax[4]).toBe(12);
    expect(n!.sunHours[4]).toBe(2);
    expect(n!.humidity[4]).toBe(50);
  });

  it("is null for an empty or data-less response, so the page hides the columns", () => {
    expect(mapTravelNormals(null)).toBeNull();
    expect(mapTravelNormals({ daily: { time: [] } })).toBeNull();
    expect(mapTravelNormals({ daily: { time: ["2020-01-01"], wind_speed_10m_max: [null] } })).toBeNull();
  });

  it("requests exactly the three fields the mapper reads", () => {
    expect([...TRAVEL_DAILY]).toEqual(["wind_speed_10m_max", "sunshine_duration", "relative_humidity_2m_mean"]);
  });
});
