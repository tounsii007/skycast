import { describe, it, expect } from "vitest";
import { directionSpread, meanDirectionIndex, windSiteFacts, windSiteParagraph, type WindSite } from "./wind-site-facts";
import { WIND_SITE_FACT_DATA } from "./wind-site-facts-locales";
import { TRANSLATION_LANGS } from "./i18n-seo";

const site = (o: Partial<WindSite> = {}): WindSite => ({
  name: "Testville",
  elevationM: 120,
  hubHeightM: 120,
  hubWindKmh: 24,
  surfaceWindKmh: 18,
  dayDirections: [250, 255, 245, 260, 250, 248, 252],
  dayCapacity: [0.3, 0.32, 0.29, 0.31, 0.3, 0.33, 0.28],
  ...o,
});
const kinds = (s: WindSite) => windSiteFacts("en", s).map((f) => f.kind);

describe("wind site facts", () => {
  it("reads a braked surface wind as strong shear", () => {
    const f = windSiteFacts("en", site({ surfaceWindKmh: 10, hubWindKmh: 25 })).find((x) => x.kind === "shearStrong")!;
    expect(f).toBeTruthy();
    expect(f.vars.ratio).toBe("2.5");
    expect(kinds(site({ surfaceWindKmh: 10, hubWindKmh: 25 }))).not.toContain("shearWeak");
  });

  it("reads an exposed site as weak shear", () => {
    expect(kinds(site({ surfaceWindKmh: 30, hubWindKmh: 33 }))).toContain("shearWeak");
  });

  it("says nothing about shear when the surface wind is too light to divide by", () => {
    // A 1 km/h surface reading turns any hub wind into a spectacular ratio that means nothing.
    expect(kinds(site({ surfaceWindKmh: 1, hubWindKmh: 20 }))).not.toContain("shearStrong");
    expect(kinds(site({ surfaceWindKmh: null }))).not.toContain("shearStrong");
  });

  it("measures direction spread the long way round the compass", () => {
    // 350° and 10° are twenty degrees apart. A plain standard deviation would call it 240.
    const tight = directionSpread([350, 355, 5, 10, 0, 358, 2])!;
    expect(tight).toBeLessThan(20);
    const scattered = directionSpread([0, 90, 180, 270, 45, 135, 225])!;
    expect(scattered).toBeGreaterThan(75);
    expect(directionSpread([10, null, null])).toBeNull();
  });

  it("names the quarter the week's wind comes from", () => {
    const f = windSiteFacts("en", site()).find((x) => x.kind === "oneDirection")!;
    expect(f).toBeTruthy();
    // The compass names carry their own article so each language can phrase "from …" its way.
    expect(f.vars.dir).toBe("the west"); // 250° mean
    expect(meanDirectionIndex([0, 5, 355])).toBe(0);
    expect(meanDirectionIndex([90, 92, 88])).toBe(2);
  });

  it("calls a scattered week shifting rather than prevailing", () => {
    const ks = kinds(site({ dayDirections: [0, 80, 170, 260, 40, 130, 220] }));
    expect(ks).toContain("shiftingDirections");
    expect(ks).not.toContain("oneDirection");
  });

  it("separates a flat week from an all-or-nothing one", () => {
    expect(kinds(site({ dayCapacity: [0.05, 0.62, 0.1, 0.55, 0.08, 0.6, 0.12] }))).toContain("swingyWeek");
    expect(kinds(site({ dayCapacity: [0.3, 0.32, 0.29, 0.31, 0.3, 0.33, 0.28] }))).toContain("steadyWeek");
    // Too few days to characterise a week.
    expect(kinds(site({ dayCapacity: [0.1, 0.9] }))).not.toContain("swingyWeek");
  });

  it("never puts two facts of one family in a paragraph", () => {
    const p = windSiteParagraph("en", site({ elevationM: 1800, surfaceWindKmh: 10, hubWindKmh: 25 }), 4)!;
    expect(p).toBeTruthy();
    // Each family has a phrase only it uses.
    expect((p.match(/the surface wind/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/above sea level/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/nameplate/g) ?? []).length).toBeLessThanOrEqual(1);
  });

  it("is stable for a site and different between sites", () => {
    expect(windSiteParagraph("en", site())).toBe(windSiteParagraph("en", site()));
    const a = windSiteParagraph("en", site({ name: "Alpha", elevationM: 2000, surfaceWindKmh: 8, hubWindKmh: 26 }));
    const b = windSiteParagraph("en", site({ name: "Beta", elevationM: 4, surfaceWindKmh: 31, hubWindKmh: 33 }));
    expect(a).not.toBe(b);
  });

  it("stays silent rather than inventing when the data supports nothing", () => {
    // Middling everything: no strong shear, no notable elevation, no clear direction story.
    const bland = site({ elevationM: 200, surfaceWindKmh: 20, hubWindKmh: 26, dayDirections: [0, 50, 100, 150, 40, 90, 140], dayCapacity: [0.3, 0.35, 0.32, 0.34, 0.31, 0.36, 0.33] });
    const ks = kinds(bland);
    expect(ks).not.toContain("shearStrong");
    expect(ks).not.toContain("elevationHigh");
    expect(ks).not.toContain("elevationLow");
  });

  it("stays silent in a language that has no copy", () => {
    // Every SEO language ships copy now; an unknown code must still get nothing rather than
    // English inside a localized page.
    expect(windSiteParagraph("xx" as "en", site())).toBeNull();
  });

  it("ships the paragraph in every SEO language", () => {
    const missing = ["en", ...TRANSLATION_LANGS].filter((l) => !WIND_SITE_FACT_DATA[l]);
    expect(missing).toEqual([]);
  });

  it("keeps the placeholders of every sentence identical to English", () => {
    const tok = (x: string) => (x.match(/\{[a-zA-Z]+\}/g) ?? []).sort().join(",");
    const drift: string[] = [];
    for (const [lang, d] of Object.entries(WIND_SITE_FACT_DATA)) {
      for (const [kind, tpl] of Object.entries(d)) {
        if (kind === "compass") continue;
        const en = WIND_SITE_FACT_DATA.en[kind as "shearStrong"]!;
        if (tok(tpl as string) !== tok(en)) drift.push(`${lang}.${kind}: ${tok(tpl as string)} vs ${tok(en)}`);
      }
    }
    expect(drift).toEqual([]);
  });

  it("fills every placeholder in every language it ships", () => {
    const leaks: string[] = [];
    const sites = [site(), site({ elevationM: 2100, surfaceWindKmh: 9, hubWindKmh: 26 }),
      site({ elevationM: 3, surfaceWindKmh: 30, hubWindKmh: 33, dayDirections: [0, 90, 180, 270, 45, 135, 225], dayCapacity: [0.02, 0.7, 0.05, 0.66, 0.08, 0.6, 0.1] })];
    for (const lang of Object.keys(WIND_SITE_FACT_DATA)) {
      for (const s of sites) {
        const p = windSiteParagraph(lang as "en", s, 4);
        if (p && /\{\w+\}/.test(p)) leaks.push(`${lang}: ${p.match(/\{\w+\}/)![0]}`);
      }
    }
    expect(leaks).toEqual([]);
  });

  it("ships the same kinds and eight compass points in every language it has", () => {
    const en = Object.keys(WIND_SITE_FACT_DATA.en).sort();
    for (const [lang, d] of Object.entries(WIND_SITE_FACT_DATA)) {
      expect(Object.keys(d).sort(), lang).toEqual(en);
      expect(d.compass, lang).toHaveLength(8);
      expect(new Set(d.compass).size, `${lang} duplicate compass point`).toBe(8);
    }
  });
});
