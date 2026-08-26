import { describe, it, expect } from "vitest";
import { monthName } from "./month-name";
import { compareMonth } from "./compare-month-i18n";
import { tstr } from "@/lib/i18n-server";
import { TRANSLATION_LANGS, BCP47 } from "./i18n-seo";

const LANGS = ["en", ...TRANSLATION_LANGS] as const;

describe("month names for the comparison surfaces", () => {
  it("stays on the Gregorian calendar in Persian", () => {
    // Bare "fa" makes ICU format in the Persian solar calendar, so index 0 came back as "دی"
    // (Dey, roughly 22 December – 20 January) — a different month from the one the climate
    // normal and the month chip are about.
    expect(monthName("fa", 0)).toBe("ژانویه");
    expect(monthName("fa", 6)).toBe("ژوئیه");
    expect(monthName("fa", 0)).not.toBe("دی");
  });

  it("gives Greek the nominative, not the date-context genitive", () => {
    expect(monthName("el", 0)).toBe("Ιανουάριος");
    expect(monthName("el", 4)).toBe("Μάιος");
    expect(monthName("el", 0)).not.toBe("Ιανουαρίου");
  });

  it("answers twelve distinct names in every language", () => {
    for (const lang of LANGS) {
      const tag = BCP47[lang] ?? lang;
      const names = Array.from({ length: 12 }, (_, i) => monthName(tag, i));
      expect(new Set(names).size, `${lang}: ${names.join(",")}`).toBe(12);
      expect(names.every((n) => n.length > 0), lang).toBe(true);
    }
  });

  it("wraps an out-of-range index instead of returning undefined", () => {
    expect(monthName("en", 12)).toBe(monthName("en", 0));
    expect(monthName("en", -1)).toBe(monthName("en", 11));
    expect(monthName("el", 12)).toBe(monthName("el", 0));
  });

  it("falls back to English for a malformed tag", () => {
    expect(monthName("not a tag", 0)).toBe("January");
  });

  it("never asks for a month in a case Intl cannot supply", () => {
    // Intl hands back the NOMINATIVE. These languages inflect a month after a preposition, so a
    // "{month}" directly behind one would ship a grammatical error on every month chip. Measured
    // before this was fixed: ru/uk "для {month}" (genitive wanted), el "για {month}" (accusative),
    // pl/cs/sk/hr "w|v|u {month}" (locative), lt a bare adverbial.
    // Only the prepositions that demand a form the nominative CANNOT fill are flagged. Slavic
    // "na"/"za" take the accusative, which for these masculine inanimate month names is the
    // nominative — "za januar" is correct Slovene and must not trip the gate.
    const BAD = /(?:^|[\s(])(?:w|v|u|dla|для|в|у|για)\s+\{month\}/i;
    const offenders: string[] = [];
    for (const lang of ["pl", "cs", "sk", "hr", "sl", "ru", "uk", "lt", "lv", "el"]) {
      const t = compareMonth((k: string) => tstr(lang, k));
      for (const k of ["pick", "pickTie"] as const) {
        if (BAD.test(t[k])) offenders.push(`${lang}.${k}: ${t[k]}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});
