/**
 * RATSCHE: Sitemap und Seite muessen denselben Ort meinen.
 *
 * DER FEHLER, DEN DAS HIER FESTNAGELT. Am 06.09.2026 standen neun URLs mit `noindex` in der
 * cities-Sitemap — darunter /weather/turkiye/altinordu, der Sitz des Kreises Ordu. Beide Seiten
 * hatten fuer sich recht und sprachen ueber VERSCHIEDENE Datenbankzeilen:
 *
 *   * Die SITEMAP (PlaceRepository.DEDUP) behaelt die niedrigste id unter den BERECHTIGTEN Zeilen
 *     — berechtigt heisst „ueber dem Einwohner-Boden ODER Verwaltungssitz". Fuer Altınordu ist
 *     das die PPLA2-Zeile, also nimmt die Sitemap die URL auf.
 *   * Der RESOLVER sortierte nur nach `population DESC NULLS LAST`. GeoNames fuehrt fuer 12.048
 *     Verwaltungssitze GAR KEINE Einwohnerzahl; teilt sich so ein Sitz seinen Slug mit einem
 *     gleichnamigen Stadtteil, der ebenfalls auf null steht, ist das ein Gleichstand — und
 *     Postgres liefert eine beliebige Zeile. Traf es den Stadtteil, war die Seite `noindex`.
 *
 * Gemessen: 244.295 Slugs kommen pro Land mehrfach vor, 198.590 mit Gleichstand an der Spitze,
 * 226 davon entscheidet der Sitz. Neun schlugen bis in die Sitemap durch.
 *
 * WARUM ALS DATEI-TEST UND NICHT ALS INTEGRATIONSTEST: PlaceRepositoryIT braucht eine geladene
 * Postgres und laeuft nur mit SEO_IT_DB=1, im normalen `mvn test` also gar nicht. Die Eigenschaft,
 * die hier zaehlt, ist ohnehin keine Datenfrage, sondern eine Uebereinstimmung ZWISCHEN ZWEI
 * SPRACHEN — und die laesst sich am Quelltext pruefen. Dieselbe Technik wie bei nginx.conf.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const JAVA = readFileSync(
  join(__dirname, "..", "..", "api", "src", "main", "java", "com", "weathervio", "api",
       "persistence", "PlaceRepository.java"),
  "utf8",
);
const TS = readFileSync(join(__dirname, "lib", "seo", "place-format.ts"), "utf8");
const SCHEMA = readFileSync(join(__dirname, "..", "db", "schema.sql"), "utf8");

/** Die Feature-Codes aus einer `('PPLC','PPLA',…)`-Liste im Java-Quelltext. */
function javaCodes(name: string): string[] {
  const m = new RegExp(`${name}\\s*=\\s*"\\(([^)]*)\\)"`).exec(JAVA);
  expect(m, `${name} fehlt in PlaceRepository.java`).not.toBeNull();
  return m![1].split(",").map((s) => s.trim().replace(/'/g, "")).filter(Boolean).sort();
}

describe("der Resolver entscheidet den Gleichstand, statt ihn dem Ausfuehrungsplan zu ueberlassen", () => {
  const bodies = () => {
    const out: Record<string, string> = {};
    for (const m of JAVA.matchAll(/public Optional<PlaceDto> (resolveBareSlug|resolveCountryCity)\([^)]*\)\s*\{([\s\S]*?)\n {4}\}/g)) {
      out[m[1]] = m[2];
    }
    return out;
  };

  it("BEIDE Resolver-Methoden tragen den Stichentscheid", () => {
    const b = bodies();
    for (const name of ["resolveBareSlug", "resolveCountryCity"]) {
      expect(b[name], `${name} nicht gefunden`).toBeDefined();
      expect(b[name], `${name} sortiert ohne SEAT_TIEBREAK — bei Gleichstand entscheidet dann der Plan`)
        .toContain("SEAT_TIEBREAK");
    }
  });

  it("der Stichentscheid nennt Sitz, Herkunft und id — in dieser Reihenfolge", () => {
    const m = /SEAT_TIEBREAK\s*=\s*\n?\s*"([^"]+)"/.exec(JAVA);
    expect(m, "SEAT_TIEBREAK fehlt").not.toBeNull();
    const t = m![1];
    // Der Sitz zuerst: er ist der einzige Teil, der eine INHALTLICHE Entscheidung trifft.
    expect(t).toMatch(/feature_code IN \([^)]*\)\) DESC/);
    // Dann die Herkunft: OSM-Zeilen tragen negative ids und haben ein bekanntes
    // Laender-Fehlzuordnungsproblem — ein blosses `ORDER BY id` haette sie systematisch bevorzugt.
    expect(t, "ohne (id > 0) DESC gewinnt bei 33.707 Gleichstaenden die OSM-Zeile")
      .toContain("(id > 0) DESC");
    expect(t.indexOf("feature_code")).toBeLessThan(t.indexOf("id > 0"));
    // Und zuletzt id, damit ueberhaupt etwas entschieden ist.
    expect(t.trimEnd().endsWith("id")).toBe(true);
  });

  it("JEDE Sortierung in beiden Methoden traegt ihn — auch der regionsqualifizierte Zweig", () => {
    // Der Zweig mit Region sah harmlos aus („die Region macht es doch eindeutig"), ist es aber
    // nicht: (Land, Slug, Region) kann mehrfach vorkommen. Er trug beim Bau dieses Tests weder
    // NULLS LAST noch den Stichentscheid — und `population DESC` stellt in Postgres eine
    // UNBEKANNTE Einwohnerzahl VOR jede echte Stadt.
    const b = bodies();
    for (const name of ["resolveBareSlug", "resolveCountryCity"]) {
      // Bis LIMIT lesen, NICHT bis zum schliessenden Anfuehrungszeichen: SEAT_TIEBREAK steht als
      // Java-Verkettung ausserhalb des SQL-Literals, ein `[^"]*` schneidet es genau weg.
      const orders = [...b[name].matchAll(/ORDER BY ([\s\S]*?)LIMIT 1/g)].map((m) => m[1]);
      expect(orders.length, `${name}: keine Sortierung gefunden`).toBeGreaterThan(0);
      for (const o of orders) {
        expect(o, `${name}: eine Sortierung ohne NULLS LAST + Stichentscheid`)
          .toMatch(/population DESC NULLS LAST[\s\S]*SEAT_TIEBREAK/);
      }
    }
  });
});

describe("Java und TypeScript meinen dieselben Verwaltungssitze", () => {
  // Das ist der eigentliche Fehlertyp: EINE Regel, ZWEI Implementierungen in zwei Sprachen.
  // Sie koennen auseinanderlaufen, und am 06.09.2026 hatten sie es bereits getan.
  it("ADMIN_SEATS (Java) und ADMIN_SEAT_CODES (TS) listen dieselben Codes", () => {
    const m = /ADMIN_SEAT_CODES\s*=\s*new Set\(\[([^\]]*)\]\)/.exec(TS);
    expect(m, "ADMIN_SEAT_CODES fehlt in place-format.ts").not.toBeNull();
    const ts = m![1].split(",").map((s) => s.trim().replace(/["']/g, "")).filter(Boolean).sort();
    expect(javaCodes("ADMIN_SEATS")).toEqual(ts);
  });

  it("und der Stichentscheid benutzt genau diese Liste, keine zweite Abschrift", () => {
    const t = /SEAT_TIEBREAK\s*=\s*\n?\s*"([^"]+)"/.exec(JAVA)![1];
    const imTiebreak = (/feature_code IN \(([^)]*)\)/.exec(t)?.[1] ?? "")
      .split(",").map((s) => s.trim().replace(/'/g, "")).filter(Boolean).sort();
    expect(imTiebreak, "der Stichentscheid fuehrt eine eigene, driftende Codeliste")
      .toEqual(javaCodes("ADMIN_SEATS"));
  });

  /**
   * DIE DRITTE UND VIERTE ABSCHRIFT, bis zum 27.09.2026 UNGEPRUEFT: schema.sql traegt die
   * Codeliste zweimal als Teilindex-Praedikat (places_admin_seat, places_sitemap_dedup). Der
   * Test oben hielt Java und TypeScript zusammen und liess die beiden Indexe zurueck.
   *
   * Warum das mehr ist als Kosmetik: ein Teilindex wird vom Planer nur benutzt, wenn das
   * Praedikat der ABFRAGE das des INDEX impliziert. `feature_code IN (A,B,C,D,E)` impliziert
   * `feature_code IN (A,B,C,D)` NICHT — ein Code, der nur in ADMIN_SEATS nachgetragen wird,
   * macht den Index also unbenutzbar statt bloss unvollstaendig. Die Notiz am Index nennt die
   * Messung: 3,6 s statt 0,16 s fuer den Sitemap-Zaehler, und in dieser Groessenordnung lief er
   * schon einmal in nginx' Timeout. Hinzu kommt, dass `CREATE INDEX IF NOT EXISTS` nur den
   * NAMEN vergleicht: die Datei kann laengst richtig sein, waehrend die Datenbank das alte
   * Praedikat behaelt. Dieser Test kann das zweite nicht sehen — er haelt die DATEIEN zusammen;
   * das DROP + CREATE steht als Deploy-Schritt an den Indexen selbst.
   */
  it("und die beiden Teilindexe in schema.sql fuehren dieselbe Liste", () => {
    const lists = [...SCHEMA.matchAll(/feature_code IN \(([^)]*)\)/g)].map((m) =>
      m[1].split(",").map((s) => s.trim().replace(/'/g, "")).filter(Boolean).sort());
    expect(lists.length, "die Teilindex-Praedikate in schema.sql sind verschwunden oder umbenannt")
      .toBe(2);
    for (const l of lists) expect(l).toEqual(javaCodes("ADMIN_SEATS"));
  });
});
