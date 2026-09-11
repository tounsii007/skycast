// ProIntro picks each metric-group card's icon by POSITION (solar & wind, aviation, agriculture &
// soil, marine, comfort & atmosphere). That only holds while every language lists the same five
// groups in the same order — a translation that reordered or dropped one would put a sailboat on
// the aviation card. The marine and aviation labels are the easy anchors: in every locale the
// second label differs from the fourth, and there are exactly five.
import { describe, expect, it } from "vitest";
import { PRO_INTRO } from "@/lib/pro-faq";

describe("PRO_INTRO groups", () => {
  it("has exactly five groups in every language", () => {
    for (const [lang, c] of Object.entries(PRO_INTRO)) expect(c.groups.length, lang).toBe(5);
  });

  it("keeps the English order the icons are keyed to", () => {
    expect(PRO_INTRO.en.groups.map((g) => g.label)).toEqual([
      "Solar & wind energy",
      "Aviation",
      "Agriculture & soil",
      "Marine",
      "Comfort & atmosphere",
    ]);
  });

  it("keeps the same topics in the same slots elsewhere (spot-checked by the metrics each card names)", () => {
    for (const [lang, c] of Object.entries(PRO_INTRO)) {
      // Slot 2 names the flight categories, slot 3 the soil/evapotranspiration terms — both carry
      // untranslated technical tokens, so they identify the topic in any script.
      expect(c.groups[1].text, `${lang} aviation`).toMatch(/VFR/);
      expect(c.groups[2].text, `${lang} agriculture`).toMatch(/ET₀|VPD/);
    }
  });
});
