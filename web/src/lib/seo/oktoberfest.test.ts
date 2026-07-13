import { describe, it, expect } from "vitest";
import { oktoberfestEdition, currentEdition } from "./oktoberfest";

const dow = (iso: string) => new Date(`${iso}T00:00:00Z`).getUTCDay(); // 0=Sun … 6=Sat

describe("oktoberfestEdition — official schedule rule", () => {
  it("matches known recent editions", () => {
    // start = opening Saturday, end = closing Sunday (or 3 Oct extension).
    expect(oktoberfestEdition(2022)).toMatchObject({ start: "2022-09-17", end: "2022-10-03" });
    expect(oktoberfestEdition(2023)).toMatchObject({ start: "2023-09-16", end: "2023-10-03" });
    expect(oktoberfestEdition(2024)).toMatchObject({ start: "2024-09-21", end: "2024-10-06" });
    expect(oktoberfestEdition(2025)).toMatchObject({ start: "2025-09-20", end: "2025-10-05" });
    expect(oktoberfestEdition(2026)).toMatchObject({ start: "2026-09-19", end: "2026-10-04" });
  });

  it("extends to 3 October when the first October Sunday is the 1st or 2nd", () => {
    // 2022: first Sunday is 2 Oct → extended to 3 Oct (German Unity Day).
    expect(oktoberfestEdition(2022).end).toBe("2022-10-03");
    // 2023: first Sunday is 1 Oct → extended to 3 Oct.
    expect(oktoberfestEdition(2023).end).toBe("2023-10-03");
  });

  it("holds the structural invariants for a wide span of years", () => {
    for (let y = 2000; y <= 2100; y++) {
      const e = oktoberfestEdition(y);
      // Opening is always a Saturday between 16 and 22 September.
      expect(dow(e.start)).toBe(6);
      expect(e.start.slice(5)).toMatch(/^09-(1[6-9]|2[0-2])$/);
      // Closing is a Sunday, unless extended to 3 Oct (then it may be any weekday).
      const [, mm, dd] = e.end.split("-").map(Number);
      expect(mm).toBe(10);
      expect(dd).toBeGreaterThanOrEqual(1);
      expect(dd).toBeLessThanOrEqual(7);
      if (e.end.slice(8) !== "03") expect(dow(e.end)).toBe(0);
    }
  });

  it("emits a contiguous, inclusive date list (16–18 days)", () => {
    for (const y of [2022, 2023, 2024, 2025, 2026]) {
      const e = oktoberfestEdition(y);
      expect(e.dates[0]).toBe(e.start);
      expect(e.dates[e.dates.length - 1]).toBe(e.end);
      expect(e.dates.length).toBeGreaterThanOrEqual(16);
      expect(e.dates.length).toBeLessThanOrEqual(18);
      // Every consecutive pair is exactly one day apart, no gaps or dupes.
      for (let i = 1; i < e.dates.length; i++) {
        const prev = new Date(`${e.dates[i - 1]}T00:00:00Z`).getTime();
        const cur = new Date(`${e.dates[i]}T00:00:00Z`).getTime();
        expect(cur - prev).toBe(86_400_000);
      }
    }
  });
});

describe("currentEdition — always points at the next/current fest", () => {
  const at = (iso: string) => currentEdition(new Date(`${iso}T12:00:00Z`));

  it("shows this year's fest before and during it", () => {
    expect(at("2025-01-01").year).toBe(2025); // long before → this year's upcoming
    expect(at("2025-09-20").year).toBe(2025); // opening day
    expect(at("2025-10-05").year).toBe(2025); // closing day (inclusive)
  });

  it("rolls to next year's fest the day after it ends", () => {
    expect(at("2025-10-06").year).toBe(2026); // day after 2025 close → 2026 edition
    expect(at("2025-12-31").year).toBe(2026);
  });
});
