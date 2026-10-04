import { beforeAll, describe, expect, it } from "vitest";
import { continentSkiHub, countrySkiHub, skiContinentParams, skiCountryParams } from "./ski-region";
import { continentHub, countryHub, continentParams, countryParams } from "./mountains-region";
import { continentSurfHub, countrySurfHub, surfContinentParams, surfCountryParams } from "./surf-region";
import {
  continentBestTimeHub,
  countryBestTimeHub,
  bestTimeContinentParams,
  bestTimeCountryParams,
} from "./besttime-region";
import type { RelatedHubs } from "./region-related";

/**
 * Der Befund vom 04.10.2026 steckte nicht im Bauteil, sondern in den AUFRUFERN: wer
 * `buildRelatedHubs` ohne `continentKeyOfCc` aufruft, bekommt `sameContinent: []`, und die Ansicht
 * zeigt dann die europaeische Liste — auf JEDER Kontinentseite dieselbe. `region-related.test.ts`
 * haelt den Bauteil fest; diese Datei haelt die VERDRAHTUNG der einzelnen Vertikalen an ihren
 * ECHTEN Daten fest. Eine Vertikale, die den Bauteil ohne Zuordnung aufruft, faellt hier auf.
 */
interface Case {
  name: string;
  /** Die Kontinent-Hubs der Vertikalen (Slug) und ihre `related`-Bloecke. */
  continents: () => Promise<Array<[string, RelatedHubs]>>;
  /** EINE Landesseite derselben Vertikalen — dort darf sich nichts geaendert haben. */
  country: () => Promise<RelatedHubs>;
}

const CASES: Case[] = [
  {
    name: "ski",
    continents: async () => skiContinentParams().map((p) => [p.continent, continentSkiHub(p.continent, "en")!.related]),
    country: async () => countrySkiHub(skiCountryParams()[0].country, "en")!.related,
  },
  {
    name: "mountains",
    continents: async () => continentParams().map((p) => [p.continent, continentHub(p.continent, "en")!.related]),
    country: async () => countryHub(countryParams()[0].country, "en")!.related,
  },
  {
    name: "surf",
    continents: async () => surfContinentParams().map((p) => [p.continent, continentSurfHub(p.continent, "en")!.related]),
    country: async () => countrySurfHub(surfCountryParams()[0].country, "en")!.related,
  },
  {
    name: "besttime",
    continents: async () => {
      const slugs = await bestTimeContinentParams();
      const out: Array<[string, RelatedHubs]> = [];
      for (const { continent } of slugs) out.push([continent, (await continentBestTimeHub(continent, "en"))!.related]);
      return out;
    },
    country: async () => (await countryBestTimeHub((await bestTimeCountryParams())[0].country, "en"))!.related,
  },
];

describe.each(CASES)("$name — jede Kontinentseite hat ihre eigene Laenderliste", ({ continents, country }) => {
  let hubs: Array<[string, RelatedHubs]>;
  let countryRelated: RelatedHubs;
  beforeAll(async () => {
    hubs = await continents();
    countryRelated = await country();
  });

  it("kennt mehr als eine Kontinentseite", () => {
    expect(hubs.length).toBeGreaterThan(1);
  });

  it("gibt keinen zwei Kontinentseiten dieselbe Liste", () => {
    // Genau der Befund: fuenf Kontinentseiten, eine Liste.
    const lists = hubs.map(([slug, r]) => [slug, r.sameContinent.map((c) => c.cc).join(",")] as const);
    const nonEmpty = lists.filter(([, l]) => l !== "");
    expect(nonEmpty.length, JSON.stringify(lists)).toBeGreaterThan(1);
    expect(new Set(nonEmpty.map(([, l]) => l)).size, JSON.stringify(nonEmpty)).toBe(nonEmpty.length);
  });

  it("fuehrt jedes Land auf GENAU EINER Kontinentseite", () => {
    // Jedes Land der Liste muss auf der eigenen Kontinentseite auch gezaehlt werden — sonst stuende
    // es unter einem Kontinent, dessen Liste es nicht fuehrt. Tuerkei, Russland, Zypern und Mexiko
    // sind zwischen lib/travel und lib/continents nicht deckungsgleich, und der Bergdatensatz
    // teilt Amerika zusaetzlich auf; die Zuordnung muss deshalb aus der Vertikalen selbst kommen.
    const owner = new Map<string, string>();
    for (const [slug, r] of hubs) for (const c of r.sameContinent) {
      expect(owner.has(c.cc), `${c.cc} steht auf ${owner.get(c.cc)} UND ${slug}`).toBe(false);
      owner.set(c.cc, slug);
    }
    expect(owner.size).toBeGreaterThan(0);
  });

  it("sortiert nach Groesse, wie die uebrigen Listen", () => {
    for (const [slug, r] of hubs) {
      const counts = r.sameContinent.map((c) => c.count);
      expect([...counts].sort((a, b) => b - a), slug).toEqual(counts);
    }
  });

  it("verliert auf der Europa-Seite keinen Link, wenn `european` dort weicht", () => {
    // Die Ansicht blendet `european` aus, sobald `sameContinent` gefuellt ist — sonst stuenden auf
    // der Europa-Seite dieselben Laender zweimal. Das darf nur ADDIEREN, nie wegnehmen: die
    // Einteilung der Vertikalen fuehrt z. B. die Tuerkei in Europa, lib/continents nicht, und
    // umgekehrt waere ein Link weg.
    const eu = hubs.find(([slug]) => slug === "europe")?.[1];
    if (!eu || eu.sameContinent.length === 0) return;
    const own = new Set(eu.sameContinent.map((c) => c.cc));
    const lost = eu.european.map((c) => c.cc).filter((cc) => !own.has(cc));
    expect(lost, `verlorene Laenderlinks auf der Europa-Seite: ${lost.join(",")}`).toEqual([]);
  });

  it("laesst die LAENDERseiten unberuehrt", () => {
    // `sameContinent` haengt an `ctx.continentKey`; auf einer Landesseite bleibt es leer, also
    // bleiben dort Nachbarn + europaeische Liste genau wie vorher — die Aenderung betrifft
    // ausschliesslich die Kontinentseiten.
    expect(countryRelated.sameContinent).toEqual([]);
    expect(countryRelated.european.length).toBeGreaterThan(0);
  });
});
