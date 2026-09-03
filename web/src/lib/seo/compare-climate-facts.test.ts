import { describe, it, expect } from "vitest";
import { climateFacts, compareClimateParagraph, type ClimateSeries } from "./compare-climate-facts";
import { CLIMATE_FACT_DATA } from "./compare-climate-facts-locales";
import { TRANSLATION_LANGS } from "./i18n-seo";

/** A synthetic year: `mean` with a sinusoidal swing of ±`amp`, peaking in July (or January south). */
function year(mean: number, amp: number, south = false): Array<number | null> {
  return Array.from({ length: 12 }, (_, m) => {
    const phase = ((m - 6) / 12) * 2 * Math.PI;
    return Math.round((mean + amp * Math.cos(phase) * (south ? -1 : 1)) * 10) / 10;
  });
}
const flat = (mm: number): Array<number | null> => Array.from({ length: 12 }, () => mm);
/** Mediterranean rain: dry June–August, wet in the winter half. */
const medRain = (): Array<number | null> => [70, 60, 45, 40, 30, 12, 5, 12, 45, 80, 90, 80];

const BERLIN: ClimateSeries = { name: "Berlin", lat: 52.5, temp: year(10, 9), precip: flat(48) };
const PALMA: ClimateSeries = { name: "Palma", lat: 39.6, temp: year(18, 8), precip: medRain() };
const VANCOUVER: ClimateSeries = { name: "Vancouver", lat: 49.3, temp: year(11, 6.5), precip: flat(100) };
const SYDNEY: ClimateSeries = { name: "Sydney", lat: -33.9, temp: year(18, 5, true), precip: flat(95) };
const kinds = (a: ClimateSeries, b: ClimateSeries) => climateFacts("en", a, b).map((f) => f.kind);

describe("compare climate facts", () => {
  it("reads the annual gap and names the warmer place first", () => {
    const f = climateFacts("en", BERLIN, PALMA).find((x) => x.kind === "annualGap")!;
    expect(f).toBeTruthy();
    expect(f.vars.warm).toBe("Palma");
    expect(f.vars.cool).toBe("Berlin");
    expect(f.vars.gap).toMatch(/8\s?°C/);
  });

  it("says nothing about a gap that is inside the noise of a normal", () => {
    const twin: ClimateSeries = { ...BERLIN, name: "Twin" };
    expect(kinds(BERLIN, twin)).not.toContain("annualGap");
  });

  it("finds continentality where the annual means are alike", () => {
    // Berlin and Vancouver sit ~1 K apart in the annual mean; the story is the swing, not the level.
    const ks = kinds(BERLIN, VANCOUVER);
    expect(ks).toContain("continentality");
    const f = climateFacts("en", BERLIN, VANCOUVER).find((x) => x.kind === "continentality")!;
    expect(f.vars.cont).toBe("Berlin");
    expect(f.vars.mild).toBe("Vancouver");
  });

  it("spots a lead that changes hands across the equator", () => {
    const f = climateFacts("en", BERLIN, SYDNEY).find((x) => x.kind === "crossover");
    expect(f, "opposite hemispheres must produce a crossover").toBeTruthy();
    expect(Number(f!.vars.nA) + Number(f!.vars.nB)).toBeLessThanOrEqual(12);
    // …and NOT for two places whose ranking never flips.
    expect(kinds(BERLIN, PALMA)).not.toContain("crossover");
  });

  it("reads where the rain sits in the year, not just how much", () => {
    const f = climateFacts("en", PALMA, VANCOUVER).find((x) => x.kind === "summerDry")!;
    expect(f).toBeTruthy();
    expect(f.vars.drySummer).toBe("Palma");
    expect(f.vars.wetSummer).toBe("Vancouver");
  });

  it("gives a zero its own sentence instead of writing '0'", () => {
    const cold: ClimateSeries = { name: "Cold", lat: 60, temp: year(2, 6), precip: flat(40) };
    const hot: ClimateSeries = { name: "Hot", lat: 25, temp: year(27, 5), precip: flat(40) };
    const ks = kinds(cold, hot);
    expect(ks).toContain("warmMonthsNone");
    expect(ks).not.toContain("warmMonths");
    const p = compareClimateParagraph("en", cold, hot, 3)!;
    expect(p).not.toMatch(/\b0 months\b/);
  });

  it("never puts two facts from the same family in one paragraph", () => {
    // annualGap and warmMonths are both "how warm"; continentality/crossover/widestMonth are all
    // "how the year is shaped". Two of a family would say the same thing twice.
    const pairs: [ClimateSeries, ClimateSeries][] = [
      [BERLIN, PALMA], [BERLIN, VANCOUVER], [BERLIN, SYDNEY], [PALMA, VANCOUVER], [PALMA, SYDNEY],
    ];
    for (const [a, b] of pairs) {
      const p = compareClimateParagraph("en", a, b, 3)!;
      expect(p, `${a.name} vs ${b.name}`).toBeTruthy();
      // Each family has a phrase only it uses.
      const level = /averages|months of the year at/.test(p);
      const season = /continental|changes with the season|furthest apart/.test(p);
      const water = /of rain in a year|three warmest months|at its wettest/.test(p);
      expect([level, season, water].filter(Boolean).length, p).toBeGreaterThanOrEqual(1);
      // At most one sentence per family: count the family markers.
      expect((p.match(/averages/g) ?? []).length).toBeLessThanOrEqual(1);
      expect((p.match(/continental/g) ?? []).length).toBeLessThanOrEqual(1);
    }
  });

  it("is stable for a pair and different between pairs", () => {
    expect(compareClimateParagraph("en", BERLIN, PALMA)).toBe(compareClimateParagraph("en", BERLIN, PALMA));
    expect(compareClimateParagraph("en", BERLIN, PALMA)).not.toBe(compareClimateParagraph("en", BERLIN, VANCOUVER));
  });

  it("stays silent rather than guessing when the normals are too sparse", () => {
    const sparse: ClimateSeries = { name: "Sparse", lat: 40, temp: [12, null, null, null, null, null, null, null, null, null, null, null], precip: [30, null, null, null, null, null, null, null, null, null, null, null] };
    expect(compareClimateParagraph("en", sparse, PALMA)).toBeNull();
  });

  it("does not name a wettest month when no month stands out", () => {
    // An even series has no peak; a bare argmax would report January, which is the array order
    // talking, not the climate.
    const even: ClimateSeries = { name: "Even", lat: 40, temp: year(15, 7), precip: flat(50) };
    const alsoEven: ClimateSeries = { name: "AlsoEven", lat: 41, temp: year(15, 7), precip: flat(50) };
    expect(kinds(even, alsoEven)).not.toContain("wettestMonth");
    // A flat series on ONE side is enough to withhold it — Vancouver's synthetic year is even.
    expect(kinds(PALMA, VANCOUVER)).not.toContain("wettestMonth");
    // …but two real peaks in different months are reported.
    const monsoon: ClimateSeries = { name: "Monsoon", lat: 20, temp: year(27, 4), precip: [5, 5, 10, 25, 90, 260, 310, 280, 160, 40, 10, 5] };
    expect(kinds(PALMA, monsoon)).toContain("wettestMonth");
  });

  it("stays silent in a language that has no copy", () => {
    // Every SEO language ships copy now; an unknown code must still get nothing rather than
    // English inside a localized page.
    expect(compareClimateParagraph("xx" as "en", BERLIN, PALMA)).toBeNull();
  });

  it("fills every placeholder in every language it ships", () => {
    const leaks: string[] = [];
    const pairs: [ClimateSeries, ClimateSeries][] = [[BERLIN, PALMA], [BERLIN, VANCOUVER], [BERLIN, SYDNEY], [PALMA, VANCOUVER]];
    for (const lang of Object.keys(CLIMATE_FACT_DATA)) {
      for (const [a, b] of pairs) {
        const p = compareClimateParagraph(lang as "en", a, b, 3);
        if (p && /\{\w+\}/.test(p)) leaks.push(`${lang}: ${p.match(/\{\w+\}/)![0]}`);
      }
    }
    expect(leaks).toEqual([]);
  });

  it("keeps the number and its unit on one line", () => {
    // The house rule wants "24 °C" and never "24°C"; a plain space could also wrap.
    const p = compareClimateParagraph("en", BERLIN, PALMA, 3)!;
    expect(p).not.toMatch(/\d°C/);
    expect(p).not.toMatch(/\d mm/); // a PLAIN space before mm would mean the NBSP was lost
  });

  it("ships the same set of kinds in every language it has", () => {
    const en = Object.keys(CLIMATE_FACT_DATA.en).sort();
    for (const [lang, d] of Object.entries(CLIMATE_FACT_DATA)) {
      expect(Object.keys(d).sort(), lang).toEqual(en);
    }
  });

  it("ships the paragraph in every SEO language", () => {
    // A language without copy is silently skipped by design, so only a test can catch a gap.
    const missing = ["en", ...TRANSLATION_LANGS].filter((l) => !CLIMATE_FACT_DATA[l]);
    expect(missing).toEqual([]);
  });

  it("keeps the placeholders of every sentence identical to English", () => {
    const tok = (s: string) => (s.match(/\{[a-zA-Z]+\}/g) ?? []).sort().join(",");
    const drift: string[] = [];
    for (const [lang, d] of Object.entries(CLIMATE_FACT_DATA)) {
      for (const [kind, tpl] of Object.entries(d)) {
        const en = CLIMATE_FACT_DATA.en[kind as keyof typeof d]!;
        if (tok(tpl!) !== tok(en)) drift.push(`${lang}.${kind}: ${tok(tpl!)} vs ${tok(en)}`);
      }
    }
    expect(drift).toEqual([]);
  });

  it("does not put a month name where the language would inflect it", () => {
    // Intl hands back the NOMINATIVE ("styczeń", "tammikuu", "Ιανουάριος"). These thirteen
    // languages inflect a month after a preposition, so their month sentences are built as a
    // label followed by the value instead. The check: no lower-case preposition may sit directly
    // in front of {month} / {minMonth} / {aMonth} / {bMonth} in those languages.
    const INFLECTS = ["cs", "sk", "sl", "hr", "pl", "ru", "uk", "lt", "lv", "fi", "et", "hu", "el"];
    const bad: string[] = [];
    for (const lang of INFLECTS) {
      const d = CLIMATE_FACT_DATA[lang];
      if (!d) continue;
      for (const [kind, tpl] of Object.entries(d)) {
        if (/\b(?:w|v|u|na|в|у|през|σε|στο|στον|στη|στην|i|í)\s+\{(?:min|a|b)?[Mm]onth\}/.test(tpl!)) {
          bad.push(`${lang}.${kind}: ${tpl}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });
});
