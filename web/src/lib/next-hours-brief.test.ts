import { describe, expect, it } from "vitest";
import { nextHoursBrief } from "./next-hours-brief";
import type { Forecast, HourPoint } from "./types";

const hour = (n: number, extra: Partial<HourPoint> = {}): HourPoint => ({
  time: `2026-11-29T${String(n).padStart(2, "0")}:00`, temperature: 18, weatherCode: 2,
  precipitationProbability: 10, isDay: true, windSpeed: 10, windGusts: 20,
  apparentTemperature: 18, humidity: 60, precipitation: 0, uvIndex: 2, cloudCover: 40, ...extra,
});
const forecast = (hours: HourPoint[], now = "2026-11-29T08:30") =>
  ({ current: { time: now }, hourly: hours } as Forecast);

describe("next-hours summary", () => {
  it("uses location wall clocks, includes the current hour and chooses a future daylight interval", () => {
    const brief = nextHoursBrief(forecast([hour(8), hour(9), hour(10), hour(11, { precipitationProbability: 80 })]))!;
    expect(brief.rainAt).toBe("2026-11-29T11:00");
    expect(brief.peakProbability).toBe(80);
    expect(brief.window).toMatchObject({ start: "2026-11-29T09:00", end: "2026-11-29T11:00" });
  });
  it("does not recommend stormy, hot, windy or night hours", () => {
    for (const bad of [{ weatherCode: 95 }, { temperature: 35 }, { windGusts: 60 }, { isDay: false }]) {
      expect(nextHoursBrief(forecast([hour(8, bad), hour(9, bad), hour(10, bad)]))!.window).toBeNull();
    }
  });
  it("rejects missing measurements, gaps and duplicate timestamps", () => {
    expect(nextHoursBrief(forecast([hour(8), hour(10)]))).toBeNull();
    expect(nextHoursBrief(forecast([hour(8), hour(8)]))).toBeNull();
    expect(nextHoursBrief(forecast([hour(8), hour(9, { precipitationProbability: NaN })]))).toBeNull();
    expect(nextHoursBrief(forecast([hour(8), hour(9)], "invalid"))).toBeNull();
  });
  it("does not treat a rainy weather code as a dry window when probability is zero", () => {
    const brief = nextHoursBrief(forecast([hour(8), hour(9, { weatherCode: 61, precipitationProbability: 0 }), hour(10)]))!;
    expect(brief.window).toBeNull();
    expect(brief.rainAt).toBe("2026-11-29T09:00");
    expect(brief.rainEstimated).toBe(false);
    expect(brief.rainProbability).toBe(0);
  });

  it.each(["Z", "+05:45", "-03:30"])("keeps absolute timestamps (%s) and complete interval boundaries", (offset) => {
    const hours = [hour(8), hour(9), hour(10)].map(h => ({ ...h, time: h.time + offset }));
    const brief = nextHoursBrief(forecast(hours, "2026-11-29T08:30" + offset));
    expect(brief).not.toBeNull();
    expect(brief!.window?.start).toBe(hours[1].time);
    expect(Date.parse(brief!.window!.end)).toBe(Date.parse(hours[2].time) + 3_600_000);
    expect(Date.parse(brief!.end)).toBe(Date.parse(hours[2].time) + 3_600_000);
  });

  it("includes the full last hour in the displayed outlook range", () => {
    expect(nextHoursBrief(forecast([hour(8), hour(9), hour(10)]))!.end).toBe("2026-11-29T11:00");
  });

  it("does not fabricate an outlook from mixed clocks or invalid calendar dates", () => {
    expect(nextHoursBrief(forecast([hour(8), hour(9, { time: "2026-11-29T09:00Z" })]))).toBeNull();
    const hours = [hour(8), hour(9)].map(h => ({ ...h, time: h.time.replace("11-29", "02-30") }));
    expect(nextHoursBrief(forecast(hours, "2026-02-30T08:30"))).toBeNull();
  });
});
