import { describe, it, expect } from "vitest";
import {
  proForecastQuery, PRO_CURRENT_FIELDS, PRO_HOURLY_FIELDS, PRO_DAILY_FIELDS,
} from "./pro-forecast";

const noDupes = (a: readonly string[]) => new Set(a).size === a.length;

describe("Pro forecast field lists", () => {
  it("are non-empty and free of INTRA-block duplicates (no wasted request bandwidth)", () => {
    for (const [name, list] of [["current", PRO_CURRENT_FIELDS], ["hourly", PRO_HOURLY_FIELDS], ["daily", PRO_DAILY_FIELDS]] as const) {
      expect(list.length, `${name} empty`).toBeGreaterThan(0);
      expect(noDupes(list), `${name} has duplicate fields`).toBe(true);
    }
  });
  it("use only Open-Meteo-safe field tokens (lowercase, digits, underscores)", () => {
    for (const f of [...PRO_CURRENT_FIELDS, ...PRO_HOURLY_FIELDS, ...PRO_DAILY_FIELDS]) {
      expect(f, `bad token: ${f}`).toMatch(/^[a-z0-9_]+$/);
    }
  });
});

describe("proForecastQuery", () => {
  const q = proForecastQuery();

  it("builds the &current=&hourly=&daily= fragment in order, no spaces", () => {
    expect(q.startsWith("&current=")).toBe(true);
    expect(q.indexOf("&hourly=")).toBeGreaterThan(q.indexOf("&current="));
    expect(q.indexOf("&daily=")).toBeGreaterThan(q.indexOf("&hourly="));
    expect(q).not.toMatch(/\s/); // a stray space would break the URL
  });

  it("carries EVERY declared field exactly where it belongs", () => {
    const current = q.match(/&current=([^&]*)/)![1].split(",");
    const hourly = q.match(/&hourly=([^&]*)/)![1].split(",");
    const daily = q.match(/&daily=([^&]*)/)![1].split(",");
    expect(current).toEqual([...PRO_CURRENT_FIELDS]);
    expect(hourly).toEqual([...PRO_HOURLY_FIELDS]);
    expect(daily).toEqual([...PRO_DAILY_FIELDS]);
  });

  it("is deterministic (stable request → cache-friendly)", () => {
    expect(proForecastQuery()).toBe(q);
  });
});
