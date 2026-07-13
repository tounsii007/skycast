import { describe, it, expect } from "vitest";
import {
  flugwetterQuery, FW_CURRENT_FIELDS, FW_HOURLY_FIELDS, PRESSURE_LEVELS, RH_LEVELS,
} from "./flugwetter-fields";

const noDupes = (a: readonly (string | number)[]) => new Set(a).size === a.length;

describe("flugwetter-fields", () => {
  it("field lists non-empty, dup-free, valid Open-Meteo tokens (incl. mixed-case hPa)", () => {
    for (const list of [FW_CURRENT_FIELDS, FW_HOURLY_FIELDS]) {
      expect(list.length).toBeGreaterThan(0);
      expect(noDupes(list)).toBe(true);
      for (const f of list) expect(f).toMatch(/^[A-Za-z0-9_]+$/);
    }
  });

  it("pressure/RH level constants are the expected descending sets", () => {
    expect([...PRESSURE_LEVELS]).toEqual([925, 850, 700, 500, 300]);
    expect([...RH_LEVELS]).toEqual([925, 850, 700, 500]);
    expect(noDupes(PRESSURE_LEVELS)).toBe(true);
  });

  it("the hourly set covers every pressure level (a *hPa field per level)", () => {
    for (const lvl of PRESSURE_LEVELS) {
      expect(FW_HOURLY_FIELDS.some((f) => f.includes(`${lvl}hPa`)), `no field for ${lvl}hPa`).toBe(true);
    }
  });

  it("flugwetterQuery emits &current= then &hourly= with the exact fields, no spaces", () => {
    const q = flugwetterQuery();
    expect(q).not.toMatch(/\s/);
    expect(q.match(/&current=([^&]*)/)![1].split(",")).toEqual([...FW_CURRENT_FIELDS]);
    expect(q.match(/&hourly=([^&]*)/)![1].split(",")).toEqual([...FW_HOURLY_FIELDS]);
    expect(q.indexOf("&hourly=")).toBeGreaterThan(q.indexOf("&current="));
  });
});
