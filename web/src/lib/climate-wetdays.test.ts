import { describe, it, expect } from "vitest";
import { mapClimate, monthlyWetDays } from "./climate";
import type { ArchiveResponse } from "./climate-fields";

describe("monthlyWetDays", () => {
  it("counts days with ≥ 1 mm per month and averages over the years in the window", () => {
    const dates = ["2020-07-01", "2020-07-02", "2020-07-03", "2021-07-01", "2021-07-02", "2021-01-15"];
    const precip = [0.2, 1, 12, 5, 0, 0];
    const w = monthlyWetDays(dates, precip);
    // July: 2 wet days in 2020 + 1 in 2021 = 3 over 2 years.
    expect(w[6]).toBe(1.5);
    // January has data (a dry day) → 0, not null.
    expect(w[0]).toBe(0);
    // March has no data at all → a gap.
    expect(w[2]).toBeNull();
  });

  it("treats exactly the threshold as wet and ignores null samples", () => {
    const w = monthlyWetDays(["2020-04-01", "2020-04-02"], [1, null]);
    expect(w[3]).toBe(1);
  });
});

describe("mapClimate — travel fields", () => {
  it("carries monthly highs, lows and wet days from the already-fetched baseline", () => {
    const time = ["2020-07-01", "2020-07-02", "2021-07-01", "2021-07-02"];
    const normals: ArchiveResponse = {
      latitude: 1, longitude: 2, timezone: "UTC",
      daily: {
        time,
        temperature_2m_mean: [20, 22, 21, 23],
        temperature_2m_max: [26, 28, 27, 29],
        temperature_2m_min: [14, 16, 15, 17],
        precipitation_sum: [0, 3, 1.5, 0],
      },
    };
    const year: ArchiveResponse = { latitude: 1, longitude: 2, timezone: "UTC", daily: { time: ["2022-07-01"], temperature_2m_mean: [21] } };
    const c = mapClimate(normals, year, null, 2022);
    expect(c.monthlyMaxNormal![6]).toBe(27.5);
    expect(c.monthlyMinNormal![6]).toBe(15.5);
    expect(c.monthlyWetDays![6]).toBe(1);
    expect(c.monthlyMaxNormal![0]).toBeNull();
  });
});
