import { describe, it, expect } from "vitest";
import { EN_DICT, CLIMATE_CHANGE_DICT, getClimateDict, hasClimateLocale, fmt, type ClimateChangeDict } from "./climate-change-i18n";
import { buildContent } from "./climate-change-content";
import { buildProjection, computePeriodStats, CLIMATE_MODELS, type DailySeries } from "@/lib/climate-change-projection";
import type { City } from "@/lib/world-cities";
import type { SubSeg } from "./climate-change";

/* ---- a realistic synthetic projection (no network) ---- */
function series(y0: number, y1: number, base: number, warm: number, off: number, seed: number): DailySeries {
  let s = seed;
  const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  const dates: string[] = [], mean: number[] = [], max: number[] = [], min: number[] = [], precip: number[] = [];
  for (let y = y0; y <= y1; y++) for (let m = 0; m < 12; m++) {
    const dim = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    for (let d = 1; d <= dim; d++) {
      const doy = (Date.UTC(y, m, d) - Date.UTC(y, 0, 1)) / 86400000;
      const t = base + off + warm - Math.cos((doy / 365) * 2 * Math.PI) * 9 + (rnd() - 0.5) * 6;
      dates.push(`${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
      mean.push(+t.toFixed(1)); max.push(+(t + 5).toFixed(1)); min.push(+(t - 5).toFixed(1));
      precip.push(rnd() < 0.35 ? +(rnd() * 22).toFixed(1) : 0);
    }
  }
  return { dates, mean, max, min, precip };
}
const proj = buildProjection(52.5, 13.4, [-1, 0.4, 1.2].map((off, i) => ({
  model: CLIMATE_MODELS[i],
  baseline: computePeriodStats(series(1991, 2010, 10, 0, off, 7 + i)),
  future: computePeriodStats(series(2031, 2050, 10, 2, off, 71 + i)),
})))!;
const city = { name: "Testville", countryCode: "DE", lat: 52.5, lon: 13.4, pop: 100000 } as unknown as City;
const SEGS: SubSeg[] = ["future", "temperature-change", "heat-risk", "rainfall-change"];

/** URL segment -> the dictionary section that carries its context pool. */
const SEG_KEY: Record<SubSeg, "future" | "temperature" | "heatRisk" | "rainfall"> = {
  future: "future",
  "temperature-change": "temperature",
  "heat-risk": "heatRisk",
  "rainfall-change": "rainfall",
};

const tokens = (s: string): string[] => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const hasLeftoverToken = (s: string): boolean => /\{[a-zA-Z]\w*\}/.test(s);

describe("buildContent — no placeholder survives (EN)", () => {
  it("fills every token in H1, lead and FAQ for all four pages", () => {
    expect(proj).toBeTruthy();
    for (const seg of SEGS) {
      const c = buildContent(seg, city, "Germany", proj, EN_DICT, "en");
      const blob = [c.h1, c.lead, c.context, ...c.faqs.flatMap((f) => [f.q, f.a])].join(" ⋄ ");
      expect(hasLeftoverToken(blob), `${seg}: leftover {token} in "${blob}"`).toBe(false);
      expect(c.h1.length).toBeGreaterThan(3);
      expect(c.faqs.length).toBe(4);
      // The context paragraph is the per-city uniqueness signal on these pages — it must be real
      // prose, not an empty slot, on every sub-page.
      expect(c.context.length, `${seg}: empty context paragraph`).toBeGreaterThan(80);
    }
  });
});

describe("shared component templates fill cleanly (EN)", () => {
  it("methodology / explore / footer / model-range interpolate with no leftover", () => {
    const strs = [
      fmt(EN_DICT.method.body, { models: 3 }),
      fmt(EN_DICT.explore.title, { city: "X" }),
      fmt(EN_DICT.footer.sources, { models: 3 }),
      fmt(EN_DICT.footer.computed, { when: "1 Jan 2050" }),
      fmt(EN_DICT.future.modelRangeLine, { low: "+2", high: "+3", pct: 100, models: 3, category: "strong" }),
      fmt(EN_DICT.future.trajectoryNote, { city: "X", baseline: "10.0", future: "12.0", delta: "+2.0" }),
      fmt(EN_DICT.ui.stripesCaption, { baseline: "1991–2020" }),
      fmt(EN_DICT.metrics.seasonTotal, { months: "Jun–Aug" }),
      fmt(EN_DICT.ui.agree, { pct: 80 }),
      fmt(EN_DICT.ui.modelsRange, { low: "+1 d", high: "+9 d" }),
    ];
    for (const s of strs) expect(hasLeftoverToken(s), `leftover in "${s}"`).toBe(false);
  });
});

/** Recursively assert `lang` has EXACTLY the same shape as EN and the SAME {token} set on
 *  every string — the guard that a native translation never drops, renames or invents a
 *  placeholder (which would leak a raw {token} or a wrong number into the page). */
function assertSameShape(en: unknown, tr: unknown, path: string, lang: string): void {
  if (typeof en === "string") {
    expect(typeof tr, `${lang}:${path} should be a string`).toBe("string");
    expect(tokens(tr as string), `${lang}:${path} token set must match EN`).toEqual(tokens(en));
  } else if (Array.isArray(en)) {
    expect(Array.isArray(tr), `${lang}:${path} should be an array`).toBe(true);
    expect((tr as unknown[]).length, `${lang}:${path} length must match EN`).toBe(en.length);
    en.forEach((e, i) => assertSameShape(e, (tr as unknown[])[i], `${path}[${i}]`, lang));
  } else if (en && typeof en === "object") {
    for (const k of Object.keys(en as object)) {
      expect(tr, `${lang}:${path}.${k} missing`).toBeTruthy();
      assertSameShape((en as Record<string, unknown>)[k], (tr as Record<string, unknown>)?.[k], `${path}.${k}`, lang);
    }
  }
}

describe("translation dictionaries stay structurally identical to EN", () => {
  const langs = Object.keys(CLIMATE_CHANGE_DICT) as Array<keyof typeof CLIMATE_CHANGE_DICT>;
  it(`covers ${langs.length} translated language(s)`, () => {
    // Always green when no translations yet; becomes the real guard as languages land.
    for (const lang of langs) assertSameShape(EN_DICT, CLIMATE_CHANGE_DICT[lang] as ClimateChangeDict, "dict", lang);
    expect(true).toBe(true);
  });

  it("getClimateDict falls back to English for an untranslated language", () => {
    expect(getClimateDict("en")).toBe(EN_DICT);
    expect(hasClimateLocale("en")).toBe(false); // en is the source, not a CLIMATE_CHANGE_DICT entry
    const zz = getClimateDict("zz");
    expect(zz).toBe(EN_DICT);
  });
});

describe("climate sub-pages carry per-city context prose", () => {
  // These four sub-pages were the most duplicated content views on the site (sibling similarity
  // 0.81-0.85, measured live 21.08.2026): ~500 text units per page of which only 40-50 differed,
  // and those only by an interpolated number. The context paragraph is the fix — two variants per
  // sub-page and language, selected from the city name, each stating facts the lead does not.
  const cityOf = (name: string, cc = "DE") =>
    ({ name, countryCode: cc, lat: 52.5, lon: 13.4, pop: 100000 }) as unknown as City;

  it("uses every context variant across a realistic set of cities", () => {
    for (const seg of SEGS) {
      // Count from the DICTIONARY, like the sweep below it: the pool grew from 4 to 8, and a
      // literal 4 here asserts the wrong thing the moment it changes.
      const want = EN_DICT[SEG_KEY[seg]].context.length;
      const seen = new Set<string>();
      for (let i = 0; i < 400; i++) {
        const c = buildContent(seg, cityOf(`City${i}`), "Germany", proj, EN_DICT, "en");
        // Strip the interpolated values so what is compared is the VARIANT, not the numbers.
        seen.add(c.context.replace(/[\d.,+−%°]+/g, "#").replace(/City\d+/g, "§"));
      }
      expect(seen.size, `${seg}: not every context variant is reachable`).toBe(want);
    }
  });

  it("keeps the variant stable for a given city", () => {
    for (const seg of SEGS) {
      const a = buildContent(seg, cityOf("Bremen"), "Germany", proj, EN_DICT, "en").context;
      const b = buildContent(seg, cityOf("Bremen"), "Germany", proj, EN_DICT, "en").context;
      expect(a).toBe(b);
    }
  });

  it("never repeats the lead verbatim", () => {
    for (const seg of SEGS) {
      const c = buildContent(seg, cityOf("Bremen"), "Germany", proj, EN_DICT, "en");
      expect(c.context).not.toBe(c.lead);
    }
  });
});

describe("the methodology text lives once, not on every city page", () => {
  // The 113-word method block used to be rendered verbatim on every /climate/<city>/<sub> page
  // in every language — ~7.9k pages of identical prose, the single largest block of duplicate
  // text on the site (measured: removing it drops sibling similarity 0.784 -> 0.747). It now
  // sits once on the /climate hub; the sub-pages carry `summary` plus a link. These guards keep
  // a future translation batch from quietly re-inflating the summary back into a second body.
  const entries: Array<[string, ClimateChangeDict]> = [
    ["en", EN_DICT],
    ...(Object.entries(CLIMATE_CHANGE_DICT) as Array<[string, ClimateChangeDict]>),
  ];

  it("every language's summary is a fraction of the full body", () => {
    for (const [lang, d] of entries) {
      expect(d.method.summary.length, lang).toBeLessThan(d.method.body.length * 0.5);
      expect(d.method.summary.length, lang).toBeGreaterThan(60);
    }
  });

  it("every summary keeps the framing the page would otherwise lose", () => {
    for (const [lang, d] of entries) {
      // The ensemble size, the future period and the WMO baseline are the E-E-A-T claims; a
      // summary that drops one of them is a worse page, not a shorter one.
      expect(d.method.summary, lang).toContain("{models}");
      expect(d.method.summary, lang).toContain("2031");
      expect(d.method.summary, lang).toContain("1991");
    }
  });

  it("readMore is a link label, not a sentence", () => {
    for (const [lang, d] of entries) {
      expect(d.method.readMore.trim().length, lang).toBeGreaterThan(2);
      expect(d.method.readMore.length, lang).toBeLessThan(45);
      expect(d.method.readMore, lang).not.toMatch(/[.!?]$/);
    }
  });
});

describe("every translated context variant interpolates cleanly", () => {
  // 264 hand-authored strings landed here across 33 languages; a single mistyped token
  // ({precipbase} for {precipBase}) would ship a literal brace to a crawler on ~7.9k pages.
  // Rendering every variant of every language against a synthetic projection catches that.
  const city = { name: "Testville", countryCode: "DE", lat: 52.5, lon: 13.4, pop: 100000 } as unknown as City;

  it("fills every token in all four variants of all four sub-pages", () => {
    for (const [lang, dict] of Object.entries(CLIMATE_CHANGE_DICT) as Array<[string, ClimateChangeDict]>) {
      for (const seg of SEGS) {
        // buildContent picks ONE variant per city, so vary the name until all of them are seen.
        // The count comes from the DICTIONARY, not a literal: the pool grew from 4 to 8 and a
        // hard-coded 4 stopped the sweep as soon as it had seen half, leaving the other half
        // never token-checked while the test still reported green.
        const want = dict[SEG_KEY[seg]].context.length;
        const seen = new Set<string>();
        for (let i = 0; i < 400 && seen.size < want; i++) {
          const c = buildContent(seg, { ...city, name: `City${i}` } as City, "Germany", proj, dict, lang);
          expect(hasLeftoverToken(c.context), `${lang}/${seg}: leftover {token} in "${c.context}"`).toBe(false);
          // zh/ja pack a whole paragraph into ~58 characters, so this floor only catches an
          // empty or one-clause slot — it is not a word-count check.
          expect(c.context.length, `${lang}/${seg}: empty context paragraph`).toBeGreaterThan(40);
          seen.add(c.context.replace(/[\d.,+−%°]+/g, "#").replace(/City\d+/g, "§"));
        }
        expect(seen.size, `${lang}/${seg}: not every context variant is reachable`).toBe(want);
      }
    }
  });
});

describe("the chart captions name the city they sit under", () => {
  // These four were the last fully generic paragraphs on the climate sub-pages: the same
  // sentences under every city's chart in every language. They now interpolate the values the
  // chart above them actually shows, which is why the var sets below mirror render.tsx exactly —
  // a caption that names {shiftSeason} but is rendered without it would print an empty gap.
  const VARS: Record<string, Record<string, string | number>> = {
    "future.trajectoryNote": { city: "Testville", baseline: "10.0", future: "12.0", delta: "+2.0" },
    "heatRisk.agreeBody": { models: 7, city: "Testville", low: "+4", high: "+31", hotDelta: "+18" },
    "rainfall.seasonShiftNote": { city: "Testville", shiftSeason: "Jun–Aug", shiftPct: "+7 %", annPct: "+2 %" },
    "rainfall.totalVsIntensityNote": { city: "Testville", base: "620", fut: "640", rxDelta: "+4.1" },
  };
  const pick = (d: ClimateChangeDict, path: string): string => {
    const [section, key] = path.split(".");
    return (d as unknown as Record<string, Record<string, string>>)[section][key];
  };

  it("fills cleanly and mentions the city in every language", () => {
    const entries: Array<[string, ClimateChangeDict]> = [
      ["en", EN_DICT],
      ...(Object.entries(CLIMATE_CHANGE_DICT) as Array<[string, ClimateChangeDict]>),
    ];
    for (const [lang, d] of entries) {
      for (const [path, vars] of Object.entries(VARS)) {
        const raw = pick(d, path);
        expect(raw, `${lang}/${path}: caption is not place-aware`).toContain("{city}");
        const out = fmt(raw, vars);
        expect(hasLeftoverToken(out), `${lang}/${path}: leftover {token} in "${out}"`).toBe(false);
        expect(out).toContain("Testville");
      }
    }
  });
});
