import { describe, it, expect } from "vitest";
import { archiveSpan, archiveMaxDate } from "./event-weather-server";

/**
 * The climatology window of an event page must never reach past the ERA5 archive.
 *
 * `year` is the NEXT edition, and the freshness engine rolls an event forward the moment its
 * edition has passed — so an August festival is already `2027` on 28 August 2026, and a fixed-date
 * event like an Olympics sits years out. The window used to end at `year - 1`, which for those is
 * a FUTURE date, and the archive rejects it with 400. Measured on the live box that day: 107 such
 * requests in three hours, every one rejected, e.g. `start_date=2017-08-01&end_date=2026-09-01`
 * (edition 2027), `end_date=2027-08-01` (2028) and `end_date=2029-08-01` (2030).
 *
 * The failure was invisible: fetchClimatology catches everything and returns an empty map, so the
 * page just rendered its typical-weather cards without values.
 */
const NOW = new Date("2026-08-28T12:00:00Z");
const AUG = ["2027-08-28", "2027-08-29"]; // a late-August event, next edition 2027
const JUL = ["2028-07-14", "2028-07-30"]; // Olympics-shaped: fixed, years out
const NYE = ["2026-12-30", "2027-01-02"]; // straddles New Year

describe("archiveSpan", () => {
  it("never ends after the archive's newest day", () => {
    for (const [year, dates] of [[2027, AUG], [2028, JUL], [2030, JUL], [2027, NYE]] as const) {
      const { end } = archiveSpan(year, [...dates], NOW);
      expect(end <= archiveMaxDate(NOW), `edition ${year} ended at ${end}`).toBe(true);
    }
  });

  it("keeps a ten-year window even when the end had to be clamped", () => {
    const { start, end } = archiveSpan(2030, [...JUL], NOW);
    expect(end).toBe("2026-08-23"); // today − 5 days
    expect(start).toBe("2017-07-01"); // ten Julys back from the year the window ENDS in
  });

  it("leaves an edition that is still ahead of us untouched", () => {
    // Notting Hill Carnival 2026 runs on 30/31 August — the 2026 edition has not happened yet,
    // so the window is the ordinary one and must not be clamped.
    const { start, end } = archiveSpan(2026, ["2026-08-30", "2026-08-31"], NOW);
    expect(start).toBe("2016-08-01");
    expect(end).toBe("2025-09-01");
  });

  it("still pulls whole years for an event that straddles New Year", () => {
    const { start, end } = archiveSpan(2026, [...NYE], NOW);
    expect(start).toBe("2016-01-01");
    expect(end).toBe("2025-12-31");
  });

  it("keeps December events on the 31st rather than rolling into January", () => {
    const { end } = archiveSpan(2026, ["2026-12-05", "2026-12-24"], NOW);
    expect(end).toBe("2025-12-31");
  });

  it("start always precedes end", () => {
    for (const [year, dates] of [[2027, AUG], [2028, JUL], [2030, JUL], [2026, NYE], [2031, AUG]] as const) {
      const { start, end } = archiveSpan(year, [...dates], NOW);
      expect(start < end, `edition ${year}: ${start} … ${end}`).toBe(true);
    }
  });
});
