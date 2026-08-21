// The evergreen sun-geometry paragraph for /uv-index and /solar-weather. Those two verticals
// carried NO place-specific text: 12 of 18 sentences were verbatim identical between two cities
// (measured live 21.08.2026) and everything that differed was the city name plus today's numbers.
// This file locks the replacement: real, per-place, crawl-stable facts in all 34 languages.
import { describe, it, expect } from "vitest";
import { cityVerticalContext, type ContextView } from "./city-vertical-context";
import { VERTICAL_CONTEXT_DATA } from "./city-vertical-context-locales";
import { TRANSLATION_LANGS } from "./i18n-seo";
import { sunGeometry } from "./place-sun-geometry";

const LANGS = ["en", ...TRANSLATION_LANGS] as const;
const VIEWS: ContextView[] = ["uv", "solar", "wind", "farming"];
const place = (name: string, lat: number, cc = "DE") => ({ name, lat, countryCode: cc });

describe("city vertical context — sun geometry prose", () => {
  it("ships all three variants of both views in every language", () => {
    const gaps: Record<string, string> = {};
    for (const lang of LANGS) {
      const d = VERTICAL_CONTEXT_DATA[lang];
      if (!d) { gaps[lang] = "missing entry"; continue; }
      for (const v of VIEWS) if (d[v]?.length !== 3) gaps[lang] = `${v} needs 3 variants`;
      if (d.belts?.length !== 4) gaps[lang] = "belts needs 4 entries";
    }
    expect(gaps).toEqual({});
  });

  it("uses the same placeholder set as English in every language", () => {
    const tokens = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
    for (const v of VIEWS) {
      // A variant may legitimately use a subset, so compare against the union English defines.
      const allowed = new Set(VERTICAL_CONTEXT_DATA.en![v].flatMap((s) => tokens(s).split(",")));
      for (const lang of LANGS) {
        for (const [i, s] of VERTICAL_CONTEXT_DATA[lang]![v].entries()) {
          for (const t of tokens(s).split(",")) {
            expect(allowed.has(t), `${lang}.${v}[${i}] uses unknown placeholder {${t}}`).toBe(true);
          }
        }
      }
    }
  });

  it("fills every placeholder, in every language, view and latitude", () => {
    const leaks: string[] = [];
    for (const lang of LANGS) {
      for (const v of VIEWS) {
        for (const lat of [0, 12.5, 23.44, 35, 51.5, 60, 66.6, 71, 89, -12.5, -33.9, -55, -78]) {
          for (const n of ["Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta"]) {
            const t = cityVerticalContext(v, lang, place(n, lat))!;
            if (/\{\w+\}/.test(t)) leaks.push(`${lang}/${v}@${lat}: ${t.match(/\{\w+\}/)![0]}`);
          }
        }
      }
    }
    expect(leaks.slice(0, 8)).toEqual([]);
  });

  it("never prints a negative sun elevation, even inside the polar circles", () => {
    for (const lang of LANGS) {
      for (const v of VIEWS) {
        for (const lat of [67, 71, 78, 85, -70, -80]) {
          const t = cityVerticalContext(v, lang, place("Polaria", lat))!;
          // A minus sign directly in front of a digit would mean a below-horizon elevation
          // leaked into the prose — the failure the variants are written to avoid.
          expect(/[-−]\s?\d/.test(t), `${lang}/${v}@${lat}: ${t}`).toBe(false);
        }
      }
    }
  });

  it("says something different for cities at different latitudes", () => {
    // The point of the paragraph: two cities on the same vertical must not read alike.
    const berlin = cityVerticalContext("uv", "en", place("Berlin", 52.52))!;
    const cairo = cityVerticalContext("uv", "en", place("Cairo", 30.04, "EG"))!;
    expect(berlin).not.toBe(cairo);
    // …and the numbers must be the real ones.
    expect(berlin).toContain(String(Math.round(sunGeometry(52.52).maxNoonElevation)));
    expect(cairo).toContain(String(Math.round(sunGeometry(30.04).maxNoonElevation)));
  });

  it("spreads cities across all three variants", () => {
    for (const v of VIEWS) {
      const seen = new Set<string>();
      for (let i = 0; i < 300; i++) {
        const t = cityVerticalContext(v, "en", place(`City${i}`, 45))!;
        seen.add(t.replace(/City\d+/g, "§"));
      }
      expect(seen.size, `${v}: not all variants are reachable`).toBe(3);
    }
  });

  it("is stable for a given city", () => {
    const a = cityVerticalContext("solar", "de", place("Bremen", 53.08));
    const b = cityVerticalContext("solar", "de", place("Bremen", 53.08));
    expect(a).toBe(b);
  });

  it("keeps Latin digits in Arabic and Persian, like every other number on the page", () => {
    for (const lang of ["ar", "fa"] as const) {
      for (const v of VIEWS) {
        expect(cityVerticalContext(v, lang, place("Dubai", 25.2, "AE"))).not.toMatch(/[٠-٩۰-۹]/);
      }
    }
  });

  it("returns null rather than English for a coordinate-less place", () => {
    expect(cityVerticalContext("uv", "en", place("Nowhere", Number.NaN))).toBeNull();
  });

  it("names the right prevailing-wind belt for the latitude", () => {
    // The belt noun is the one fact the /wind-energy paragraph turns on, so a mismatch would be
    // a factual error rather than a style slip.
    const en = VERTICAL_CONTEXT_DATA.en!;
    const beltOf = (lat: number) => {
      const t = cityVerticalContext("wind", "en", place("X", lat))!;
      return en.belts.find((b) => t.includes(b));
    };
    expect(beltOf(0)).toBe(en.belts[0]);
    expect(beltOf(18)).toBe(en.belts[1]);
    expect(beltOf(-45)).toBe(en.belts[2]);
    expect(beltOf(72)).toBe(en.belts[3]);
  });

  it("puts a belt noun into every wind paragraph, in every language", () => {
    for (const lang of LANGS) {
      const belts = VERTICAL_CONTEXT_DATA[lang]!.belts;
      for (const lat of [2, 18, 45, 72, -2, -18, -45, -72]) {
        for (const n of ["Alpha", "Beta", "Gamma"]) {
          const t = cityVerticalContext("wind", lang, place(n, lat))!;
          expect(belts.some((b) => t.includes(b)), `${lang}@${lat}: no belt noun in "${t}"`).toBe(true);
        }
      }
    }
  });
});
