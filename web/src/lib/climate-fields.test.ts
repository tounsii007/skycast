import { describe, it, expect } from "vitest";
import { climateQuery, CLIMATE_DAILY_FULL, CLIMATE_DAILY_TEMP } from "./climate-fields";

const noDupes = (a: readonly string[]) => new Set(a).size === a.length;

describe("climate-fields", () => {
  it("field lists are non-empty, dup-free, and use safe tokens", () => {
    for (const list of [CLIMATE_DAILY_FULL, CLIMATE_DAILY_TEMP]) {
      expect(list.length).toBeGreaterThan(0);
      expect(noDupes(list)).toBe(true);
      for (const f of list) expect(f).toMatch(/^[a-z0-9_]+$/);
    }
    expect(CLIMATE_DAILY_TEMP).toEqual(["temperature_2m_mean"]);
  });

  it("climateQuery('full') requests the full daily set", () => {
    const q = climateQuery("full");
    expect(q.startsWith("&daily=")).toBe(true);
    expect(q.match(/&daily=(.*)/)![1].split(",")).toEqual([...CLIMATE_DAILY_FULL]);
  });

  it("climateQuery('temp') requests only the mean-temperature series (cheap trend pull)", () => {
    expect(climateQuery("temp")).toBe("&daily=temperature_2m_mean");
  });

  it("is deterministic (cache-friendly request)", () => {
    expect(climateQuery("full")).toBe(climateQuery("full"));
  });
});
