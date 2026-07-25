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

const tokens = (s: string): string[] => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const hasLeftoverToken = (s: string): boolean => /\{[a-zA-Z]\w*\}/.test(s);

describe("buildContent — no placeholder survives (EN)", () => {
  it("fills every token in H1, lead and FAQ for all four pages", () => {
    expect(proj).toBeTruthy();
    for (const seg of SEGS) {
      const c = buildContent(seg, city, "Germany", proj, EN_DICT, "en");
      const blob = [c.h1, c.lead, ...c.faqs.flatMap((f) => [f.q, f.a])].join(" ⋄ ");
      expect(hasLeftoverToken(blob), `${seg}: leftover {token} in "${blob}"`).toBe(false);
      expect(c.h1.length).toBeGreaterThan(3);
      expect(c.faqs.length).toBe(4);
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
      fmt(EN_DICT.future.trajectoryNote, { baseline: "10.0", future: "12.0" }),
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
