// HELPFUL-CONTENT GUARD (P1 "Content-Qualität im Maßstab absichern").
//
// The gazetteer can resolve millions of city routes, while only a conservative qualified
// subset is published. Large-scale templating is still a risk even in that bounded corpus:
// penalises "templated at scale" — thin pages that differ only by an interpolated name.
// The per-city evergreen climate intro (city-climate-intro.ts) is the mitigation: every
// indexable page carries distinguishing, non-live descriptive prose whose WORDING varies
// city to city. This test LOCKS that guarantee in CI, so a future change that weakens the
// generator (shorter prose, fewer sentence pools → more duplication) fails the build
// instead of silently degrading the published city corpus into a doorway pattern.
import { describe, it, expect } from "vitest";
import { cityClimateIntro } from "./city-climate-intro";

const WORDS = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

/** Strip the place-specific tokens so what remains is the TEMPLATE SKELETON — this is
 *  what Google sees as "the same page" if the generator is too templated. Uniqueness is
 *  measured on the skeleton, not the full string (which is trivially unique via the name). */
function skeleton(intro: string, name: string, country: string): string {
  return intro.split(name).join("§").split(country).join("¤");
}

// A diverse synthetic sample spanning every climate band and both hemispheres, with
// distinct names so the name-hash (which drives the sentence-pool selection) varies.
const NAMES = Array.from({ length: 240 }, (_, i) =>
  `City${i.toString(36)}${String.fromCharCode(65 + (i % 26))}${String.fromCharCode(97 + ((i * 7) % 26))}`,
);
const LATS = [1, 12, 20, -8, 28, -31, 33, 45, -42, 51, 58, -60, 68, -72];

describe("helpful-content guard — every indexed city carries sufficient, unique prose", () => {
  it("gives every city a substantial intro (min word floor)", () => {
    for (const name of NAMES.slice(0, 40)) {
      for (const lat of LATS) {
        const intro = cityClimateIntro(name, "Testland", lat, 12.345);
        expect(intro).toContain(name); // distinguishing: names the place
        expect(intro).toMatch(/\d+\.\d°[NS], \d+\.\d°[EW]/);
        expect(WORDS(intro)).toBeGreaterThanOrEqual(45);
      }
    }
  });

  it("is not templated at scale — skeletons vary widely within one zone/hemisphere", () => {
    // Hold zone + hemisphere FIXED (temperate north, lat 50) and vary only the name:
    // if the generator were one template, all skeletons would collapse to 1.
    const skels = new Set(NAMES.map((n) => skeleton(cityClimateIntro(n, "Testland", 50, 10), n, "Testland")));
    // 4 climate × 3 season × 3 closing sentence pools ⇒ many structural variants.
    expect(skels.size).toBeGreaterThanOrEqual(12);
  });

  it("keeps duplication low across a broad multi-zone sample", () => {
    const skels: string[] = [];
    for (const [i, name] of NAMES.entries()) {
      const lon = ((i * 37) % 360) - 180;
      for (const lat of LATS) skels.push(skeleton(cityClimateIntro(name, "Testland", lat, lon), name, "Testland"));
    }
    const distinct = new Set(skels).size;
    // No single skeleton may dominate: distinct/total well above a doorway threshold.
    expect(distinct / skels.length).toBeGreaterThan(0.9);
    // And the single most common skeleton must not cover the majority of pages.
    const counts = new Map<string, number>();
    for (const s of skels) counts.set(s, (counts.get(s) ?? 0) + 1);
    const topShare = Math.max(...counts.values()) / skels.length;
    expect(topShare).toBeLessThan(0.2);
  });

  it("localises seasons by hemisphere (factual, not boilerplate)", () => {
    expect(cityClimateIntro("Northville", "Testland", 50, 10)).toContain("June to August");
    expect(cityClimateIntro("Southville", "Testland", -50, 10)).toContain("December to February");
  });
});
