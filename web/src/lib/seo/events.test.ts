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
  });

  it("Nuremberg Christkindlesmarkt — pinned dates are authoritative", () => {
    expect(editionInYear("christmas-market-nuremberg", 2025)).toMatchObject({ start: "2025-11-28", end: "2025-12-24", exact: true });
    expect(editionInYear("christmas-market-nuremberg", 2026)).toMatchObject({ start: "2026-11-27", end: "2026-12-24", exact: true });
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
