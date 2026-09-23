import { describe, it, expect } from "vitest";
import { pollenActivityLevel, type PollenActivity } from "./pollen-activities";
import type { AmpelTone } from "@/components/seo/PollenAmpel";

const RANK: Record<AmpelTone, number> = { good: 0, mod: 1, poor: 2 };
const ALL: PollenActivity[] = ["jog", "windows", "laundry", "outdoor"];

describe("pollenActivityLevel", () => {
  it("laesst am pollenfreien Tag alles zu", () => {
    for (const a of ALL) expect(pollenActivityLevel(a, 0, false)).toBe("good");
  });

  it("kippt beim Joggen frueher als beim Aufenthalt draussen und nie spaeter", () => {
    expect(RANK[pollenActivityLevel("jog", 1, false)]).toBeGreaterThan(RANK[pollenActivityLevel("outdoor", 1, false)]);
    for (const r of [0, 1, 2, 3, 4]) {
      expect(RANK[pollenActivityLevel("jog", r, false)], `@${r}`).toBeGreaterThanOrEqual(RANK[pollenActivityLevel("outdoor", r, false)]);
    }
  });

  it("verschaerft sich mit dem Rang und nimmt nie zurueck", () => {
    for (const a of ALL) {
      for (let r = 1; r <= 4; r++) {
        expect(RANK[pollenActivityLevel(a, r, false)], `${a} @${r}`).toBeGreaterThanOrEqual(RANK[pollenActivityLevel(a, r - 1, false)]);
      }
    }
  });

  it("macht Regen das Lueften besser und die Waesche schlechter", () => {
    expect(pollenActivityLevel("windows", 2, true)).toBe("good");
    expect(pollenActivityLevel("windows", 3, true)).toBe("mod");
    expect(pollenActivityLevel("laundry", 0, true)).toBe("mod");
    expect(pollenActivityLevel("laundry", 2, true)).toBe("poor");
  });

  it("laesst Regen den Sport unberuehrt — die Pollen davor und danach bleiben", () => {
    for (const r of [0, 1, 2, 3, 4]) {
      expect(pollenActivityLevel("jog", r, true)).toBe(pollenActivityLevel("jog", r, false));
      expect(pollenActivityLevel("outdoor", r, true)).toBe(pollenActivityLevel("outdoor", r, false));
    }
  });

  it("faengt Raenge ausserhalb der Skala ab", () => {
    expect(pollenActivityLevel("jog", -1, false)).toBe(pollenActivityLevel("jog", 0, false));
    expect(pollenActivityLevel("jog", 9, false)).toBe(pollenActivityLevel("jog", 4, false));
  });
});
