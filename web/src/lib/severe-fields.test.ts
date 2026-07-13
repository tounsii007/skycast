import { describe, it, expect } from "vitest";
import {
  severeQuery, SEV_CURRENT_FIELDS, SEV_HOURLY_FIELDS, SEV_MINUTELY_FIELDS, SEV_DAILY_FIELDS,
} from "./severe-fields";

const noDupes = (a: readonly string[]) => new Set(a).size === a.length;
const blocks: Array<[string, readonly string[]]> = [
  ["current", SEV_CURRENT_FIELDS], ["hourly", SEV_HOURLY_FIELDS],
  ["minutely_15", SEV_MINUTELY_FIELDS], ["daily", SEV_DAILY_FIELDS],
];

describe("severe-fields", () => {
  it("every block is non-empty, dup-free, safe tokens", () => {
    for (const [name, list] of blocks) {
      expect(list.length, name).toBeGreaterThan(0);
      expect(noDupes(list), name).toBe(true);
      // Open-Meteo pressure-level fields carry mixed case, e.g. "wind_speed_500hPa".
      for (const f of list) expect(f).toMatch(/^[A-Za-z0-9_]+$/);
    }
  });

  it("severeQuery lays out current/hourly/minutely_15/daily in order with the exact fields", () => {
    const q = severeQuery();
    expect(q).not.toMatch(/\s/);
    for (const [name, list] of blocks) {
      expect(q.match(new RegExp(`&${name}=([^&]*)`))![1].split(",")).toEqual([...list]);
    }
    expect(q.indexOf("&hourly=")).toBeGreaterThan(q.indexOf("&current="));
    expect(q.indexOf("&daily=")).toBeGreaterThan(q.indexOf("&minutely_15="));
  });
});
