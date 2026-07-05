import { describe, it, expect } from "vitest";
import { hourlyTableStrings, type HourlyTableStrings } from "./hourly-table-i18n";
import { LOCALES } from "./i18n";

const KEYS: (keyof HourlyTableStrings)[] = ["exportCsv", "time", "temp", "rainChance"];

describe("hourlyTableStrings coverage", () => {
  it("returns non-empty strings for every app locale", () => {
    for (const loc of LOCALES) {
      const s = hourlyTableStrings(loc.code);
      for (const k of KEYS) {
        expect(typeof s[k], `${loc.code}.${k}`).toBe("string");
        expect(s[k].length, `${loc.code}.${k} empty`).toBeGreaterThan(0);
      }
    }
  });

  it("localizes (German differs from English)", () => {
    expect(hourlyTableStrings("de").exportCsv).not.toBe(hourlyTableStrings("en").exportCsv);
  });

  it("falls back to the base language for regional codes", () => {
    expect(hourlyTableStrings("en-US")).toBe(hourlyTableStrings("en"));
  });

  it("falls back to English for an unknown locale", () => {
    expect(hourlyTableStrings("xx")).toBe(hourlyTableStrings("en"));
  });
});
