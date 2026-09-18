// A weekday name dropped into a sentence is the same grammar bug a month name is — one part of
// speech over, and in a corner month-placeholder.guard.test.ts cannot see.
//
// `Intl.DateTimeFormat(tag, { weekday: "long" })` answers the NOMINATIVE: "poniedziałek",
// "maanantai", "Δευτέρα". The thirteen languages that inflect a month after a preposition inflect
// a weekday too, so "on {weekday}" ships "w poniedziałek" where Polish wants "w poniedziałek" in
// the accusative and Finnish wants the essive "maanantaina". The fix is never a case table — it
// is sentence construction: those languages get the weekday as a PREDICATE or a LABEL ("the
// wettest day IS X"), never governed by a preposition.
//
// WHY A SECOND FILE. month-placeholder.guard.test.ts resolves through `ps()` and therefore polices
// exactly one corpus: the keys of i18n-seo-pages.ts. The fact engines keep their sentences in
// their own modules (compare-climate-facts-locales, wind-site-facts-locales,
// farming-site-facts-locales) and never pass through `ps()` at all, so that gate cannot see them.
// The farming engine is the first to name a weekday; this file exists so it is not also the last
// one nobody checked.
//
// The registry below is checked against the DIRECTORY, so an engine added next month fails here
// until it is listed. A guard whose scope is a hand-kept list is a guard that quietly stops
// covering things — which is exactly how `SSR_EXPOSED_VIEWS` let raw i18n keys survive for weeks.
import { describe, it, expect } from "vitest";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { CLIMATE_FACT_DATA } from "./compare-climate-facts-locales";
import { WIND_SITE_FACT_DATA } from "./wind-site-facts-locales";
import { FARMING_SITE_FACT_DATA } from "./farming-site-facts-locales";
import { FIRE_SITE_FACT_DATA } from "./fire-site-facts-locales";
import { HEATSTRESS_SITE_FACT_DATA } from "./heatstress-site-facts-locales";
import { NOWCAST_SITE_FACT_DATA } from "./nowcast-site-facts-locales";
import { MOUNTAIN_SITE_FACT_DATA } from "./mountain-site-facts-locales";
import { SOLAR_SITE_FACT_DATA } from "./solar-site-facts-locales";
import { UV_SITE_FACT_DATA } from "./uv-site-facts-locales";
import { CLIMATE_CITY_FACT_DATA } from "./climate-city-facts-locales";
import { CITY_SITE_FACT_DATA } from "./city-site-facts-locales";
import { COLLECTION_FACT_TEMPLATES } from "./collection-facts-locales";

/** Languages whose weekday and month names change form after a preposition. Same set as
 *  month-placeholder.guard.test.ts — Bulgarian is deliberately absent from both: it has lost the
 *  case system that makes this a problem, and "в понеделник" is correct as it stands. */
const INFLECTS = new Set(["cs", "sk", "sl", "hr", "pl", "ru", "uk", "lt", "lv", "fi", "et", "hu", "el"]);

/** Lower-case prepositions in those languages that govern a case — plus the Latin-script "i"/"í"
 *  ("and"/"in"), the short ones easiest to write by accident. */
const PREPOSITIONS = ["w", "v", "u", "na", "o", "в", "у", "о", "σε", "στο", "στον", "στη", "στην", "i", "í"];

/** One preposition, whitespace, then a placeholder naming a day or a month — {weekday}, {day},
 *  {wettestDay}, {month}, {peakMonth}, whatever the sentence author called it. The leading
 *  non-letter class is what keeps "i" from matching the tail of a word. */
const GOVERNED = new RegExp(
  `(?:^|[^\\p{L}])(${PREPOSITIONS.join("|")})\\s+\\{[A-Za-z]*(?:[Ww]eekday|[Dd]ay|[Mm]onth)\\}`,
  "u",
);

/** Every fact-engine dictionary in the app, by the module that owns it. */
const ENGINES: Record<string, Record<string, Record<string, unknown>>> = {
  "compare-climate-facts-locales.ts": CLIMATE_FACT_DATA,
  "wind-site-facts-locales.ts": WIND_SITE_FACT_DATA,
  "farming-site-facts-locales.ts": FARMING_SITE_FACT_DATA,
  "fire-site-facts-locales.ts": FIRE_SITE_FACT_DATA,
  "heatstress-site-facts-locales.ts": HEATSTRESS_SITE_FACT_DATA,
  "nowcast-site-facts-locales.ts": NOWCAST_SITE_FACT_DATA,
  "mountain-site-facts-locales.ts": MOUNTAIN_SITE_FACT_DATA,
  "solar-site-facts-locales.ts": SOLAR_SITE_FACT_DATA,
  "uv-site-facts-locales.ts": UV_SITE_FACT_DATA,
  "climate-city-facts-locales.ts": CLIMATE_CITY_FACT_DATA,
  "city-site-facts-locales.ts": CITY_SITE_FACT_DATA,
  // Die Sammel-Hubs nennen bisher keinen Wochentag und keinen Monat — aber der Waechter
  // haelt die Tuer zu, falls ein kuenftiger Fakt („waermster Tag der Woche") es tut.
  "collection-facts-locales.ts": COLLECTION_FACT_TEMPLATES,
};

describe("weekday and month placeholders in the fact engines", () => {
  it("covers every fact-engine dictionary on disk", () => {
    const onDisk = readdirSync(resolve(__dirname))
      .filter((f) => /facts-locales\.ts$/.test(f))
      .sort();
    expect(onDisk).toEqual(Object.keys(ENGINES).sort());
  });

  it("never lets a preposition govern a day or month name in a language that inflects it", () => {
    const bad: string[] = [];
    for (const [module, data] of Object.entries(ENGINES)) {
      for (const [lang, dict] of Object.entries(data)) {
        if (!INFLECTS.has(lang)) continue;
        for (const [kind, value] of Object.entries(dict)) {
          // `compass` and friends are arrays of names, not sentences.
          if (typeof value !== "string") continue;
          if (!/\{[A-Za-z]*(?:[Ww]eekday|[Dd]ay|[Mm]onth)\}/.test(value)) continue;
          if (GOVERNED.test(value)) bad.push(`${module} ${lang}.${kind}: ${value}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it("keeps the English master predicative, because every translation follows its shape", () => {
    // The translations are written against the English sentence. If the master ever says
    // "on {weekday}", thirty-three translators will faithfully reproduce a grammar bug, and the
    // rule above will catch it thirteen times instead of once — after the work is done.
    const en = FARMING_SITE_FACT_DATA.en.rainInOneGo as string;
    expect(en).toContain("{weekday}");
    expect(en).toMatch(/\bis \{weekday\}/);
    expect(GOVERNED.test(en.toLowerCase())).toBe(false);
  });

  it("finds the sentences it is supposed to police", () => {
    // A guard that stops matching is green and worthless.
    const withDay = Object.values(ENGINES)
      .flatMap((data) => Object.values(data))
      .flatMap((dict) => Object.values(dict))
      .filter((v): v is string => typeof v === "string")
      .filter((v) => /\{[A-Za-z]*(?:[Ww]eekday|[Dd]ay|[Mm]onth)\}/.test(v));
    expect(withDay.length).toBeGreaterThan(0);
  });
});
