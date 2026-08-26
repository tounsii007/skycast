import { describe, it, expect } from "vitest";
import { compareFaq, compareHowAnswer, type CompareHowSide } from "./compare-faq-i18n";
import { clockGap, formatHours, utcOffsetHours } from "./tz-offset";
import { TRANSLATION_LANGS, BCP47 } from "./i18n-seo";

const LANGS = ["en", ...TRANSLATION_LANGS] as const;
const NBSP = "\u00a0";

const LABELS = { temp: "Temperature", rain: "Rain chance", wind: "Wind", humidity: "Humidity", uv: "UV index" };
const FMT = {
  temp: (v: number) => `${Math.round(v)}${NBSP}°C`,
  pct: (v: number) => `${Math.round(v)}%`,
  wind: (v: number) => `${Math.round(v)}${NBSP}km/h`,
  num: (v: number) => String(Math.round(v)),
};
const side = (label: string, o: Partial<CompareHowSide> = {}): CompareHowSide => ({
  label, temp: 20, precip: 20, wind: 10, humidity: 55, uv: 4, ...o,
});
const tokens = (s: string) => (s.match(/\{[a-zA-Z]+\}/g) ?? []).sort().join(",");

describe("the 'how is this calculated' answer", () => {
  it("names the measure the two actually differ on", () => {
    // Rain is 0 vs 90 (90/60 of its span); temperature is 20 vs 22 (2/15). Rain wins.
    const a = compareHowAnswer("en", side("A", { precip: 0 }), side("B", { precip: 90, temp: 22 }), LABELS, FMT, null);
    expect(a).toContain("Rain chance");
    expect(a).toContain("0%");
    expect(a).toContain("90%");
    expect(a).not.toContain("Temperature:");
  });

  it("normalises across measures instead of picking the biggest raw number", () => {
    // Humidity differs by 10 points, UV by 4. Raw, humidity looks bigger; against their spans
    // (40 vs 5) the UV gap is the wider one.
    const a = compareHowAnswer("en", side("A", { humidity: 50, uv: 1 }), side("B", { humidity: 60, uv: 5 }), LABELS, FMT, null);
    expect(a).toContain("UV index");
  });

  it("says nothing about a gap when the two read alike", () => {
    const a = compareHowAnswer("en", side("A"), side("B"), LABELS, FMT, null);
    expect(a).toBe(compareFaq("en").aHow);
  });

  it("adds the clock sentence only when the two sit in different zones", () => {
    const withClock = compareHowAnswer("en", side("A", { precip: 0 }), side("B", { precip: 90 }), LABELS, FMT,
      { ahead: "Tokyo", behind: "Berlin", hours: formatHours(8, "en") });
    expect(withClock).toContain("8 hours later in Tokyo than in Berlin");
    const without = compareHowAnswer("en", side("A", { precip: 0 }), side("B", { precip: 90 }), LABELS, FMT, null);
    expect(without).not.toContain("later in");
  });

  it("ships both new sentences in every SEO language, with English's placeholders", () => {
    const gaps: string[] = [];
    const en = compareFaq("en");
    for (const lang of LANGS) {
      const t = compareFaq(lang);
      for (const k of ["aHowGap", "aHowClock"] as const) {
        if (!t[k]?.trim()) gaps.push(`${lang}.${k} missing`);
        else if (tokens(t[k]) !== tokens(en[k])) gaps.push(`${lang}.${k}: ${tokens(t[k])}`);
      }
    }
    expect(gaps).toEqual([]);
  });

  it("leaves no placeholder unfilled in any language", () => {
    const leaks: string[] = [];
    for (const lang of LANGS) {
      const a = compareHowAnswer(lang, side("Aplace", { precip: 0 }), side("Bplace", { precip: 90 }), LABELS, FMT,
        { ahead: "Aplace", behind: "Bplace", hours: formatHours(6, BCP47[lang] ?? lang) });
      if (/\{\w+\}/.test(a)) leaks.push(`${lang}: ${a.match(/\{\w+\}/)![0]}`);
    }
    expect(leaks).toEqual([]);
  });

  it("no longer ships the same answer to every pair", () => {
    // Measured live on 26.08.2026 this answer was 62 words with no placeholder at all — the same
    // characters on all 123 sampled pages.
    const one = compareHowAnswer("en", side("A", { precip: 0 }), side("B", { precip: 90 }), LABELS, FMT, null);
    const two = compareHowAnswer("en", side("A", { uv: 1 }), side("B", { uv: 9 }), LABELS, FMT, null);
    expect(one).not.toBe(two);
    expect(one.length).toBeGreaterThan(compareFaq("en").aHow.length);
  });
});

describe("clock offsets", () => {
  it("reads a whole and a half-hour zone", () => {
    expect(utcOffsetHours("UTC")).toBe(0);
    expect(utcOffsetHours("Asia/Kolkata")).toBe(5.5);
    expect(utcOffsetHours("Asia/Tokyo")).toBe(9);
    expect(utcOffsetHours("America/St_Johns")).toBeLessThan(0);
    expect(utcOffsetHours("Not/AZone")).toBeNull();
    expect(utcOffsetHours("")).toBeNull();
  });

  it("names the side that is ahead", () => {
    const g = clockGap("Berlin", 1, "Tokyo", 9)!;
    expect(g.ahead).toBe("Tokyo");
    expect(g.behind).toBe("Berlin");
    expect(g.hours).toBe(8);
  });

  it("stays silent under an hour apart", () => {
    // Kathmandu (5.75) vs Delhi (5.5) would round to "0 hours later", which says nothing.
    expect(clockGap("Kathmandu", 5.75, "Delhi", 5.5)).toBeNull();
    expect(clockGap("A", 2, "B", 2)).toBeNull();
    expect(clockGap("A", null, "B", 2)).toBeNull();
    expect(clockGap("A", 2, "B", undefined)).toBeNull();
  });

  it("lets ICU inflect the hour noun rather than a template", () => {
    // A "{n} hours" template ships "5 час" or "2 часов" somewhere in a 34-language corpus.
    expect(formatHours(1, "en")).toBe("1 hour");
    expect(formatHours(2, "en")).toBe("2 hours");
    expect(formatHours(1, "ru")).toMatch(/час$/);
    expect(formatHours(2, "ru")).toMatch(/часа$/);
    expect(formatHours(5, "ru")).toMatch(/часов$/);
    expect(formatHours(3, "de")).toBe("3 Stunden");
    // Arabic and Persian keep Latin digits, like every other figure on those pages.
    expect(formatHours(6, "ar")).toMatch(/6/);
    expect(formatHours(6, "fa")).toMatch(/6/);
  });
});
