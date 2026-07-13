import { describe, it, expect } from "vitest";
import { lrForecastQuery, lrEnsembleQuery, LR_DAILY_FIELDS, LR_ENSEMBLE_FIELDS } from "./longrange-fields";

const noDupes = (a: readonly string[]) => new Set(a).size === a.length;

describe("longrange-fields", () => {
  it("both field lists are non-empty, dup-free, safe tokens", () => {
    for (const list of [LR_DAILY_FIELDS, LR_ENSEMBLE_FIELDS]) {
      expect(list.length).toBeGreaterThan(0);
      expect(noDupes(list)).toBe(true);
      for (const f of list) expect(f).toMatch(/^[A-Za-z0-9_]+$/);
    }
  });

  it("lrForecastQuery requests the full daily set", () => {
    expect(lrForecastQuery().match(/&daily=(.*)/)![1].split(",")).toEqual([...LR_DAILY_FIELDS]);
  });

  it("lrEnsembleQuery requests only the ensemble min/max/precip series", () => {
    expect(lrEnsembleQuery()).toBe("&daily=temperature_2m_max,temperature_2m_min,precipitation_sum");
  });

  it("both queries are deterministic", () => {
    expect(lrForecastQuery()).toBe(lrForecastQuery());
    expect(lrEnsembleQuery()).toBe(lrEnsembleQuery());
  });
});
