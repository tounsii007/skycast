import { describe, it, expect } from "vitest";
import { newsScene, SCENE_MOTIFS, type SceneMotif } from "./news-scene";
import { BUNDESLAND_TOPICS, BUNDESLAND_METRIC, bundeslandCountry } from "./bundesland-news";
import { METRIC_CFG, type NewsMetric } from "./news-metrics";

// The scene exists for one reason: two /weather-news pages should not look the same. That claim is
// only worth making if it is measured, because "looks different" degrades silently — a metric added
// without a look, a country missing from the coordinate table, a hash that collides for neighbours.
// So this asserts the two axes separately (a topic differs from its own country's other topics; a
// country differs from other countries running the same topic) and then over the whole live set.

const METRICS = Object.keys(METRIC_CFG) as NewsMetric[];
const WHOLE_COUNTRY = BUNDESLAND_TOPICS.filter((t) => t.wholeCountry);

/** What the eye actually separates: the palette + motif (metric) and the layout (country). */
const signature = (m: NewsMetric | undefined, cc: string) => {
  const s = newsScene(m, cc);
  return `${s.from}|${s.to}|${s.accent}|${s.motif}|${s.horizon}|${s.tilt}|${s.seed}|${s.density}`;
};

describe("news scene — every metric is drawable", () => {
  it("gives every ranked metric a look", () => {
    for (const m of METRICS) {
      const s = newsScene(m, "DE");
      expect(s.from, m).toMatch(/^var\(--color-/);
      expect(s.to, m).toMatch(/^var\(--color-/);
      expect(s.accent, m).toMatch(/^var\(--color-/);
      expect(SCENE_MOTIFS, `${m} uses a motif the renderer does not draw`).toContain(s.motif);
    }
  });

  it("keeps every number inside the range the renderer assumes", () => {
    for (const m of METRICS) {
      for (const t of WHOLE_COUNTRY) {
        const s = newsScene(m, bundeslandCountry(t));
        expect(Number.isFinite(s.horizon) && s.horizon >= 0.2 && s.horizon <= 0.62, `${m}/${t.slug} horizon ${s.horizon}`).toBe(true);
        expect(Number.isInteger(s.tilt) && Math.abs(s.tilt) <= 34, `${m}/${t.slug} tilt ${s.tilt}`).toBe(true);
        expect(Number.isInteger(s.seed) && s.seed >= 0 && s.seed < 360, `${m}/${t.slug} seed`).toBe(true);
        expect(s.density >= 7 && s.density <= 22, `${m}/${t.slug} density ${s.density}`).toBe(true);
        expect(s.period >= 42 && s.period <= 96, `${m}/${t.slug} period ${s.period}`).toBe(true);
      }
    }
  });

  it("is a pure function — same inputs, same scene", () => {
    expect(newsScene("snow", "IS")).toEqual(newsScene("snow", "IS"));
    expect(newsScene(undefined, "XX")).toEqual(newsScene(undefined, "XX"));
  });

  it("survives a country it has never heard of", () => {
    const s = newsScene("heat", "ZZ");
    expect(Number.isFinite(s.horizon)).toBe(true);
    expect(SCENE_MOTIFS).toContain(s.motif as SceneMotif);
  });
});

describe("news scene — the two axes actually separate", () => {
  it("no two metrics of the same country share a scene", () => {
    const clashes: string[] = [];
    for (const cc of ["DK", "NO", "SE", "IS", "EG", "IN", "BR"]) {
      const seen = new Map<string, NewsMetric>();
      for (const m of METRICS) {
        const sig = signature(m, cc);
        const prev = seen.get(sig);
        if (prev) clashes.push(`${cc}: ${m} looks identical to ${prev}`);
        else seen.set(sig, m);
      }
    }
    expect(clashes, clashes.join("\n")).toEqual([]);
  });

  it("no two countries running the same metric share a scene", () => {
    const clashes: string[] = [];
    const ccs = [...new Set(WHOLE_COUNTRY.map(bundeslandCountry))];
    for (const m of METRICS) {
      const seen = new Map<string, string>();
      for (const cc of ccs) {
        const sig = signature(m, cc);
        const prev = seen.get(sig);
        if (prev) clashes.push(`${m}: ${cc} looks identical to ${prev}`);
        else seen.set(sig, cc);
      }
    }
    expect(clashes, `${clashes.length} collisions:\n${clashes.slice(0, 20).join("\n")}`).toEqual([]);
  });

  it("every whole-country ranking page in the app has its own scene", () => {
    const seen = new Map<string, string>();
    const clashes: string[] = [];
    for (const t of WHOLE_COUNTRY) {
      const sig = signature(BUNDESLAND_METRIC[t.kind], bundeslandCountry(t));
      const prev = seen.get(sig);
      if (prev) clashes.push(`${t.slug} looks identical to ${prev}`);
      else seen.set(sig, t.slug);
    }
    expect(WHOLE_COUNTRY.length).toBeGreaterThan(250);
    expect(clashes, `${clashes.length} pages share a look:\n${clashes.slice(0, 20).join("\n")}`).toEqual([]);
  });
});

describe("news scene — the geometry says something true about the place", () => {
  it("puts the light band lower the further from the equator", () => {
    const equator = newsScene("heat", "KE").horizon; // Nairobi, 1°S
    const mid = newsScene("heat", "DE").horizon; // Berlin, 52°N
    const arctic = newsScene("heat", "IS").horizon; // Reykjavík, 64°N
    expect(equator).toBeGreaterThan(mid);
    expect(mid).toBeGreaterThan(arctic);
  });

  it("mirrors the light direction across the equator", () => {
    // The sun is in the south from Oslo and in the north from Santiago.
    expect(newsScene("heat", "NO").tilt).toBeGreaterThan(0);
    expect(newsScene("heat", "CL").tilt).toBeLessThan(0);
    expect(newsScene("heat", "AU").tilt).toBeLessThan(0);
  });

  it("gives neighbours different arrangements", () => {
    // Denmark, Sweden and Norway sit within a few degrees of each other; the seed must still split.
    const seeds = ["DK", "SE", "NO", "FI", "IS"].map((cc) => newsScene("snow", cc).seed);
    expect(new Set(seeds).size, `seeds collided: ${seeds.join(", ")}`).toBe(seeds.length);
  });
});
