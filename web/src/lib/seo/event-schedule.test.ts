import { describe, it, expect } from "vitest";
import {
  easterSunday,
  firstAdventSunday,
  nthWeekdayOfMonth,
  currentEdition,
  editionPhase,
  editionMonths,
  editionDates,
  daysUntil,
  type EventSchedule,
} from "./event-schedule";

const dow = (iso: string) => new Date(`${iso}T00:00:00Z`).getUTCDay(); // 0=Sun … 6=Sat
const at = (iso: string) => new Date(`${iso}T00:00:00Z`);

describe("easterSunday", () => {
  it("matches known Western Easter dates", () => {
    expect(easterSunday(2024)).toBe("2024-03-31");
    expect(easterSunday(2025)).toBe("2025-04-20");
    expect(easterSunday(2026)).toBe("2026-04-05");
    expect(easterSunday(2027)).toBe("2027-03-28");
    expect(easterSunday(2030)).toBe("2030-04-21");
  });
  it("always lands on a Sunday, in March or April", () => {
    for (let y = 2000; y <= 2100; y++) {
      const e = easterSunday(y);
      expect(dow(e)).toBe(0);
      expect(Number(e.slice(5, 7))).toBeGreaterThanOrEqual(3);
      expect(Number(e.slice(5, 7))).toBeLessThanOrEqual(4);
    }
  });
});

describe("firstAdventSunday", () => {
  it("matches known first-Advent dates", () => {
    expect(firstAdventSunday(2024)).toBe("2024-12-01");
    expect(firstAdventSunday(2025)).toBe("2025-11-30");
    expect(firstAdventSunday(2026)).toBe("2026-11-29");
    expect(firstAdventSunday(2027)).toBe("2027-11-28");
  });
  it("is always a Sunday between 27 Nov and 3 Dec", () => {
    for (let y = 2000; y <= 2100; y++) {
      const a = firstAdventSunday(y);
      expect(dow(a)).toBe(0);
      expect(a >= `${y}-11-27` && a <= `${y}-12-03`).toBe(true);
    }
  });
});

describe("advent rule — Christmas markets", () => {
  // Friday before 1st Advent → 24 December (the Nuremberg Christkindlesmarkt convention).
  const market: EventSchedule = { kind: "annual", rule: { type: "advent", openOffset: -2, closeDay: 24 } };
  it("opens the Friday before Advent and closes 24 Dec", () => {
    expect(currentEdition(market, at("2025-11-01"))).toMatchObject({ start: "2025-11-28", end: "2025-12-24" });
    expect(currentEdition(market, at("2026-11-01"))).toMatchObject({ start: "2026-11-27", end: "2026-12-24" });
    expect(dow(currentEdition(market, at("2027-11-01")).start)).toBe(5); // a Friday
  });
});

describe("nthWeekdayOfMonth", () => {
  it("finds the nth weekday from the start", () => {
    // 1st Sunday of November 2025 = Nov 2 (NYC Marathon).
    expect(nthWeekdayOfMonth(2025, 11, 0, 1)).toBe("2025-11-02");
    // 2nd Sunday of July 2025 = Jul 13 (Wimbledon final).
    expect(nthWeekdayOfMonth(2025, 7, 0, 2)).toBe("2025-07-13");
  });
  it("finds the last weekday with nth = -1", () => {
    // Last Sunday of September 2024 = Sep 29.
    expect(nthWeekdayOfMonth(2024, 9, 0, -1)).toBe("2024-09-29");
    // Last Sunday of September 2025 = Sep 28.
    expect(nthWeekdayOfMonth(2025, 9, 0, -1)).toBe("2025-09-28");
  });
});

describe("currentEdition — annual, exact rule", () => {
  // Cologne Carnival street phase: Weiberfastnacht (Easter − 52) → Ash Wednesday (Easter − 46).
  const carnival: EventSchedule = { kind: "annual", rule: { type: "easterOffset", startOffset: -52, endOffset: -46 } };

  it("rolls to this year's edition while still upcoming", () => {
    const e = currentEdition(carnival, at("2026-01-10"));
    // Easter 2026 = Apr 5 → Weiberfastnacht = Feb 12.
    expect(e).toMatchObject({ year: 2026, start: "2026-02-12", end: "2026-02-18", exact: true });
  });
  it("rolls forward to next year once this year's edition has ended", () => {
    const e = currentEdition(carnival, at("2026-03-01"));
    expect(e.year).toBe(2027);
    // Easter 2027 = Mar 28 → Weiberfastnacht = Feb 4.
    expect(e.start).toBe("2027-02-04");
  });
});

describe("currentEdition — known dates override the rule", () => {
  const marathon: EventSchedule = {
    kind: "annual",
    rule: { type: "nthWeekday", month: 9, weekday: 0, nth: -1, durationDays: 0 }, // approx: last Sun Sep
    known: { 2026: ["2026-09-27", "2026-09-27"] },
    ruleExact: false,
  };
  it("prefers pinned organiser dates and marks them exact", () => {
    const e = currentEdition(marathon, at("2026-06-01"));
    expect(e).toMatchObject({ year: 2026, start: "2026-09-27", exact: true });
  });
  it("falls back to the approximate rule and flags it inexact", () => {
    const e = currentEdition(marathon, at("2027-06-01"));
    expect(e.year).toBe(2027);
    expect(e.exact).toBe(false);
    expect(dow(e.start)).toBe(0); // still a Sunday
  });
});

describe("currentEdition — one-time events conclude", () => {
  const worldCup: EventSchedule = { kind: "oneTime", start: "2026-06-11", end: "2026-07-19", concludedRedirect: "/country/united-states" };
  it("is live before and during the event", () => {
    expect(currentEdition(worldCup, at("2026-05-01")).concluded).toBe(false);
    expect(currentEdition(worldCup, at("2026-07-01")).concluded).toBe(false);
  });
  it("is concluded the day after it ends", () => {
    expect(currentEdition(worldCup, at("2026-07-20")).concluded).toBe(true);
  });
});

describe("editionPhase", () => {
  const nye: EventSchedule = { kind: "annual", rule: { type: "fixed", startMonth: 12, startDay: 31, durationDays: 0 } };
  it("is 'upcoming' when far out", () => {
    expect(editionPhase(currentEdition(nye, at("2026-06-01")), at("2026-06-01"))).toBe("upcoming");
  });
  it("enters the 'forecast' window ~16 days ahead", () => {
    expect(editionPhase(currentEdition(nye, at("2026-12-20")), at("2026-12-20"))).toBe("forecast");
  });
  it("is 'running' on the day", () => {
    expect(editionPhase(currentEdition(nye, at("2026-12-31")), at("2026-12-31"))).toBe("running");
  });
});

describe("editionMonths / editionDates", () => {
  it("spans months across a boundary", () => {
    const e = { year: 2026, start: "2026-01-30", end: "2026-02-02", exact: true, concluded: false };
    expect(editionMonths(e)).toEqual([1, 2]);
    expect(editionDates(e)).toEqual(["2026-01-30", "2026-01-31", "2026-02-01", "2026-02-02"]);
  });
});

describe("daysUntil", () => {
  it("counts down to the opening day", () => {
    const nye: EventSchedule = { kind: "annual", rule: { type: "fixed", startMonth: 12, startDay: 31, durationDays: 0 } };
    expect(daysUntil(currentEdition(nye, at("2026-12-24")), at("2026-12-24"))).toBe(7);
  });
});
