import { describe, it, expect } from "vitest";
import { compareBetterAnswer, compareFaq, compareHowAnswer, compareTempAnswer, type CompareHowSide } from "./compare-faq-i18n";
import { clockGap, formatHours, utcOffsetHours } from "./tz-offset";
import { TRANSLATION_LANGS, BCP47 } from "./i18n-seo";
import { tstr } from "@/lib/i18n-server";

// The strings live in i18n-extra now, so a test reads them the way a server component does.
const dict = (lang: string) => (key: string) => tstr(lang, key);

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
    const a = compareHowAnswer(dict("en"), side("A", { precip: 0 }), side("B", { precip: 90, temp: 22 }), LABELS, FMT, null);
    expect(a).toContain("Rain chance");
    expect(a).toContain("0%");
    expect(a).toContain("90%");
    expect(a).not.toContain("Temperature:");
  });

  it("normalises across measures instead of picking the biggest raw number", () => {
    // Humidity differs by 10 points, UV by 4. Raw, humidity looks bigger; against their spans
    // (40 vs 5) the UV gap is the wider one.
    const a = compareHowAnswer(dict("en"), side("A", { humidity: 50, uv: 1 }), side("B", { humidity: 60, uv: 5 }), LABELS, FMT, null);
    expect(a).toContain("UV index");
  });

  it("says nothing about a gap when the two read alike", () => {
    const a = compareHowAnswer(dict("en"), side("A"), side("B"), LABELS, FMT, null);
    expect(a).toBe(compareFaq(dict("en")).aHow);
  });

  it("adds the clock sentence only when the two sit in different zones", () => {
    const withClock = compareHowAnswer(dict("en"), side("A", { precip: 0 }), side("B", { precip: 90 }), LABELS, FMT,
      { ahead: "Tokyo", behind: "Berlin", hours: formatHours(8, "en") });
    expect(withClock).toContain("8 hours later in Tokyo than in Berlin");
    const without = compareHowAnswer(dict("en"), side("A", { precip: 0 }), side("B", { precip: 90 }), LABELS, FMT, null);
    expect(without).not.toContain("later in");
  });

  it("ships both new sentences in every SEO language, with English's placeholders", () => {
    const gaps: string[] = [];
    const en = compareFaq(dict("en"));
    for (const lang of LANGS) {
      const t = compareFaq(dict(lang));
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
      const a = compareHowAnswer(dict(lang), side("Aplace", { precip: 0 }), side("Bplace", { precip: 90 }), LABELS, FMT,
        { ahead: "Aplace", behind: "Bplace", hours: formatHours(6, BCP47[lang] ?? lang) });
      if (/\{\w+\}/.test(a)) leaks.push(`${lang}: ${a.match(/\{\w+\}/)![0]}`);
    }
    expect(leaks).toEqual([]);
  });

  it("no longer ships the same answer to every pair", () => {
    // Measured live on 26.08.2026 this answer was 62 words with no placeholder at all — the same
    // characters on all 123 sampled pages.
    const one = compareHowAnswer(dict("en"), side("A", { precip: 0 }), side("B", { precip: 90 }), LABELS, FMT, null);
    const two = compareHowAnswer(dict("en"), side("A", { uv: 1 }), side("B", { uv: 9 }), LABELS, FMT, null);
    expect(one).not.toBe(two);
    expect(one.length).toBeGreaterThan(compareFaq(dict("en")).aHow.length);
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

describe("the 'which is better' and 'what is the temperature' answers", () => {
  const A = { label: "Aplace", score: "70", condition: "Clear sky" };
  const B = { label: "Bplace", score: "52", condition: "Light rain" };

  it("closes with what the sky is doing on both sides", () => {
    const a = compareBetterAnswer(dict("en"), A, B, true);
    expect(a).toContain("Clear sky");
    expect(a).toContain("Light rain");
    expect(a).toContain("70");
    // …and the tie branch gets it too.
    expect(compareBetterAnswer(dict("en"), A, B, null)).toContain("Light rain");
  });

  it("drops the condition sentence when the data has none", () => {
    const bare = compareBetterAnswer(dict("en"), { ...A, condition: "" }, B, true);
    expect(bare).not.toContain("Light rain");
    expect(bare).toBe(compareFaq(dict("en")).aBetterWin.replace("{w}", "Aplace").replace("{l}", "Bplace").replace("{sw}", "70").replace("{sl}", "52"));
  });

  it("differs between two pairs with the same scores but a different sky", () => {
    const one = compareBetterAnswer(dict("en"), A, B, true);
    const two = compareBetterAnswer(dict("en"), { ...A, condition: "Overcast" }, { ...B, condition: "Snow" }, true);
    expect(one).not.toBe(two);
  });

  it("says when the felt gap and the measured gap pull apart", () => {
    const f = (v: number) => `${Math.round(v)} C`;
    // 2 K on the thermometer, 9 K in how it feels — wind, not temperature.
    // "wind and humidity" also occurs in the base answer, so match on a phrase only the extra
    // sentence has.
    const MARK = "on the thermometer";
    const wide = compareTempAnswer(dict("en"), { label: "A", temp: 10, apparent: 2 }, { label: "B", temp: 12, apparent: 13 }, f);
    expect(wide).toContain(MARK);
    // …and stays quiet when the two gaps agree.
    const narrow = compareTempAnswer(dict("en"), { label: "A", temp: 10, apparent: 9 }, { label: "B", temp: 16, apparent: 15 }, f);
    expect(narrow).not.toContain(MARK);
  });

  it("picks the same/different-temperature branch on the half-degree threshold", () => {
    const f = (v: number) => `${Math.round(v)} C`;
    expect(compareTempAnswer(dict("en"), { label: "A", temp: 10, apparent: 10 }, { label: "B", temp: 10.2, apparent: 10.2 }, f))
      .toContain("almost the same temperature");
    expect(compareTempAnswer(dict("en"), { label: "A", temp: 10, apparent: 10 }, { label: "B", temp: 16, apparent: 16 }, f))
      .not.toContain("almost the same temperature");
  });

  it("ships both new sentences in every SEO language with English's placeholders", () => {
    const gaps: string[] = [];
    const en = compareFaq(dict("en"));
    for (const lang of LANGS) {
      const t = compareFaq(dict(lang));
      for (const k of ["aBetterCond", "aTempFeels"] as const) {
        if (!t[k]?.trim()) gaps.push(`${lang}.${k} missing`);
        else if (tokens(t[k]) !== tokens(en[k])) gaps.push(`${lang}.${k}: ${tokens(t[k])}`);
      }
    }
    expect(gaps).toEqual([]);
  });

  it("leaves no placeholder unfilled in any language", () => {
    const f = (v: number) => `${Math.round(v)} C`;
    const leaks: string[] = [];
    for (const lang of LANGS) {
      const one = compareBetterAnswer(dict(lang), A, B, true);
      const two = compareBetterAnswer(dict(lang), A, B, null);
      const three = compareTempAnswer(dict(lang), { label: "A", temp: 10, apparent: 2 }, { label: "B", temp: 12, apparent: 13 }, f);
      for (const x of [one, two, three]) if (/\{\w+\}/.test(x)) leaks.push(`${lang}: ${x.match(/\{\w+\}/)![0]}`);
    }
    expect(leaks).toEqual([]);
  });
});
