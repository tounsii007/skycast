// The evergreen sun-geometry paragraph for /uv-index and /solar-weather. Those two verticals
// carried NO place-specific text: 12 of 18 sentences were verbatim identical between two cities
// (measured live 21.08.2026) and everything that differed was the city name plus today's numbers.
// This file locks the replacement: real, per-place, crawl-stable facts in all 34 languages.
import { describe, it, expect } from "vitest";
import { cityVerticalContext, type ContextView } from "./city-vertical-context";
import { VERTICAL_CONTEXT_DATA } from "./city-vertical-context-locales";
import { TRANSLATION_LANGS } from "./i18n-seo";
import { sunGeometry } from "./place-sun-geometry";
import { localizedSummerMonths } from "./city-page-locales";
import { localizedCity } from "@/lib/place-i18n";

const LANGS = ["en", ...TRANSLATION_LANGS] as const;
/** Every view the English dictionary defines — derived rather than listed, so a view added to the
 *  dict without a translation, or a translation without a dict entry, fails here rather than
 *  quietly going untested. */
const VIEWS = Object.keys(VERTICAL_CONTEXT_DATA.en!).filter((k) => k !== "belts") as ContextView[];
/** The views whose prose names a prevailing-wind belt. */
const BELT_VIEWS: ContextView[] = ["wind", "rain", "surf", "confidence", "flood", "air"];
const place = (name: string, lat: number, cc = "DE") => ({ name, lat, countryCode: cc });

describe("city vertical context — sun geometry prose", () => {
  it("ships all three variants of both views in every language", () => {
    const gaps: Record<string, string> = {};
    for (const lang of LANGS) {
      const d = VERTICAL_CONTEXT_DATA[lang];
      if (!d) { gaps[lang] = "missing entry"; continue; }
      // Three variants per view — except the four SWING views, which carry a FOURTH used only
      // near the equator (see city-vertical-context.ts). A hard 3 here would reject exactly the
      // fix that stops "daylight swings 0.0 hours" reaching Singapore.
      const SWING = new Set(["outdoor", "besttime", "longrange", "weekend"]);
      for (const v of VIEWS) {
        const want = SWING.has(v) ? [3, 4] : [3];
        if (!want.includes(d[v]?.length ?? 0)) gaps[lang] = `${v} needs ${want.join(" or ")} variants, has ${d[v]?.length}`;
      }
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
    // 34 languages x 21 views x 13 latitudes x 6 names = 55,692 renders. That breadth is the
    // point — a placeholder that leaks does so in ONE language on ONE view — and it is affordable
    // only because the builder is cheap per call. It was not: solsticeMonthName built a fresh
    // Intl.DateTimeFormat every time (116 us a call, 6.5 s across this sweep), which put the case
    // at 16.4 s of the 20 s budget and into a real timeout on 04.09.2026 when a dev server was
    // competing for the machine. Memoizing that name took the sweep to 0.6 s with every
    // assertion here unchanged. If this case starts creeping again, look for an uncached Intl
    // constructor on the render path before thinning the loop — the loop is not the cost.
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

  it("puts a belt noun into every wind and rain paragraph, in every language", () => {
    for (const lang of LANGS) {
      const belts = VERTICAL_CONTEXT_DATA[lang]!.belts;
      for (const v of BELT_VIEWS) {
        for (const lat of [2, 18, 45, 72, -2, -18, -45, -72]) {
          for (const n of ["Alpha", "Beta", "Gamma"]) {
            const t = cityVerticalContext(v, lang, place(n, lat))!;
            expect(belts.some((b) => t.includes(b)), `${lang}/${v}@${lat}: no belt noun in "${t}"`).toBe(true);
          }
        }
      }
    }
  });

  it("covers every view the dictionary defines", () => {
    // A guard on the guard: if a view is added to the type but not to the English dict, VIEWS
    // silently shrinks and every sweep below stops testing it.
    expect(VIEWS.length).toBeGreaterThanOrEqual(16);
    for (const v of ["uv", "solar", "wind", "farming", "heat", "fire", "rain", "mountain", "ski", "beach", "surf", "soaring", "confidence", "besttime", "flood", "longrange"]) {
      expect(VIEWS, `${v} missing from the English dictionary`).toContain(v);
    }
  });

  it("names a real month range in the heat and fire paragraphs, in every language", () => {
    // {summerMonths} is filled from the climate dictionary. English has no entry there (its intro
    // lives in city-climate-intro.ts), which would silently leave the slot EMPTY — the exact
    // failure this checks for, in every language and both hemispheres.
    for (const lang of LANGS) {
      for (const v of ["heat", "fire"] as const) {
        for (const lat of [48, -33]) {
          for (const n of ["Alpha", "Beta", "Gamma"]) {
            const t = cityVerticalContext(v, lang, place(n, lat))!;
            const months = localizedSummerMonths(lang, lat);
            expect(months, `${lang}: no month range available`).toBeTruthy();
            expect(t.includes(months!), `${lang}/${v}@${lat}: month range missing from "${t}"`).toBe(true);
          }
        }
      }
    }
  });

  it("puts the southern hemisphere's own months into a southern city's heat paragraph", () => {
    const north = cityVerticalContext("heat", "en", place("Northville", 48))!;
    const south = cityVerticalContext("heat", "en", place("Southville", -33))!;
    expect(north).toContain("June to August");
    expect(south).toContain("December to February");
  });

  it("never prints a daylight swing that contradicts its own two numbers", () => {
    // Rounding maxDay, minDay and their difference INDEPENDENTLY let the prose disagree with
    // itself in front of the reader. Measured live on 22.08.2026, 6 of 12 /outdoor-weather pages
    // were self-contradictory — Paris printed "the longest day runs 16.0 hours and the shortest
    // 8.0 — a 7.9-hour spread". Three English templates put all three numbers in ONE sentence, so
    // the error is a subtraction away. Both halves below matter: the first parses the sentence the
    // way a reader would, the second checks every swing against the rounded pair it came from.
    // Each pattern's capture order is fixed by its own wording, so the three slots are NAMED here
    // rather than inferred from their size. At low latitudes the swing (1.4 h at 12.5°N) is
    // smaller than the short day (11.3 h), so any "biggest is the long day, middle is the spread"
    // heuristic mislabels the slots and can both miss a real defect and invent one.
    // Each pattern's capture order is fixed by its own wording, so the three slots are NAMED here
    // rather than inferred from their size. At low latitudes the swing (1.4 h at 12.5°N) is
    // smaller than the short day (11.3 h), so any "biggest is the long day, middle is the spread"
    // heuristic mislabels the slots and can both miss a real defect and invent one.
    const SENTENCES: [RegExp, ("max" | "min" | "swing")[]][] = [
      [/the longest day runs ([\d.]+) hours and the shortest ([\d.]+) — a spread of ([\d.]+) hours/,
       ["max", "min", "swing"]],
      [/swings ([\d.]+) hours between the two ends of the year — ([\d.]+) at one, ([\d.]+) at the other/,
       ["swing", "min", "max"]],
      [/runs between ([\d.]+) hours of daylight and ([\d.]+) — a swing of ([\d.]+) hours/,
       ["max", "min", "swing"]],
    ];
    const ANY_SWING = /(?:swings by ([\d.]+) hours|a (?:swing|spread) of ([\d.]+) hours|swings ([\d.]+) hours)/;
    const LATS = [0.2, 5.1, 12.5, 19.1, 23.44, 30.04, 31.2, 41.9, 45.8, 48.9, 51.5, 52.2, 55.7,
                  60.2, 66.5, 69.6, -0.2, -12.5, -23.44, -33.9, -45.8, -55];
    const bad: string[] = [];
    // A wording change can silently retire a pattern and leave this test passing on nothing —
    // exactly what nearly happened when the templates were reworded to fix "a 8.0-hour spread".
    // Count the hits and assert each pattern still fires.
    const fired = SENTENCES.map(() => 0);
    let swingsSeen = 0;
    for (const v of VIEWS) {
      for (const lat of LATS) {
        for (const n of ["Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta"]) {
          const t = cityVerticalContext(v, "en", place(n, lat))!;
          // (a) the sentence must add up on its own terms, exactly as a reader checks it.
          SENTENCES.forEach(([re, slots], si) => {
            const m = t.match(re);
            if (!m) return;
            fired[si]++;
            const got = {} as Record<"max" | "min" | "swing", number>;
            slots.forEach((slot, i) => { got[slot] = Number(m[i + 1]); });
            if (Math.abs(got.max - got.min - got.swing) > 0.001) {
              bad.push(`${v}@${lat}: ${got.max} - ${got.min} != ${got.swing}`);
            }
          });
          // (b) any swing at all must match the rounded pair the paragraph is built from.
          const m = t.match(ANY_SWING);
          if (!m) continue;
          swingsSeen++;
          const printed = m[1] ?? m[2] ?? m[3];
          const g = sunGeometry(lat);
          const expected = (Math.round(g.maxDaylightHours * 10) / 10
                          - Math.round(g.minDaylightHours * 10) / 10).toFixed(1);
          if (printed !== expected) bad.push(`${v}@${lat}: printed ${printed}, pair gives ${expected}`);
        }
      }
    }
    fired.forEach((n, i) => {
      expect(n, `SENTENCES[${i}] never matched — did the template wording change?`).toBeGreaterThan(0);
    });
    expect(swingsSeen, "no swing sentence matched at all").toBeGreaterThan(0);
    expect(bad.slice(0, 8)).toEqual([]);
  });

  it("writes the reader's spelling of the city, never the raw one", () => {
    // The surrounding view localizes its heading and breadcrumb through localizedCity, so a
    // paragraph interpolating the raw name put two spellings of one city on the same screen.
    // Measured live on 22.08.2026 the German /de/air-quality page headed "Luftqualität in Peking"
    // went on to say "die Zirkulation, die Beijing durchspült" — and Schanghai, Warschau, Rom,
    // Mailand and Kopenhagen were wrong the same way, twice per paragraph in two of the variants.
    const CASES: [string, number, string, string][] = [
      ["Beijing", 39.9, "Peking", "CN"],
      ["Shanghai", 31.2, "Schanghai", "CN"],
      ["Rome", 41.9, "Rom", "IT"],
      ["Warsaw", 52.2, "Warschau", "PL"],
      ["Copenhagen", 55.7, "Kopenhagen", "DK"],
      ["Milan", 45.5, "Mailand", "IT"],
    ];
    const bad: string[] = [];
    for (const [raw, lat, , cc] of CASES) {
      for (const v of VIEWS) {
        const t = cityVerticalContext(v, "de", { name: raw, lat, countryCode: cc })!;
        if (t.includes(raw)) bad.push(`${v}/${raw}: ${t.slice(0, 90)}`);
      }
    }
    expect(bad.slice(0, 5)).toEqual([]);
    // …and the exonym really does reach the prose — the exact sentence that was wrong live.
    expect(cityVerticalContext("air", "de", { name: "Beijing", lat: 39.9, countryCode: "CN" }))
      .toContain("Peking");
  });

  it("leaves a name that has no exonym exactly as it was given", () => {
    // Ski resorts, beaches and surf breaks pass their own name through the same {city} slot, and
    // the exonym table has no entry for them — localizing has to be a no-op there, not a mangle.
    for (const name of ["Zermatt", "Praia da Rocha", "Uluwatu", "Marburg an der Lahn"]) {
      expect(localizedCity(name, "de"), name).toBe(name);
    }
    // …and a view that does interpolate the name still prints it verbatim.
    expect(cityVerticalContext("ski", "de", { name: "Zermatt", lat: 46.0, countryCode: "CH" }))
      .toContain("Zermatt");
  });

  it("never pairs \"between\" with a range that already says \"to\"", () => {
    // {summerMonths} arrives as a finished range — "June to August" — so a template that frames it
    // with "between" renders "between June to August". Live on 22.08.2026 that shipped on 3 of the
    // 8 /heat-stress pages sampled (Shanghai, Guangzhou, Harbin); the other six {summerMonths}
    // templates frame it correctly with "runs", "falls in" or "centres on". English only: all 33
    // translations had already solved it by treating the range as a period noun ("über die Monate
    // …", "i perioden …", "á tímabilinu …"), which is why only the source language was wrong.
    const BETWEEN_TO = /\bbetween\s+[^,.;:]{1,28}?\s+to\s+/;
    const bad: string[] = [];
    for (const v of VIEWS) {
      for (const lat of [48, -33, 19.1, 60, 23.44, -8]) {
        for (const n of ["Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta"]) {
          const t = cityVerticalContext(v, "en", place(n, lat))!;
          const m = t.match(BETWEEN_TO);
          if (m) bad.push(`${v}@${lat}: "${m[0]}…"`);
        }
      }
    }
    expect(bad.slice(0, 5)).toEqual([]);
  });

  it("never leaves an orphaned separator in the latitude, in any script", () => {
    // localizedLatitude carves the latitude half out of the language's own coordinate format by
    // splitting on a comma. It split on the ASCII one only, so the four languages that separate
    // coordinates differently — ، in Arabic and Persian, 、 in Japanese, ， in Chinese — kept the
    // WHOLE format and rendered the separator plus an orphaned unit:
    //
    //   南緯12.3度、度      12.3° جنوباً، °      南纬12.3度，度
    //
    // That shipped in every one of these paragraphs on every ar/fa/ja/zh page. The check is on
    // the RENDERED sentence rather than on the helper, because that is where it was visible and
    // where a future format change would surface it again.
    const bad: string[] = [];
    for (const lang of LANGS) {
      for (const v of VIEWS) {
        for (const lat of [-12.3, 52.5]) {
          const t = cityVerticalContext(v, lang, place("Alpha", lat))!;
          // Ignore separators that sit between digits — those are decimal points and thousands
          // separators, which are correct in most of these languages.
          const stripped = t.replace(/(\d)[.,٫٬](\d)/g, "$1$2");
          const orphan = stripped.match(/\S*[،、，]\s*\S{0,3}/);
          // A comma is ordinary punctuation mid-sentence; only flag one directly followed by a
          // lone unit or the end of a clause, which is the shape the defect took.
          if (orphan && /[،、，]\s*(°|度|)$/.test(orphan[0])) bad.push(`${lang}/${v}@${lat}: ${orphan[0]}`);
        }
      }
    }
    expect(bad.slice(0, 6)).toEqual([]);
  });

  it("the equator variant is chosen by latitude, never by the hash", () => {
    // The four SWING views carry a fourth variant for places where the daylight swing is under
    // an hour. Selecting it the way the other three are selected — pool[hash % length] — would
    // hand "day length barely moves" to a quarter of ALL places, Oslo included. That is a
    // factual error rather than a style one, so latitude decides and the hash never sees it.
    const SWING: ContextView[] = ["outdoor", "besttime", "longrange", "weekend"];
    for (const v of SWING) {
      const equator = VERTICAL_CONTEXT_DATA.en![v][3];
      if (!equator) continue; // fourth variant not translated yet
      // Match the template SHAPE, not its prefix. Two of these variants open with {city}, so a
      // prefix-up-to-the-first-placeholder check compares against the empty string — and
      // startsWith("") is true for everything, which made this guard flag every sentence it saw.
      const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const shape = new RegExp("^" + equator.split(/\{\w+\}/).map(esc).join(".+?") + "$");

      // Far from the equator it must NEVER appear, however the name hashes.
      const farAway: string[] = [];
      for (let i = 0; i < 300; i++) {
        for (const lat of [52.5, -33.9, 41.9, 69.6]) {
          const t = cityVerticalContext(v, "en", place(`City${i}`, lat))!;
          if (shape.test(t)) farAway.push(`${v}@${lat}/City${i}`);
        }
      }
      expect(farAway.slice(0, 3), `${v}: equator wording leaked away from the equator`).toEqual([]);

      // On the equator it must ALWAYS appear — the other three say nothing there.
      for (const lat of [0, 1.3, -4.3, 6.5, -7.2]) {
        const t = cityVerticalContext(v, "en", place("Equatorville", lat))!;
        expect(shape.test(t), `${v}@${lat}: ${t.slice(0, 70)}`).toBe(true);
      }
    }
  });

  it("the equator variants never name a swing that is nearly zero", () => {
    // The whole point: {swing} and {minDay} are what made the old sentence vacuous there.
    const SWING: ContextView[] = ["outdoor", "besttime", "longrange", "weekend"];
    const bad: string[] = [];
    for (const lang of LANGS) {
      for (const v of SWING) {
        const eq = VERTICAL_CONTEXT_DATA[lang]?.[v]?.[3];
        if (!eq) continue; // fourth variant not translated yet
        if (/\{swing\}|\{minDay\}/.test(eq)) bad.push(`${lang}/${v}`);
      }
    }
    expect(bad.slice(0, 5)).toEqual([]);
  });
});
