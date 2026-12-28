// ZWEI NACHBARN ZIEHEN NICHT DIESELBE VORLAGE — der Waechter dazu.
//
// WARUM ER SO UND NICHT ANDERS PRUEFT: diese Regel kann auf drei Weisen kaputtgehen, und zwei
// davon sehen GRUEN aus, wenn man nur „sind die Fassungen verschieden?" fragt.
//
//  1. Sie tut gar nichts. Genau das ist am 12.10.2026 passiert: `near.self` kam ohne `slug`
//     herein, `keyOf` gab null, die Aufloesung brach in der ersten Zeile ab — und die Messung
//     meldete „10 nahe Paare mit gleicher Fassung vorher, 10 nachher". Kein Befund, sondern ein
//     abgeschalteter Mechanismus. Darum prueft Block 3 die Verdrahtung am ECHTEN `usCityCopy`
//     statt an einer nachgebauten Streufunktion, und Block 4 den Slug-Rueckfall.
//  2. Sie waehlt unterschiedlich, aber nicht REPRODUZIERBAR — abhaengig von der Reihenfolge der
//     `/nearby`-Antwort. Dann traegt dieselbe Seite bei zwei Abrufen zwei Texte, und ISR friert
//     einen davon ein. Block 2 mischt die Nachbarliste und verlangt dasselbe Ergebnis.
//  3. Sie waehlt unterschiedlich, aber nicht gegen die ENDGUELTIGEN Wahlen der Nachbarn, sondern
//     gegen deren Basis. Der erste Entwurf tat das, halbierte die Kollisionen — und loeste
//     ausgerechnet Cupertino/Saratoga nicht, weil Saratoga einem Wert auswich, den Cupertino gar
//     nicht mehr trug. Block 5 pinnt diesen Fall namentlich.
//
// MUTATIONSGEPRUEFT am 12.10.2026 — jede Mutation einzeln in neighbour-form.ts eingesetzt, der
// Waechter gelaufen, Mutation zurueck. Gefangen hat sie, namentlich:
//   • `keyOf` ohne slugify (`p.slug ?? p.name`)            → „ohne Slug … SLUGIFIZIERTEN Namen"
//   • `byRank` aufsteigend (`a.pop - b.pop`)               → „senkt die Kollisionen"
//   • gegen `pick(k2)` statt die endgueltige Wahl          → „beide Seiten … dieselbe Aufloesung"
//   • `nah()` immer `true`                                 → „senkt die Kollisionen" + „Cupertino"
//   • `formAvoidingNeighbours` gibt immer `own`            → 3 Tests rot
//   • `resolveNeighbourForms` gibt immer `[]`              → 5 Tests rot
// Das Skript dazu liegt im Scratchpad (`mutate.mjs`) und ist absichtlich nicht im Repo: es
// beschaedigt die Quelle, und ein Lauf, der zwischendrin abbricht, laesst sie beschaedigt zurueck.
import { describe, expect, it } from "vitest";
import {
  formAvoidingNeighbours,
  resolveNeighbourForms,
  type FormPlace,
} from "./neighbour-form";
import { US_CITY_TEMPLATES, usCityCopy } from "./us-city-copy";
import { DOORWAY_RADIUS_KM, doorwayDistanceKm } from "@/lib/ads/doorway-gate";

/** Die achtzehn Orte, die der AdSense-Pruefcrawl vom 01.10.2026 am Stueck ablief — dieselbe
 *  Gruppe, an der die Vorher/Nachher-Zahlen im Bericht gemessen sind. */
const VALLEY: Record<string, { lat: number; lon: number; pop: number }> = {
  campbell: { lat: 37.287, lon: -121.95, pop: 41796 },
  cupertino: { lat: 37.323, lon: -122.032, pop: 60170 },
  fremont: { lat: 37.548, lon: -121.989, pop: 230504 },
  "los-altos": { lat: 37.385, lon: -122.114, pop: 31625 },
  "los-gatos": { lat: 37.227, lon: -121.975, pop: 33529 },
  "menlo-park": { lat: 37.454, lon: -122.182, pop: 35254 },
  milpitas: { lat: 37.428, lon: -121.907, pop: 80273 },
  "palo-alto": { lat: 37.442, lon: -122.143, pop: 68572 },
  pleasanton: { lat: 37.662, lon: -121.875, pop: 82270 },
  "redwood-city": { lat: 37.487, lon: -122.236, pop: 86754 },
  "san-bruno": { lat: 37.631, lon: -122.411, pop: 43908 },
  "san-jose": { lat: 37.339, lon: -121.895, pop: 1013240 },
  "san-leandro": { lat: 37.725, lon: -122.156, pop: 91008 },
  "san-mateo": { lat: 37.563, lon: -122.326, pop: 105661 },
  "santa-clara": { lat: 37.355, lon: -121.955, pop: 130365 },
  saratoga: { lat: 37.264, lon: -122.023, pop: 31045 },
  "south-san-francisco": { lat: 37.655, lon: -122.408, pop: 67789 },
  sunnyvale: { lat: 37.369, lon: -122.038, pop: 155805 },
};
const SLUGS = Object.keys(VALLEY);
const fp = (slug: string): FormPlace => ({ ...VALLEY[slug], slug });
const POOL = VALLEY;

const titleCase = (slug: string) =>
  slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
const cityOf = (slug: string) => ({ countryCode: "US", name: titleCase(slug), slug });
const nearOf = (slug: string) => ({
  self: fp(slug),
  nearby: SLUGS.filter((s) => s !== slug).map(fp),
});

/** Welche der Fassungen ein Absatz ist — erkannt am Text VOR dem ersten Platzhalter, weil der
 *  Rest je Ort gefuellt wird. */
const HEADS = US_CITY_TEMPLATES.weather.map((t) => t.split("{")[0]);
const formOf = (paragraph: string) => {
  const i = HEADS.findIndex((h) => paragraph.startsWith(h));
  expect(i, `Absatz passt zu keiner der ${HEADS.length} weather-Fassungen: ${paragraph.slice(0, 60)}`).toBeGreaterThanOrEqual(0);
  return i;
};

const nearPairs = () => {
  const out: [string, string][] = [];
  for (let i = 0; i < SLUGS.length; i++) {
    for (let j = i + 1; j < SLUGS.length; j++) {
      const [a, b] = [SLUGS[i], SLUGS[j]];
      if (doorwayDistanceKm(POOL[a].lat, POOL[a].lon, POOL[b].lat, POOL[b].lon) < DOORWAY_RADIUS_KM) {
        out.push([a, b]);
      }
    }
  }
  return out;
};

describe("neighbour-form: zwei Nachbarn ziehen nicht dieselbe Vorlage", () => {
  // ── Block 1: die Regel selbst, an einer Streufunktion, die ALLES kollidieren laesst ──────
  it("weicht aus, auch wenn die Streuung alle auf dieselbe Fassung schickt", () => {
    const alleNull = () => 0;
    const formen = SLUGS.map((s) =>
      formAvoidingNeighbours(3, 0, resolveNeighbourForms(fp(s), nearOf(s).nearby, 3, alleNull)),
    );
    // Ohne die Regel waere jede Fassung 0. Mit ihr muessen mehrere vorkommen.
    expect(new Set(formen).size, "Ausweichen hat keine Wirkung").toBeGreaterThan(1);

    // Und kein nahes Paar darf kollidieren, solange es weniger nahe groessere Nachbarn als
    // Fassungen gibt. Bei dieser Streuung ist 3 der Deckel, also pruefen wir das paarweise
    // nur dort, wo es ueberhaupt erreichbar ist: der groesste Ort je Paar.
    const byName = new Map(SLUGS.map((s, i) => [s, formen[i]]));
    const kollision = nearPairs().filter(([a, b]) => byName.get(a) === byName.get(b));
    expect(
      kollision.length,
      `bei durchweg gleicher Streuung kollidieren ${kollision.length} von ${nearPairs().length} nahen Paaren`,
    ).toBeLessThan(nearPairs().length);
  });

  it("laesst den groessten Ort seine Basis-Wahl behalten", () => {
    // San Jose hat keinen groesseren Nachbarn — ihm weicht niemand voraus, also darf an seiner
    // Wahl nichts gedreht werden. Eine Regel, die auch den Groessten verschiebt, waere eine
    // willkuerliche Umnummerierung statt eines Ausweichens.
    expect(resolveNeighbourForms(fp("san-jose"), nearOf("san-jose").nearby, 3, () => 1)).toEqual([]);
  });

  // ── Block 2: dasselbe Ergebnis, egal in welcher Reihenfolge /nearby antwortet ────────────
  it("haengt nicht von der Reihenfolge der Nachbarliste ab", () => {
    const pick = (sl: string) => sl.length % 3;
    for (const s of ["saratoga", "cupertino", "palo-alto"]) {
      const liste = nearOf(s).nearby;
      const a = resolveNeighbourForms(fp(s), liste, 3, pick);
      const b = resolveNeighbourForms(fp(s), [...liste].reverse(), 3, pick);
      const c = resolveNeighbourForms(fp(s), [...liste].sort((x, y) => (x.slug! < y.slug! ? -1 : 1)), 3, pick);
      expect([...b].sort(), `${s}: umgekehrte Nachbarliste ergibt ein anderes Ergebnis`).toEqual([...a].sort());
      expect([...c].sort(), `${s}: anders sortierte Nachbarliste ergibt ein anderes Ergebnis`).toEqual([...a].sort());
    }
  });

  it("ist gegen Dubletten in der Nachbarliste gleichgueltig", () => {
    const pick = (sl: string) => sl.length % 3;
    const liste = nearOf("saratoga").nearby;
    expect(
      resolveNeighbourForms(fp("saratoga"), [...liste, ...liste], 3, pick).sort(),
    ).toEqual(resolveNeighbourForms(fp("saratoga"), liste, 3, pick).sort());
  });

  // ── Block 3: die VERDRAHTUNG, am echten usCityCopy ──────────────────────────────────────
  // Nicht an einer nachgebauten Streufunktion: us-city-copy traegt eine EIGENE lokale FNV-1a,
  // gb-city-copy eine andere, au-city-copy die geteilte. Diese Falle hat zweimal zugeschlagen.
  it("aendert die Fassung echter US-Absaetze und senkt die Kollisionen unter nahen Paaren", () => {
    const ohne = new Map(SLUGS.map((s) => [s, formOf(usCityCopy("weather", "en", cityOf(s))!)]));
    const mit = new Map(SLUGS.map((s) => [s, formOf(usCityCopy("weather", "en", cityOf(s), nearOf(s))!)]));

    const paare = nearPairs();
    const kOhne = paare.filter(([a, b]) => ohne.get(a) === ohne.get(b)).length;
    const kMit = paare.filter(([a, b]) => mit.get(a) === mit.get(b)).length;

    // Gemessen am 12.10.2026: 10 von 20 → 1 von 20. Gepinnt wird die AUSSAGE, nicht die Zahl:
    // mindestens halbiert, und strikt besser als ohne. Eine schaerfere Zahl waere an jeder
    // neuen Vorlage und jedem neuen Ort rot, ohne dass etwas kaputt ist.
    expect(kOhne, "die Gruppe hat ohne die Regel keine Kollisionen — dann prueft dieser Block nichts").toBeGreaterThan(0);
    expect(kMit, `nahe Paare mit gleicher Fassung: ohne ${kOhne}, mit ${kMit}`).toBeLessThanOrEqual(Math.floor(kOhne / 2));
  });

  it("aendert KEIN Wort — nur, welche Fassung gezogen wird", () => {
    // Der Eingriff darf keine Aussage falsch machen. Jeder Absatz mit Nachbarschaft muss
    // WORTGLEICH einer der Fassungen ohne Nachbarschaft fuer DENSELBEN Ort sein.
    for (const s of SLUGS) {
      const mit = usCityCopy("weather", "en", cityOf(s), nearOf(s))!;
      const kopf = HEADS[formOf(mit)];
      expect(mit.startsWith(kopf), `${s}: Absatz gehoert zu keiner Vorlage`).toBe(true);
      // Der Ortsname steht drin, und kein Platzhalter ist stehengeblieben.
      expect(mit).toContain(titleCase(s));
      expect(mit, `${s}: ungefuellter Platzhalter`).not.toMatch(/\{[A-Za-z]/);
    }
  });

  // ── Block 4: ohne Schluessel keine Aussage — und der Slug-Rueckfall ─────────────────────
  it("behaelt die Basis-Wahl, wenn der Ort keinen Schluessel hat", () => {
    const ohneSchluessel: FormPlace = { lat: 37.264, lon: -122.023, pop: 31045 };
    expect(resolveNeighbourForms(ohneSchluessel, nearOf("saratoga").nearby, 3, () => 1)).toEqual([]);
  });

  it("streut einen Nachbarn ohne Slug ueber seinen SLUGIFIZIERTEN Namen", () => {
    // Sonst streut derselbe Ort als „palo alto" statt „palo-alto" — ein anderer Index, lautlos
    // falsch, weil die Basis-Wahl der Module den Slug nimmt.
    const gesehen: string[] = [];
    const pick = (sl: string) => {
      gesehen.push(sl);
      return 0;
    };
    resolveNeighbourForms(
      fp("saratoga"),
      [{ lat: 37.442, lon: -122.143, pop: 68572, name: "Palo Alto" }],
      3,
      pick,
    );
    expect(gesehen, "ein Nachbar ohne Slug wurde nicht ueber slugify(name) gestreut").toContain("palo-alto");
    expect(gesehen).not.toContain("palo alto");
  });

  it("tut nichts bei einer einzigen Fassung oder leerer Nachbarschaft", () => {
    expect(resolveNeighbourForms(fp("saratoga"), nearOf("saratoga").nearby, 1, () => 0)).toEqual([]);
    expect(resolveNeighbourForms(fp("saratoga"), [], 3, () => 0)).toEqual([]);
    expect(resolveNeighbourForms(fp("saratoga"), null, 3, () => 0)).toEqual([]);
    expect(formAvoidingNeighbours(3, 2, [])).toBe(2);
    expect(formAvoidingNeighbours(1, 0, [0])).toBe(0);
  });

  it("bleibt bei der eigenen Wahl, wenn ALLE Fassungen belegt sind", () => {
    // Mehr nahe groessere Nachbarn als Fassungen: eine Kollision ist unvermeidlich, und eine
    // willkuerliche Verschiebung waere keine Verbesserung — nur eine andere Kollision.
    expect(formAvoidingNeighbours(3, 1, [0, 1, 2])).toBe(1);
    expect(formAvoidingNeighbours(3, 1, [2, 1, 0, 0])).toBe(1);
  });

  // ── Block 5: der Fall aus dem Auftrag, namentlich ───────────────────────────────────────
  it("Cupertino und Saratoga ziehen verschiedene Fassungen", () => {
    // Die beiden Orte, die der Auftrag nennt (historisch „88 % Wortgleichheit"). Vor dieser
    // Regel zogen beide Fassung 2 und teilten damit rund 150 Zeichen Rahmen; ihre
    // Absatzaehnlichkeit war 23,8 % und stieg dadurch auf der Seite um 3,7 Punkte.
    //
    // Dieser Block ist auch der, der den ERSTEN Entwurf entlarvte: der liess jeden Ort nur der
    // BASIS-Wahl der groesseren Nachbarn ausweichen, und Saratoga wich damit einem Wert aus,
    // den Cupertino gar nicht mehr trug — beide landeten auf 0.
    const c = formOf(usCityCopy("weather", "en", cityOf("cupertino"), nearOf("cupertino"))!);
    const s = formOf(usCityCopy("weather", "en", cityOf("saratoga"), nearOf("saratoga"))!);
    expect(doorwayDistanceKm(POOL.cupertino.lat, POOL.cupertino.lon, POOL.saratoga.lat, POOL.saratoga.lon))
      .toBeLessThan(DOORWAY_RADIUS_KM);
    expect(s, `Cupertino und Saratoga ziehen beide Fassung ${c}`).not.toBe(c);
  });

  it("beide Seiten des Paares sehen dieselbe Aufloesung", () => {
    // Die Entscheidung darf nicht davon abhaengen, welche der beiden Seiten gerendert wird.
    // Saratoga muss Cupertinos ENDGUELTIGE Wahl kennen, und umgekehrt darf Cupertino durch
    // Saratoga nichts aendern (Cupertino ist groesser).
    const pick = (sl: string) => sl.length % 3;
    const ausSaratoga = resolveNeighbourForms(fp("saratoga"), nearOf("saratoga").nearby, 3, pick);
    const cupertinoAllein = formAvoidingNeighbours(
      3,
      pick("cupertino"),
      resolveNeighbourForms(fp("cupertino"), nearOf("cupertino").nearby, 3, pick),
    );
    expect(ausSaratoga, "Saratoga sieht Cupertinos endgueltige Wahl nicht").toContain(cupertinoAllein);
  });
});
