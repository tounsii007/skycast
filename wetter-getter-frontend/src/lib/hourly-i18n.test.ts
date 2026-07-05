import { describe, it, expect } from "vitest";
import {
  HOURLY_I18N,
  HOURLY_LIVE_I18N,
  hourlyStrings,
  hourlyLive,
  type HourlyStrings,
  type HourlyLiveStrings,
} from "./hourly-i18n";
import { LOCALES } from "@/i18n/config";

const STRING_KEYS: (keyof HourlyStrings)[] = [
  "title", "sub", "minutes", "minutesSub", "hours", "hoursSub",
  "trends", "details", "dry", "colTemp", "colTime",
];
const LIVE_KEYS: (keyof HourlyLiveStrings)[] = [
  "badge", "badgeHint", "rainingNow", "dryNow", "startsIn", "stopsIn", "min", "rate", "chance",
];

describe("hourly view i18n coverage", () => {
  it("covers every app locale in both string sets", () => {
    for (const loc of LOCALES) {
      expect(HOURLY_I18N[loc], `HOURLY_I18N missing ${loc}`).toBeDefined();
      expect(HOURLY_LIVE_I18N[loc], `HOURLY_LIVE_I18N missing ${loc}`).toBeDefined();
    }
  });

  it("has every heading key filled for every locale", () => {
    for (const loc of LOCALES) {
      const s = hourlyStrings(loc);
      for (const k of STRING_KEYS) {
        expect(typeof s[k], `${loc}.${k}`).toBe("string");
        expect(s[k].length, `${loc}.${k} empty`).toBeGreaterThan(0);
      }
    }
  });

  it("has every live-nowcast key filled for every locale", () => {
    for (const loc of LOCALES) {
      const s = hourlyLive(loc);
      for (const k of LIVE_KEYS) {
        expect(typeof s[k], `${loc}.${k}`).toBe("string");
        expect(s[k].length, `${loc}.${k} empty`).toBeGreaterThan(0);
      }
    }
  });

  it("translations are not all identical to English (spot-check German)", () => {
    expect(hourlyStrings("de").title).not.toBe(hourlyStrings("en").title);
    expect(hourlyLive("fr").badge).not.toBe(hourlyLive("en").badge);
  });
});

describe("locale fallback", () => {
  it("falls back to English for an unknown locale", () => {
    expect(hourlyStrings("xx" as string)).toBe(hourlyStrings("en"));
    expect(hourlyLive("xx" as string)).toBe(hourlyLive("en"));
  });

  it("returns English GB and US variants", () => {
    expect(hourlyStrings("en-us").title).toBe(hourlyStrings("en").title);
  });
});
