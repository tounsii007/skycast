import { describe, it, expect } from "vitest";
import {
  fineFuelMoisturePct,
  fireSiteFacts,
  fireSiteParagraph,
  scoreTerms,
  type FireSite,
} from "./fire-site-facts";
import { FIRE_SITE_FACT_DATA } from "./fire-site-facts-locales";
import { TRANSLATION_LANGS } from "./i18n-seo";

const BANDS = { low: "Low", moderate: "Moderate", high: "High", veryHigh: "Very high", extreme: "Extreme" };

/** The engine writes the no-break space into the VALUE, so a translator never has to remember it.
 *  Spelled as an escape here rather than typed, because the two spaces are indistinguishable in a
 *  diff and a plain space would make this file assert the opposite of what it means to. */
const NB = "\u00a0";

/** Seven days from Monday 2026-06-01. `precip` and `score` are per day; index 0 is today. */
const week = (o: { precip?: number[]; score?: number[]; tMax?: number; rhMin?: number; wind?: number; dsr?: number } = {}) =>
  Array.from({ length: 7 }, (_, i) => ({
    date: `2026-06-0${i + 1}`,
    tMaxC: o.tMax ?? 24,
    rhMinPct: o.rhMin ?? 45,
    windMaxKmh: o.wind ?? 14,
    precipSumMm: o.precip ? o.precip[i] : 0,
    daysSinceRain: o.dsr ?? 4,
    score: o.score ? o.score[i] : 40,
  }));

/** Unremarkable on every measure except the break family, which always speaks. */
const site = (o: Partial<FireSite> = {}): FireSite => ({
  name: "Testville",
  current: { tempC: 22, rhPct: 40, windKmh: 12, gustKmh: 19 },
  days: week(),
  bandNames: BANDS,
  ...o,
});

const kinds = (s: FireSite) => fireSiteFacts("en", s).map((f) => f.kind);

describe("fire site facts", () => {
  // ── break ─────────────────────────────────────────────────────────────────
  it("finds the FIRST wet day ahead, not the wettest one", () => {
    // A grower or a crew plans around when the drying stops, which is the first break, even if a
    // bigger one follows it.
    const f = fireSiteFacts("en", site({ days: week({ precip: [0, 0, 4, 0, 30, 0, 0] }) })).find((x) => x.kind === "breakSoaking")!;
    expect(f).toBeTruthy();
    expect(f.vars.mm).toBe(`4.0${NB}mm`);
    const expected = new Intl.DateTimeFormat("en", { weekday: "long", timeZone: "UTC" }).format(new Date("2026-06-03T12:00:00Z"));
    expect(f.vars.day).toBe(expected);
  });

  it("separates a soaking from a shower, at the threshold the score itself uses", () => {
    // 1 mm is where fire-server resets the counter; 3 mm is where its multiplier drops to 0.35.
    expect(kinds(site({ days: week({ precip: [0, 0, 5, 0, 0, 0, 0] }) }))).toContain("breakSoaking");
    expect(kinds(site({ days: week({ precip: [0, 0, 1.5, 0, 0, 0, 0] }) }))).toContain("breakLight");
    // 0.9 mm does not reset the counter, so it is not a break at all.
    expect(kinds(site({ days: week({ precip: [0, 0, 0.9, 0, 0, 0, 0] }) }))).toContain("breakNone");
  });

  it("reports the end-of-week dryness count, which the tile censors at 10+", () => {
    const days = week({ precip: [0, 0, 0, 0, 0, 0, 0] }).map((d, i) => ({ ...d, daysSinceRain: 20 + i }));
    const f = fireSiteFacts("en", site({ days })).find((x) => x.kind === "breakNone")!;
    expect(f.vars.days).toBe("26");
    expect(f.vars.mm).toBe(`0.0${NB}mm`);
  });

  it("ignores today when looking for the break", () => {
    // Rain that already fell is in the counter, not in the outlook.
    expect(kinds(site({ days: week({ precip: [20, 0, 0, 0, 0, 0, 0] }) }))).toContain("breakNone");
  });

  // ── driver ────────────────────────────────────────────────────────────────
  it("recomputes the score terms rather than reading the composite back", () => {
    const t = scoreTerms(week({ rhMin: 20, wind: 40, tMax: 35, dsr: 14 })[0])!;
    expect(t.wind).toBeCloseTo(0.28 * 0.8, 5);
    expect(t.total).toBeCloseTo(0.3 * 0.8 + 0.28 * 0.8 + 0.2 * 0.8 + 0.22, 5);
  });

  it("tells a wind-driven day from a fuel-driven one", () => {
    expect(kinds(site({ days: week({ wind: 50, rhMin: 58, tMax: 17, dsr: 1 }) }))).toContain("driverWind");
    expect(kinds(site({ days: week({ wind: 2, rhMin: 12, tMax: 38, dsr: 14 }) }))).toContain("driverFuel");
  });

  it("says nothing about the driver when every term is near zero", () => {
    // Cold, damp, still and freshly rained on: the shares would be noise dressed as a finding.
    const ks = kinds(site({ days: week({ wind: 1, rhMin: 95, tMax: 5, dsr: 0 }) }));
    expect(ks).not.toContain("driverWind");
    expect(ks).not.toContain("driverFuel");
    expect(scoreTerms(week({ wind: 1, rhMin: 95, tMax: 5, dsr: 0 })[0])).toBeNull();
    expect(scoreTerms({ ...week()[0], rhMinPct: null })).toBeNull();
  });

  // ── outlook ───────────────────────────────────────────────────────────────
  it("reads the shape of the week and names the band only when it changes", () => {
    const up = fireSiteFacts("en", site({ days: week({ score: [30, 34, 38, 72, 40, 36, 33] }) }));
    const band = up.find((f) => f.kind === "outlookBuildingToBand")!;
    expect(band.vars.delta).toBe("42");
    expect(band.vars.band).toBe("Very high"); // 72 → veryHigh, today 30 → moderate
    // Same band at both ends: naming it would be the fourth time the page says that word.
    const same = fireSiteFacts("en", site({ days: week({ score: [42, 44, 46, 58, 48, 45, 43] }) }));
    const flat = same.find((f) => f.kind === "outlookBuilding")!;
    expect(flat.vars.band).toBeUndefined();
    expect(flat.vars.delta).toBe("16");
  });

  it("reads a falling week as easing", () => {
    expect(kinds(site({ days: week({ score: [70, 66, 60, 24, 40, 44, 50] }) }))).toContain("outlookEasingToBand");
  });

  it("stays quiet on a flat week and on a short one", () => {
    // The bands are 20 points wide; 11 points is under half a band and inside model noise.
    expect(kinds(site({ days: week({ score: [40, 43, 45, 51, 44, 42, 41] }) }))).not.toContain("outlookBuilding");
    const short = week({ score: [40, 90, 90, 90, 90, 90, 90] }).map((d, i) => (i > 2 ? { ...d, score: null } : d));
    expect(kinds(site({ days: short }))).not.toContain("outlookBuildingToBand");
  });

  // ── gust ──────────────────────────────────────────────────────────────────
  it("reads the gust factor, not the gust speed", () => {
    const f = fireSiteFacts("en", site({ current: { tempC: 22, rhPct: 40, windKmh: 20, gustKmh: 46 } })).find((x) => x.kind === "gustErratic")!;
    expect(f.vars.ratio).toBe("2.3");
    expect(kinds(site({ current: { tempC: 22, rhPct: 40, windKmh: 20, gustKmh: 25 } }))).toContain("gustSteady");
  });

  it("refuses to divide by a breeze", () => {
    // 2 km/h against a 7 km/h gust is a ratio of 3.5 and means nothing.
    const ks = kinds(site({ current: { tempC: 22, rhPct: 40, windKmh: 2, gustKmh: 7 } }));
    expect(ks).not.toContain("gustErratic");
    expect(kinds(site({ current: { tempC: 22, rhPct: 40, windKmh: null, gustKmh: 30 } }))).not.toContain("gustErratic");
  });

  it("never lets the gust factor outrank a steadier family", () => {
    // It has a strong daily cycle — afternoon peak, night collapse — and must not flip the same
    // page's paragraph at nightfall.
    const gust = fireSiteFacts("en", site({ current: { tempC: 22, rhPct: 40, windKmh: 20, gustKmh: 80 } })).find((f) => f.kind === "gustErratic")!;
    expect(gust.salience).toBeLessThanOrEqual(0.75);
  });

  // ── fuel ──────────────────────────────────────────────────────────────────
  it("computes Simard EMC in Fahrenheit, which is the trap", () => {
    // 21.1 °C is 70 °F. At 20 % RH the regression gives 4.4 %; fed Celsius it would return a
    // plausible-looking 5.1 % — no error, no NaN, just a wrong number that ships.
    expect(fineFuelMoisturePct(21.1, 20)).toBeCloseTo(4.4, 1);
    expect(fineFuelMoisturePct(21.1, 60)).toBeCloseTo(10.6, 1);
    expect(fineFuelMoisturePct(21.1, 90)).toBeCloseTo(20.4, 1);
    // Monotonic in humidity, which the three-branch form makes easy to get wrong at the seams.
    expect(fineFuelMoisturePct(21.1, 49)).toBeLessThan(fineFuelMoisturePct(21.1, 51));
    expect(fineFuelMoisturePct(21.1, 9)).toBeLessThan(fineFuelMoisturePct(21.1, 11));
  });

  it("calls fine fuels cured or damp at the NFDRS bands", () => {
    expect(kinds(site({ current: { tempC: 35, rhPct: 12, windKmh: 12, gustKmh: 19 } }))).toContain("fuelsCured");
    expect(kinds(site({ current: { tempC: 12, rhPct: 88, windKmh: 12, gustKmh: 19 } }))).toContain("fuelsDamp");
    // The neutral middle is wide on purpose: the family speaks only when it has something to say.
    const mid = kinds(site({ current: { tempC: 20, rhPct: 55, windKmh: 12, gustKmh: 19 } }));
    expect(mid).not.toContain("fuelsCured");
    expect(mid).not.toContain("fuelsDamp");
  });

  it("guards both fuel inputs separately, because hasFireData admits a page with one", () => {
    expect(kinds(site({ current: { tempC: null, rhPct: 12, windKmh: 12, gustKmh: 19 } }))).not.toContain("fuelsCured");
    expect(kinds(site({ current: { tempC: 35, rhPct: null, windKmh: 12, gustKmh: 19 } }))).not.toContain("fuelsCured");
  });

  // ── the paragraph ─────────────────────────────────────────────────────────
  it("never puts two facts of one family in a paragraph", () => {
    const loud = site({
      current: { tempC: 36, rhPct: 10, windKmh: 26, gustKmh: 60 },
      days: week({ precip: [0, 0, 6, 0, 0, 0, 0], score: [30, 40, 50, 78, 60, 50, 40], wind: 45, rhMin: 15, tMax: 36, dsr: 12 }),
    });
    const p = fireSiteParagraph("en", loud, 5)!;
    expect(p).toBeTruthy();
    expect((p.match(/dryness/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/of the rating/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/peak day is|quietest day is/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/times the mean|times its mean/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/equilibrium/g) ?? []).length).toBeLessThanOrEqual(1);
  });

  it("is stable for a site and different between sites", () => {
    expect(fireSiteParagraph("en", site())).toBe(fireSiteParagraph("en", site()));
    const a = fireSiteParagraph("en", site({ name: "Alpha", current: { tempC: 36, rhPct: 9, windKmh: 30, gustKmh: 70 } }));
    const b = fireSiteParagraph("en", site({ name: "Beta", current: { tempC: 11, rhPct: 92, windKmh: 8, gustKmh: 10 } }));
    expect(a).not.toBe(b);
  });

  it("never repeats a value the page already prints", () => {
    // Score, today's band, temperature, humidity, wind, gusts, VPD and the days-since-rain
    // counter are all on the page — several of them two or three times. And the 1 mm threshold is
    // printed on all 60,000 pages by fire.daysSinceRainNote.
    for (const dict of Object.values(FIRE_SITE_FACT_DATA)) {
      for (const tpl of Object.values(dict)) {
        expect(tpl).not.toMatch(/\{(score|temp|tempC|humidity|rh|wind|gust|vpd|level|daysSinceRain)\}/);
        expect(tpl).not.toMatch(/\b1\s*mm\b/);
      }
    }
  });

  it("stays silent in a language that has no copy", () => {
    expect(fireSiteParagraph("xx" as "en", site())).toBeNull();
  });

  it("ships the paragraph in every SEO language", () => {
    const missing = ["en", ...TRANSLATION_LANGS].filter((l) => !FIRE_SITE_FACT_DATA[l]);
    expect(missing).toEqual([]);
  });

  it("ships the same kinds in every language it has", () => {
    const en = Object.keys(FIRE_SITE_FACT_DATA.en).sort();
    const drift: string[] = [];
    for (const [lang, d] of Object.entries(FIRE_SITE_FACT_DATA)) {
      const got = Object.keys(d).sort();
      if (got.join(",") !== en.join(",")) drift.push(`${lang}: ${got.length} kinds, expected ${en.length}`);
    }
    expect(drift).toEqual([]);
  });

  it("keeps the placeholders of every sentence identical to English", () => {
    const tok = (x: string) => (x.match(/\{[a-zA-Z]+\}/g) ?? []).sort().join(",");
    const drift: string[] = [];
    for (const [lang, d] of Object.entries(FIRE_SITE_FACT_DATA)) {
      for (const [kind, tpl] of Object.entries(d)) {
        const en = FIRE_SITE_FACT_DATA.en[kind as "breakNone"]!;
        if (tok(tpl as string) !== tok(en)) drift.push(`${lang}.${kind}: ${tok(tpl as string)} vs ${tok(en)}`);
      }
    }
    expect(drift).toEqual([]);
  });

  it("gives every language its own wording", () => {
    const dupes: string[] = [];
    for (const kind of Object.keys(FIRE_SITE_FACT_DATA.en)) {
      const seen = new Map<string, string>();
      for (const [lang, d] of Object.entries(FIRE_SITE_FACT_DATA)) {
        const tpl = d[kind as "breakNone"];
        if (!tpl) continue;
        const prev = seen.get(tpl);
        if (prev) dupes.push(`${kind}: ${prev} and ${lang} ship the same sentence`);
        else seen.set(tpl, lang);
      }
    }
    expect(dupes).toEqual([]);
  });

  it("fills every placeholder in every language it ships", () => {
    const sites = [
      site({ current: { tempC: 36, rhPct: 10, windKmh: 26, gustKmh: 60 }, days: week({ precip: [0, 0, 6, 0, 0, 0, 0], score: [30, 40, 50, 78, 60, 50, 40], wind: 45, rhMin: 15, tMax: 36, dsr: 12 }) }),
      site({ current: { tempC: 11, rhPct: 92, windKmh: 20, gustKmh: 24 }, days: week({ precip: [0, 0, 1.4, 0, 0, 0, 0], score: [70, 60, 50, 22, 40, 45, 50], wind: 3, rhMin: 20, tMax: 34, dsr: 14 }) }),
      site({ days: week({ precip: [0, 0, 0, 0, 0, 0, 0] }) }),
    ];
    const leaks: string[] = [];
    for (const lang of Object.keys(FIRE_SITE_FACT_DATA)) {
      for (const s of sites) {
        const p = fireSiteParagraph(lang as "en", s, 5);
        if (p && /\{\w+\}/.test(p)) leaks.push(`${lang}: ${p.match(/\{\w+\}/)![0]}`);
      }
    }
    expect(leaks).toEqual([]);
  });
});
