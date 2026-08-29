import { describe, it, expect } from "vitest";
import {
  lapseRatePerKm,
  mountainSiteFacts,
  mountainSiteParagraph,
  veerDeg,
  type MountainSite,
} from "./mountain-site-facts";
import { MOUNTAIN_SITE_FACT_DATA } from "./mountain-site-facts-locales";
import { TRANSLATION_LANGS } from "./i18n-seo";

/** The engine writes the no-break space into the VALUE. Spelled as an escape rather than typed:
 *  the two spaces are indistinguishable in a diff. */
const NB = "\u00a0";

/** The ladder the view builds: the location's own elevation as the base row, then pressure
 *  levels above it. */
const ladder = (temps: [number, number, number], dirs: [number, number, number] = [270, 275, 280], winds: [number, number, number] = [10, 20, 30]) =>
  [500, 2000, 3500].map((alt, i) => ({ altitudeM: alt, tempC: temps[i], windKmh: winds[i], windDir: dirs[i] }));

const freezingHours = (values: number[]) => Array.from({ length: 72 }, (_, i) => values[i % values.length]);

const daySwing = (max: number, min: number, n = 7) => Array.from({ length: n }, () => ({ tMaxC: max, tMinC: min }));

/** Unremarkable on every measure: a 2500 m gap (the deliberately silent direction), a textbook
 *  6 °C/km lapse rate, a coupled-but-fast wind that trips neither column threshold, a 600 m
 *  freezing-level range and a 10 °C daily swing. Each test perturbs one axis. */
const site = (o: Partial<MountainSite> = {}): MountainSite => ({
  name: "Testville",
  elevationM: 500,
  freezingLevelM: 3000,
  baseWindKmh: 10,
  baseWindDir: 270,
  bands: ladder([15, 6, -3]),
  hourlyFreezingM: freezingHours([2700, 2900, 3100, 3300]),
  days: daySwing(15, 5),
  ...o,
});

const kinds = (s: MountainSite) => mountainSiteFacts("en", s).map((f) => f.kind);

describe("mountain site facts", () => {
  it("stays silent on a site that is unremarkable on every measure", () => {
    expect(kinds(site())).toEqual([]);
  });

  // ── zeroGap ───────────────────────────────────────────────────────────────
  it("measures the freezing level against the GROUND, which the page never does", () => {
    // Both operands are printed three times over; their difference appears nowhere.
    const below = site({ elevationM: 800, freezingLevelM: 200 });
    const f = mountainSiteFacts("en", below).find((x) => x.kind === "freezingBelowGround")!;
    expect(f).toBeTruthy();
    expect(f.vars.gap).toBe(`600${NB}m`);
    expect(kinds(site({ elevationM: 500, freezingLevelM: 900 }))).toContain("freezingNearGround");
  });

  it("says NOTHING when the freezing level is far overhead, and that is the point", () => {
    // Between 25° N and 25° S the gap is 4000–5000 m on essentially every page. A sentence firing
    // there would be one text across ~24,000 URLs with only the digits moving — the exact failure
    // this campaign exists to undo. Those places are carried by outlook and diurnal instead.
    expect(kinds(site({ elevationM: 20, freezingLevelM: 4800 }))).toEqual([]);
    // And it needs both operands: hasMountainData guarantees the freezing level, not the elevation.
    expect(kinds(site({ elevationM: null, freezingLevelM: 200 }))).toEqual([]);
  });

  // ── lapse ─────────────────────────────────────────────────────────────────
  it("fits the lapse rate over the whole ladder rather than its two ends", () => {
    expect(lapseRatePerKm(ladder([15, 6, -3]))).toBeCloseTo(6, 5);
    expect(lapseRatePerKm(ladder([20, 6.5, -7]))).toBeCloseTo(9, 5);
    // A single odd level must not set the whole answer — least squares, not endpoints.
    const outlier = [
      { altitudeM: 500, tempC: 15, windKmh: 10, windDir: 270 },
      { altitudeM: 2000, tempC: 9, windKmh: 20, windDir: 275 },
      { altitudeM: 3500, tempC: 3, windKmh: 30, windDir: 280 },
      { altitudeM: 5000, tempC: -30, windKmh: 40, windDir: 285 },
    ];
    // Endpoints alone would read (−30 − 15) / 4500 m = 10 °C/km. The fit stays under that.
    const endpoints = ((15 - -30) / (5000 - 500)) * 1000;
    expect(lapseRatePerKm(outlier)).toBeLessThan(endpoints);
  });

  it("speaks only at the extremes, never at the textbook middle", () => {
    // The evergreen paragraph one line below already states "about 6.5 °C per 1000 m" in one of
    // its three variants. Repeating the ordinary case would be that number said twice.
    expect(kinds(site({ bands: ladder([15, 6, -3]) }))).not.toContain("lapseSteep");
    expect(kinds(site({ bands: ladder([20, 6.5, -7]) }))).toContain("lapseSteep");
    expect(kinds(site({ bands: ladder([10, 7, 4]) }))).toContain("lapseCapped");
    expect(kinds(site({ bands: ladder([0, 5, 10]) }))).toContain("lapseInverted");
  });

  it("refuses to fit a slope through too little column", () => {
    expect(lapseRatePerKm(ladder([15, 6, -3]).slice(0, 2))).toBeNull();
    const shallow = [
      { altitudeM: 500, tempC: 15, windKmh: 10, windDir: 270 },
      { altitudeM: 900, tempC: 12, windKmh: 20, windDir: 275 },
      { altitudeM: 1400, tempC: 9, windKmh: 30, windDir: 280 },
    ];
    expect(lapseRatePerKm(shallow)).toBeNull(); // 900 m of reach is not a profile
  });

  // ── column ────────────────────────────────────────────────────────────────
  it("reads whether the surface wind belongs to the flow above it", () => {
    expect(veerDeg(350, 10)).toBe(20); // twenty degrees apart, not three hundred and forty
    expect(veerDeg(10, 350)).toBe(-20);
    const decoupled = site({ baseWindDir: 180, baseWindKmh: 6, bands: ladder([15, 6, -3], [180, 280, 285], [6, 30, 40]) });
    const f = mountainSiteFacts("en", decoupled).find((x) => x.kind === "windDecoupled")!;
    expect(f).toBeTruthy();
    expect(f.vars.veer).toBe("100");
    expect(kinds(site({ baseWindDir: 270, baseWindKmh: 20, bands: ladder([15, 6, -3], [270, 275, 280], [20, 30, 35]) }))).toContain("windCoupled");
  });

  it("refuses to divide by a breath of wind", () => {
    // A 1 km/h surface reading turns any ridge wind into a spectacular ratio that means nothing.
    const calm = site({ baseWindDir: 180, baseWindKmh: 1, bands: ladder([15, 6, -3], [180, 185, 190], [1, 4, 6]) });
    expect(kinds(calm)).not.toContain("windDecoupled");
  });

  // ── outlook ───────────────────────────────────────────────────────────────
  it("opens the 168 hourly rows the view never touches", () => {
    const swing = site({ hourlyFreezingM: freezingHours([1800, 2400, 3000, 3300]) });
    const f = mountainSiteFacts("en", swing).find((x) => x.kind === "zeroLineSwing")!;
    expect(f).toBeTruthy();
    // Metres run through latinNumber, which groups thousands — the test asserts the number,
    // not one locale's way of writing it.
    const metres = (v: number) => `${new Intl.NumberFormat("en").format(v)}${NB}m`;
    expect(f.vars.range).toBe(metres(1500));
    expect(f.vars.lo).toBe(metres(1800));
    expect(f.vars.hi).toBe(metres(3300));
  });

  it("caps the anchored sentence, because in the tropics it is simply the normal state", () => {
    const anchored = site({ hourlyFreezingM: freezingHours([4700, 4750, 4800]) });
    const f = mountainSiteFacts("en", anchored).find((x) => x.kind === "zeroLineAnchored")!;
    expect(f).toBeTruthy();
    // Without the cap it would take one of the three slots from a fact that actually separates
    // this page from its neighbours.
    expect(f.salience).toBeLessThanOrEqual(0.75);
    expect(kinds(site({ hourlyFreezingM: [3000, 3000] }))).not.toContain("zeroLineAnchored");
  });

  // ── diurnal ───────────────────────────────────────────────────────────────
  it("averages the daily swing, which reaches the DOM only through a client tooltip", () => {
    const wide = site({ days: daySwing(28, 6) });
    const f = mountainSiteFacts("en", wide).find((x) => x.kind === "diurnalWide")!;
    expect(f.vars.amp).toBe(`22.0${NB}°C`);
    expect(f.vars.days).toBe("7");
    expect(kinds(site({ days: daySwing(12, 9) }))).toContain("diurnalNarrow");
    expect(kinds(site({ days: daySwing(28, 6, 3) }))).not.toContain("diurnalWide");
  });

  // ── the paragraph ─────────────────────────────────────────────────────────
  it("never puts two facts of one family in a paragraph", () => {
    const loud = site({
      elevationM: 800,
      freezingLevelM: 200,
      baseWindDir: 180,
      baseWindKmh: 6,
      bands: ladder([20, 6.5, -7], [180, 280, 285], [6, 30, 40]),
      hourlyFreezingM: freezingHours([1800, 2400, 3000, 3300]),
      days: daySwing(28, 6),
    });
    const p = mountainSiteParagraph("en", loud, 5)!;
    expect(p).toBeTruthy();
    expect((p.match(/freezing level is/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/per 1000 m/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/surface wind/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/daily swing|days barely swing/g) ?? []).length).toBeLessThanOrEqual(1);
  });

  it("is stable for a site and different between sites", () => {
    const a = site({ name: "Alpha", elevationM: 800, freezingLevelM: 200 });
    const b = site({ name: "Beta", bands: ladder([0, 5, 10]), days: daySwing(12, 9) });
    expect(mountainSiteParagraph("en", a)).toBe(mountainSiteParagraph("en", a));
    expect(mountainSiteParagraph("en", a)).not.toBe(mountainSiteParagraph("en", b));
  });

  it("never repeats a value the page already prints", () => {
    // The freezing level, the elevation, the snow line, the surface temperature and wind, the
    // gusts, the snow depth, and every band's height, temperature and wind.
    for (const dict of Object.values(MOUNTAIN_SITE_FACT_DATA)) {
      for (const [key, tpl] of Object.entries(dict)) {
        expect(tpl, key).not.toMatch(/\{(freezing|elevation|snowLine|temp|wind|gust|snowDepth|band|altitude)\}/);
      }
    }
  });

  it("stays silent in a language that has no copy", () => {
    expect(mountainSiteParagraph("xx" as "en", site({ elevationM: 800, freezingLevelM: 200 }))).toBeNull();
  });

  it("ships the paragraph in every SEO language", () => {
    const missing = ["en", ...TRANSLATION_LANGS].filter((l) => !MOUNTAIN_SITE_FACT_DATA[l]);
    expect(missing).toEqual([]);
  });

  it("ships the same kinds in every language it has", () => {
    const en = Object.keys(MOUNTAIN_SITE_FACT_DATA.en).sort();
    const drift: string[] = [];
    for (const [lang, d] of Object.entries(MOUNTAIN_SITE_FACT_DATA)) {
      const got = Object.keys(d).sort();
      if (got.join(",") !== en.join(",")) drift.push(`${lang}: ${got.length} kinds, expected ${en.length}`);
    }
    expect(drift).toEqual([]);
  });

  it("keeps the placeholders of every sentence identical to English", () => {
    const tok = (x: string) => (x.match(/\{[a-zA-Z]+\}/g) ?? []).sort().join(",");
    const drift: string[] = [];
    for (const [lang, d] of Object.entries(MOUNTAIN_SITE_FACT_DATA)) {
      for (const [kind, tpl] of Object.entries(d)) {
        const en = MOUNTAIN_SITE_FACT_DATA.en[kind as "lapseSteep"]!;
        if (tok(tpl as string) !== tok(en)) drift.push(`${lang}.${kind}: ${tok(tpl as string)} vs ${tok(en)}`);
      }
    }
    expect(drift).toEqual([]);
  });

  it("gives every language its own wording", () => {
    const dupes: string[] = [];
    for (const kind of Object.keys(MOUNTAIN_SITE_FACT_DATA.en)) {
      const seen = new Map<string, string>();
      for (const [lang, d] of Object.entries(MOUNTAIN_SITE_FACT_DATA)) {
        const tpl = d[kind as "lapseSteep"];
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
      site({ elevationM: 800, freezingLevelM: 200, baseWindDir: 180, baseWindKmh: 6, bands: ladder([20, 6.5, -7], [180, 280, 285], [6, 30, 40]), hourlyFreezingM: freezingHours([1800, 2400, 3000, 3300]), days: daySwing(28, 6) }),
      site({ elevationM: 500, freezingLevelM: 900, baseWindDir: 270, baseWindKmh: 20, bands: ladder([0, 5, 10], [270, 275, 280], [20, 30, 35]), hourlyFreezingM: freezingHours([4700, 4750, 4800]), days: daySwing(12, 9) }),
    ];
    const leaks: string[] = [];
    for (const lang of Object.keys(MOUNTAIN_SITE_FACT_DATA)) {
      for (const s of sites) {
        const p = mountainSiteParagraph(lang as "en", s, 5);
        if (p && /\{\w+\}/.test(p)) leaks.push(`${lang}: ${p.match(/\{\w+\}/)![0]}`);
      }
    }
    expect(leaks).toEqual([]);
  });
});
