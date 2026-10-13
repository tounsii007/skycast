import { describe, it, expect } from "vitest";
import { travelDestinationsSlice, type TravelListKey } from "./travel-destinations";
import {
  AFRICA,
  ASIA,
  BEACHES,
  CITIES,
  COLDEST,
  HISTORIC,
  HOTTEST,
  INDUSTRIAL,
  ISLANDS,
  LAKE,
  MIDDLE_EAST,
  MOUNTAINS,
  PARTY,
  SKI,
  type Destination,
} from "./travel-data";
import { localizedBlurb, TRAVEL_BLURB_LANGS } from "./travel-blurbs";
import { DICT_LOCALES } from "./i18n-dict";

// DIE SCHEIBE MUSS DASSELBE SAGEN WIE DER ALTE WEG — fuer jedes Ziel und jede Sprache.
//
// Hintergrund (docs/pagespeed-plan-2026-10-12.md, B3/B13): bis zum 12.10.2026 rief
// `components/travel/TravelExplorer.tsx` im Browser `localizedBlurb(dest.blurb, code)` gegen ein
// Woerterbuch aus 33 Sprachdateien auf, das deshalb im Buendel von `/travel-weather` lag —
// 1.583 KB brotli / 7.223 KB roh, mit JEDER Schlagzeile genau 33 mal, einmal je Sprache. Jetzt
// loest der Server sie auf (`travelDestinationsSlice`) und die Karte zeigt `dest.blurb`
// unveraendert an.
//
// Das ist der Teil, der schiefgehen kann, und er ist nicht sichtbar: eine Scheibe, die die
// englische Fassung ausliefert, sieht funktionierend aus — der Besucher merkt nur, dass seine
// Sprache fehlt. Darum vergleicht dieser Test Zeile fuer Zeile gegen den ALTEN Weg, ueber alle
// 34 ausgelieferten Sprachen und alle rund 3.900 kuratierten Ziele.
//
// Dasselbe Muster wie `place-i18n-client.equivalence.test.ts` aus der P0-2-Runde.

/** Die Quelllisten, Schluessel fuer Schluessel wie `travelDestinationsSlice` sie fuellt. */
const QUELLE: Record<Exclude<TravelListKey, "dynamic">, Destination[]> = {
  cities: CITIES,
  middleEast: MIDDLE_EAST,
  beaches: BEACHES,
  islands: ISLANDS,
  ski: SKI,
  mountains: MOUNTAINS,
  historic: HISTORIC,
  lake: LAKE,
  industrial: INDUSTRIAL,
};

describe("die Reiseziel-Scheibe ist gleichwertig mit dem alten Client-Weg", () => {
  it("prueft ueberhaupt etwas: Sprachen, Listen und Ziele sind da", () => {
    // Drei stille Nuller, die jede Behauptung darunter gegenstandslos machen wuerden.
    expect(DICT_LOCALES.length).toBeGreaterThan(30);
    expect(TRAVEL_BLURB_LANGS.length).toBe(33);
    const ziele = Object.values(QUELLE).reduce((n, l) => n + l.length, 0);
    expect(ziele).toBeGreaterThan(3000);
    // Und: es gibt ueberhaupt Schlagzeilen zu uebersetzen.
    expect(Object.values(QUELLE).flat().filter((d) => d.blurb).length).toBeGreaterThan(500);
  });

  it.each(DICT_LOCALES)("%s: jede Liste traegt dieselben Ziele in derselben Reihenfolge", (lang) => {
    const slice = travelDestinationsSlice(lang);
    expect(slice.lang).toBe(lang.split("-")[0]);
    for (const [key, quelle] of Object.entries(QUELLE)) {
      const haben = slice.lists[key as TravelListKey];
      expect(haben.length, `${lang}/${key}: Laenge`).toBe(quelle.length);
      // Name, Land und Koordinaten muessen unveraendert durchgehen — `destinationId` und die
      // Favoriten haengen am NAMEN, nicht an der Uebersetzung.
      expect(
        haben.map((d) => `${d.name}|${d.country}|${d.countryCode}|${d.lat}|${d.lon}`),
        `${lang}/${key}: Ziele`,
      ).toEqual(quelle.map((d) => `${d.name}|${d.country}|${d.countryCode}|${d.lat}|${d.lon}`));
    }
  });

  it.each(DICT_LOCALES)("%s: jede Schlagzeile ist genau die, die der Client vorher baute", (lang) => {
    const base = lang.split("-")[0];
    const slice = travelDestinationsSlice(lang);
    const falsch: string[] = [];
    let geprueft = 0;
    for (const [key, quelle] of Object.entries(QUELLE)) {
      const haben = slice.lists[key as TravelListKey];
      for (let i = 0; i < quelle.length; i++) {
        const erwartet = quelle[i].blurb ? localizedBlurb(quelle[i].blurb, base) : undefined;
        const ist = haben[i].blurb;
        geprueft++;
        if (ist !== erwartet) falsch.push(`${lang}/${key}[${i}] ${quelle[i].name}: ${JSON.stringify(ist)} statt ${JSON.stringify(erwartet)}`);
      }
    }
    expect(geprueft).toBeGreaterThan(3000);
    expect(falsch.slice(0, 8)).toEqual([]);
  });

  it("der dynamische Vorrat ist entdoppelt, gedeckelt und lokalisiert", () => {
    const slice = travelDestinationsSlice("de");
    const pool = slice.lists.dynamic;
    // Deckel aus dem alten Modulkopf von TravelExplorer: `.slice(0, 360)`, unter dem
    // Stapellimit von /api/briefs (400), damit der Vorrat EINEN Abruf kostet.
    expect(pool.length).toBe(360);
    expect(new Set(pool.map((d) => d.name)).size).toBe(pool.length);

    // DIE REIHENFOLGE IST HIER EINE SACHFRAGE, nicht Geschmack: derselbe Ortsname kommt in
    // zwei Listen mit VERSCHIEDENER Schlagzeile vor, und die Entdoppelung behaelt die erste.
    // Basra steht in HOTTEST als „Glühend heißer Flusshafen" und in MIDDLE_EAST als
    // „Südlicher Flusshafen" — welche der Besucher sieht, entscheidet allein diese Reihenfolge.
    // Sie muss darum Glied fuer Glied die des alten Modulkopfes sein (erst beim Schreiben
    // dieses Tests aufgefallen, mit MIDDLE_EAST vor HOTTEST gesucht und falsch verglichen).
    const POOL_REIHENFOLGE = [
      ...HOTTEST, ...COLDEST, ...MIDDLE_EAST, ...AFRICA, ...ASIA, ...CITIES,
      ...BEACHES, ...ISLANDS, ...PARTY, ...MOUNTAINS, ...HISTORIC, ...LAKE,
    ];
    const erste = new Map<string, Destination>();
    for (const d of POOL_REIHENFOLGE) if (!erste.has(d.name)) erste.set(d.name, d);

    expect(pool.map((d) => d.name)).toEqual([...erste.keys()].slice(0, 360));
    for (const d of pool) {
      const quelle = erste.get(d.name)!;
      expect(d.blurb, `dynamic/${d.name}`).toBe(quelle.blurb ? localizedBlurb(quelle.blurb, "de") : undefined);
    }
  });

  it("eine Sprache ohne eigenes Woerterbuch faellt auf die englische Schlagzeile zurueck", () => {
    // Der Rueckfall von `localizedBlurb` ist seit jeher die englische Bildunterschrift; die
    // Scheibe darf daran nichts aendern, sonst stuende dort plötzlich nichts.
    const ohne = DICT_LOCALES.filter((l) => !(TRAVEL_BLURB_LANGS as readonly string[]).includes(l.split("-")[0]));
    expect(ohne.length, "keine woerterbuchlose Sprache mehr — Gegenprobe gegenstandslos").toBeGreaterThan(0);
    for (const lang of ohne) {
      const slice = travelDestinationsSlice(lang);
      const mitBlurb = slice.lists.cities.find((_, i) => CITIES[i].blurb);
      const idx = CITIES.findIndex((d) => d.blurb);
      if (idx < 0 || !mitBlurb) continue;
      expect(slice.lists.cities[idx].blurb, `${lang}: Rueckfall`).toBe(localizedBlurb(CITIES[idx].blurb, lang.split("-")[0]));
    }
  });
});
