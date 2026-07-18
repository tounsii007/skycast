import { describe, it, expect } from "vitest";
import { EVENTS } from "./events";
import { currentEdition } from "./event-schedule";

const at = (iso: string) => new Date(`${iso}T00:00:00Z`);
// Compute a specific year's edition by asking from a day early in that year.
const editionInYear = (slug: string, year: number) => currentEdition(EVENTS[slug].schedule, at(`${year}-01-05`));

describe("Batch A event schedules reproduce the real published dates", () => {
  it("Cologne Carnival — Fat Thursday to Ash Wednesday (Easter-tied)", () => {
    // 2026: Easter 5 Apr → Weiberfastnacht 12 Feb, Ash Wed 18 Feb.
    expect(editionInYear("cologne-carnival", 2026)).toMatchObject({ start: "2026-02-12", end: "2026-02-18", exact: true });
    // 2027: Easter 28 Mar → Weiberfastnacht 4 Feb.
    expect(editionInYear("cologne-carnival", 2027)).toMatchObject({ start: "2027-02-04", end: "2027-02-10" });
  });

  it("Wimbledon — Monday to the second Sunday of July", () => {
    // 2025 = 30 Jun – 13 Jul; 2026 = 29 Jun – 12 Jul (both match the AELTC schedule).
    expect(editionInYear("wimbledon", 2025)).toMatchObject({ start: "2025-06-30", end: "2025-07-13", exact: true });
    expect(editionInYear("wimbledon", 2026)).toMatchObject({ start: "2026-06-29", end: "2026-07-12" });
  });

  it("New Year's Eve — fixed 31 December", () => {
    expect(editionInYear("new-years-eve-berlin", 2026)).toMatchObject({ start: "2026-12-31", end: "2026-12-31", exact: true });
    expect(editionInYear("new-years-eve-sydney", 2026)).toMatchObject({ start: "2026-12-31", end: "2026-12-31", exact: true });
  });
  it("Edinburgh's Hogmanay spans 30 Dec into 1 Jan", () => {
    expect(editionInYear("hogmanay-edinburgh", 2026)).toMatchObject({ start: "2026-12-30", end: "2027-01-01", exact: true });
    // Still shown as running on New Year's Day, not rolled to next December.
    expect(currentEdition(EVENTS["hogmanay-edinburgh"].schedule, at("2027-01-01"))).toMatchObject({ start: "2026-12-30", end: "2027-01-01" });
  });

  it("Nuremberg Christkindlesmarkt — Advent rule, exact and auto-rolling", () => {
    expect(editionInYear("christmas-market-nuremberg", 2025)).toMatchObject({ start: "2025-11-28", end: "2025-12-24", exact: true });
    expect(editionInYear("christmas-market-nuremberg", 2026)).toMatchObject({ start: "2026-11-27", end: "2026-12-24", exact: true });
  });
  it("Dresden Striezelmarkt — Wednesday before Advent", () => {
    expect(editionInYear("christmas-market-dresden", 2025)).toMatchObject({ start: "2025-11-26", end: "2025-12-24", exact: true });
  });
});

describe("Christmas markets — cross-year handling", () => {
  it("Prague closes 6 January of the following year", () => {
    // Asked in Nov 2026 → the 2026 edition runs into 6 Jan 2027.
    expect(currentEdition(EVENTS["christmas-market-prague"].schedule, at("2026-12-01"))).toMatchObject({ start: "2026-11-28", end: "2027-01-06" });
  });
  it("stays on the running edition in early January, not the next November", () => {
    // 3 Jan 2027: the market that opened Nov 2026 is still open until 6 Jan — show it.
    const ed = currentEdition(EVENTS["christmas-market-prague"].schedule, at("2027-01-03"));
    expect(ed.end).toBe("2027-01-06");
    expect(ed.start).toBe("2026-11-28");
  });
});

describe("Marathon schedules", () => {
  it("pinned organiser dates are authoritative and exact", () => {
    expect(editionInYear("berlin-marathon", 2025)).toMatchObject({ start: "2025-09-21", exact: true });
    expect(editionInYear("london-marathon", 2026)).toMatchObject({ start: "2026-04-26", exact: true });
    expect(editionInYear("paris-marathon", 2025)).toMatchObject({ start: "2025-04-13", exact: true });
  });
  it("unpinned years fall back to a Sunday and are flagged provisional (exact:false)", () => {
    for (const slug of ["berlin-marathon", "london-marathon", "paris-marathon"]) {
      const ed = editionInYear(slug, 2029);
      expect(ed.exact, `${slug} 2029 provisional`).toBe(false);
      expect(new Date(`${ed.start}T00:00:00Z`).getUTCDay(), `${slug} 2029 Sunday`).toBe(0);
    }
  });
  it("NYC Marathon is the first Sunday of November — exact, no pins", () => {
    expect(editionInYear("new-york-marathon", 2025)).toMatchObject({ start: "2025-11-02", exact: true });
    expect(editionInYear("new-york-marathon", 2026)).toMatchObject({ start: "2026-11-01", exact: true });
  });
});

describe("Batch C — touring events + future one-time", () => {
  it("Tour de France — pinned July window; fallback stays a 3-week July block", () => {
    expect(editionInYear("tour-de-france", 2025)).toMatchObject({ start: "2025-07-05", end: "2025-07-27", exact: true });
    const ed = editionInYear("tour-de-france", 2029);
    expect(ed.exact).toBe(false);
    expect(new Date(`${ed.start}T00:00:00Z`).getUTCDay()).toBe(6); // opens a Saturday
  });
  it("F1 Silverstone/Monza — pinned 2025 race weekends are exact", () => {
    expect(editionInYear("formula-1-silverstone", 2025)).toMatchObject({ start: "2025-07-04", end: "2025-07-06", exact: true });
    expect(editionInYear("formula-1-monza", 2025)).toMatchObject({ start: "2025-09-05", end: "2025-09-07", exact: true });
  });
  it("LA 2028 Olympics — one-time, concludes after its end date", () => {
    expect(currentEdition(EVENTS["summer-olympics-2028"].schedule, at("2027-01-01"))).toMatchObject({ start: "2028-07-14", concluded: false });
    expect(currentEdition(EVENTS["summer-olympics-2028"].schedule, at("2028-08-01")).concluded).toBe(true);
  });
  it("Commonwealth Games 2026 — confirmed exact dates", () => {
    expect(currentEdition(EVENTS["commonwealth-games-2026"].schedule, at("2026-07-18"))).toMatchObject({ start: "2026-07-23", end: "2026-08-02", exact: true, concluded: false });
  });
  it("Euro 2028 / World Cup 2030 — window flagged approximate (exact:false)", () => {
    expect(currentEdition(EVENTS["euro-2028"].schedule, at("2026-07-18")).exact).toBe(false);
    expect(currentEdition(EVENTS["world-cup-2030"].schedule, at("2026-07-18")).exact).toBe(false);
  });
});

describe("every event has a well-formed schedule and location", () => {
  it("each event resolves to a valid current edition", () => {
    for (const [slug, e] of Object.entries(EVENTS)) {
      expect(e.slug, `${slug} slug matches key`).toBe(slug);
      const ed = currentEdition(e.schedule, at("2026-07-18"));
      expect(ed.start <= ed.end, `${slug} start<=end`).toBe(true);
      expect(Number.isFinite(e.primary.lat) && Number.isFinite(e.primary.lon), `${slug} coords`).toBe(true);
    }
  });
});
