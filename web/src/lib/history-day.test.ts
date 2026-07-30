import { describe, it, expect } from "vitest";
import { isIsoDate, classifyHistoryDate, buildDayHistory, type RawDayArchive } from "./history-day";

describe("isIsoDate", () => {
  it("accepts real ISO calendar dates", () => {
    expect(isIsoDate("2024-07-15")).toBe(true);
    expect(isIsoDate("2020-02-29")).toBe(true); // leap day
  });
  it("rejects malformed or impossible dates", () => {
    expect(isIsoDate("2024-13-01")).toBe(false);
    expect(isIsoDate("2024-02-30")).toBe(false);
    expect(isIsoDate("2025-7-1")).toBe(false);
    expect(isIsoDate("berlin")).toBe(false);
    expect(isIsoDate("2021-02-29")).toBe(false); // not a leap year
  });
});

describe("classifyHistoryDate", () => {
  const REF = new Date("2025-07-15T00:00:00Z");
  it("marks future dates and pre-ERA5 dates invalid", () => {
    expect(classifyHistoryDate("2025-08-01", REF).kind).toBe("invalid");
    expect(classifyHistoryDate("1939-12-31", REF).kind).toBe("invalid");
    expect(classifyHistoryDate("2024-02-30", REF).kind).toBe("invalid");
  });
  it("marks the last few days tooRecent (no archive yet)", () => {
    expect(classifyHistoryDate("2025-07-13", REF).kind).toBe("tooRecent"); // 2 days ago
  });
  it("indexes dates inside the recent window, noindexes older-but-valid", () => {
    const recent = classifyHistoryDate("2025-04-01", REF); // ~105 days
    expect(recent).toEqual({ kind: "ok", indexable: true });
    const old = classifyHistoryDate("2022-01-01", REF); // ~1290 days > 730
    expect(old).toEqual({ kind: "ok", indexable: false });
  });
});

describe("buildDayHistory", () => {
  const raw: RawDayArchive = {
    daily: {
      time: ["2024-07-13", "2024-07-14", "2024-07-15", "2024-07-16"],
      temperature_2m_max: [28, 30, 33.4, 31],
      temperature_2m_min: [17, 18, 19.1, 18],
      temperature_2m_mean: [22, 24, 26, 24],
      precipitation_sum: [0, 2, 12.5, 1],
      wind_speed_10m_max: [15, 18, 24, 20],
      weather_code: [1, 2, 61, 3],
    },
  };
  it("extracts the target day + a surrounding strip", () => {
    const d = buildDayHistory(raw, "2024-07-15")!;
    expect(d).not.toBeNull();
    expect(d.max).toBeCloseTo(33.4, 1);
    expect(d.min).toBeCloseTo(19.1, 1);
    expect(d.precip).toBeCloseTo(12.5, 1);
    expect(d.wind).toBeCloseTo(24, 1);
    expect(d.code).toBe(61);
    expect(d.strip.length).toBe(4);
  });
  it("returns null when the target day is absent or the archive is empty", () => {
    expect(buildDayHistory(raw, "2024-07-20")).toBeNull();
    expect(buildDayHistory(null, "2024-07-15")).toBeNull();
    expect(buildDayHistory({ daily: { time: [] } }, "2024-07-15")).toBeNull();
  });
});
