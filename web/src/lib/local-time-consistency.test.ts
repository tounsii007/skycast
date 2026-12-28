import { describe, it, expect } from "vitest";
import { dtf, stableCalendarTag, clockOptions, latnDigits, isIanaZone } from "./intl-cache";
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

// Countries that span SEVERAL zones are the real stress test: the clock must come from the
// PLACE's own timezone, never from a country-level default or the viewer's browser. These also
// cover the awkward cases — Newfoundland's half-hour offset, the US/Canada regions that skip DST
// while their neighbours observe it, and Russian zones far enough east to already be on the NEXT
// DAY at the same instant. `expected` values were computed from the IANA database, not by hand.
const MULTI_ZONE = [
  // USA — 6 distinct clocks at one instant
  { country: "USA", name: "New York", tz: "America/New_York", expected: "09:45", day: 22 },
  { country: "USA", name: "Chicago", tz: "America/Chicago", expected: "08:45", day: 22 },
  { country: "USA", name: "Denver", tz: "America/Denver", expected: "07:45", day: 22 },
  { country: "USA", name: "Phoenix (no DST)", tz: "America/Phoenix", expected: "06:45", day: 22 },
  { country: "USA", name: "Los Angeles", tz: "America/Los_Angeles", expected: "06:45", day: 22 },
  { country: "USA", name: "Anchorage", tz: "America/Anchorage", expected: "05:45", day: 22 },
  { country: "USA", name: "Honolulu (no DST)", tz: "Pacific/Honolulu", expected: "03:45", day: 22 },
  // Canada — incl. Newfoundland's UTC-2:30 and Saskatchewan's DST opt-out
  { country: "Canada", name: "St. John's (-2:30)", tz: "America/St_Johns", expected: "11:15", day: 22 },
  { country: "Canada", name: "Halifax", tz: "America/Halifax", expected: "10:45", day: 22 },
  { country: "Canada", name: "Toronto", tz: "America/Toronto", expected: "09:45", day: 22 },
  { country: "Canada", name: "Winnipeg", tz: "America/Winnipeg", expected: "08:45", day: 22 },
  { country: "Canada", name: "Regina (no DST)", tz: "America/Regina", expected: "07:45", day: 22 },
  { country: "Canada", name: "Edmonton", tz: "America/Edmonton", expected: "07:45", day: 22 },
  { country: "Canada", name: "Vancouver", tz: "America/Vancouver", expected: "06:45", day: 22 },
  // Russia — 11 zones, no DST anywhere; the eastern ones have already rolled over the date
  { country: "Russia", name: "Kaliningrad", tz: "Europe/Kaliningrad", expected: "15:45", day: 22 },
  { country: "Russia", name: "Moscow", tz: "Europe/Moscow", expected: "16:45", day: 22 },
  { country: "Russia", name: "Samara", tz: "Europe/Samara", expected: "17:45", day: 22 },
  { country: "Russia", name: "Yekaterinburg", tz: "Asia/Yekaterinburg", expected: "18:45", day: 22 },
  { country: "Russia", name: "Omsk", tz: "Asia/Omsk", expected: "19:45", day: 22 },
  { country: "Russia", name: "Krasnoyarsk", tz: "Asia/Krasnoyarsk", expected: "20:45", day: 22 },
  { country: "Russia", name: "Irkutsk", tz: "Asia/Irkutsk", expected: "21:45", day: 22 },
  { country: "Russia", name: "Yakutsk", tz: "Asia/Yakutsk", expected: "22:45", day: 22 },
  { country: "Russia", name: "Vladivostok", tz: "Asia/Vladivostok", expected: "23:45", day: 22 },
  { country: "Russia", name: "Magadan", tz: "Asia/Magadan", expected: "00:45", day: 23 },
  { country: "Russia", name: "Kamchatka", tz: "Asia/Kamchatka", expected: "01:45", day: 23 },
];

describe("multi-timezone countries — the clock follows the PLACE, not the country", () => {
  it.each(MULTI_ZONE)("$country / $name reads $expected in all 35 languages", ({ tz, expected }) => {
    const rendered = TAGS.map((tag) => ({
      tag,
      text: dtf(tag, { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(INSTANT),
    }));
    for (const { tag, text } of rendered) {
      expect(digits(text), `${tag} rendered "${text}"`).toBe(digits(expected));
    }
    expect(new Set(rendered.map((r) => digits(r.text))).size).toBe(1);
  });

  it.each(MULTI_ZONE)("$country / $name is on calendar day $day in all 35 languages", ({ tz, day }) => {
    // An eastern Russian zone is already on the next date at the same instant — the day label
    // has to follow the place's zone too, or the forecast would be attributed to the wrong day.
    for (const tag of TAGS) {
      const parts = dtf(tag, { day: "numeric", month: "numeric", timeZone: tz }).formatToParts(INSTANT);
      const d = +(parts.find((p) => p.type === "day")?.value ?? "0");
      expect(d, `${tag} @ ${tz}`).toBe(day);
    }
  });

  it.each(["USA", "Canada", "Russia"])("%s really does render several DIFFERENT clocks", (country) => {
    // Guards the inverse mistake: if every place fell back to one zone (the country's "capital"
    // zone, UTC, or the viewer's browser) all of these would collapse to a single value.
    const inCountry = MULTI_ZONE.filter((p) => p.country === country);
    const clocks = new Set(
      inCountry.map((p) => digits(dtf("de", { hour: "2-digit", minute: "2-digit", timeZone: p.tz }).format(INSTANT))),
    );
    expect(clocks.size, `${country} collapsed to ${[...clocks].join(", ")}`).toBeGreaterThan(3);
  });

  it("keeps the half-hour and no-DST oddities distinct from their neighbours", () => {
    const clock = (tz: string) => digits(dtf("de", { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(INSTANT));
    // Newfoundland sits 30 minutes off Atlantic time.
    expect(clock("America/St_Johns")).not.toBe(clock("America/Halifax"));
    expect(clock("America/St_Johns").slice(-2)).toBe("15");
    // Phoenix skips DST, so in July it matches Pacific rather than its own Mountain neighbours.
    expect(clock("America/Phoenix")).toBe(clock("America/Los_Angeles"));
    expect(clock("America/Phoenix")).not.toBe(clock("America/Denver"));
    // Saskatchewan skips DST, so it matches Mountain rather than its Central neighbours.
    expect(clock("America/Regina")).toBe(clock("America/Edmonton"));
    expect(clock("America/Regina")).not.toBe(clock("America/Winnipeg"));
  });
});

// A worldwide sweep across all inhabited continents, weighted towards the offsets that break
// naive implementations: 45-minute zones (Nepal), half-hour zones (India/Iran/Afghanistan/
// Myanmar/Adelaide), a country that spans 5 geographic zones but officially uses ONE (China),
// the DST hold-outs and the countries that abolished DST (Brazil 2019, Mexico 2022, Turkey
// 2016), a southern-hemisphere DST country (Chile), and a three-segment zone name
// (America/Argentina/Buenos_Aires). Values computed from the IANA database.
const WORLDWIDE = [
  { continent: "Asia", name: "Kathmandu (+5:45)", tz: "Asia/Kathmandu", expected: "19:30", day: 22 },
  { continent: "Asia", name: "Mumbai (+5:30)", tz: "Asia/Kolkata", expected: "19:15", day: 22 },
  { continent: "Asia", name: "Tehran (+3:30)", tz: "Asia/Tehran", expected: "17:15", day: 22 },
  { continent: "Asia", name: "Kabul (+4:30)", tz: "Asia/Kabul", expected: "18:15", day: 22 },
  { continent: "Asia", name: "Yangon (+6:30)", tz: "Asia/Yangon", expected: "20:15", day: 22 },
  { continent: "Asia", name: "Urumqi (+6, local Xinjiang time)", tz: "Asia/Urumqi", expected: "19:45", day: 22 },
  { continent: "Asia", name: "Shanghai (+8, official China-wide)", tz: "Asia/Shanghai", expected: "21:45", day: 22 },
  { continent: "Asia", name: "Tokyo", tz: "Asia/Tokyo", expected: "22:45", day: 22 },
  { continent: "Oceania", name: "Adelaide (+9:30)", tz: "Australia/Adelaide", expected: "23:15", day: 22 },
  { continent: "Oceania", name: "Sydney", tz: "Australia/Sydney", expected: "23:45", day: 22 },
  { continent: "Oceania", name: "Perth", tz: "Australia/Perth", expected: "21:45", day: 22 },
  { continent: "Oceania", name: "Auckland (next day)", tz: "Pacific/Auckland", expected: "01:45", day: 23 },
  { continent: "Africa", name: "Lagos", tz: "Africa/Lagos", expected: "14:45", day: 22 },
  { continent: "Africa", name: "Nairobi", tz: "Africa/Nairobi", expected: "16:45", day: 22 },
  { continent: "Africa", name: "Cairo (DST since 2023)", tz: "Africa/Cairo", expected: "16:45", day: 22 },
  { continent: "Africa", name: "Casablanca (DST paused in Ramadan)", tz: "Africa/Casablanca", expected: "14:45", day: 22 },
  { continent: "Africa", name: "Johannesburg", tz: "Africa/Johannesburg", expected: "15:45", day: 22 },
  { continent: "South America", name: "Sao Paulo (no DST since 2019)", tz: "America/Sao_Paulo", expected: "10:45", day: 22 },
  { continent: "South America", name: "Santiago (southern DST)", tz: "America/Santiago", expected: "09:45", day: 22 },
  { continent: "South America", name: "Buenos Aires (3-segment zone)", tz: "America/Argentina/Buenos_Aires", expected: "10:45", day: 22 },
  { continent: "South America", name: "Lima", tz: "America/Lima", expected: "08:45", day: 22 },
  { continent: "South America", name: "Caracas (was -4:30 until 2016)", tz: "America/Caracas", expected: "09:45", day: 22 },
  { continent: "Europe", name: "London", tz: "Europe/London", expected: "14:45", day: 22 },
  { continent: "Europe", name: "Lisbon", tz: "Europe/Lisbon", expected: "14:45", day: 22 },
  { continent: "Europe", name: "Athens", tz: "Europe/Athens", expected: "16:45", day: 22 },
  { continent: "Europe", name: "Istanbul (no DST since 2016)", tz: "Europe/Istanbul", expected: "16:45", day: 22 },
  { continent: "Europe", name: "Reykjavik (UTC+0, no DST)", tz: "Atlantic/Reykjavik", expected: "13:45", day: 22 },
  { continent: "North America", name: "Mexico City (no DST since 2022)", tz: "America/Mexico_City", expected: "07:45", day: 22 },
  { continent: "North America", name: "Anchorage", tz: "America/Anchorage", expected: "05:45", day: 22 },
];

describe("worldwide — every continent, incl. 45-minute and half-hour zones", () => {
  it.each(WORLDWIDE)("$continent / $name reads $expected in all 35 languages", ({ tz, expected }) => {
    const rendered = TAGS.map((tag) => dtf(tag, { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(INSTANT));
    for (const text of rendered) expect(digits(text), `rendered "${text}"`).toBe(digits(expected));
    expect(new Set(rendered.map(digits)).size).toBe(1);
  });

  it.each(WORLDWIDE)("$continent / $name is on calendar day $day", ({ tz, day }) => {
    for (const tag of TAGS) {
      const parts = dtf(tag, { day: "numeric", timeZone: tz }).formatToParts(INSTANT);
      expect(+(parts.find((p) => p.type === "day")?.value ?? "0"), `${tag} @ ${tz}`).toBe(day);
    }
  });

  it("keeps the sub-hour offsets genuinely distinct (not rounded to a whole hour)", () => {
    const mins = (tz: string) =>
      dtf("de", { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(INSTANT).replace(/[^\d]/g, "").slice(-2);
    expect(mins("Asia/Kathmandu")).toBe("30"); // +5:45 → :30 against a :45 instant
    expect(mins("Asia/Kolkata")).toBe("15"); // +5:30
    expect(mins("Australia/Adelaide")).toBe("15"); // +9:30
    expect(mins("Europe/Berlin")).toBe("45"); // whole hour → unchanged
  });

  it("China's single official zone differs from its own geographic west", () => {
    // Asia/Urumqi (+6) exists precisely because Xinjiang locally rejects Beijing time (+8).
    const clock = (tz: string) => digits(dtf("de", { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(INSTANT));
    expect(clock("Asia/Urumqi")).not.toBe(clock("Asia/Shanghai"));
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

describe("isIanaZone — keeps a guessed fixed offset from posing as authoritative", () => {
  it("accepts real geographic zones, including the awkward ones", () => {
    for (const tz of ["Europe/Berlin", "America/St_Johns", "Asia/Vladivostok", "Pacific/Honolulu", "America/Argentina/Buenos_Aires"]) {
      expect(isIanaZone(tz), tz).toBe(true);
    }
  });

  it("rejects the longitude-derived fixed offsets the MET Norway fallback stamps on", () => {
    // These are what a naive `tz.includes("/")` check wrongly accepted — the exact reason the
    // local clock was off by an hour (and by 1.5 h for Newfoundland).
    for (const tz of ["Etc/GMT-9", "Etc/GMT+5", "etc/gmt+11", "Etc/UTC"]) {
      expect(isIanaZone(tz), tz).toBe(false);
    }
  });

  it("rejects non-zones and junk without throwing", () => {
    for (const tz of ["UTC", "GMT", "", "   ", "Berlin", "Europe/Nowhere", " Europe/Berlin ", null, undefined]) {
      expect(isIanaZone(tz as string), String(tz)).toBe(false);
    }
  });

  it("a fixed offset really would misreport these places (why the guard exists)", () => {
    // Newfoundland cannot be expressed as a whole-hour offset at all…
    const real = digits(dtf("de", { hour: "2-digit", minute: "2-digit", timeZone: "America/St_Johns" }).format(INSTANT));
    const guessed = digits(dtf("de", { hour: "2-digit", minute: "2-digit", timeZone: "Etc/GMT+4" }).format(INSTANT));
    expect(real).toBe("1115");
    expect(guessed).toBe("0945");
    expect(real).not.toBe(guessed);
    // …and a fixed offset has no DST, so New York drifts by an hour in summer.
    expect(digits(dtf("de", { hour: "2-digit", minute: "2-digit", timeZone: "America/New_York" }).format(INSTANT))).toBe("0945");
    expect(digits(dtf("de", { hour: "2-digit", minute: "2-digit", timeZone: "Etc/GMT+5" }).format(INSTANT))).toBe("0845");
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
