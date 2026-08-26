// The evergreen geometry paragraph for /weather-compare/<a>-vs-<b>. That pool is 30,000 canonical
// URLs — ~1.02 M pages with the language twins — and, measured live on 21.08.2026, carried EIGHT
// words that were unique to a given pair once the live numbers were set aside.
import { describe, it, expect } from "vitest";
import { compareContext, distanceKm, daylightSwingHours, SAME_LATITUDE_DEG, type ComparePlace } from "./compare-context";
import { COMPARE_CONTEXT_DATA } from "./compare-context-locales";
import { TRANSLATION_LANGS } from "./i18n-seo";

const LANGS = ["en", ...TRANSLATION_LANGS] as const;
const CASES = ["oppositeHemisphere", "sameLatitude", "latitudeGap"] as const;

const BERLIN = { name: "Berlin", lat: 52.52, lon: 13.4 };
const PALMA = { name: "Palma", lat: 39.57, lon: 2.65 };
const SYDNEY = { name: "Sydney", lat: -33.87, lon: 151.21 };
const VANCOUVER = { name: "Vancouver", lat: 49.28, lon: -123.12 };
/** 0.15° of latitude from Berlin — the same-sun case. */
const AMSTERDAM = { name: "Amsterdam", lat: 52.37, lon: 4.9 };

describe("compare geometry", () => {
  it("measures real distances", () => {
    // Published great-circle distances, to the nearest 10 km.
    expect(distanceKm(52.52, 13.4, 39.57, 2.65)).toBeGreaterThan(1600);
    expect(distanceKm(52.52, 13.4, 39.57, 2.65)).toBeLessThan(1700);
    expect(distanceKm(52.52, 13.4, -33.87, 151.21)).toBeGreaterThan(15900);
    expect(distanceKm(52.52, 13.4, -33.87, 151.21)).toBeLessThan(16200);
    // A place is zero km from itself, and the antimeridian is not a wall.
    expect(distanceKm(10, 179.9, 10, -179.9)).toBeLessThan(30);
    expect(distanceKm(0, 0, 0, 0)).toBeCloseTo(0, 6);
  });

  it("knows the seasonal swing grows with latitude", () => {
    expect(daylightSwingHours(0)).toBeLessThan(0.2);
    expect(daylightSwingHours(52.5)).toBeGreaterThan(8);
    expect(daylightSwingHours(52.5)).toBeLessThan(9.5);
    // Symmetric across the equator.
    expect(daylightSwingHours(-40)).toBeCloseTo(daylightSwingHours(40), 6);
  });

  it("picks the case that fits the pair", () => {
    // Identified by a phrase only that case's English variants contain — a rendered paragraph
    // cannot be matched back to its template once the placeholders are filled.
    const MARKER: Record<(typeof CASES)[number], RegExp> = {
      oppositeHemisphere: /opposite hemispheres/i,
      sameLatitude: /same latitude|latitude separate/i,
      latitudeGap: /closer to the equator|of latitude apart/i,
    };
    const caseOf = (a: typeof BERLIN, b: typeof BERLIN) => {
      const t = compareContext("en", a, b)!;
      return CASES.filter((c) => MARKER[c].test(t));
    };
    expect(caseOf(BERLIN, SYDNEY)).toEqual(["oppositeHemisphere"]);
    expect(caseOf(BERLIN, PALMA)).toEqual(["latitudeGap"]);
    expect(caseOf(BERLIN, AMSTERDAM)).toEqual(["sameLatitude"]);
    // Both variants of each case must carry their marker, or this test would pass by luck.
    for (const c of CASES) for (const v of COMPARE_CONTEXT_DATA.en![c]) expect(MARKER[c].test(v), `${c}: ${v}`).toBe(true);
  });

  it("treats a near-equator place as sharing both hemispheres, not opposing one", () => {
    // 0.5°N vs 0.5°S is not a story about opposite seasons; it is the same sun.
    const t = compareContext("en", { name: "Aplace", lat: 0.5, lon: 10 }, { name: "Bplace", lat: -0.5, lon: 11 })!;
    expect(t).not.toContain("opposite hemispheres");
  });

  it("names the equator-nearer place as the one with the flatter year", () => {
    const t = compareContext("en", BERLIN, PALMA)!;
    // Palma is closer to the equator, so it must be the {near} slot.
    const iPalma = t.indexOf("Palma");
    const iBerlin = t.indexOf("Berlin");
    expect(iPalma).toBeGreaterThanOrEqual(0);
    expect(iBerlin).toBeGreaterThanOrEqual(0);
    expect(iPalma).toBeLessThan(iBerlin);
    expect(t).toContain(daylightSwingHours(PALMA.lat).toFixed(1));
  });

  it("never claims the pole-nearer place gets the higher solstice sun", () => {
    // "…climbs to {nearMaxElev}° over {near} but only {farMaxElev}° over {far}" is only true
    // while the equator-nearer place IS the sunnier one at noon. Max noon elevation is
    // 90 − |lat − 23.44| — it peaks AT the tropic, not at the equator — so between the tropics
    // the claim inverts. Measured live on 26.08.2026: 8 of 43 sampled pages read
    // "climbs to 72° over Abidjan but only 88° over Taipei".
    const BUT_ONLY = /(\d+)°[^0-9]*?\b(?:but only|aber nur)\b[^0-9]*?(\d+)°/;
    const inverted: string[] = [];
    const check = (a: ComparePlace, b: ComparePlace) => {
      const t = compareContext("en", a, b);
      const m = t && BUT_ONLY.exec(t);
      if (m && Number(m[1]) <= Number(m[2])) inverted.push(t!);
    };
    check({ name: "Abidjan", lat: 5.35, lon: -4.02 }, { name: "Taipei", lat: 25.03, lon: 121.57 });
    check({ name: "Singapore", lat: 1.35, lon: 103.82 }, { name: "Laayoune", lat: 27.15, lon: -13.2 });
    // …and a sweep, so a future variant cannot reintroduce the same class of claim.
    for (let la = -60; la <= 60; la += 3) {
      for (let lb = -60; lb <= 60; lb += 3) {
        check({ name: `A${la}`, lat: la, lon: 0 }, { name: `B${lb}`, lat: lb, lon: 40 });
      }
    }
    expect(inverted.slice(0, 3)).toEqual([]);
  });

  it("still renders a paragraph for the pairs that variant is withheld from", () => {
    // Withholding a variant must never blank the block — the fallback is variant 0.
    for (const [a, b] of [
      [{ name: "Abidjan", lat: 5.35, lon: -4.02 }, { name: "Taipei", lat: 25.03, lon: 121.57 }],
      [{ name: "Bamako", lat: 12.65, lon: -8 }, { name: "Xiamen", lat: 24.48, lon: 118.09 }],
    ] as [ComparePlace, ComparePlace][]) {
      const t = compareContext("en", a, b);
      expect(t, `${a.name} vs ${b.name}`).toBeTruthy();
      expect(t!.length).toBeGreaterThan(80);
      expect(t).toContain(a.name);
      expect(t).toContain(b.name);
    }
  });

  it("is stable for a pair and differs between pairs", () => {
    expect(compareContext("en", BERLIN, PALMA)).toBe(compareContext("en", BERLIN, PALMA));
    expect(compareContext("en", BERLIN, PALMA)).not.toBe(compareContext("en", BERLIN, VANCOUVER));
  });

  it("ships both variants of all three cases in every language", () => {
    const gaps: Record<string, string> = {};
    for (const lang of LANGS) {
      const d = COMPARE_CONTEXT_DATA[lang];
      if (!d) { gaps[lang] = "missing entry"; continue; }
      for (const c of CASES) if (d[c]?.length !== 2) gaps[lang] = `${c} needs 2 variants`;
    }
    expect(gaps).toEqual({});
  });

  it("fills every placeholder in every language and case", () => {
    const leaks: string[] = [];
    const pairs: [typeof BERLIN, typeof BERLIN][] = [[BERLIN, SYDNEY], [BERLIN, PALMA], [BERLIN, AMSTERDAM], [SYDNEY, VANCOUVER]];
    for (const lang of LANGS) {
      if (!COMPARE_CONTEXT_DATA[lang]) continue;
      for (const [a, b] of pairs) {
        for (const suffix of ["", "2", "3"]) {
          const t = compareContext(lang, { ...a, name: a.name + suffix }, { ...b, name: b.name + suffix })!;
          if (/\{\w+\}/.test(t)) leaks.push(`${lang}: ${t.match(/\{\w+\}/)![0]}`);
        }
      }
    }
    expect(leaks.slice(0, 8)).toEqual([]);
  });

  it("keeps Latin digits in Arabic and Persian", () => {
    for (const lang of ["ar", "fa"] as const) {
      if (!COMPARE_CONTEXT_DATA[lang]) continue;
      expect(compareContext(lang, BERLIN, PALMA)).not.toMatch(/[٠-٩۰-۹]/);
    }
  });

  it("returns null rather than English when a coordinate is missing", () => {
    expect(compareContext("en", { name: "X", lat: Number.NaN, lon: 0 }, PALMA)).toBeNull();
  });

  it("keeps the same-latitude threshold tight enough to be true", () => {
    // At 2° the difference in day-length swing is already under half an hour, which is what makes
    // "the sun does the same thing over both" an honest sentence.
    expect(Math.abs(daylightSwingHours(50) - daylightSwingHours(50 + SAME_LATITUDE_DEG))).toBeLessThan(0.8);
  });
});
