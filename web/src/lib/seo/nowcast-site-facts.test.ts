import { describe, it, expect } from "vitest";
import {
  cloudBaseM,
  dewPointC,
  nowcastSiteFacts,
  nowcastSiteParagraph,
  wetBulbC,
  wetRuns,
  type NowcastSite,
} from "./nowcast-site-facts";
import { NOWCAST_SITE_FACT_DATA } from "./nowcast-site-facts-locales";
import { TRANSLATION_LANGS } from "./i18n-seo";

/** The engine writes the no-break space into the VALUE. Spelled as an escape rather than typed:
 *  the two spaces are indistinguishable in a diff. */
const NB = "\u00a0";

const steps = (mm: number[]) => mm.map((m) => ({ precipMm: m }));
const hours = (prob: number[] | number, precip = 0.2) =>
  Array.from({ length: 12 }, (_, i) => ({
    time: `2026-06-01T${String(i).padStart(2, "0")}:00`,
    probabilityPct: Array.isArray(prob) ? prob[i] : prob,
    precipMm: precip,
  }));

/** Unremarkable on every measure: spread 5.4 K (the silent middle), no wet steps, a flat 45 %
 *  probability curve. Each test perturbs one axis. */
const site = (o: Partial<NowcastSite> = {}): NowcastSite => ({
  name: "Testville",
  current: { tempC: 15, humidity: 70 },
  steps: steps([0, 0, 0, 0, 0, 0, 0, 0]),
  stepMinutes: 15,
  degraded: false,
  hours: hours(45),
  ...o,
});

const kinds = (s: NowcastSite) => nowcastSiteFacts("en", s).map((f) => f.kind);

describe("nowcast site facts", () => {
  it("stays silent on a site that is unremarkable on every measure", () => {
    expect(kinds(site())).toEqual([]);
  });

  // ── the derivations, which are what the tiles do NOT show ─────────────────
  it("derives dew point, cloud base and wet bulb rather than repeating the two tiles", () => {
    expect(dewPointC(20, 50)).toBeCloseTo(9.3, 1);
    // Espy: 125 m per kelvin of spread. 8 K is the ~1000 m edge the dry-column threshold sits on.
    expect(cloudBaseM(8)).toBe(1000);
    // Stull's own worked example: 20 °C at 50 % RH gives a wet bulb of 13.7 °C.
    expect(wetBulbC(20, 50)).toBeCloseTo(13.7, 1);
  });

  // ── column ────────────────────────────────────────────────────────────────
  it("reads a deep dry sub-cloud layer, and names the base band as a WORD", () => {
    const dry = site({ current: { tempC: 30, humidity: 25 } });
    const f = nowcastSiteFacts("en", dry).find((x) => x.kind === "dryColumn")!;
    expect(f).toBeTruthy();
    expect(f.vars.spread).toMatch(new RegExp(`^2[0-9]\\.[0-9]${NB}K$`));
    expect(f.vars.base).toMatch(new RegExp(`${NB}m$`));
    // The word is the half of the variation the duplication measure can actually see: this family
    // fires on ~85 % of pages, so a purely numeric sentence would BE the new boilerplate.
    expect(f.vars.baseBand).toBe("high");
  });

  it("reads a saturated column, and then withholds the phase sentence", () => {
    // Both families read temperature and humidity. Without the guard, two sentences out of one
    // source would sit in the same paragraph.
    const wet = site({ current: { tempC: 10, humidity: 97 } });
    expect(kinds(wet)).toContain("saturatedColumn");
    expect(kinds(wet)).not.toContain("nearFreezing");
    expect(nowcastSiteFacts("en", wet).find((x) => x.kind === "saturatedColumn")!.vars.baseBand).toBe("almost on the ground");
  });

  it("says nothing about the column when the readings are out of range", () => {
    expect(kinds(site({ current: { tempC: 30, humidity: 100 } }))).toEqual([]);
    expect(kinds(site({ current: { tempC: null, humidity: 25 } }))).toEqual([]);
  });

  // ── cadence ───────────────────────────────────────────────────────────────
  it("tells cells from a band, at the threshold the status tile itself uses", () => {
    const bursts = site({ steps: steps([1, 1, 0, 0, 0, 1, 1, 0]) });
    const f = nowcastSiteFacts("en", bursts).find((x) => x.kind === "showerBursts")!;
    expect(f.vars.runs).toBe("2");
    expect(f.vars.wetMinutes).toBe("60");
    expect(f.vars.gapMinutes).toBe("45");
    expect(kinds(site({ steps: steps([1, 1, 1, 1, 0, 0, 0, 0]) }))).toContain("oneSpell");
    // A single short block is still a cell, not a front.
    expect(kinds(site({ steps: steps([1, 1, 0, 0, 0, 0, 0, 0]) }))).not.toContain("oneSpell");
  });

  it("counts only gaps BETWEEN wet blocks, never a dry tail", () => {
    expect(wetRuns(steps([1, 1, 0, 0, 0, 0, 0, 0]), 15).gapSteps).toBe(0);
    expect(wetRuns(steps([1, 0, 0, 1, 0, 0, 0, 0]), 15).gapSteps).toBe(2);
  });

  it("goes quiet on the hourly fallback without ever saying so", () => {
    // Counting blocks in 60-minute steps is not showeriness. But the SENTENCE may not mention the
    // fine series either — that belongs to faqA3Fine.
    expect(kinds(site({ steps: steps([1, 1, 0, 0, 0, 1, 1, 0]), degraded: true }))).not.toContain("showerBursts");
    for (const dict of Object.values(NOWCAST_SITE_FACT_DATA)) {
      for (const tpl of Object.values(dict)) {
        if (typeof tpl !== "string") continue;
        expect(tpl).not.toMatch(/\{(stepMinutes|degraded)\}/);
      }
    }
  });

  // ── yield ─────────────────────────────────────────────────────────────────
  it("divides probability into amount, which neither bar chart shows", () => {
    const lottery = site({ hours: hours(20, 1.0) });
    const f = nowcastSiteFacts("en", lottery).find((x) => x.kind === "lowOddsHighYield")!;
    expect(f).toBeTruthy();
    expect(f.vars.conditional).toMatch(new RegExp(`${NB}mm$`));
    expect(f.vars.pBand).toBe("not especially likely");
    expect(kinds(site({ hours: hours(80, 0.05) }))).toContain("highOddsLowYield");
  });

  it("needs five paired hours before it divides anything", () => {
    expect(kinds(site({ hours: hours(20, 1.0).slice(0, 4) }))).not.toContain("lowOddsHighYield");
  });

  // ── arc ───────────────────────────────────────────────────────────────────
  it("reads the direction of the window and the day part of its peak", () => {
    const rising = site({ hours: hours([10, 10, 10, 10, 10, 10, 60, 60, 60, 60, 60, 90]) });
    const f = nowcastSiteFacts("en", rising).find((x) => x.kind === "risingRisk")!;
    expect(f).toBeTruthy();
    expect(f.vars.delta).toBe("55");
    // Peak at index 11 → local hour 11 → "around midday". Read out of the STRING: a Date would
    // apply the server's zone and move the band.
    expect(f.vars.band).toBe("around midday");
    expect(f.vars.leadHours).toBe("11");
    expect(kinds(site({ hours: hours([90, 60, 60, 60, 60, 60, 10, 10, 10, 10, 10, 10]) }))).toContain("clearingRisk");
  });

  it("will not claim an arc out of noise or out of a flat zero curve", () => {
    // Under 18 points the two halves differ by less than the ensemble spread itself.
    expect(kinds(site({ hours: hours([40, 40, 40, 40, 40, 40, 50, 50, 50, 50, 50, 50]) }))).not.toContain("risingRisk");
    // A curve that never reaches 20 % has no arc worth describing.
    expect(kinds(site({ hours: hours([0, 0, 0, 0, 0, 0, 19, 19, 19, 19, 19, 19]) }))).not.toContain("risingRisk");
  });

  // ── phase ─────────────────────────────────────────────────────────────────
  it("puts the rain/snow line on the wet bulb, not on the tile temperature", () => {
    expect(kinds(site({ current: { tempC: 1, humidity: 80 } }))).toContain("nearFreezing");
    expect(kinds(site({ current: { tempC: 30, humidity: 75 } }))).toContain("warmRain");
  });

  // ── the paragraph ─────────────────────────────────────────────────────────
  it("never puts two facts of one family in a paragraph", () => {
    const loud = site({
      current: { tempC: 30, humidity: 25 },
      steps: steps([1, 1, 0, 0, 0, 1, 1, 0]),
      hours: hours([10, 10, 10, 10, 10, 10, 60, 60, 60, 60, 60, 90], 1.0),
    });
    const p = nowcastSiteParagraph("en", loud, 5)!;
    expect(p).toBeTruthy();
    expect((p.match(/dew point/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/wet spells|unbroken spell/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/probability/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/the peak/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/wet-bulb temperature/g) ?? []).length).toBeLessThanOrEqual(1);
  });

  it("is stable for a site and different between sites", () => {
    const a = site({ name: "Alpha", current: { tempC: 30, humidity: 25 } });
    const b = site({ name: "Beta", current: { tempC: 10, humidity: 97 } });
    expect(nowcastSiteParagraph("en", a)).toBe(nowcastSiteParagraph("en", a));
    expect(nowcastSiteParagraph("en", a)).not.toBe(nowcastSiteParagraph("en", b));
  });

  it("never repeats a value the page already prints", () => {
    // Current rate, peak rate, temperature, humidity, minutes to start and stop (twice each), the
    // millimetres of any step, the probability of any hour, the intensity and phase words.
    for (const dict of Object.values(NOWCAST_SITE_FACT_DATA)) {
      for (const [key, tpl] of Object.entries(dict)) {
        if (typeof tpl !== "string") continue;
        expect(tpl, key).not.toMatch(/\{(rate|peakRate|temp|humidity|startsIn|stopsIn|intensity|phase)\}/);
      }
    }
  });

  it("stays silent in a language that has no copy", () => {
    expect(nowcastSiteParagraph("xx" as "en", site({ current: { tempC: 30, humidity: 25 } }))).toBeNull();
  });

  it("ships the paragraph in every SEO language", () => {
    const missing = ["en", ...TRANSLATION_LANGS].filter((l) => !NOWCAST_SITE_FACT_DATA[l]);
    expect(missing).toEqual([]);
  });

  it("ships the same kinds and the same word arrays in every language", () => {
    const en = Object.keys(NOWCAST_SITE_FACT_DATA.en).sort();
    const drift: string[] = [];
    for (const [lang, d] of Object.entries(NOWCAST_SITE_FACT_DATA)) {
      const got = Object.keys(d).sort();
      if (got.join(",") !== en.join(",")) drift.push(`${lang}: ${got.length} keys, expected ${en.length}`);
      for (const name of ["baseBand", "pBand", "band"] as const) {
        const words = d[name];
        const expected = NOWCAST_SITE_FACT_DATA.en[name].length;
        if (!Array.isArray(words) || words.length !== expected) drift.push(`${lang}.${name}: ${words?.length} words, expected ${expected}`);
        // Two identical entries collapse two classes into one and silently halve the variation.
        else if (new Set(words).size !== words.length) drift.push(`${lang}.${name}: duplicate words`);
      }
    }
    expect(drift).toEqual([]);
  });

  it("keeps the placeholders of every sentence identical to English", () => {
    const tok = (x: string) => (x.match(/\{[a-zA-Z]+\}/g) ?? []).sort().join(",");
    const drift: string[] = [];
    for (const [lang, d] of Object.entries(NOWCAST_SITE_FACT_DATA)) {
      for (const [kind, tpl] of Object.entries(d)) {
        if (typeof tpl !== "string") continue;
        const en = NOWCAST_SITE_FACT_DATA.en[kind as "dryColumn"]!;
        if (tok(tpl) !== tok(en)) drift.push(`${lang}.${kind}: ${tok(tpl)} vs ${tok(en)}`);
      }
    }
    expect(drift).toEqual([]);
  });

  it("gives every language its own wording", () => {
    const dupes: string[] = [];
    for (const kind of Object.keys(NOWCAST_SITE_FACT_DATA.en)) {
      const seen = new Map<string, string>();
      for (const [lang, d] of Object.entries(NOWCAST_SITE_FACT_DATA)) {
        const tpl = d[kind as "dryColumn"];
        if (typeof tpl !== "string") continue;
        const prev = seen.get(tpl);
        if (prev) dupes.push(`${kind}: ${prev} and ${lang} ship the same sentence`);
        else seen.set(tpl, lang);
      }
    }
    expect(dupes).toEqual([]);
  });

  it("fills every placeholder in every language it ships", () => {
    const sites = [
      site({ current: { tempC: 30, humidity: 25 }, steps: steps([1, 1, 0, 0, 0, 1, 1, 0]), hours: hours([10, 10, 10, 10, 10, 10, 60, 60, 60, 60, 60, 90], 1.0) }),
      site({ current: { tempC: 1, humidity: 80 }, steps: steps([1, 1, 1, 1, 0, 0, 0, 0]), hours: hours([90, 60, 60, 60, 60, 60, 10, 10, 10, 10, 10, 10], 0.05) }),
      site({ current: { tempC: 30, humidity: 75 } }),
    ];
    const leaks: string[] = [];
    for (const lang of Object.keys(NOWCAST_SITE_FACT_DATA)) {
      for (const s of sites) {
        const p = nowcastSiteParagraph(lang as "en", s, 5);
        if (p && /\{\w+\}/.test(p)) leaks.push(`${lang}: ${p.match(/\{\w+\}/)![0]}`);
      }
    }
    expect(leaks).toEqual([]);
  });
});
