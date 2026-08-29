import { describe, it, expect } from "vitest";
import {
  heatStressSiteFacts,
  heatStressSiteParagraph,
  meanDepressionK,
  type HeatStressSite,
} from "./heatstress-site-facts";
import { HEATSTRESS_SITE_FACT_DATA } from "./heatstress-site-facts-locales";
import { TRANSLATION_LANGS } from "./i18n-seo";

/** The engine writes the no-break space into the VALUE. Spelled as an escape rather than typed:
 *  the two spaces are indistinguishable in a diff. */
const NB = "\u00a0";

type Hours = HeatStressSite["hours"];

/** 24 hours from midnight on Monday 2026-06-01, day 06:00–19:59.
 *  The defaults are deliberately unremarkable on EVERY measure — depression 6 K (the silent
 *  middle), swing 8 K (between the two thresholds), a flat temperature curve so `phase` has no
 *  argmax, and a half-and-half sky. Each test perturbs one axis. */
const hours = (o: {
  temp?: (i: number) => number;
  app?: (i: number) => number;
  wet?: (i: number) => number | null;
  code?: (i: number) => number | null;
  level?: (i: number) => number;
  day?: (i: number) => boolean;
} = {}): Hours =>
  Array.from({ length: 24 }, (_, i) => ({
    time: `2026-06-01T${String(i).padStart(2, "0")}:00`,
    tempC: o.temp ? o.temp(i) : 24,
    apparentC: o.app ? o.app(i) : i >= 6 && i < 20 ? 26 : 18,
    wetBulbC: o.wet ? o.wet(i) : 18,
    isDay: o.day ? o.day(i) : i >= 6 && i < 20,
    weatherCode: o.code ? o.code(i) : i % 2 === 0 ? 1 : 3,
    level: o.level ? o.level(i) : 0,
  }));

const days = (apps: number[]) =>
  apps.map((a, i) => ({ date: `2026-06-0${i + 1}`, apparentMaxC: a }));

const site = (o: Partial<HeatStressSite> = {}): HeatStressSite => ({
  name: "Testville",
  hours: hours(),
  days: days([26, 28, 30, 27, 29]), // spread 4 K — between the two thresholds, so silent
  nowIndex: 0,
  ...o,
});

const kinds = (s: HeatStressSite) => heatStressSiteFacts("en", s).map((f) => f.kind);

describe("heat stress site facts", () => {
  it("stays silent on a site that is unremarkable on every measure", () => {
    // The baseline must be genuinely bland, or every other assertion here measures noise.
    expect(kinds(site())).toEqual([]);
  });

  // ── moisture ──────────────────────────────────────────────────────────────
  it("reads the evaporative room as the MEAN depression, never the wet-bulb peak", () => {
    // faqA2Site already owns the peak and its distance from 35 °C. This family takes the mean.
    const saturated = site({ hours: hours({ temp: () => 32, wet: () => 31, app: () => 38 }) });
    expect(kinds(saturated)).toContain("humidLoadSaturated");
    const f = heatStressSiteFacts("en", saturated).find((x) => x.kind === "humidLoadSaturated")!;
    expect(f.vars.dep).toBe(`1.0${NB}K`);

    expect(kinds(site({ hours: hours({ temp: () => 32, wet: () => 29, app: () => 38 }) }))).toContain("humidLoad");
    expect(kinds(site({ hours: hours({ temp: () => 35, wet: () => 25, app: () => 38 }) }))).toContain("dryHeat");
    expect(kinds(site({ hours: hours({ temp: () => 40, wet: () => 25, app: () => 44 }) }))).toContain("dryHeatDesert");
  });

  it("refuses the depression sentence when nobody is hot — the guard that matters most", () => {
    // A cold, damp Reykjavík in January reads a 1 K depression and would otherwise be told "the
    // air can barely take up sweat" at 3 °C. True physics, absurd on a heat-stress page.
    const coldDamp = site({ hours: hours({ temp: () => 5, wet: () => 4, app: () => 3 }) });
    expect(kinds(coldDamp)).not.toContain("humidLoadSaturated");
    expect(kinds(coldDamp)).not.toContain("humidLoad");
    // The arithmetic still works; it is the sentence that is withheld.
    expect(meanDepressionK(hours({ temp: () => 5, wet: () => 4 }))).toBeCloseTo(1, 5);
  });

  it("needs six paired hours before it averages anything", () => {
    expect(meanDepressionK(hours().slice(0, 5))).toBeNull();
    expect(meanDepressionK(hours({ wet: () => null }))).toBeNull();
  });

  // ── night ─────────────────────────────────────────────────────────────────
  it("reads a tropical night from the stressed hours, not from the swing", () => {
    // The nightly unloading window is missing — the shape that carries heat mortality.
    const tropical = site({ hours: hours({ app: (i) => (i >= 6 && i < 20 ? 34 : 30), level: (i) => (i >= 6 && i < 20 ? 2 : 1) }) });
    expect(kinds(tropical)).toContain("nightHolds");
    // No level name and no hour count: that pair belongs to faqA3Site.
    const f = heatStressSiteFacts("en", tropical).find((x) => x.kind === "nightHolds")!;
    expect(Object.keys(f.vars).sort()).toEqual(["city", "swing"]);
  });

  it("reads a wide swing as the night giving the load back, and names the coolest hour", () => {
    const s = site({ hours: hours({ app: (i) => (i === 3 ? 16 : i >= 6 && i < 20 ? 34 : 20) }) });
    const f = heatStressSiteFacts("en", s).find((x) => x.kind === "nightReleases")!;
    expect(f).toBeTruthy();
    expect(f.vars.swing).toBe(`18.0${NB}K`);
    expect(f.vars.hour).toMatch(/\d/);
  });

  it("stays silent about the night inside the polar circles", () => {
    // No isDay split: everything is day or everything is night, and the sentence would be false.
    expect(kinds(site({ hours: hours({ day: () => true }) }))).not.toContain("nightHolds");
    expect(kinds(site({ hours: hours({ day: () => false }) }))).not.toContain("nightReleases");
  });

  // ── phase ─────────────────────────────────────────────────────────────────
  it("reads which peak comes first, and carries only the clock times", () => {
    const leads = site({ hours: hours({ temp: (i) => (i === 15 ? 30 : 20), wet: (i) => (i === 9 ? 18 : 15) }) });
    const f = heatStressSiteFacts("en", leads).find((x) => x.kind === "moistureLeads")!;
    expect(f).toBeTruthy();
    expect(f.vars.lag).toBe("6");
    expect(f.vars.hotHour).toMatch(/\d/);
    expect(f.vars.mugHour).toMatch(/\d/);

    const trails = site({ hours: hours({ temp: (i) => (i === 9 ? 30 : 20), wet: (i) => (i === 15 ? 18 : 15) }) });
    expect(kinds(trails)).toContain("moistureTrails");
  });

  it("will not read a phase offset out of a flat curve", () => {
    // The argmax of a flat series picks noise. Both amplitude gates are separate on purpose.
    expect(kinds(site({ hours: hours({ temp: () => 24, wet: (i) => (i === 9 ? 18 : 15) }) }))).not.toContain("moistureLeads");
    expect(kinds(site({ hours: hours({ temp: (i) => (i === 15 ? 30 : 20), wet: () => 15 }) }))).not.toContain("moistureLeads");
    // Under three hours the offset is inside the models' own timing error.
    expect(kinds(site({ hours: hours({ temp: (i) => (i === 15 ? 30 : 20), wet: (i) => (i === 13 ? 18 : 15) }) }))).not.toContain("moistureLeads");
  });

  // ── outlook ───────────────────────────────────────────────────────────────
  it("names the hottest day ahead, but never one that is today", () => {
    const ahead = site({ days: days([26, 28, 36, 27, 29]) });
    const f = heatStressSiteFacts("en", ahead).find((x) => x.kind === "peakDayAhead")!;
    expect(f.vars.spread).toBe(`10.0${NB}K`);
    expect(f.vars.weekday).toBe(new Intl.DateTimeFormat("en", { weekday: "long", timeZone: "UTC" }).format(new Date("2026-06-03T12:00:00Z")));
    // A peak that falls today is already in the hero line as peakApparentC.
    expect(kinds(site({ days: days([36, 28, 30, 27, 29]) }))).not.toContain("peakDayAhead");
  });

  it("calls indistinguishable days indistinguishable", () => {
    expect(kinds(site({ days: days([28, 28.5, 29, 28.2, 28.8]) }))).toContain("flatSpell");
    // hasHeatStressData only guarantees three days, never five.
    expect(kinds(site({ days: days([28, 28.5]) }))).not.toContain("flatSpell");
  });

  // ── sky ───────────────────────────────────────────────────────────────────
  it("reads the radiative load and carries a localized condition word", () => {
    const clear = site({ hours: hours({ code: () => 0 }) });
    const f = heatStressSiteFacts("en", clear).find((x) => x.kind === "clearLoad")!;
    expect(f.vars.share).toMatch(/100/);
    // In-sentence form: lower case, because it lands mid-sentence in every Latin script.
    expect(f.vars.cond).toBe(f.vars.cond.toLowerCase());
    expect(f.vars.cond.length).toBeGreaterThan(2);
    expect(kinds(site({ hours: hours({ code: () => 3 }) }))).toContain("cloudShield");
    // A genuinely mixed sky has nothing to say.
    expect(kinds(site({ hours: hours({ code: (i) => (i % 2 === 0 ? 0 : 3) }) }))).not.toContain("clearLoad");
  });

  it("uses the two-letter language code for the condition word, not the BCP47 tag", () => {
    // CONDITIONS is keyed by "de", not "de-DE" — a tag falls back to English labels inside an
    // otherwise localized paragraph, and no gate would ever notice.
    const clear = site({ hours: hours({ code: () => 0 }) });
    const de = heatStressSiteFacts("de", clear).find((x) => x.kind === "clearLoad")!;
    const en = heatStressSiteFacts("en", clear).find((x) => x.kind === "clearLoad")!;
    expect(de.vars.cond).not.toBe(en.vars.cond);
  });

  // ── the window ────────────────────────────────────────────────────────────
  it("reads the window from nowIndex, like the chart does", () => {
    const long = [...hours({ temp: () => 5, wet: () => 4, app: () => 3 }), ...hours({ temp: () => 32, wet: () => 31, app: () => 38 })];
    // Starting at hour 24 the window is the hot half, and the depression sentence appears.
    expect(kinds(site({ hours: long, nowIndex: 24 }))).toContain("humidLoadSaturated");
    expect(kinds(site({ hours: long, nowIndex: 0 }))).not.toContain("humidLoadSaturated");
  });

  // ── the paragraph ─────────────────────────────────────────────────────────
  it("never puts two facts of one family in a paragraph", () => {
    const loud = site({
      hours: hours({ temp: (i) => (i === 15 ? 42 : 34), wet: (i) => (i === 9 ? 22 : 19), app: (i) => (i === 3 ? 16 : i >= 6 && i < 20 ? 44 : 20), code: () => 0 }),
      days: days([26, 28, 40, 27, 29]),
    });
    const p = heatStressSiteParagraph("en", loud, 5)!;
    expect(p).toBeTruthy();
    expect((p.match(/wet bulb/g) ?? []).length).toBeLessThanOrEqual(2); // moisture + phase may both speak
    expect((p.match(/apparent temperature/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/forecast days/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/daylight hours are/g) ?? []).length).toBeLessThanOrEqual(1);
  });

  it("is stable for a site and different between sites", () => {
    const a = site({ name: "Alpha", hours: hours({ temp: () => 40, wet: () => 25, app: () => 44 }) });
    const b = site({ name: "Beta", hours: hours({ temp: () => 32, wet: () => 31, app: () => 38 }), days: days([28, 28.5, 29, 28.2, 28.8]) });
    expect(heatStressSiteParagraph("en", a)).toBe(heatStressSiteParagraph("en", a));
    expect(heatStressSiteParagraph("en", a)).not.toBe(heatStressSiteParagraph("en", b));
  });

  it("never repeats a value the page already prints", () => {
    // Level name, apparent now, peak apparent, air temperature, the wet-bulb VALUE, humidity,
    // wind, the five daily maxima, the advice paragraph — all on the page already. And the two
    // FAQ pairs: the wet-bulb peak with its distance from 35 °C, a level name with an hour count.
    for (const dict of Object.values(HEATSTRESS_SITE_FACT_DATA)) {
      for (const tpl of Object.values(dict)) {
        expect(tpl).not.toMatch(/\{(level|apparent|peak|temp|humidity|wind|wetBulb|hours)\}/);
        expect(tpl).not.toMatch(/\b35\s*°C/);
      }
    }
  });

  it("stays silent in a language that has no copy", () => {
    expect(heatStressSiteParagraph("xx" as "en", site({ hours: hours({ temp: () => 40, wet: () => 25, app: () => 44 }) }))).toBeNull();
  });

  it("ships the paragraph in every SEO language", () => {
    const missing = ["en", ...TRANSLATION_LANGS].filter((l) => !HEATSTRESS_SITE_FACT_DATA[l]);
    expect(missing).toEqual([]);
  });

  it("ships the same kinds in every language it has", () => {
    const en = Object.keys(HEATSTRESS_SITE_FACT_DATA.en).sort();
    const drift: string[] = [];
    for (const [lang, d] of Object.entries(HEATSTRESS_SITE_FACT_DATA)) {
      const got = Object.keys(d).sort();
      if (got.join(",") !== en.join(",")) drift.push(`${lang}: ${got.length} kinds, expected ${en.length}`);
    }
    expect(drift).toEqual([]);
  });

  it("keeps the placeholders of every sentence identical to English", () => {
    const tok = (x: string) => (x.match(/\{[a-zA-Z]+\}/g) ?? []).sort().join(",");
    const drift: string[] = [];
    for (const [lang, d] of Object.entries(HEATSTRESS_SITE_FACT_DATA)) {
      for (const [kind, tpl] of Object.entries(d)) {
        const en = HEATSTRESS_SITE_FACT_DATA.en[kind as "flatSpell"]!;
        if (tok(tpl as string) !== tok(en)) drift.push(`${lang}.${kind}: ${tok(tpl as string)} vs ${tok(en)}`);
      }
    }
    expect(drift).toEqual([]);
  });

  it("gives every language its own wording", () => {
    const dupes: string[] = [];
    for (const kind of Object.keys(HEATSTRESS_SITE_FACT_DATA.en)) {
      const seen = new Map<string, string>();
      for (const [lang, d] of Object.entries(HEATSTRESS_SITE_FACT_DATA)) {
        const tpl = d[kind as "flatSpell"];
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
      site({ hours: hours({ temp: (i) => (i === 15 ? 42 : 34), wet: (i) => (i === 9 ? 22 : 19), app: (i) => (i === 3 ? 16 : i >= 6 && i < 20 ? 44 : 20), code: () => 0 }), days: days([26, 28, 40, 27, 29]) }),
      site({ hours: hours({ temp: () => 32, wet: () => 31, app: () => 34, level: (i) => (i >= 6 && i < 20 ? 2 : 1), code: () => 3 }), days: days([28, 28.5, 29, 28.2, 28.8]) }),
    ];
    const leaks: string[] = [];
    for (const lang of Object.keys(HEATSTRESS_SITE_FACT_DATA)) {
      for (const s of sites) {
        const p = heatStressSiteParagraph(lang as "en", s, 5);
        if (p && /\{\w+\}/.test(p)) leaks.push(`${lang}: ${p.match(/\{\w+\}/)![0]}`);
      }
    }
    expect(leaks).toEqual([]);
  });
});
