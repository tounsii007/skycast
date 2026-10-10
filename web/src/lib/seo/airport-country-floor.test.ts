import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  AIRPORT_COUNTRY_MIN_INDEXABLE,
  allAirports,
  countryTileAirports,
  indexableAirportCount,
  indexableAirportCountryCodes,
  isIndexableAirport,
  isIndexableAirportCountry,
} from "./airports";
import { airportCountryCodes, airportCountryFromSlug, airportCountryMetadata } from "@/components/seo/AirportHubView";
import { countrySlugFromCode } from "@/lib/slug";

/**
 * ── Der Indexboden der Flughafen-LAENDERseiten ────────────────────────────────────────────────
 *
 * Anlass: AdSense-Ablehnung „Minderwertige Inhalte" vom 02.10.2026. Im nginx-Log des
 * Pruefcrawls vom 01.10. stehen 28 Seiten unter /airport-weather/country/ — alphabetisch
 * afghanistan bis botswana, also der Anfang der Hub-Liste; 14 davon hatten hoechstens zwei
 * indexierbare Flughaefen. Wortvergleich antarctica gegen aruba: 373 von 388 Woertern gleich.
 *
 * Dieser Waechter prueft die DREI Haelften, die auseinanderlaufen koennen — robots, Anzeigen,
 * Sitemap/Links — gegen EINE Funktion, und er prueft ausdruecklich auch die Faelle, die er
 * NICHT anfassen darf. Ein Tor, das nur die Richtung „sperrt" belegt, ist gruen, sobald es
 * ALLES sperrt.
 */

const META_SRC = resolve(__dirname, "../../components/seo/AirportHubView.tsx");
const AP_SRC = resolve(__dirname, "../../components/seo/AirportWeatherView.tsx");
const SITEMAP_SRC = resolve(__dirname, "./sitemap-source.ts");

/** Alle Landescodes, die ueberhaupt eine Seite haben (ueber den Slug, wie die Route). */
function allCountryCodes(): string[] {
  return airportCountryCodes().map((slug) => airportCountryFromSlug(slug)!).filter(Boolean);
}

describe("isIndexableAirportCountry — die gemessene Verteilung", () => {
  // Die Zahlen, mit denen die Schwelle begruendet ist (airports.json, 11.10.2026). Sie sind
  // hier festgenagelt, weil der Datensatz wandert: kommt eine Charge Flughaefen dazu, soll die
  // Begruendung in airports.ts nachgezogen werden und nicht stillschweigend veralten.
  it("zaehlt 238 Laender, 3.553 indexierbare Flughaefen, 139 indexierbare Laenderseiten", () => {
    expect(allCountryCodes().length).toBe(238);
    expect(allAirports().filter(isIndexableAirport).length).toBe(3_553);
    expect(indexableAirportCountryCodes().length).toBe(139);
  });

  it("die Verteilung, auf der die Schwelle 3 beruht: 11/61/27 Laender mit 0/1/2", () => {
    const hist = (n: number) => allCountryCodes().filter((cc) => indexableAirportCount(cc) === n).length;
    expect([hist(0), hist(1), hist(2), hist(3), hist(4), hist(5)]).toEqual([11, 61, 27, 20, 14, 12]);
  });

  it("der Preis ist gemessen: 99 Seiten fallen aus, sie halten aber nur 115 der 3.553 Flughaefen", () => {
    const excluded = allCountryCodes().filter((cc) => !isIndexableAirportCountry(cc));
    expect(excluded.length).toBe(99);
    expect(excluded.reduce((n, cc) => n + indexableAirportCount(cc), 0)).toBe(115);
  });

  it("die Schwelle ist die Grenze, an der sie steht — kein Land darueber faellt, keines darunter bleibt", () => {
    for (const cc of allCountryCodes()) {
      expect(isIndexableAirportCountry(cc), cc).toBe(indexableAirportCount(cc) >= AIRPORT_COUNTRY_MIN_INDEXABLE);
    }
  });
});

describe("robots — gesperrt wird nur die duenne Gruppe", () => {
  // Die Faelle, die das Tor NICHT anfassen darf. Drei Klassen, mit Absicht:
  //   · grosse Laender, bei denen eine Sperre grober Unsinn waere,
  //   · die Grenze selbst (genau DREI indexierbare Flughaefen) — ein Tor mit `>` statt `>=`
  //     oder mit der Schwelle 4 wird hier rot,
  //   · ein Land, dessen Gesamtbestand gross, dessen indexierbarer Anteil aber klein ist
  //     (Groenland: 64 Flughaefen, 3 indexierbare) — die Zahl, die zaehlt, ist die zweite.
  const MUST_INDEX: Array<[string, string]> = [
    ["germany", "120 Flughaefen"],
    ["united-states", "774 indexierbare"],
    ["france", "gross"],
    ["cyprus", "genau 3 — die Grenze"],
    ["hungary", "genau 3"],
    ["nepal", "genau 3"],
    ["greenland", "3 von 64"],
    ["uruguay", "genau 3"],
    ["iceland", "4"],
    ["switzerland", "5"],
  ];
  // … und die Faelle, die es sperren MUSS. Darunter die beiden Seiten, deren Wortvergleich den
  // Befund getragen hat, und die Stadtstaaten, deren Nachfrage auf die Flughafenseite zeigt.
  const MUST_NOINDEX: Array<[string, string]> = [
    ["aruba", "1 — der gemessene Fall"],
    ["antarctica", "1 — der gemessene Fall"],
    ["singapore", "2, Stadtstaat"],
    ["malta", "2"],
    ["qatar", "2"],
    ["luxembourg", "1"],
    ["monaco", "0"],
    ["jersey", "0"],
    ["fiji", "2 von 25"],
    ["vanuatu", "2 von 30"],
  ];

  it.each(MUST_INDEX)("/%s bleibt indexierbar (%s)", (slug) => {
    const cc = airportCountryFromSlug(slug);
    expect(cc, slug).toBeTruthy();
    expect(indexableAirportCount(cc!)).toBeGreaterThanOrEqual(AIRPORT_COUNTRY_MIN_INDEXABLE);
    const m = airportCountryMetadata("en", cc!);
    expect(m.robots, slug).toBeUndefined();
    // Und die Alternates bleiben vollstaendig: eine indexierbare Seite behaelt ihren
    // hreflang-Cluster. Ein Tor, das beides zusammenwirft, faellt hier auf.
    expect(m.alternates?.languages, slug).toBeTruthy();
  });

  it.each(MUST_NOINDEX)("/%s antwortet noindex, follow (%s)", (slug) => {
    const cc = airportCountryFromSlug(slug);
    expect(cc, slug).toBeTruthy();
    expect(indexableAirportCount(cc!)).toBeLessThan(AIRPORT_COUNTRY_MIN_INDEXABLE);
    const m = airportCountryMetadata("en", cc!);
    expect(m.robots, slug).toEqual({ index: false, follow: true });
    // Dieselbe Form wie eine nicht indexierbare FLUGHAFENseite: Canonical ja, hreflang nein —
    // eine Seite, die nicht in den Index will, bewirbt auch keine Sprachzwillinge.
    expect(m.alternates?.canonical, slug).toBeTruthy();
    expect(m.alternates?.languages, slug).toBeUndefined();
  });

  it("gilt in jeder Sprache, nicht nur auf Englisch", () => {
    for (const lang of ["de", "fr", "ja", "ar"] as const) {
      expect(airportCountryMetadata(lang, "AW").robots, lang).toEqual({ index: false, follow: true });
      expect(airportCountryMetadata(lang, "DE").robots, lang).toBeUndefined();
    }
  });

  it("jedes der 238 Laender antwortet genau das, was die EINE Funktion sagt", () => {
    for (const cc of allCountryCodes()) {
      const robots = airportCountryMetadata("en", cc).robots;
      expect(robots === undefined, cc).toBe(isIndexableAirportCountry(cc));
    }
  });
});

describe("eine Quelle, nicht zwei Listen", () => {
  // Kein Rendern, sondern ein Riegel am Quelltext: das Anzeigen-Tor und das robots-Meta muessen
  // dieselbe FUNKTION lesen. Eine zweite, handgepflegte Liste daneben waere genau die Drift,
  // die ueberhaupt dazu gefuehrt hat, dass die Einzelseiten ein Tor haben und die Ebene darueber
  // nicht — und sie wuerde jedem Test entgehen, der nur Ergebnisse vergleicht.
  it("AirportCountryView wickelt sich in AdsAllowedProvider mit isIndexableAirportCountry", () => {
    const src = readFileSync(META_SRC, "utf8");
    expect(src).toContain("const indexable = isIndexableAirportCountry(cc)");
    expect(src).toContain("<AdsAllowedProvider value={indexable}>");
    expect(src).toContain("...(indexable ? {} : { robots: { index: false, follow: true } })");
  });

  it("die Flughafenseiten selbst haengen ihr Anzeigen-Tor an isIndexableAirport", () => {
    expect(readFileSync(AP_SRC, "utf8")).toContain("<AdsAllowedProvider value={isIndexableAirport(a)}>");
  });

  it("der Hub verlinkt nur die indexierbare Gruppe", () => {
    expect(readFileSync(META_SRC, "utf8")).toContain(
      "airportGroups(lang).filter((g) => isIndexableAirportCountry(g.cc))",
    );
  });

  it("die Sitemap baut die Laenderzeilen aus derselben Funktion", () => {
    expect(readFileSync(SITEMAP_SRC, "utf8")).toContain("indexableAirportCountryCodes()");
  });
});

describe("Sitemap und Seite widersprechen sich nicht", () => {
  // Die Kategorie selbst wird in sitemap-source.test.ts gegen die gebauten Zeilen geprueft (dort
  // steht der db-Mock). Hier die reine Haelfte: die Menge, aus der die Kategorie entsteht, darf
  // keine URL enthalten, deren Seite noindex sagt — und sie muss jede enthalten, die es nicht tut.
  it("jeder Slug, den die Sitemap-Quelle fuehrt, hat eine indexierbare Seite", () => {
    for (const cc of indexableAirportCountryCodes()) {
      expect(airportCountryMetadata("en", cc).robots, cc).toBeUndefined();
      expect(countrySlugFromCode(cc), cc).toBeTruthy();
    }
  });

  it("und keine indexierbare Seite fehlt in der Menge", () => {
    const advertised = new Set(indexableAirportCountryCodes());
    for (const cc of allCountryCodes()) {
      expect(advertised.has(cc), cc).toBe(isIndexableAirportCountry(cc));
    }
  });
});

describe("countryTileAirports — die Messwerte, die der Lead zusagt", () => {
  it("liefert auch dort Kacheln, wo KEIN Flughafen indexierbar ist (die 11 Laender)", () => {
    const zero = allCountryCodes().filter((cc) => indexableAirportCount(cc) === 0);
    expect(zero.length).toBe(11);
    for (const cc of zero) expect(countryTileAirports(cc).length, cc).toBeGreaterThan(0);
  });

  it("deckelt bei sechs und bleibt im Land", () => {
    const us = countryTileAirports("US");
    expect(us.length).toBe(6);
    expect(us.every((a) => a.countryCode === "US")).toBe(true);
  });

  // Die Groessenordnung an einem Land OHNE kuratierten Hub gemessen — in den Vereinigten Staaten
  // steht die Reihe voller Hubs, und O'Hare traegt gar keine Pistenzeile (Klasse 0). Der Hub ist
  // genau deshalb seine eigene Stufe; die Klassenordnung muss darunter trotzdem fallen.
  it("sortiert ohne Hub nach Bahnlaenge, groesste Klasse zuerst", () => {
    for (const cc of ["NO", "ID", "BR", "IN"]) {
      const cls = countryTileAirports(cc).map((a) => a.sizeClass ?? 0);
      expect(cls.length, cc).toBe(6);
      for (let i = 1; i < cls.length; i++) expect(cls[i - 1], `${cc} ${i}`).toBeGreaterThanOrEqual(cls[i]);
    }
  });

  it("empfiehlt keinen geschlossenen Platz", () => {
    for (const cc of allCountryCodes()) {
      expect(countryTileAirports(cc).some((a) => a.kind === "closed"), cc).toBe(false);
    }
  });

  // Die Reihe eines Landes mit kuratierten Hubs besteht AUS ihnen — und zwar auch ohne
  // Pistenzeile: O'Hare hat keine (airport-runways.json fuehrt es nicht) und leitet daher zu
  // Klasse 0 ab. Mit „Hub = Klasse 3" fuehrte die Reihe der Vereinigten Staaten Albuquerque
  // und enthielt O'Hare ueberhaupt nicht.
  it("eine Reihe mit kuratierten Hubs besteht aus ihnen, O'Hare eingeschlossen", () => {
    const us = countryTileAirports("US").map((a) => a.iata);
    expect(us).toContain("ORD");
    expect(us.sort()).toEqual(["ATL", "JFK", "LAX", "MIA", "ORD", "SFO"]);
  });
});
