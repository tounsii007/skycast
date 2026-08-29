import { describe, it, expect } from "vitest";
import {
  columnWater,
  farmingSiteFacts,
  farmingSiteParagraph,
  growingDegreeDays,
  moistureContrast,
  rainRhythm,
  soilGradientC,
  type FarmingSite,
} from "./farming-site-facts";
import { FARMING_SITE_FACT_DATA } from "./farming-site-facts-locales";
import { TRANSLATION_LANGS } from "./i18n-seo";

/** The engine writes the no-break space into the VALUE, so a translator never has to remember it.
 *  Spelled as an escape rather than typed: the two spaces are indistinguishable in a diff, and a
 *  plain one would make this file assert the opposite of what it means to. */
const NB = "\u00a0";

const temps = (t18: number | null, t54: number | null) => [
  { depthCm: 0, tempC: 14 },
  { depthCm: 6, tempC: 13 },
  { depthCm: 18, tempC: t18 },
  { depthCm: 54, tempC: t54 },
];

/** A profile with one value per band, so a test can set the whole column at once. */
const bands = (v: number | null, seedbed = v, deep = v) => [
  { topCm: 0, bottomCm: 1, value: v },
  { topCm: 1, bottomCm: 3, value: v },
  { topCm: 3, bottomCm: 9, value: seedbed },
  { topCm: 9, bottomCm: 27, value: v },
  { topCm: 27, bottomCm: 81, value: deep },
];

const week = (o: { precip?: number[]; tMax?: number; tMin?: number } = {}) =>
  Array.from({ length: 7 }, (_, i) => ({
    // 2026-06-01 is a Monday, so index 3 is a Thursday — used by the rhythm tests below.
    date: `2026-06-0${i + 1}`,
    precipSum: o.precip ? o.precip[i] : 0.5,
    tMax: o.tMax ?? 18,
    tMin: o.tMin ?? 8,
  }));

/** Deliberately unremarkable on every measure: no family fires. Each test perturbs one axis. */
const site = (o: Partial<FarmingSite> = {}): FarmingSite => ({
  name: "Testville",
  soilTemps: temps(12, 11.5),
  soilMoisture: bands(0.25),
  days: week(),
  ...o,
});

const kinds = (s: FarmingSite) => farmingSiteFacts("en", s).map((f) => f.kind);

describe("farming site facts", () => {
  it("stays silent on a site that is unremarkable on every measure", () => {
    // The baseline must be genuinely bland, or every other assertion here is measuring noise.
    expect(kinds(site())).toEqual([]);
  });

  // ── profile ───────────────────────────────────────────────────────────────
  it("reads the direction of the seasonal heat front in the soil", () => {
    expect(kinds(site({ soilTemps: temps(15, 9) }))).toContain("soilWarmingDown");
    expect(kinds(site({ soilTemps: temps(9, 15) }))).toContain("soilWarmStoreBelow");
    // The sentence names the SIZE of the gap, never the two readings — both are already bars.
    const f = farmingSiteFacts("en", site({ soilTemps: temps(15, 9) })).find((x) => x.kind === "soilWarmingDown")!;
    expect(f.vars.gap).toBe(`6.0${NB}°C`); // the no-break space belongs to the VALUE, not the template
  });

  it("says nothing about the soil profile when the gap is inside the model's own noise", () => {
    expect(kinds(site({ soilTemps: temps(12, 11) }))).toEqual([]);
    // hasFarmingData guarantees three layers in total, NOT these two.
    expect(soilGradientC(temps(12, null))).toBeNull();
    expect(soilGradientC([{ depthCm: 0, tempC: 14 }])).toBeNull();
  });

  it("measures the soil gradient at damped depths only", () => {
    // 18 cm against 54 cm, never the 0 cm layer that swings 10–20 °C over a day. Changing the
    // surface reading alone must not move the fact — that is what makes it stable between crawls.
    const noon = site({ soilTemps: [{ depthCm: 0, tempC: 31 }, { depthCm: 6, tempC: 20 }, { depthCm: 18, tempC: 15 }, { depthCm: 54, tempC: 9 }] });
    const dawn = site({ soilTemps: [{ depthCm: 0, tempC: 6 }, { depthCm: 6, tempC: 10 }, { depthCm: 18, tempC: 15 }, { depthCm: 54, tempC: 9 }] });
    expect(farmingSiteParagraph("en", noon)).toBe(farmingSiteParagraph("en", dawn));
  });

  // ── reservoir ─────────────────────────────────────────────────────────────
  it("separates a dry crust over a full store from wetting that never got down", () => {
    expect(kinds(site({ soilMoisture: bands(0.2, 0.12, 0.3) }))).toContain("dryTopChargedStore");
    expect(kinds(site({ soilMoisture: bands(0.2, 0.32, 0.14) }))).toContain("wetTopDryStore");
    expect(moistureContrast(bands(0.25))).toBe(0);
  });

  it("states the moisture contrast as water, not as a fraction", () => {
    // 0.18 m³/m³ over the 54 cm deep band is 97 mm — a quantity a grower can act on, and one that
    // appears nowhere else on the page. The five band fractions themselves are all on screen.
    const f = farmingSiteFacts("en", site({ soilMoisture: bands(0.2, 0.12, 0.3) })).find((x) => x.kind === "dryTopChargedStore")!;
    expect(f.vars.extra).toBe(`97${NB}mm`);
  });

  // ── storage ───────────────────────────────────────────────────────────────
  it("adds the column up in millimetres against the page's own saturation convention", () => {
    // 0.30 m³/m³ through 81 cm = 243 mm, against 0.45 × 81 cm = 364.5 mm of capacity.
    const full = columnWater(bands(0.3))!;
    expect(Math.round(full.storedMm)).toBe(243);
    expect(full.fill).toBeCloseTo(0.667, 2);
    expect(kinds(site({ soilMoisture: bands(0.3) }))).toContain("columnCharged");
    expect(kinds(site({ soilMoisture: bands(0.12) }))).toContain("columnDrawnDown");
  });

  it("refuses to call the crust a column", () => {
    // Without 9–27 and 27–81 the sum covers 9 of 81 cm. A "stored water" figure that silently
    // meant the top 9 cm would be worse than saying nothing at all.
    const crustOnly = [
      { topCm: 0, bottomCm: 1, value: 0.3 },
      { topCm: 1, bottomCm: 3, value: 0.3 },
      { topCm: 3, bottomCm: 9, value: 0.3 },
    ];
    expect(columnWater(crustOnly)).toBeNull();
    expect(columnWater(bands(0.3, 0.3, null))).toBeNull();
  });

  // ── season ────────────────────────────────────────────────────────────────
  it("banks growing degree days over the days that actually carried readings", () => {
    expect(kinds(site({ days: week({ tMax: 30, tMin: 18 }) }))).toContain("thermalTimeFast");
    expect(kinds(site({ days: week({ tMax: 8, tMin: 2 }) }))).toContain("thermalTimeStalled");
    const heat = growingDegreeDays(week({ tMax: 30, tMin: 18 }))!;
    expect(heat.days).toBe(7);
    expect(Math.round(heat.gdd)).toBe(98); // (30+18)/2 − 10 = 14 °C·d × 7
  });

  it("never claims a week it did not measure", () => {
    // The query asks for seven days, hasFarmingData admits three, and single days can be null.
    // The count in the sentence has to be the count that was read.
    const short = week().slice(0, 4).map((d, i) => (i === 3 ? { ...d, tMax: null, tMin: null } : d));
    const heat = growingDegreeDays(short)!;
    expect(heat.days).toBe(3);
    expect(growingDegreeDays(week().slice(0, 2))).toBeNull();
  });

  // ── rhythm ────────────────────────────────────────────────────────────────
  it("tells one downpour apart from seven grey days", () => {
    expect(kinds(site({ days: week({ precip: [0, 0, 0, 20, 0, 0, 0] }) }))).toContain("rainInOneGo");
    expect(kinds(site({ days: week({ precip: [2, 2, 2, 2, 2, 2, 2] }) }))).toContain("rainEveryDay");
    // A share of a 0.4 mm week is arithmetic about nothing.
    expect(kinds(site({ days: week({ precip: [0, 0, 0, 0.4, 0, 0, 0] }) }))).toEqual([]);
  });

  it("names the wettest weekday, written out and in the page's language", () => {
    const f = farmingSiteFacts("en", site({ days: week({ precip: [0, 0, 0, 20, 0, 0, 0] }) })).find((x) => x.kind === "rainInOneGo")!;
    const expected = new Intl.DateTimeFormat("en", { weekday: "long", timeZone: "UTC" }).format(new Date("2026-06-04T12:00:00Z"));
    expect(f.vars.weekday).toBe(expected);
    expect(f.vars.dry).toBe("6");
    // Formatted at noon UTC on purpose: an ISO date read as midnight lands on the previous day
    // once a formatter applies a zone, and this is the one value a reader can check against the
    // bar chart beside it.
    expect(farmingSiteFacts("de", site({ days: week({ precip: [0, 0, 0, 20, 0, 0, 0] }) })).find((x) => x.kind === "rainInOneGo")!.vars.weekday)
      .toBe(new Intl.DateTimeFormat("de-DE", { weekday: "long", timeZone: "UTC" }).format(new Date("2026-06-04T12:00:00Z")));
  });

  it("needs a real week before it characterises one", () => {
    expect(rainRhythm(week().slice(0, 4))).toBeNull();
  });

  // ── the paragraph ─────────────────────────────────────────────────────────
  it("never puts two facts of one family in a paragraph", () => {
    const loud = site({ soilTemps: temps(16, 8), soilMoisture: bands(0.3, 0.12, 0.34), days: week({ tMax: 32, tMin: 20, precip: [0, 0, 0, 20, 0, 0, 0] }) });
    const p = farmingSiteParagraph("en", loud, 5)!;
    expect(p).toBeTruthy();
    // Each family has a phrase only it uses.
    expect((p.match(/more water than/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/column under/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/degree days/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/wettest day is/g) ?? []).length).toBeLessThanOrEqual(1);
  });

  it("honours the limit", () => {
    const loud = site({ soilTemps: temps(16, 8), soilMoisture: bands(0.3, 0.12, 0.34), days: week({ tMax: 32, tMin: 20, precip: [0, 0, 0, 20, 0, 0, 0] }) });
    expect(farmingSiteParagraph("en", loud, 1)!.length).toBeLessThan(farmingSiteParagraph("en", loud, 3)!.length);
  });

  it("is stable for a site and different between sites", () => {
    expect(farmingSiteParagraph("en", site({ soilTemps: temps(16, 8) }))).toBe(farmingSiteParagraph("en", site({ soilTemps: temps(16, 8) })));
    const a = farmingSiteParagraph("en", site({ name: "Alpha", soilTemps: temps(16, 8), soilMoisture: bands(0.3, 0.12, 0.34) }));
    const b = farmingSiteParagraph("en", site({ name: "Beta", soilTemps: temps(8, 16), soilMoisture: bands(0.12) }));
    expect(a).not.toBe(b);
  });

  it("never touches ET0 or the water balance", () => {
    // Those three figures already stand on the page three times over (hero summary, balanceNote,
    // farming.faqA2Site). This engine says nothing about them, in any language.
    for (const dict of Object.values(FARMING_SITE_FACT_DATA)) {
      for (const tpl of Object.values(dict)) {
        expect(tpl).not.toMatch(/\{(et0|balance|demand|deficit)\}/);
      }
    }
  });

  it("stays silent in a language that has no copy", () => {
    expect(farmingSiteParagraph("xx" as "en", site({ soilTemps: temps(16, 8) }))).toBeNull();
  });

  it("ships the paragraph in every SEO language", () => {
    const missing = ["en", ...TRANSLATION_LANGS].filter((l) => !FARMING_SITE_FACT_DATA[l]);
    expect(missing).toEqual([]);
  });

  it("ships the same kinds in every language it has", () => {
    const en = Object.keys(FARMING_SITE_FACT_DATA.en).sort();
    const drift: string[] = [];
    for (const [lang, d] of Object.entries(FARMING_SITE_FACT_DATA)) {
      const got = Object.keys(d).sort();
      if (got.join(",") !== en.join(",")) drift.push(`${lang}: ${got.length} kinds, expected ${en.length}`);
    }
    expect(drift).toEqual([]);
  });

  it("keeps the placeholders of every sentence identical to English", () => {
    const tok = (x: string) => (x.match(/\{[a-zA-Z]+\}/g) ?? []).sort().join(",");
    const drift: string[] = [];
    for (const [lang, d] of Object.entries(FARMING_SITE_FACT_DATA)) {
      for (const [kind, tpl] of Object.entries(d)) {
        const en = FARMING_SITE_FACT_DATA.en[kind as "columnCharged"]!;
        if (tok(tpl as string) !== tok(en)) drift.push(`${lang}.${kind}: ${tok(tpl as string)} vs ${tok(en)}`);
      }
    }
    expect(drift).toEqual([]);
  });

  it("gives every language its own wording", () => {
    // A duplicate value across two languages is the signature of an inserter that derived a
    // block's language from the nearest `"xx": {` above it — the failure that once put English
    // into lv/et and a neighbour's sentence into cs/sk/sl while every coverage gate stayed green.
    const dupes: string[] = [];
    for (const kind of Object.keys(FARMING_SITE_FACT_DATA.en)) {
      const seen = new Map<string, string>();
      for (const [lang, d] of Object.entries(FARMING_SITE_FACT_DATA)) {
        const tpl = d[kind as "columnCharged"];
        if (!tpl) continue;
        const prev = seen.get(tpl);
        if (prev) dupes.push(`${kind}: ${prev} and ${lang} ship the same sentence`);
        else seen.set(tpl, lang);
      }
    }
    expect(dupes).toEqual([]);
  });

  it("fills every placeholder in every language it ships", () => {
    const leaks: string[] = [];
    const sites = [
      site({ soilTemps: temps(16, 8), soilMoisture: bands(0.3, 0.12, 0.34), days: week({ tMax: 32, tMin: 20, precip: [0, 0, 0, 20, 0, 0, 0] }) }),
      site({ soilTemps: temps(8, 16), soilMoisture: bands(0.12, 0.32, 0.14), days: week({ tMax: 6, tMin: 1, precip: [2, 2, 2, 2, 2, 2, 2] }) }),
    ];
    for (const lang of Object.keys(FARMING_SITE_FACT_DATA)) {
      for (const s of sites) {
        const p = farmingSiteParagraph(lang as "en", s, 5);
        if (p && /\{\w+\}/.test(p)) leaks.push(`${lang}: ${p.match(/\{\w+\}/)![0]}`);
      }
    }
    expect(leaks).toEqual([]);
  });
});
