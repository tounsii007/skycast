// WAHLKREISE SIND KEINE ORTE — der Waechter dazu.
//
// Diese Regel kann auf vier Weisen kaputtgehen, und drei davon sehen GRUEN aus:
//
//  1. Sie wird nie aufgerufen. `isElectoralDistrict` liefert brav `true`, aber die Seite setzt
//     ihr `robots` ueber `primaryCityRobots`, und wenn die Kette den Laendercode unterwegs
//     verliert, greift nichts. Block 2 prueft deshalb `primaryCityRobots` — den Aufruf, den die
//     echte Route macht — und nicht nur das Praedikat.
//  2. Sie trifft einen ECHTEN Ort. Zwei der zwanzig gefundenen Slugs sind Montrealer
//     Arrondissements mit eigenen Einwohnern. Block 3 pinnt sie namentlich als indexierbar.
//  3. Sie wirkt im Robots-Tor, aber die URL bleibt im Sitemap. Genau dieser Widerspruch lag am
//     12.10.2026 live vor: vier Wahlkreise antworteten `noindex, follow` UND standen im
//     Sitemap. Block 4 prueft den Pfadfilter.
//  4. Sie laeuft ins Leere, weil der Laendercode fehlt. Dann darf sie NICHTS sperren — Block 5.
//
// MUTATIONSGEPRUEFT am 12.10.2026, siehe die Tabelle im Bericht
// (auswertung/seo-recovery-p4-wahlkreise-2026-10-12.md).
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  ELECTORAL_DISTRICT_COUNT,
  electoralDistrictKeys,
  isElectoralDistrict,
  isElectoralDistrictPath,
} from "./electoral-districts";
import { primaryCityRobots, cityIndexRobots } from "./robots";

/** Die vierzehn, die am 12.10.2026 live INDEXIERBAR waren — gemessen, nicht vermutet. */
const WAR_INDEXIERBAR = [
  "beaches-east-york",
  "eglinton-lawrence",
  "etobicoke-lakeshore",
  "humber-river-black-creek",
  "scarborough-agincourt",
  "scarborough-centre",
  "scarborough-guildwood",
  "scarborough-rouge-park",
  "scarborough-southwest",
  "spadina-fort-york",
  "toronto-danforth",
  "university-rosedale",
  "york-centre",
  "york-south-weston",
];

/** Die vier, die schon `noindex, follow` antworteten — aber im Sitemap standen. */
const WAR_SCHON_NOINDEX = ["don-valley-east", "don-valley-north", "don-valley-west", "scarborough-north"];

/** Die zwei echten Montrealer Arrondissements, die NICHT in die Liste gehoeren. */
const ECHTE_BEZIRKE = ["ahuntsic-cartierville", "rosemont-la-petite-patrie"];

const ca = (slug: string, pop = 100_000) => ({ countryCode: "CA", slug, pop, name: slug });
const indiziert = (r: ReturnType<typeof primaryCityRobots>) => (r as { index?: boolean })?.index !== false;

describe("Wahlkreise sind keine Orte", () => {
  // ── Block 1: die Liste selbst ───────────────────────────────────────────────────────────
  it("fuehrt genau die achtzehn gemessenen Eintraege", () => {
    expect(ELECTORAL_DISTRICT_COUNT).toBe(WAR_INDEXIERBAR.length + WAR_SCHON_NOINDEX.length);
    expect([...electoralDistrictKeys()].sort()).toEqual(
      [...WAR_INDEXIERBAR, ...WAR_SCHON_NOINDEX].map((s) => `ca/${s}`).sort(),
    );
  });

  it("erkennt jeden davon, auch in anderer Schreibweise", () => {
    for (const slug of [...WAR_INDEXIERBAR, ...WAR_SCHON_NOINDEX]) {
      expect(isElectoralDistrict(ca(slug)), slug).toBe(true);
      // Der Laendercode kommt aus der DB gross, der Slug kann gemischt kommen.
      expect(isElectoralDistrict({ countryCode: "ca", slug: slug.toUpperCase() }), slug).toBe(true);
    }
  });

  // ── Block 2: das greift auf der ECHTEN Seite ────────────────────────────────────────────
  it("macht jeden Wahlkreis ueber primaryCityRobots noindex — den Aufruf, den die Route macht", () => {
    // Nicht `isElectoralDistrict` prueft dieser Block, sondern die Kette
    // primaryCityRobots → cityDataRobots → cityIndexRobots. Verliert sie den Laendercode
    // unterwegs, ist das Praedikat richtig und die Seite trotzdem indexierbar.
    for (const slug of [...WAR_INDEXIERBAR, ...WAR_SCHON_NOINDEX]) {
      expect(indiziert(primaryCityRobots(ca(slug), true)), `${slug} ist noch indexierbar`).toBe(false);
      expect(indiziert(cityIndexRobots(ca(slug))), `${slug} (sekundaer) ist noch indexierbar`).toBe(false);
    }
  });

  it("sperrt sie auch mit sechsstelliger Einwohnerzahl", () => {
    // Diese Zeilen tragen die Bevoelkerung des WAHLKREISES — sechsstellig. Eine Regel, die
    // nach der Wertpruefung stuende, waere fuer genau diese Faelle wirkungslos.
    for (const slug of WAR_INDEXIERBAR) {
      expect(indiziert(primaryCityRobots(ca(slug, 980_000), true)), slug).toBe(false);
    }
  });

  // ── Block 3: echte Orte bleiben ─────────────────────────────────────────────────────────
  it("laesst die zwei Montrealer Arrondissements indexierbar", () => {
    // Ahuntsic-Cartierville und Rosemont–La Petite-Patrie tragen denselben Namen als Wahlkreis
    // UND als Verwaltungsbezirk mit eigenen Einwohnern. Der Bezirk ist der aeltere und der, nach
    // dem Menschen suchen. Eine Regel, die sie mitnimmt, kostet zwei richtige Seiten.
    for (const slug of ECHTE_BEZIRKE) {
      expect(isElectoralDistrict(ca(slug)), slug).toBe(false);
      expect(indiziert(primaryCityRobots(ca(slug, 134_000), true)), slug).toBe(true);
      expect(isElectoralDistrictPath(`/weather/canada/${slug}`), slug).toBe(false);
    }
  });

  it("greift nicht in anderen Laendern und nicht bei echten Doppelnamen", () => {
    // Ein Namensmuster auf „Name–Name" haette diese getroffen. Darum ist der Schluessel
    // LAND PLUS SLUG und die Liste handgeprueft.
    for (const slug of ["sarria-sant-gervasi", "horta-guinardo", "sants-montjuic", "stoke-on-trent", "newcastle-under-lyme"]) {
      expect(isElectoralDistrict({ countryCode: "ES", slug }), slug).toBe(false);
      expect(isElectoralDistrict({ countryCode: "GB", slug }), slug).toBe(false);
    }
    // Derselbe Slug in einem anderen Land ist ein anderer Ort.
    expect(isElectoralDistrict({ countryCode: "US", slug: "york-centre" })).toBe(false);
    expect(isElectoralDistrict({ countryCode: "GB", slug: "scarborough-centre" })).toBe(false);
  });

  // ── Block 4: raus aus dem Sitemap ───────────────────────────────────────────────────────
  it("filtert jeden Wahlkreis aus dem Staedte-Sitemap", () => {
    for (const slug of [...WAR_INDEXIERBAR, ...WAR_SCHON_NOINDEX]) {
      expect(isElectoralDistrictPath(`/weather/canada/${slug}`), slug).toBe(true);
    }
  });

  it("laesst jeden anderen Pfad unberuehrt", () => {
    for (const p of [
      "/weather/canada/toronto",
      "/weather/canada/scarborough",
      "/weather/canada/montreal",
      "/weather/united-states/york-centre",
      "/rain-nowcast/canada/york-south-weston",
      "/weather/canada/york-south-weston/",
      "/weather/canada",
      "",
    ]) {
      expect(isElectoralDistrictPath(p), p).toBe(false);
    }
  });

  it("ist im Sitemap-Weg wirklich verdrahtet", () => {
    // Ohne diesen Griff waere die ganze Pfadpruefung ein ungenutztes Modul — und der Waechter
    // oben trotzdem gruen. Geprueft wird der NAME, nicht die Zeile: eine festgenagelte
    // Aufrufform meldet jede Erweiterung als Defekt (siehe gb-city-copy.test.ts, zweimal).
    const src = readFileSync(resolve(process.cwd(), "src/app/sitemaps/[file]/route.ts"), "utf8");
    expect(src).toMatch(/import \{[^}]*\bisElectoralDistrictPath\b[^}]*\} from "@\/lib\/seo\/electoral-districts";/);
    expect(src, "der Filter wird importiert, aber nicht angewandt").toMatch(/isElectoralDistrictPath\(/);
    const anwendung = [...src.matchAll(/isElectoralDistrictPath\(/g)].length;
    expect(anwendung, "nur der Import, kein Aufruf").toBeGreaterThan(0);
  });

  // ── Block 5: ohne Laendercode nichts tun ────────────────────────────────────────────────
  it("sperrt nichts, wenn der Laendercode fehlt", () => {
    // Fail-OPEN ist hier richtig: ein Aufrufer ohne Laendercode weiss nicht, welchen Ort er
    // meint, und soll den Zustand lassen, wie er ist, statt einen fremden Ort zu sperren.
    for (const slug of WAR_INDEXIERBAR) {
      expect(isElectoralDistrict({ slug }), slug).toBe(false);
    }
    expect(isElectoralDistrict({ countryCode: "CA" })).toBe(false);
    expect(isElectoralDistrict({})).toBe(false);
  });

  it("enthaelt keinen Eintrag, den eine bestehende Regel schon erfasst — ausser den vier benannten", () => {
    // Die Himmelsrichtungsregel erfasst `-north`, `-east`, `-west`, aber NICHT `-southwest` und
    // nicht `-centre`. Die vier bekannten Doppelungen stehen hier absichtlich mit, damit sie aus
    // dem Sitemap fallen; eine fuenfte waere ein Zeichen, dass die Liste raet statt zu messen.
    const compass = /-(?:north|south|east|west|central)$/;
    const doppelt = electoralDistrictKeys().filter((k) => compass.test(k));
    expect(doppelt.sort()).toEqual(WAR_SCHON_NOINDEX.map((s) => `ca/${s}`).sort());
  });
});
