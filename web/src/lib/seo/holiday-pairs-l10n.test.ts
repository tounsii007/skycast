import { describe, it, expect } from "vitest";
import { holidayTopPool, localizeHolidayPairs } from "./compare-pairs";

// "Urlaubsvergleiche" on /ar (probe of 15.09.2026): "Dubai vs Hurghada" and "Cancún vs Punta Cana"
// stood in Latin beside "مايوركا vs كريت". The label table names islands and regions only; nothing
// asked for the name of a city destination at all. The strip is a client component, so the views
// hand it labels already resolved on the server.
describe("localizeHolidayPairs", () => {
  const top = holidayTopPool();
  const byPair = (lang: string) => new Map(localizeHolidayPairs(top, lang).map((p) => [p.pair, p]));

  it("names the city destinations, not only the islands", () => {
    const ar = byPair("ar");
    const dh = ar.get("dubai-vs-hurghada")!;
    expect([dh.aLabel, dh.bLabel]).toEqual(["دبي", "الغردقة"]);
    const pi = ar.get("palma-vs-irakleion")!;
    expect([pi.aLabel, pi.bLabel]).toEqual(["مايوركا", "كريت"]);
    const cp = ar.get("cancun-vs-punta-cana")!;
    expect(LATIN.test(cp.aLabel + cp.bLabel), `${cp.aLabel} vs ${cp.bLabel}`).toBe(false);
  });

  it("leaves no label in Latin script on the Arabic and Persian pages", () => {
    for (const lang of ["ar", "fa"]) {
      const latin = localizeHolidayPairs(top, lang).flatMap((p) => [p.aLabel, p.bLabel]).filter((l) => LATIN.test(l));
      expect([...new Set(latin)], lang).toEqual([]);
    }
  });

  it("keeps English as the registry wrote it and never touches slugs, flags or order", () => {
    expect(localizeHolidayPairs(top, "en")).toEqual(top);
    const fa = localizeHolidayPairs(top, "fa");
    expect(fa.map((p) => [p.pair, p.a, p.b, p.aCc, p.bCc])).toEqual(top.map((p) => [p.pair, p.a, p.b, p.aCc, p.bCc]));
  });
});

const LATIN = /[A-Za-z]/;
