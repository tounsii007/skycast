import { describe, it, expect } from "vitest";
import {
  daySums,
  solarSiteFacts,
  solarSiteParagraph,
  yearShape,
  type SolarSite,
} from "./solar-site-facts";
import { SOLAR_SITE_FACT_DATA } from "./solar-site-facts-locales";
import { TRANSLATION_LANGS } from "./i18n-seo";

/** The engine writes the no-break space into the VALUE. Spelled as an escape rather than typed:
 *  the two spaces are indistinguishable in a diff. */
const NB = "\u00a0";

/** Twelve daylight hours. Defaults give a 1.2 tilt gain and a 0.45 diffuse fraction — both
 *  squarely inside the silent middle of their families. */
const hours = (o: { ghi?: number; dhi?: number; gti?: number } = {}) =>
  Array.from({ length: 12 }, () => ({
    ghi: o.ghi ?? 400,
    dhi: o.dhi ?? 180,
    gti: o.gti ?? 480,
    ghiClear: 500,
    isDay: true,
  }));

/** A northern-hemisphere year whose ratio is 2.9 — between the two thresholds, so silent. */
const YEAR_MID = [2, 2.5, 3, 4, 5, 5.5, 5.5, 5, 4, 3, 2.2, 1.9];

const site = (o: Partial<SolarSite> = {}): SolarSite => ({
  name: "Testville",
  elevationM: 300,
  todayHours: hours(),
  cloudLossPct: 20,
  monthlyYieldKwhPerKwp: YEAR_MID,
  // Best day is 0.20 of the total: above weekEven, below weekSpiky.
  dailyProduction: [3, 3, 3, 3, 3, 3, 4.5],
  dailyDates: Array.from({ length: 7 }, (_, i) => `2026-06-0${i + 1}`),
  ...o,
});

const kinds = (s: SolarSite) => solarSiteFacts("en", s).map((f) => f.kind);

describe("solar site facts", () => {
  it("stays silent on a site that is unremarkable on every measure", () => {
    expect(kinds(site())).toEqual([]);
  });

  // ── plane ─────────────────────────────────────────────────────────────────
  it("divides the tilted plane by the horizontal, which the two tiles never do", () => {
    const steep = site({ todayHours: hours({ gti: 600 }) });
    const f = solarSiteFacts("en", steep).find((x) => x.kind === "tiltGainHigh")!;
    expect(f).toBeTruthy();
    expect(f.vars.gain).toBe("1.5");
    // The tilt in DEGREES is already a tile; the sentence must not carry it.
    expect(Object.keys(f.vars)).not.toContain("tilt");
  });

  it("will not call a tilt useless just because the sky is overcast", () => {
    // Without the diffuse guard this is a weather statement, not a place one — and it would say
    // the same thing the light family already says.
    const overcast = site({ todayHours: hours({ gti: 420, dhi: 300 }) });
    expect(kinds(overcast)).not.toContain("tiltGainLow");
    // Clear enough, and the tilt genuinely buys nothing: then it speaks.
    expect(kinds(site({ todayHours: hours({ gti: 420, dhi: 120 }) }))).toContain("tiltGainLow");
  });

  it("refuses to divide a day too thin to divide", () => {
    expect(daySums(hours({ ghi: 30 }))).toBeNull();
    expect(kinds(site({ todayHours: hours({ ghi: 30 }) }))).not.toContain("tiltGainHigh");
  });

  // ── light ─────────────────────────────────────────────────────────────────
  it("reads what today's light is made of", () => {
    const beam = site({ todayHours: hours({ dhi: 100 }) });
    const f = solarSiteFacts("en", beam).find((x) => x.kind === "beamDominant")!;
    expect(f).toBeTruthy();
    expect(f.vars.beam).toMatch(/75/);
    expect(kinds(site({ todayHours: hours({ dhi: 300 }) }))).toContain("diffuseDominant");
  });

  it("keeps a hole in high fog from passing as desert light", () => {
    expect(kinds(site({ todayHours: hours({ dhi: 100 }), cloudLossPct: 70 }))).not.toContain("beamDominant");
  });

  // ── season ────────────────────────────────────────────────────────────────
  it("finds the darkest quarter across the turn of the year", () => {
    // November–January is the darkest run on the northern hemisphere, and a search that cannot
    // wrap December into January would answer January–March instead.
    const shape = yearShape(YEAR_MID)!;
    expect(shape.hi).toBe(5); // June
    expect(shape.lo).toBe(11); // December
    expect(shape.darkFrom).toBe(10); // November
    expect(shape.darkTo).toBe(0); // January
    expect(shape.ratio).toBeCloseTo(5.5 / 1.9, 5);
  });

  it("names the months as words, which is the only lexical variation this engine has", () => {
    const steep = site({ monthlyYieldKwhPerKwp: [0.8, 1.5, 3, 4.5, 6, 6.5, 6.5, 5.5, 4, 2.5, 1.2, 0.7] });
    const f = solarSiteFacts("en", steep).find((x) => x.kind === "seasonSteep")!;
    expect(f).toBeTruthy();
    expect(f.vars.best).toBe("June");
    expect(f.vars.worst).toBe("December");
    expect(f.vars.darkFrom).toBe("November");
    expect(f.vars.darkTo).toBe("January");
  });

  it("inverts by itself on the southern hemisphere, because it comes out of the data", () => {
    const south = site({ monthlyYieldKwhPerKwp: [6.5, 6, 4.5, 3, 1.5, 0.8, 0.9, 1.6, 3.2, 4.8, 6, 6.6] });
    const f = solarSiteFacts("en", south).find((x) => x.kind === "seasonSteep")!;
    expect(f).toBeTruthy();
    expect(f.vars.best).toBe("December");
    expect(f.vars.worst).toBe("June");
  });

  it("calls a tropical year flat", () => {
    expect(kinds(site({ monthlyYieldKwhPerKwp: [4.2, 4.4, 4.5, 4.3, 4.1, 3.9, 4.0, 4.2, 4.4, 4.3, 4.2, 4.1] }))).toContain("seasonFlat");
  });

  it("says nothing when the archive could not build a year", () => {
    expect(kinds(site({ monthlyYieldKwhPerKwp: null }))).toEqual([]);
    expect(yearShape([1, 2, 3])).toBeNull();
    expect(yearShape([...YEAR_MID.slice(0, 11), 0])).toBeNull();
  });

  // ── site ──────────────────────────────────────────────────────────────────
  it("uses the one number on this page that never changes", () => {
    // elevationM comes back with every Open-Meteo response and is rendered nowhere here.
    const high = site({ elevationM: 1340 });
    const f = solarSiteFacts("en", high).find((x) => x.kind === "elevationHigh")!;
    expect(f.vars.elev).toBe(`1,340${NB}m`);
    expect(kinds(site({ elevationM: 10 }))).toContain("elevationCoastal");
    // Softer than the wind engine's 15 m: this is about the DEPTH of the air column, and that
    // does not care about a 15 m step in the terrain.
    expect(kinds(site({ elevationM: 25 }))).toContain("elevationCoastal");
  });

  it("never prints an invented rule of thumb for altitude", () => {
    // "+1 % per 100 m" is a number the dataset does not have. The mechanism goes in words.
    for (const dict of Object.values(SOLAR_SITE_FACT_DATA)) {
      for (const [key, tpl] of Object.entries(dict)) {
        expect(tpl, key).not.toMatch(/\{(perHundred|altitudeGain|tilt|azimuth|pr)\}/);
      }
    }
  });

  // ── week ──────────────────────────────────────────────────────────────────
  it("reads the shape of the forecast week, not its seven printed values", () => {
    const spiky = site({ dailyProduction: [2, 2, 2, 2, 2, 2, 7] });
    const f = solarSiteFacts("en", spiky).find((x) => x.kind === "weekSpiky")!;
    expect(f).toBeTruthy();
    expect(f.vars.bestDay).toBe(new Intl.DateTimeFormat("en", { weekday: "long", timeZone: "UTC" }).format(new Date("2026-06-07T12:00:00Z")));
    expect(kinds(site({ dailyProduction: [4, 4, 4, 4, 4, 4, 4] }))).toContain("weekEven");
    expect(kinds(site({ dailyProduction: [4, 4, 4] }))).not.toContain("weekEven");
  });

  // ── the paragraph ─────────────────────────────────────────────────────────
  it("never puts two facts of one family in a paragraph", () => {
    const loud = site({
      elevationM: 1800,
      todayHours: hours({ gti: 620, dhi: 90 }),
      monthlyYieldKwhPerKwp: [0.8, 1.5, 3, 4.5, 6, 6.5, 6.5, 5.5, 4, 2.5, 1.2, 0.7],
      dailyProduction: [2, 2, 2, 2, 2, 2, 7],
    });
    const p = solarSiteParagraph("en", loud, 5)!;
    expect(p).toBeTruthy();
    expect((p.match(/horizontal|flat glass/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/darkest quarter/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/above sea level|altitude is worth/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/forecast week|forecast days/g) ?? []).length).toBeLessThanOrEqual(1);
  });

  it("is stable for a site and different between sites", () => {
    const a = site({ name: "Alpha", elevationM: 1800 });
    const b = site({ name: "Beta", elevationM: 10, monthlyYieldKwhPerKwp: [4.2, 4.4, 4.5, 4.3, 4.1, 3.9, 4.0, 4.2, 4.4, 4.3, 4.2, 4.1] });
    expect(solarSiteParagraph("en", a)).toBe(solarSiteParagraph("en", a));
    expect(solarSiteParagraph("en", a)).not.toBe(solarSiteParagraph("en", b));
  });

  it("never repeats a value the page already prints", () => {
    for (const dict of Object.values(SOLAR_SITE_FACT_DATA)) {
      for (const [key, tpl] of Object.entries(dict)) {
        expect(tpl, key).not.toMatch(/\{(yield|kwh|ghi|dni|dhi|gti|power|peak|sunshine|cloudLoss|annual|typical|window|clearSky)\}/);
      }
    }
  });

  it("stays silent in a language that has no copy", () => {
    expect(solarSiteParagraph("xx" as "en", site({ elevationM: 1800 }))).toBeNull();
  });

  it("ships the paragraph in every SEO language", () => {
    const missing = ["en", ...TRANSLATION_LANGS].filter((l) => !SOLAR_SITE_FACT_DATA[l]);
    expect(missing).toEqual([]);
  });

  it("ships the same kinds in every language it has", () => {
    const en = Object.keys(SOLAR_SITE_FACT_DATA.en).sort();
    const drift: string[] = [];
    for (const [lang, d] of Object.entries(SOLAR_SITE_FACT_DATA)) {
      const got = Object.keys(d).sort();
      if (got.join(",") !== en.join(",")) drift.push(`${lang}: ${got.length} kinds, expected ${en.length}`);
    }
    expect(drift).toEqual([]);
  });

  it("keeps the placeholders of every sentence identical to English", () => {
    const tok = (x: string) => (x.match(/\{[a-zA-Z]+\}/g) ?? []).sort().join(",");
    const drift: string[] = [];
    for (const [lang, d] of Object.entries(SOLAR_SITE_FACT_DATA)) {
      for (const [kind, tpl] of Object.entries(d)) {
        const en = SOLAR_SITE_FACT_DATA.en[kind as "seasonSteep"]!;
        if (tok(tpl as string) !== tok(en)) drift.push(`${lang}.${kind}: ${tok(tpl as string)} vs ${tok(en)}`);
      }
    }
    expect(drift).toEqual([]);
  });

  it("gives every language its own wording", () => {
    const dupes: string[] = [];
    for (const kind of Object.keys(SOLAR_SITE_FACT_DATA.en)) {
      const seen = new Map<string, string>();
      for (const [lang, d] of Object.entries(SOLAR_SITE_FACT_DATA)) {
        const tpl = d[kind as "seasonSteep"];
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
      site({ elevationM: 1800, todayHours: hours({ gti: 620, dhi: 90 }), monthlyYieldKwhPerKwp: [0.8, 1.5, 3, 4.5, 6, 6.5, 6.5, 5.5, 4, 2.5, 1.2, 0.7], dailyProduction: [2, 2, 2, 2, 2, 2, 7] }),
      site({ elevationM: 8, todayHours: hours({ gti: 420, dhi: 320 }), monthlyYieldKwhPerKwp: [4.2, 4.4, 4.5, 4.3, 4.1, 3.9, 4.0, 4.2, 4.4, 4.3, 4.2, 4.1], dailyProduction: [4, 4, 4, 4, 4, 4, 4] }),
    ];
    const leaks: string[] = [];
    for (const lang of Object.keys(SOLAR_SITE_FACT_DATA)) {
      for (const s of sites) {
        const p = solarSiteParagraph(lang as "en", s, 5);
        if (p && /\{\w+\}/.test(p)) leaks.push(`${lang}: ${p.match(/\{\w+\}/)![0]}`);
      }
    }
    expect(leaks).toEqual([]);
  });
});
