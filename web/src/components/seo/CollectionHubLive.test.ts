// Die Stichprobe der vier Einstiegsseiten — zwoelf Griffe aus bis zu 2.405 Eintraegen.
//
// Sie ist nicht am Bildschirm pruefbar, ohne die Fremdabrufe mitzunehmen, und sie hat genau
// die Eigenschaften, die man leise verliert: Streuung ueber die GANZE Liste, hoechstens zwei
// je Land, und dasselbe Ergebnis bei jedem Aufruf. Die erste Fassung hatte die erste davon
// nicht: feste Schrittweite 17 auf 1.550 nach Hoehe sortierten Gipfeln deckte nur die ersten
// 187 Indizes ab, also zwoelf asiatische Siebentausender — und der Absatz behauptete darueber
// „Wer heute die Waerme sucht, ist in Huantsán mit 5° richtig".
import { describe, it, expect } from "vitest";
import { spreadSample } from "./CollectionHubLive";

/** Eine Liste in der Form der echten: sortiert, mit Laender-Klumpen. */
const list = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ name: `E${i}`, countryCode: `c${Math.floor(i / 7) % 40}`, i }));

describe("spreadSample", () => {
  it("spans the WHOLE list, not just its head", () => {
    const items = list(1550);
    const picked = spreadSample(items, 12, "hub:mountain") as Array<{ i: number }>;
    expect(picked).toHaveLength(12);
    const spread = Math.max(...picked.map((p) => p.i)) - Math.min(...picked.map((p) => p.i));
    // Zwoelf Griffe ueber 1.550 Eintraege muessen den allergroessten Teil der Liste ueberspannen.
    expect(spread, "die Stichprobe klebt an einem Stueck der Liste").toBeGreaterThan(1200);
  });

  it("takes at most two per country", () => {
    const picked = spreadSample(list(2405), 12, "hub:beach");
    const per = new Map<string, number>();
    for (const p of picked) per.set(p.countryCode, (per.get(p.countryCode) ?? 0) + 1);
    expect(Math.max(...per.values())).toBeLessThanOrEqual(2);
  });

  it("never picks the same entry twice", () => {
    for (const n of [308, 546, 1550, 2405]) {
      const picked = spreadSample(list(n), 12, `hub:${n}`);
      expect(new Set(picked.map((p) => p.name)).size, `Doppelgriff bei ${n}`).toBe(picked.length);
    }
  });

  it("is stable across calls and keeps short lists whole", () => {
    const items = list(300);
    expect(spreadSample(items, 12, "hub:surf")).toEqual(spreadSample(items, 12, "hub:surf"));
    const short = list(9);
    expect(spreadSample(short, 12, "x")).toHaveLength(9);
  });
});
