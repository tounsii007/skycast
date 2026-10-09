// ZEIGT DAS KURATIERTE URLAUBSSLUG AUF DEN ORT, DEN SEIN ETIKETT NENNT?
//
// WARUM DIESE DATEI EXISTIERT. `holiday-dests.guard.test.ts` sagt es selbst: „What is NOT tested
// here is whether a slug resolves to the intended place — that needs the live site." Genau diese
// Luecke hat am 09.10.2026 einen Tier-1-Eintrag getragen. Die Registry fuehrte
//
//     ["irakleio", "Crete", "GR", "grk", 1]
//
// und der Ortsspeicher fuehrt ZWEI Orte:
//
//     Irákleion  GR  35.33, 25.14  137.154   <- Heraklion, KRETA
//     Irákleio   GR  38.05, 23.77   49.642   <- Ηράκλειο Αττικής, ein Athener Nordvorort
//
// `slugify` macht daraus `irakleion` und `irakleio`. Die Seiten „Mallorca vs. Kreta"
// (palma-vs-irakleio), „Kreta vs. Rhodos", „Kreta vs. Zypern" und „Antalya vs. Kreta" standen also
// auf den Koordinaten eines Athener Vorortes — mit „Crete" im Titel, im H1 und im JSON-LD, weil
// `holidayLabel` das Etikett ueber den Ortsnamen legt.
//
// WARUM KEIN VORHANDENER WAECHTER DAS SEHEN KONNTE. Der Kommentar an den Listen sagt
// „Unambiguous, 200-verified; the resolve-guard drops any miss", und das ist wahr: `irakleio`
// RESOLVT. Ein Schutz, der nur Aufloesbarkeit prueft, kann einen aufloesbaren FALSCHEN Ort nicht
// von einem richtigen unterscheiden. Dasselbe gilt fuer jeden Verhaltenstest: die Seite rendert,
// der Titel steht da, die Sitemap ist wohlgeformt. Erst die KOORDINATEN gegen das, was das Etikett
// behauptet, trennen die beiden Faelle.
//
// WAS DIE MESSUNG VOM 09.10.2026 ERGAB. 229 Registry-Zeilen, davon 57 mit einer
// Regionsbehauptung (slugify(Etikett) != slug; die 17 Diakritika-Varianten wie „Cefalù"/cefalu
// behaupten nichts). 45 davon sind offline messbar, und EINE lag daneben: irakleio, 325 km von
// Kreta. Jede andere sass bequem im Gebiet ihres Etiketts — der engste korrekte Fall ist Teneriffa
// mit 40 von 60 km, der weiteste Sizilien mit 81 von 150 km.
//
// ZWEI WEITERE DEFEKTE DERSELBEN KLASSE, die dabei auffielen und mitkorrigiert wurden:
//   • `las-palmas` (DE_HOLIDAY und NOMAD_POOL) traegt kein Gran Canaria. Der einzige Traeger
//     dieses Namens auf der Welt ist ein Dorf in PANAMA mit 1.291 Einwohnern; Gran Canarias
//     Hauptstadt heisst in der Ortsdatenbank `las-palmas-de-gran-canaria` (so steht sie in der
//     Registry, und so steht ihre /weather-URL im live gemessenen surf-coverage-data.ts). Die
//     Registry-Praeambel fuehrt „las-palmas→MX" selbst als bekannte Falle — die Pools hatten den
//     Slug nur nie nachgezogen.
//   • `mahe` (HONEYMOON_POOL) sollte die Seychellen sein und ist Mahē in Kerala, INDIEN
//     (11,7 / 75,53, 41.816) — 3.000 km entfernt. Die Registry fuehrt die Seychellen korrekt als
//     `anse-royale`; der Pool benutzt jetzt denselben Slug.
//
// WARUM DIE OFFLINE-MESSUNG BELASTBAR IST. Die Route loest einen nackten Slug ueber den
// GROESSTEN Traeger dieses Namens auf. Hier liegen zwei eingecheckte Teilmengen vor:
// `nearby-pool` (JEDER Ort der Welt ab 30.000) und `outlook-cities` (die 200 groessten je Land).
// Daraus folgt eine harte Aussage: ist der hier gefundene Gewinner selbst >= 30.000, dann ist er
// AUCH der Gewinner in der vollen Datenbank — jeder Ort, der ihn schlagen koennte, waere ebenfalls
// >= 30.000 und stuende damit in `nearby-pool`. Unter 30.000 ist das Urteil nur ein Hinweis, und
// Slugs, die in keiner der beiden Teilmengen stehen, sind offline GAR NICHT messbar; sie werden
// unten gezaehlt und nicht stillschweigend als gruen verbucht. Irákleio (49.642) und Irákleion
// (137.154) liegen beide darueber, der Befund ist also bewiesen, nicht geschaetzt.
//
// WAS HIER NOCH OFFEN IST (nicht messbar, bewusst nicht geraten):
//   • `mahon` steht in DE_HOLIDAY fuer Menorca. Kein Ort dieses Namens ist in einer der beiden
//     Teilmengen (Maó liegt unter 30.000), die Registry-Praeambel nennt aber „mahon→AR"
//     (Argentinien) als Falle und benutzt fuer Menorca `ciutadella`. Das riecht nach demselben
//     Defekt, ist hier aber nicht beweisbar.
//   • Die Registry-Zeile `["lanzarote", "Lanzarote", "ES", "can", 2]` widerspricht dem Kommentar
//     an DE_HOLIDAY, der „lanzarote→Mexico" als Falle nennt und `arrecife` als Ersatz. Einer der
//     beiden Kommentare ist veraltet; offline nicht entscheidbar.
import { describe, it, expect } from "vitest";
import { OUTLOOK_CITIES } from "@/lib/outlook-cities";
import { NEARBY_POOL } from "@/lib/nearby-pool";
import { slugify } from "@/lib/slug";
import { HOLIDAY_DESTS, CURATED_DESTINATION_SLUGS } from "./compare-pairs";
import { ISLAND_REGION_SLUGS } from "./holiday-labels";

type Ort = { name: string; countryCode: string; lat: number; lon: number; pop: number };

/** Slug → der GROESSTE Traeger dieses Namens, also der Ort, auf den ein nackter Slug zeigt. */
const GROESSTER = (() => {
  const m = new Map<string, Ort>();
  const add = (c: Ort) => {
    const k = slugify(c.name);
    if (!k) return;
    const cur = m.get(k);
    if (!cur || c.pop > cur.pop) m.set(k, c);
  };
  for (const c of NEARBY_POOL) add(c);
  for (const c of OUTLOOK_CITIES) add(c);
  return m;
})();

/** Ab hier ist das Urteil BEWIESEN und nicht nur ein Hinweis (siehe Kopf). */
const BEWEISBAR_AB = 30_000;

/**
 * Wo das ETIKETT liegt: Mittelpunkt und ein GROSSZUEGIGER Radius in km, der die ganze Region
 * deckt (Kreta ist 260 km lang, die Azoren spannen 600 km, die Malediven 800).
 *
 * Aus Weltwissen getippt und NICHT aus dem Ortsspeicher abgeleitet — eine Referenz, die sich aus
 * dem gemessenen Wert speist, prueft den Wert, den sie setzt. Grosszuegig heisst: ein Treffer
 * dieses Tests ist kein Rundungsfehler, sondern ein Ort in einer anderen Gegend. Gemessen sitzt
 * der engste korrekte Fall bei zwei Dritteln seines Radius, der Defekt lag beim Doppelten.
 */
const ETIKETT_ORT: Array<readonly [string, number, number, number]> = [
  ["palma", 39.60, 2.95, 80],                        // Mallorca
  ["santa-cruz-de-tenerife", 28.29, -16.60, 60],     // Tenerife
  ["puerto-del-rosario", 28.40, -14.00, 70],         // Fuerteventura
  ["irakleion", 35.25, 24.80, 150],                  // Crete
  ["fira", 36.40, 25.43, 25],                        // Santorini
  ["rodos", 36.20, 27.95, 60],                       // Rhodes
  ["palermo", 37.60, 14.00, 150],                    // Sicily
  ["cagliari", 40.10, 9.05, 150],                    // Sardinia
  ["paphos", 35.00, 33.20, 120],                     // Cyprus
  ["valletta", 35.90, 14.45, 30],                    // Malta
  ["funchal", 32.75, -17.00, 40],                    // Madeira
  ["ponta-delgada", 38.00, -27.50, 400],             // Azores
  ["faro", 37.15, -8.20, 80],                        // Algarve
  ["houmt-souk", 33.80, 10.90, 35],                  // Djerba
  ["muscat", 21.50, 57.00, 500],                     // Oman
  ["denpasar", -8.40, 115.15, 70],                   // Bali
  ["mataram", -8.60, 116.35, 60],                    // Lombok
  ["male", 3.50, 73.20, 500],                        // Maldives
  ["port-louis", -20.28, 57.55, 40],                 // Mauritius
  ["anse-royale", -4.65, 55.47, 400],                // Seychellen
  ["colombo", 7.60, 80.70, 250],                     // Sri Lanka
  ["cabo-san-lucas", 22.95, -109.90, 40],            // Los Cabos
  ["varadero", 21.80, -79.50, 600],                  // Cuba
  ["montego-bay", 18.13, -77.28, 120],               // Jamaica
  ["oranjestad", 12.52, -69.97, 25],                 // Aruba
  ["willemstad", 12.17, -68.98, 30],                 // Curaçao
  ["bridgetown", 13.18, -59.55, 25],                 // Barbados
  ["nassau", 24.50, -77.50, 350],                     // Bahamas
  ["san-juan", 18.22, -66.45, 100],                  // Puerto Rico
  ["castries", 13.90, -60.98, 30],                   // St. Lucia
  ["honolulu", 20.80, -156.50, 400],                 // Hawaii
  ["papeete", -17.65, -149.45, 40],                  // Tahiti
  ["nadi", -17.80, 178.00, 350],                     // Fiji
  ["westerland", 54.90, 8.33, 30],                   // Sylt
  ["sarande", 39.87, 20.01, 20],                     // Saranda
  ["espargos", 16.73, -22.93, 25],                   // Sal
  ["sal-rei", 16.10, -22.80, 30],                    // Boa Vista
  ["vila-baleira", 33.07, -16.33, 20],               // Porto Santo
  ["noosa-heads", -26.40, 153.09, 25],               // Noosa
  ["ciutadella", 39.95, 4.10, 40],                   // Menorca
  ["las-palmas-de-gran-canaria", 27.96, -15.60, 40], // Gran Canaria
  ["santa-cruz-de-la-palma", 28.65, -17.87, 30],     // La Palma
  ["san-sebastian-de-la-gomera", 28.11, -17.22, 25], // La Gomera
  ["providenciales", 21.75, -71.80, 150],            // Turks & Caicos
  ["ostseebad-binz", 54.42, 13.40, 40],              // Rügen
  ["sankt-peter-ording", 54.31, 8.64, 15],           // St. Peter-Ording
  ["den-burg", 53.06, 4.80, 20],                     // Texel
  ["ronne", 55.13, 14.92, 30],                       // Bornholm
  ["visby", 57.50, 18.50, 80],                       // Gotland
  ["borgholm", 56.75, 16.65, 80],                    // Öland
  ["vaitape", -16.50, -151.74, 20],                  // Bora Bora
  ["noumea", -21.50, 165.50, 300],                   // New Caledonia
  ["port-vila", -17.70, 168.30, 500],                // Vanuatu
  ["avarua", -21.23, -159.78, 20],                   // Rarotonga
  ["george-town", 5.40, 100.25, 40],                 // Penang
  ["cebu-city", 10.40, 123.80, 130],                 // Cebu
  ["kahului", 20.80, -156.33, 40],                   // Maui
];
const REFERENZ = new Map(ETIKETT_ORT.map(([slug, lat, lon, km]) => [slug, { lat, lon, km }]));

function km(a: { lat: number; lon: number }, bLat: number, bLon: number): number {
  const rad = (x: number) => (x * Math.PI) / 180;
  const dLat = rad(bLat - a.lat);
  const dLon = rad(bLon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(bLat)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Die Zeilen, deren Etikett eine ANDERE Entitaet nennt als der Slug — nur dort kann ein Etikett
 *  luegen. „Cefalù"/cefalu oder „Durrës"/durres sind Schreibvarianten und behaupten nichts. */
const MIT_REGIONSBEHAUPTUNG = HOLIDAY_DESTS.filter((d) => slugify(d.label) !== d.slug);

describe("Etikett gegen Ort: die Registry behauptet eine Region", () => {
  it("fuehrt genau die 57 Zeilen mit Regionsbehauptung, die gemessen wurden", () => {
    // Als Gleichheit, nicht als Mindestmass: eine neue Zeile mit Etikett muss AUFFALLEN, damit
    // sie eine Referenz bekommt, statt durch einen >=-Vergleich zu rutschen.
    expect(MIT_REGIONSBEHAUPTUNG.length).toBe(57);
    expect(HOLIDAY_DESTS.length).toBe(229);
    // Die Diakritika-Varianten: Etikett != Slug, aber slugify-gleich. Sie brauchen keine Referenz.
    const varianten = HOLIDAY_DESTS.filter(
      (d) => slugify(d.label) === d.slug && d.label.toLowerCase().replace(/[^a-z]/g, "") !== d.slug.replace(/-/g, ""),
    );
    expect(varianten.length).toBe(17);
  });

  it("hat fuer JEDE Regionsbehauptung eine Referenz, und keine Referenz ohne Zeile", () => {
    // Die Ratsche: ein neues Etikett ohne Angabe, WO die Region liegt, faellt hier und nicht erst
    // als falsche Seite auf. Und eine Referenz, deren Zeile verschwunden ist, bleibt nicht liegen.
    const ohneReferenz = MIT_REGIONSBEHAUPTUNG.filter((d) => !REFERENZ.has(d.slug)).map((d) => `${d.slug} ("${d.label}")`);
    expect(ohneReferenz).toEqual([]);
    const ohneZeile = [...REFERENZ.keys()].filter((s) => !MIT_REGIONSBEHAUPTUNG.some((d) => d.slug === s));
    expect(ohneZeile).toEqual([]);
  });

  it("loest jede Regionsbehauptung in das Gebiet auf, das ihr Etikett nennt", () => {
    const daneben: string[] = [];
    let messbar = 0;
    let beweisbar = 0;
    for (const d of MIT_REGIONSBEHAUPTUNG) {
      const ref = REFERENZ.get(d.slug)!;
      const ort = GROESSTER.get(d.slug);
      if (!ort) continue; // offline nicht messbar — unten als Zahl festgehalten
      messbar++;
      if (ort.pop >= BEWEISBAR_AB) beweisbar++;
      const abstand = km(ort, ref.lat, ref.lon);
      if (abstand > ref.km) {
        daneben.push(`${d.slug} ("${d.label}"): ${Math.round(abstand)} km von ${d.label} entfernt, erlaubt ${ref.km} — aufgeloest auf ${ort.name} ${ort.countryCode} ${ort.lat},${ort.lon} (${ort.pop})`);
      }
    }
    expect(daneben).toEqual([]);
    // Die gemessenen Zahlen als Gleichheit: 45 der 57 Zeilen sind offline messbar, 30 davon
    // ueber der Beweisschranke. Faellt eine Zahl, hat eine Teilmenge sich geaendert und die
    // Aussage dieses Tests ist eine andere als die gemessene.
    expect(messbar).toBe(45);
    expect(beweisbar).toBe(30);
    expect(MIT_REGIONSBEHAUPTUNG.length - messbar).toBe(12);
  });

  it("nennt die drei korrigierten Slugs beim Namen", () => {
    // Ein Rueckfall auf die alten Werte ist ein Einzeiler im Diff und faellt sonst niemandem auf.
    const slugs = new Set(HOLIDAY_DESTS.map((d) => d.slug));
    expect(slugs.has("irakleion")).toBe(true);
    expect(slugs.has("irakleio")).toBe(false);
    expect(ISLAND_REGION_SLUGS.has("irakleion")).toBe(true);
    expect(ISLAND_REGION_SLUGS.has("irakleio")).toBe(false);
    expect(CURATED_DESTINATION_SLUGS.has("las-palmas")).toBe(false);
    expect(CURATED_DESTINATION_SLUGS.has("las-palmas-de-gran-canaria")).toBe(true);
    expect(CURATED_DESTINATION_SLUGS.has("mahe")).toBe(false);
    expect(CURATED_DESTINATION_SLUGS.has("anse-royale")).toBe(true);
    // Kreta auf 35,33/25,14 — der Athener Vorort lag auf 38,05/23,77.
    const kreta = GROESSTER.get("irakleion")!;
    expect(kreta.lat).toBeGreaterThan(35);
    expect(kreta.lat).toBeLessThan(35.7);
    expect(kreta.pop).toBe(137154);
  });

  it("laesst jedes Etikett der Registry ins Land der Zeile fallen", () => {
    // Billig und automatisch: faengt die „tenerife→Kolumbien"-Klasse ohne jede Referenz.
    const falschesLand = HOLIDAY_DESTS.map((d) => ({ d, ort: GROESSTER.get(d.slug) }))
      .filter(({ d, ort }) => ort && ort.countryCode !== d.cc)
      .map(({ d, ort }) => `${d.slug} (${d.cc}) loest auf ${ort!.name}/${ort!.countryCode}`);
    expect(falschesLand).toEqual([]);
  });
});

describe("Etikettlose Zielslugs: zwei strukturelle Regeln statt 154 Referenzen von Hand", () => {
  // Die Pools tragen nackte Slugs ohne Etikett, also gibt es dort keine Behauptung, die man gegen
  // Koordinaten halten koennte. Beide Regeln unten brauchen deshalb KEINE Referenz — sie fallen
  // aus dem Ortsspeicher selbst. Gegengeprueft am 09.10.2026: mit den alten Werten schlaegt R1
  // bei `irakleio` (und bei `mahe`) an, R2 bei `las-palmas`; mit den korrigierten sind beide leer.
  it("R1: kein Zielslug hat im GLEICHEN Land einen Namensnachbarn, der ihn fortsetzt und doppelt so gross ist", () => {
    // Die irakleio-Form: «Irákleio» und «Irákleion» sind zwei Namen, ein Buchstabe Unterschied,
    // Faktor 2,8 bei der Einwohnerzahl — und der kleinere stand als „Kreta" in der Registry.
    const treffer: string[] = [];
    for (const slug of CURATED_DESTINATION_SLUGS) {
      const ort = GROESSTER.get(slug);
      if (!ort) continue;
      for (const [k, nachbar] of GROESSTER) {
        if (k === slug || !k.startsWith(slug)) continue;
        if (nachbar.countryCode !== ort.countryCode || nachbar.pop < 2 * ort.pop) continue;
        treffer.push(`${slug} (${ort.name}, ${ort.pop}) wird von ${k} (${nachbar.name}, ${nachbar.pop}) ueberragt`);
      }
    }
    expect(treffer).toEqual([]);
  });

  it("R2: kein Zielslug ist der abgeschnittene Anfang eines Registry-Slugs", () => {
    // Die las-palmas-Form: die Registry hat sich bewusst fuer `las-palmas-de-gran-canaria`
    // entschieden, weil der kurze Name woanders hinzeigt — und die Pools behielten den kurzen.
    const registry = new Set(HOLIDAY_DESTS.map((d) => d.slug));
    const treffer: string[] = [];
    for (const slug of CURATED_DESTINATION_SLUGS) {
      for (const r of registry) {
        if (r !== slug && r.startsWith(`${slug}-`)) treffer.push(`${slug} neben dem Registry-Slug ${r}`);
      }
    }
    expect(treffer).toEqual([]);
  });

  it("prueft die Zielmenge, die der Einwohner-Schutz UEBERSPRINGT", () => {
    // Gemessen am 09.10.2026: 289 Slugs, 229 davon Registry-Zeilen, 60 nur in den Pools. Als
    // UNTERGRENZE und nicht als Gleichheit, weil ein neues Ziel die Menge legitim vergroessert —
    // gefaehrlich ist die andere Richtung: schrumpft sie auf die Registry zusammen, laufen R1 und
    // R2 nicht mehr ueber die Pools und werden still gruen, ohne dass eine Prueffrage entfaellt.
    expect(CURATED_DESTINATION_SLUGS.size).toBeGreaterThanOrEqual(289);
    expect(CURATED_DESTINATION_SLUGS.size).toBeGreaterThan(HOLIDAY_DESTS.length + 50);
    for (const d of HOLIDAY_DESTS) expect(CURATED_DESTINATION_SLUGS.has(d.slug)).toBe(true);
  });
});
