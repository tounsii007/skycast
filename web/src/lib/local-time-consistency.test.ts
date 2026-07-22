import { describe, it, expect } from "vitest";
import { dtf, stableCalendarTag, clockOptions, latnDigits } from "./intl-cache";
import { fmtZoned, fmtClock } from "./units";
import { LOCALES, localeTag } from "./i18n";

// A place's local time is DATA, like its temperature: switching the UI language may change the
// surrounding WORDS, never the clock. Before this was pinned, the same instant rendered "3:45 PM"
// in en/el/ar/ko but "15:45" in de/fr/ja/…, and `fa` additionally showed a PERSIAN-CALENDAR date
// (31 Tir instead of 22 July) — so the overview appeared to report a different local time per
// language. These tests lock that down across every shipped language AND several time zones.

const TAGS = LOCALES.map((l) => localeTag(l.code));

/** Real places spread over the zones that actually stress this: DST, half-hour and 45-min
 *  offsets, and the date line. `expected` is the wall clock at that place for INSTANT. */
const INSTANT = new Date("2026-07-22T13:45:00Z");
const PLACES = [
  { name: "Marburg", tz: "Europe/Berlin", expected: "15:45" }, // CEST, UTC+2
  { name: "London", tz: "Europe/London", expected: "14:45" }, // BST, UTC+1
  { name: "Reykjavík", tz: "Atlantic/Reykjavik", expected: "13:45" }, // UTC+0, no DST
  { name: "New York", tz: "America/New_York", expected: "09:45" }, // EDT, UTC-4
  { name: "Kolkata", tz: "Asia/Kolkata", expected: "19:15" }, // UTC+5:30
  { name: "Kathmandu", tz: "Asia/Kathmandu", expected: "19:30" }, // UTC+5:45
  { name: "Tokyo", tz: "Asia/Tokyo", expected: "22:45" }, // UTC+9
  { name: "Auckland", tz: "Pacific/Auckland", expected: "01:45" }, // UTC+12, next day
  { name: "Tehran", tz: "Asia/Tehran", expected: "17:15" }, // UTC+3:30 — the Persian-calendar locale
];

/** Strip the separator so "15.45" (da/fi) compares equal to "15:45" — the DIGITS are the point. */
const digits = (s: string) => s.replace(/[^\d]/g, "");

describe("the place's local time never changes with the UI language", () => {
  it.each(PLACES)("$name ($tz) reads the same in all 35 languages", ({ tz, expected }) => {
    const rendered = TAGS.map((tag) => ({
      tag,
      text: dtf(tag, { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(INSTANT),
    }));
    for (const { tag, text } of rendered) {
      expect(digits(text), `${tag} rendered "${text}"`).toBe(digits(expected));
    }
    // …and there must be exactly ONE distinct clock across every language.
    expect(new Set(rendered.map((r) => digits(r.text))).size).toBe(1);
  });

  it.each(TAGS)("%s uses a 24-hour clock (no AM/PM)", (tag) => {
    const text = dtf(tag, { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }).format(INSTANT);
    expect(text, `${tag} rendered "${text}"`).not.toMatch(/AM|PM|م|μ\.μ\.|π\.μ\./i);
    expect(digits(text)).toBe("1545");
  });

  it.each(TAGS)("%s renders Western digits, never Arabic-Indic or Persian", (tag) => {
    const text = dtf(tag, { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }).format(INSTANT);
    expect(text, `${tag} rendered "${text}"`).not.toMatch(/[٠-٩۰-۹]/);
  });
});

describe("dates stay on the Gregorian calendar in every language", () => {
  it.each(TAGS)("%s puts the 22nd of the 7th month on 2026-07-22", (tag) => {
    const parts = dtf(tag, { year: "numeric", month: "numeric", day: "numeric", timeZone: "Europe/Berlin" })
      .formatToParts(INSTANT);
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
    // Compare numerically — zero-padding ("07" vs "7") is legitimate per-locale formatting.
    expect({ y: +get("year"), m: +get("month"), d: +get("day") }, `${tag}`)
      .toEqual({ y: 2026, m: 7, d: 22 });
  });

  it("fa specifically — the regression that started this", () => {
    // Bare "fa" resolves to the Persian calendar: 2026-07-22 is 31 Tir 1405 there.
    expect(new Intl.DateTimeFormat("fa").resolvedOptions().calendar).toBe("persian");
    // Our pinned tag must not.
    expect(new Intl.DateTimeFormat(stableCalendarTag("fa")).resolvedOptions().calendar).toBe("gregory");
  });
});

describe("fmtZoned agrees with dtf (both formatting paths share one policy)", () => {
  it.each(TAGS)("%s formats an absolute instant identically", (tag) => {
    const viaZoned = fmtZoned(INSTANT.toISOString(), tag, { hour: "2-digit", minute: "2-digit" }, "Europe/Berlin");
    expect(digits(viaZoned), `${tag} rendered "${viaZoned}"`).toBe("1545");
  });

  it.each(TAGS)("%s renders a naive-local Open-Meteo string verbatim", (tag) => {
    // "…T14:00" is ALREADY the place's wall clock — it must never be re-projected.
    expect(digits(fmtZoned("2026-07-22T14:00", tag, { hour: "2-digit", minute: "2-digit" }, "Asia/Tokyo"))).toBe("1400");
    expect(digits(fmtClock("2026-07-22T14:00", tag))).toBe("1400");
  });
});

describe("tag helpers", () => {
  it("pins digits only where the script would otherwise differ", () => {
    expect(latnDigits("de")).toBe("de");
    expect(latnDigits("ar")).toBe("ar-u-nu-latn");
    expect(latnDigits("fa")).toBe("fa-u-nu-latn");
  });

  it("pins the Gregorian calendar without duplicating a -u- extension", () => {
    expect(stableCalendarTag("de")).toBe("de-u-ca-gregory");
    // fa gets BOTH pins, as one well-formed -u- singleton (not two).
    expect(stableCalendarTag("fa")).toBe("fa-u-ca-gregory-nu-latn");
    // An explicit calendar from the caller wins, and the tag stays valid.
    const explicit = stableCalendarTag("fa-u-ca-persian");
    expect(new Intl.Locale(explicit).calendar).toBe("persian");
    expect(explicit.match(/-u-/g)?.length ?? 0).toBe(1);
  });

  it("only forces the hour cycle on clock readouts, and never overrides the caller", () => {
    expect(clockOptions({ hour: "2-digit" })).toEqual({ hour: "2-digit", hourCycle: "h23" });
    expect(clockOptions({ weekday: "long" })).toEqual({ weekday: "long" }); // date-only → untouched
    expect(clockOptions({ hour: "2-digit", hour12: true })).toEqual({ hour: "2-digit", hour12: true });
  });
});
