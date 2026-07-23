import { describe, expect, it } from "vitest";
import { mapMetNoToOpenMeteo } from "./_metno";

// The met.no fallback's daily strip must start at TODAY in the place's zone.
//
// met.no's timeseries starts at its ISSUE time, which lags the wall clock — routinely by an
// hour, sometimes more. Bucketing those instants by local day therefore yields a leading
// YESTERDAY bucket during the first hour after local midnight, and the overview page labels
// that bucket "today". It surfaced on Anchorage (UTC−8) at 00:10 local: daily[0] read
// 2026-07-22 while the city was already on the 23rd. Open-Meteo, the primary source, always
// anchors daily at today — the fallback has to match, or the day strip silently shifts by one
// for one hour a day in every zone.

/** Build a met.no compact timeseries from (isoTime, tempC) pairs. */
function seriesFixture(entries: Array<{ time: string; temp: number }>) {
  return {
    geometry: { coordinates: [0, 0, 0] },
    properties: {
      timeseries: entries.map(({ time, temp }) => ({
        time,
        data: {
          instant: {
            details: {
              air_temperature: temp,
              relative_humidity: 55,
              wind_speed: 4,
              wind_from_direction: 200,
              air_pressure_at_sea_level: 1012,
              cloud_area_fraction: 30,
            },
          },
          next_1_hours: {
            summary: { symbol_code: "clearsky_day" },
            details: { precipitation_amount: 0 },
          },
        },
      })),
    },
  };
}

/** Hourly UTC instants starting at `startUtc`, `count` steps long. */
function hours(startUtc: string, count: number) {
  const t0 = Date.parse(startUtc);
  return Array.from({ length: count }, (_, i) => ({
    time: new Date(t0 + i * 3_600_000).toISOString().replace(/\.\d{3}Z$/, "Z"),
    temp: 10 + (i % 7),
  }));
}

describe("met.no daily strip is anchored to the place's current local day", () => {
  // Each case: the moment "now", a zone, and the local date the user is actually living in.
  // The fixture deliberately begins BEFORE that midnight, as the real feed does.
  const CASES: Array<{ name: string; nowUtc: string; tz: string; today: string }> = [
    // The original report: 00:10 local in Anchorage, feed issued 23:00 the previous day.
    { name: "Anchorage just past midnight", nowUtc: "2026-07-23T08:10:00Z", tz: "America/Anchorage", today: "2026-07-23" },
    // Half-hour zone — the boundary is not on a UTC hour, so an off-by-one is easy to make.
    { name: "Kathmandu just past midnight", nowUtc: "2026-07-22T18:20:00Z", tz: "Asia/Kathmandu", today: "2026-07-23" },
    // Far side of the dateline: UTC+14 at longitude −157°.
    { name: "Kiritimati just past midnight", nowUtc: "2026-07-22T10:15:00Z", tz: "Pacific/Kiritimati", today: "2026-07-23" },
    // Ordinary European midday — nothing should be dropped here.
    { name: "Berlin at midday", nowUtc: "2026-07-23T10:00:00Z", tz: "Europe/Berlin", today: "2026-07-23" },
    // Late evening, the far end of the day: still today, and tomorrow must follow.
    { name: "Tokyo late evening", nowUtc: "2026-07-23T14:30:00Z", tz: "Asia/Tokyo", today: "2026-07-23" },
  ];

  it.each(CASES)("$name", ({ nowUtc, tz, today }) => {
    // Feed starts 3 h before "now" — i.e. on the previous local day for the midnight cases.
    const start = new Date(Date.parse(nowUtc) - 3 * 3_600_000).toISOString().replace(/\.\d{3}Z$/, "Z");
    const raw = seriesFixture(hours(start, 72));
    const out = mapMetNoToOpenMeteo(raw, 0, 0, tz, undefined, Date.parse(nowUtc));
    const days = out.daily?.time ?? [];

    expect(days[0], `daily[0] must be the local current day in ${tz}`).toBe(today);
    // No bucket may predate today, and the strip stays chronological and duplicate-free.
    expect(days.filter((day) => day != null && day < today)).toEqual([]);
    expect([...days].sort()).toEqual(days);
    expect(new Set(days).size).toBe(days.length);
    // Dropping the stale head must not strip the whole forecast.
    expect(days.length).toBeGreaterThan(1);
  });

  it("keeps the per-day aggregates aligned with the days that survive", () => {
    const raw = seriesFixture(hours("2026-07-23T05:10:00Z", 72));
    const out = mapMetNoToOpenMeteo(raw, 0, 0, "America/Anchorage", undefined, Date.parse("2026-07-23T08:10:00Z"));
    const d = out.daily!;
    // Every parallel array the UI indexes by day must have the same length as `time`;
    // a mis-sliced head would shift tmax/tmin onto the wrong day rather than error.
    for (const key of ["temperature_2m_max", "temperature_2m_min", "weather_code", "precipitation_sum"] as const) {
      expect(d[key]?.length, key).toBe(d.time.length);
    }
  });

  it("without a clock (test fixtures) nothing is dropped", () => {
    // nowMs omitted → curIdx 0 → the fixture's own first day stays daily[0], so existing
    // deterministic fixtures keep their meaning.
    const raw = seriesFixture(hours("2026-07-20T00:00:00Z", 48));
    const out = mapMetNoToOpenMeteo(raw, 0, 0, "UTC");
    expect(out.daily?.time?.[0]).toBe("2026-07-20");
  });
});
