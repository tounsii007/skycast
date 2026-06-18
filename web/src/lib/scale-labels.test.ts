import { describe, it, expect } from "vitest";
import { EXTRA } from "./i18n-extra";
import { UV_LABELS, AQI_LABELS } from "./weather-i18n";

// Ordered scale labels must stay DISTINCT within a locale: two different rungs
// (e.g. UV "Very high" vs "Extreme", storm "High" vs "Severe") that translate to
// the same word make the gauge show one label for two states. A real instance of
// this slipped into Icelandic (pro.uv.extreme === pro.uv.veryHigh) before review;
// this guards every locale against the whole class of merge bugs.
const GROUPS: Record<string, string[]> = {
  uv: ["pro.uv.low", "pro.uv.moderate", "pro.uv.high", "pro.uv.veryHigh", "pro.uv.extreme"],
  uvSpf: ["pro.uv.spfNone", "pro.uv.spfMid", "pro.uv.spfHigh", "pro.uv.spfNight"],
  storm: ["pro.storm.low", "pro.storm.moderate", "pro.storm.high", "pro.storm.severe"],
  // ProBoard renders TWO separate 3-rung intensity scales that share the top two
  // rungs (ProBoard.tsx:444-445): solar yield uses strong/moderate/weak, wind CF
  // uses strong/moderate/light. Each scale must be internally distinct, but
  // `weak` and `light` never co-occur — so a locale that renders both as one word
  // (German "schwach") is correct and must NOT be forced apart.
  levelSolar: ["pro.lvl.strong", "pro.lvl.moderate", "pro.lvl.weak"],
  levelWind: ["pro.lvl.strong", "pro.lvl.moderate", "pro.lvl.light"],
};

const norm = (s: string) => s.trim().toLowerCase();

describe("scale labels stay distinct per locale (EXTRA dict)", () => {
  const locales = Object.keys(EXTRA);

  for (const [group, keys] of Object.entries(GROUPS)) {
    it(`'${group}' rungs are pairwise-distinct in every locale`, () => {
      const collisions: string[] = [];
      for (const loc of locales) {
        const seen = new Map<string, string>();
        for (const k of keys) {
          const v = EXTRA[loc]?.[k];
          if (!v) continue; // missing key falls back to English elsewhere; coverage test owns that
          const key = norm(v);
          if (seen.has(key)) collisions.push(`${loc}: ${seen.get(key)} & ${k} both = "${v}"`);
          else seen.set(key, k);
        }
      }
      expect(collisions, collisions.join("\n")).toEqual([]);
    });
  }
});

// deriveAlerts (alerts.ts) can surface SEVERAL hazards at once in the same list,
// so each hazard's title must be distinguishable from the others. German wind vs
// storm both rendered "Sturmwarnung", and Ukrainian wind vs storm both
// "Попередження", before review — a user couldn't tell which hazard was active.
describe("alert titles stay distinct per locale (EXTRA dict)", () => {
  const ALERT_TITLES = [
    "alert.storm.t", "alert.flood.t", "alert.wind.t",
    "alert.heat.t", "alert.cold.t", "alert.uv.t", "alert.air.t",
  ];
  it("every hazard title differs from the others in each locale", () => {
    const collisions: string[] = [];
    for (const loc of Object.keys(EXTRA)) {
      const seen = new Map<string, string>();
      for (const k of ALERT_TITLES) {
        const v = EXTRA[loc]?.[k];
        if (!v) continue;
        const key = norm(v);
        if (seen.has(key)) collisions.push(`${loc}: ${seen.get(key)} & ${k} both = "${v}"`);
        else seen.set(key, k);
      }
    }
    expect(collisions, collisions.join("\n")).toEqual([]);
  });
});

// The kind-level UV/AQI band arrays are a parallel scale (units.ts maps an index
// into them). Adjacent — indeed any — duplicate band names within a locale make
// two air-quality / UV bands indistinguishable.
describe("band-label arrays stay distinct per locale (weather-i18n)", () => {
  for (const [name, table] of [["UV_LABELS", UV_LABELS], ["AQI_LABELS", AQI_LABELS]] as const) {
    it(`${name} has no duplicate band within a locale`, () => {
      const collisions: string[] = [];
      for (const [loc, labels] of Object.entries(table)) {
        const seen = new Set<string>();
        for (const label of labels) {
          const key = norm(label);
          if (seen.has(key)) collisions.push(`${loc}/${name}: duplicate "${label}"`);
          else seen.add(key);
        }
      }
      expect(collisions, collisions.join("\n")).toEqual([]);
    });
  }
});
