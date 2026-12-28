import { describe, expect, it } from "vitest";
import { mergedDict } from "@/lib/i18n-dict";
import { pluralFrom } from "@/lib/plural";

const EUROPEAN = "en de fr es it pt nl pl ru uk ro el cs sk hu sv da fi nb bg hr sl lt lv et ca is tr".split(" ");
const count = (locale: string, n: number, key = "hist.windowDays") =>
  pluralFrom(locale, n, mergedDict(locale)[key]);

describe("counted history labels", () => {
  it.each(EUROPEAN)("%s never exposes plural instructions or placeholders", (locale) => {
    for (const n of [0, 1, 2, 3, 5, 11, 14, 21, 22, 30, 101]) {
      const label = count(locale, n);
      expect(label).not.toMatch(/\{n\}|\||\b(?:one|two|few|many|other)=/);
      expect(label).toContain(String(n));
    }
  });

  it.each([
    ["de", 1, "Letzter 1 Tag"], ["de", 21, "Letzte 21 Tage"],
    ["pl", 1, "Ostatni 1 dzień"], ["pl", 2, "Ostatnie 2 dni"],
    ["pl", 5, "Ostatnich 5 dni"], ["pl", 21, "Ostatnich 21 dni"],
    ["ru", 21, "Период: 21 день"], ["ru", 22, "Период: 22 дня"],
    ["ru", 11, "Период: 11 дней"],
    ["ro", 14, "Ultimele 14 zile"], ["ro", 21, "Ultimele 21 de zile"],
    ["sl", 1, "Zadnji 1 dan"], ["sl", 2, "Zadnja 2 dneva"],
    ["sl", 3, "Zadnji 3 dnevi"], ["sl", 5, "Zadnjih 5 dni"],
    ["lt", 10, "Laikotarpis: 10 dienų"], ["lv", 0, "Periods: 0 dienu"],
  ] as const)("%s: %i uses the correct word form", (locale, n, expected) => {
    expect(count(locale, n)).toBe(expected);
  });
});

describe("Greek rain timing", () => {
  it.each(["sev.rainStartsIn", "sev.rainStopsIn", "sev.rainStoppedAgo"])("%s handles one minute", (key) => {
    expect(count("el", 1, key)).toMatch(/1 λεπτό$/);
    expect(count("el", 2, key)).toMatch(/2 λεπτά$/);
  });
});
