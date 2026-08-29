// The /climate fact engine, pinned.
//
// Every threshold in climate-city-facts.ts is a claim about which cities stay silent, and silence
// is the whole point: a rule that fires for a continent hands one sentence to hundreds of pages
// with only the digits moving, which is the duplication this engine exists to remove. So the
// fixtures here are real climates rather than round numbers, and the assertions are as much about
// what is NOT emitted as about what is.
import { describe, it, expect } from "vitest";
import { climateCityFacts, climateCityParagraph, wettestQuarterShare, COPY_UNDER_REVISION, type ClimateSite } from "./climate-city-facts";
import { CLIMATE_CITY_FACT_DATA } from "./climate-city-facts-locales";
import { TRANSLATION_LANGS, type PageLang } from "./i18n-seo";

/** A site with nothing interesting in it; each fixture overrides only the field under test. */
const base: ClimateSite = {
  name: "Testort",
  degreeDaysNormal: { hdd: 2800, cdd: 30, gdd: 1200 },
  // Ordinary seasonality, so rainShape stays silent unless a fixture says otherwise. A first
  // version used a near-flat year and fired `rainEven` — correctly: a perfectly even year scores
  // 25 %, so "flat" is the LOW end of the scale, not its middle. The middle is around 0.40, which
  // is where London (0.303), Berlin and most of the temperate world actually sit.
  monthlyPrecipNormal: [30, 30, 40, 50, 70, 90, 100, 95, 70, 50, 40, 35],
  biggestSwing: { value: 18 },
  coldestDay: { value: 5 },
  trend: { r2: 0.25, firstYear: 1979, lastYear: 2024 },
};

const site = (over: Partial<ClimateSite>): ClimateSite => ({ ...base, ...over });
const kinds = (s: ClimateSite) => climateCityFacts("en", s).map((f) => f.kind).sort();

describe("wettestQuarterShare", () => {
  it("wraps December into January, because a rainy season may straddle the year", () => {
    // Peak in Dec–Feb. A window that stopped at the array's end would find Oct+Nov+Dec = 380 and
    // score this as a fairly even climate; the real season is Dec+Jan+Feb = 600.
    const winterWet = [200, 180, 40, 20, 10, 5, 5, 10, 20, 40, 120, 220];
    const r = wettestQuarterShare(winterWet);
    expect(r).not.toBeNull();
    expect(r!.total).toBe(870);
    expect(r!.share).toBeCloseTo(600 / 870, 6);
    // And that is emphatically not what the non-wrapping answer would have been.
    expect(r!.share).toBeGreaterThan(380 / 870);
  });

  it("refuses a year with a gap rather than scoring a partial one", () => {
    const holed = [60, 55, null, 55, 57, 56, 60, 62, 58, 64, 62, 60];
    expect(wettestQuarterShare(holed)).toBeNull();
  });

  it("refuses a desert with no measurable rain rather than dividing by zero", () => {
    expect(wettestQuarterShare(new Array(12).fill(0))).toBeNull();
  });
});

describe("load — the degree-day balance", () => {
  it("calls a deep winter, and only a deep one", () => {
    // Moscow ~4700 heating degree days. Clears 4000.
    expect(kinds(site({ degreeDaysNormal: { hdd: 4700, cdd: 60, gdd: 1100 } }))).toContain("heatingDeep");
  });

  it("stays SILENT for temperate Europe, which is the single most important line in this file", () => {
    // London ~2800/~30, Berlin ~3100/~90, Hamburg, Dublin, Warsaw and several hundred more sit
    // here. "Cooling is negligible" is true for all of them at once, so no kind may fire on it.
    for (const dd of [
      { hdd: 2800, cdd: 30, gdd: 1200 },
      { hdd: 3100, cdd: 90, gdd: 1300 },
      { hdd: 3600, cdd: 120, gdd: 1000 },
    ]) {
      expect(kinds(site({ degreeDaysNormal: dd }))).not.toContain("heatingDeep");
      expect(kinds(site({ degreeDaysNormal: dd }))).not.toContain("coolingHeavy");
      expect(kinds(site({ degreeDaysNormal: dd }))).not.toContain("bothLoads");
    }
  });

  it("never says a share of 100 % while naming the other side in the same breath", () => {
    // Bangkok splits 3,200 cooling to 5 heating — 99.84 %, which rounds to 100. The sentence then
    // reads "cooling carries about 100 % of the load — some 3,200 against 5 on the heating side",
    // which contradicts itself: at 100 % there is no heating side to name. Found by reading the
    // rendered paragraph rather than by any assertion about which kinds fire, because the kind is
    // right and only its number reads wrong.
    const f = climateCityFacts("en", site({ degreeDaysNormal: { hdd: 5, cdd: 3200, gdd: 6000 } }));
    const cooling = f.find((x) => x.kind === "coolingHeavy");
    expect(cooling).toBeDefined();
    expect(cooling!.vars.share).not.toContain("100");

    // A place with NO heating season at all may legitimately read 100 %: there is no second figure
    // for it to disagree with.
    const none = climateCityFacts("en", site({ degreeDaysNormal: { hdd: 0, cdd: 3200, gdd: 6000 } }));
    expect(none.find((x) => x.kind === "coolingHeavy")!.vars.share).toContain("100");
  });

  it("calls a cooling-dominated climate", () => {
    // Bangkok: essentially no heating season at all.
    expect(kinds(site({ degreeDaysNormal: { hdd: 5, cdd: 3200, gdd: 6000 } }))).toContain("coolingHeavy");
    // Phoenix, at ~0.71 cooling share, still clears 0.55.
    expect(kinds(site({ degreeDaysNormal: { hdd: 900, cdd: 2200, gdd: 4500 } }))).toContain("coolingHeavy");
  });

  it("calls a genuine two-season climate", () => {
    // Beijing ~2700/~700: both loads real.
    expect(kinds(site({ degreeDaysNormal: { hdd: 2700, cdd: 700, gdd: 2000 } }))).toContain("bothLoads");
  });

  it("never emits two load kinds at once", () => {
    for (const dd of [
      { hdd: 4700, cdd: 60, gdd: 1100 },
      { hdd: 5, cdd: 3200, gdd: 6000 },
      { hdd: 2700, cdd: 700, gdd: 2000 },
      { hdd: 4200, cdd: 500, gdd: 1500 },
    ]) {
      const load = kinds(site({ degreeDaysNormal: dd })).filter((k) => ["heatingDeep", "coolingHeavy", "bothLoads"].includes(k));
      expect(load.length).toBeLessThanOrEqual(1);
    }
  });
});

describe("rainShape", () => {
  it("calls a monsoon", () => {
    const monsoon = [5, 5, 10, 30, 150, 300, 350, 300, 150, 50, 10, 5];
    expect(kinds(site({ monthlyPrecipNormal: monsoon }))).toContain("rainConcentrated");
  });

  it("calls a maritime year with no season to plan around", () => {
    const maritime = [60, 50, 55, 50, 55, 55, 60, 65, 60, 70, 70, 65];
    // 205/715 = 0.287, under the 0.30 floor.
    expect(wettestQuarterShare(maritime)!.share).toBeCloseTo(205 / 715, 6);
    expect(kinds(site({ monthlyPrecipNormal: maritime }))).toContain("rainEven");
  });

  it("says nothing about a year that is merely a bit uneven", () => {
    // 0.30 < share < 0.45 is the ordinary middle, and the ordinary middle is where most of the
    // pool lives — a sentence for it would be a sentence for everyone.
    const middling = [30, 30, 40, 50, 70, 90, 100, 95, 70, 50, 40, 35];
    const share = wettestQuarterShare(middling)!.share;
    expect(share).toBeGreaterThan(0.3);
    expect(share).toBeLessThan(0.45);
    const k = kinds(site({ monthlyPrecipNormal: middling }));
    expect(k).not.toContain("rainConcentrated");
    expect(k).not.toContain("rainEven");
  });
});

describe("swing and capped", () => {
  it("calls a continental daily range and a maritime one, and neither in between", () => {
    expect(kinds(site({ biggestSwing: { value: 26.4 } }))).toContain("swingWide");
    expect(kinds(site({ biggestSwing: { value: 9.1 } }))).toContain("swingNarrow");
    const mid = kinds(site({ biggestSwing: { value: 18 } }));
    expect(mid).not.toContain("swingWide");
    expect(mid).not.toContain("swingNarrow");
  });

  it("reads the coldest day's CEILING, which is a different record from the coldest temperature", () => {
    expect(kinds(site({ coldestDay: { value: -6.2 } }))).toContain("cappedFreezing");
    expect(kinds(site({ coldestDay: { value: 22.5 } }))).toContain("cappedMild");
    expect(kinds(site({ coldestDay: { value: 5 } }))).not.toContain("cappedFreezing");
  });

  it("tolerates a missing record rather than inventing one", () => {
    expect(kinds(site({ biggestSwing: null, coldestDay: null }))).not.toContain("swingWide");
    expect(() => climateCityFacts("en", site({ biggestSwing: null, coldestDay: null }))).not.toThrow();
  });
});

describe("fit — r2 and nothing else", () => {
  it("calls an orderly record and a noisy one", () => {
    expect(kinds(site({ trend: { r2: 0.62, firstYear: 1979, lastYear: 2024 } }))).toContain("fitClear");
    expect(kinds(site({ trend: { r2: 0.04, firstYear: 1979, lastYear: 2024 } }))).toContain("fitNoisy");
  });

  it("stays silent on a record too short to tell noise from no trend", () => {
    const short = kinds(site({ trend: { r2: 0.62, firstYear: 2010, lastYear: 2024 } }));
    expect(short).not.toContain("fitClear");
    expect(short).not.toContain("fitNoisy");
  });

  it("never puts the slope into a sentence, because the page prints it twice already", () => {
    // The engine is not GIVEN the slope: the interface has no field for it. This pins that, because
    // widening the interface is exactly how a duplicate sentence would get back in.
    const s = site({ trend: { r2: 0.62, firstYear: 1979, lastYear: 2024 } });
    for (const f of climateCityFacts("en", s)) {
      expect(Object.keys(f.vars).sort()).not.toContain("slope");
      expect(Object.keys(f.vars).sort()).not.toContain("total");
    }
  });
});

describe("the paragraph", () => {
  const rich = site({
    degreeDaysNormal: { hdd: 4700, cdd: 60, gdd: 1100 },
    monthlyPrecipNormal: [5, 5, 10, 30, 150, 300, 350, 300, 150, 50, 10, 5],
    biggestSwing: { value: 26.4 },
    coldestDay: { value: -6.2 },
    trend: { r2: 0.62, firstYear: 1979, lastYear: 2024 },
  });

  it("takes at most one fact per family, and at most `limit` of them", () => {
    // The rich fixture supports all five families at once. The FACT layer is unaffected by the
    // revision flag and is asserted either way — the engine's arithmetic was never what failed.
    expect(new Set(climateCityFacts("en", rich).map((f) => f.kind)).size).toBe(5);

    if (COPY_UNDER_REVISION) {
      // While the copy is being rewritten the paragraph is off site-wide. Asserting THAT here means
      // the flag cannot be left on by accident: the moment it is removed, the checks below resume.
      expect(climateCityParagraph("en", rich, 3)).toBeNull();
      return;
    }
    const three = climateCityParagraph("en", rich, 3);
    expect(three).not.toBeNull();
    // Three sentences' worth, not five.
    const five = climateCityParagraph("en", rich, 5) as string;
    expect(five.length).toBeGreaterThan((three as string).length);
  });

  it("returns null for a language with no copy, rather than an English paragraph in a Greek page", () => {
    // This used to assert that Greek had no copy, which was true when the engine was written and is
    // the wrong thing to assert now that all 34 languages are translated — the test would have
    // quietly demanded that a language stay MISSING. The contract worth pinning is the branch
    // itself: an absent dictionary yields null rather than English text inside a localized page.
    expect(climateCityParagraph("xx" as PageLang, rich)).toBeNull();
  });

  it("has copy for every language the site translates into", () => {
    // The other half, and the more useful one: nothing is left behind. `en` plus the 33 SEO
    // languages. A gap here is a page that silently loses its paragraph.
    const missing = (["en", ...TRANSLATION_LANGS] as PageLang[]).filter((l) => !CLIMATE_CITY_FACT_DATA[l]);
    expect(missing).toEqual([]);
  });

  it("returns null when the data supports nothing worth saying", () => {
    expect(climateCityParagraph("en", base)).toBeNull();
  });

  it("picks the same facts for the same city every time", () => {
    // The jitter is seeded from the name, so a page is stable across renders and across replicas.
    const a = climateCityParagraph("en", rich, 3);
    const b = climateCityParagraph("en", rich, 3);
    expect(a).toBe(b);
  });

  it("leaves no placeholder unfilled", () => {
    if (COPY_UNDER_REVISION) return;
    for (const lang of ["en", "de"] as const) {
      const out = climateCityParagraph(lang, rich, 5);
      expect(out).not.toBeNull();
      expect(out).not.toMatch(/\{\w+\}/);
    }
  });
});

describe("the copy itself", () => {
  const LANGS = Object.keys(CLIMATE_CITY_FACT_DATA) as Array<keyof typeof CLIMATE_CITY_FACT_DATA>;

  it("has an entry for every kind the engine can emit, in every language present", () => {
    // A fact computed and then dropped for want of a sentence is silent waste: the engine did the
    // work, the reader gets nothing, and no test would otherwise notice.
    const emitted = new Set<string>();
    for (const dd of [
      { hdd: 4700, cdd: 60, gdd: 1100 },
      { hdd: 5, cdd: 3200, gdd: 6000 },
      { hdd: 2700, cdd: 700, gdd: 2000 },
    ]) {
      for (const rain of [
        [5, 5, 10, 30, 150, 300, 350, 300, 150, 50, 10, 5],
        [60, 50, 55, 50, 55, 55, 60, 65, 60, 70, 70, 65],
      ]) {
        for (const sw of [26.4, 9.1]) {
          for (const cd of [-6.2, 22.5]) {
            for (const r2 of [0.62, 0.04]) {
              const s = site({
                degreeDaysNormal: dd,
                monthlyPrecipNormal: rain,
                biggestSwing: { value: sw },
                coldestDay: { value: cd },
                trend: { r2, firstYear: 1979, lastYear: 2024 },
              });
              for (const f of climateCityFacts("en", s)) emitted.add(f.kind);
            }
          }
        }
      }
    }
    expect(emitted.size).toBe(11);
    for (const lang of LANGS) {
      const dict = CLIMATE_CITY_FACT_DATA[lang]!;
      const missing = [...emitted].filter((k) => !dict[k as keyof typeof dict]);
      expect(`${lang}: ${missing.join(",")}`).toBe(`${lang}: `);
    }
  });

  it("uses exactly the placeholders the English value uses, in every language", () => {
    const en = CLIMATE_CITY_FACT_DATA.en!;
    const names = (s: string) => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort();
    for (const lang of LANGS) {
      if (lang === "en") continue;
      const dict = CLIMATE_CITY_FACT_DATA[lang]!;
      for (const [kind, value] of Object.entries(en)) {
        expect(`${lang}.${kind}: ${names(dict[kind as keyof typeof dict] ?? "").join(",")}`).toBe(
          `${lang}.${kind}: ${names(value).join(",")}`,
        );
      }
    }
  });

  it("never writes a unit the engine already supplies", () => {
    // {base}, {swing} and {cap} arrive as "18 °C"; {share} arrives as "45 %" or "45%". A template
    // adding its own sign produces "24.3 °C °C", which renders and looks like a typo rather than a
    // bug — so it is caught here instead.
    for (const lang of LANGS) {
      for (const [kind, value] of Object.entries(CLIMATE_CITY_FACT_DATA[lang]!)) {
        const stripped = (value as string).replace(/\{\w+\}/g, "·");
        expect(`${lang}.${kind}`).toBe(stripped.includes("°") ? "" : `${lang}.${kind}`);
        expect(`${lang}.${kind}`).toBe(stripped.includes("%") ? "" : `${lang}.${kind}`);
      }
    }
  });

  it("writes sentences, not fragments — measured per script, not per character", () => {
    // ONE band for all scripts is wrong in principle, not merely mis-set. A first version demanded
    // 150 characters everywhere and rejected a perfectly good Japanese sentence at 145: CJK carries
    // far more meaning per character, so the same thought is simply shorter on the page.
    //
    // The bands come from the corpus rather than from a guess. Measured across all 374 values on
    // 29.08.2026: CJK 100-192 characters, every other script 228-429. The bounds below sit outside
    // those with headroom, so they catch a fragment or a runaway paragraph without firing on
    // ordinary variation between languages.
    const CJK = new Set(["ja", "zh", "ko"]);
    for (const lang of LANGS) {
      const [lo, hi] = CJK.has(lang as string) ? [80, 260] : [200, 520];
      for (const [kind, value] of Object.entries(CLIMATE_CITY_FACT_DATA[lang]!)) {
        const v = value as string;
        expect(`${lang}.${kind}:${v.length}`).toBe(`${lang}.${kind}:${v.length >= lo && v.length <= hi ? v.length : "AUSSERHALB"}`);
      }
    }
  });
});
