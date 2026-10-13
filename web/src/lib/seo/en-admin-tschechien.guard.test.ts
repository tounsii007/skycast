// DIE TSCHECHISCHE VERWALTUNGSZEILE — der Waechter dazu.
//
// Messung an `CZ_REGIONEN` in en-admin-copy: 241 Ortszeilen, 14 admin1-Slugs — 13 Regionen und
// Prag. Alle vierzehn Namen sind am gezeichneten Text nachgelesen, und Tschechien ist das einzige
// Land der Reihe, in dem der SPEICHER selbst uneinheitlich ist: drei Namen tragen das Ebenenwort
// schon, einer ist ein Adjektiv ohne Nomen, einer ist unakzentuiert.
import { describe, expect, it } from "vitest";
import { CZ_ADMIN_COUNT, enAdminPhrase, hasEnAdmin } from "./en-admin-copy";

/** Die drei, deren Name das Ebenenwort schon enthaelt. */
const MIT_EBENENWORT = ["carlsbad-region", "moravian-silesian-region", "olomouc-region"] as const;
/** Die uebrigen zehn Regionen. */
const OHNE_EBENENWORT = [
  "central-bohemia", "hradec-kralove-region", "liberec-region", "pardubice-region",
  "plzen-region", "south-bohemian-region", "south-moravian", "usti-nad-labem-region",
  "vysocina", "zlin",
] as const;

const cz = (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: "CZ" });

describe("die tschechische Verwaltungszeile", () => {
  it("deckt alle 14 gemessenen Einheiten ab", () => {
    expect(MIT_EBENENWORT.length + OHNE_EBENENWORT.length).toBe(13);
    expect(CZ_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(14);
    const stumm = [...MIT_EBENENWORT, ...OHNE_EBENENWORT, "prague"]
      .filter((r) => !hasEnAdmin(cz("Testort", r)));
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("sagt das Ebenenwort NIE zweimal", () => {
    // „the region of Olomouc Region" ist der Fehler, auf den eine einzige Vorlage hier laufen
    // wuerde — drei der dreizehn Namen tragen es schon.
    for (const r of [...MIT_EBENENWORT, ...OHNE_EBENENWORT]) {
      const s = enAdminPhrase("en", cz("Testort", r))!;
      expect(s, r).toBeTruthy();
      expect(s.toLowerCase().match(/region/g)?.length ?? 0, `${r}: „${s}"`).toBe(1);
    }
    expect(enAdminPhrase("en", cz("Opava", "moravian-silesian-region")))
      .toContain("the Moravian-Silesian Region.");
    expect(enAdminPhrase("en", cz("Prerov", "olomouc-region"))).toContain("the Olomouc Region.");
  });

  it("behaelt die tschechischen Diakritika", () => {
    expect(enAdminPhrase("en", cz("Rokycany", "plzen-region"))).toContain("Plzeň");
    expect(enAdminPhrase("en", cz("Teplice", "usti-nad-labem-region"))).toContain("Ústí nad Labem");
    expect(enAdminPhrase("en", cz("Jicin", "hradec-kralove-region"))).toContain("Hradec Králové");
    expect(enAdminPhrase("en", cz("Kromeriz", "zlin"))).toContain("Zlín");
  });

  it("macht aus dem Adjektiv „South Moravian“ eine Region", () => {
    // Der Speicher fuehrt nur das Adjektiv. „the region of South Moravian" waere ungrammatisch.
    const s = enAdminPhrase("en", cz("Znojmo", "south-moravian"))!;
    expect(s).toContain("the South Moravian Region");
    expect(s).not.toContain("region of South Moravian");
  });

  it("druckt Vysočina MIT Hatschek — die eine bewusste Abweichung vom Speicher", () => {
    // Der Speicher schreibt „Vysocina". Ein Zeichen Unterschied ist kein zweiter Name, und eine
    // Seite, die den Namen falsch schreibt, soll es nicht an einer zweiten Stelle wiederholen.
    // Dieser Test haelt die Entscheidung fest, damit sie nicht versehentlich „repariert" wird.
    const s = enAdminPhrase("en", cz("Jihlava", "vysocina"))!;
    expect(s).toContain("the Vysočina Region");
    expect(s).not.toContain("Vysocina");
  });

  it("nennt Prag keine Region und schweigt bei der Stadt selbst", () => {
    const s = enAdminPhrase("en", cz("Smichov", "prague"))!;
    expect(s).toContain("Prague");
    expect(s.toLowerCase()).not.toContain("region");
    expect(enAdminPhrase("en", cz("Prague", "prague"))).toBeUndefined();
  });

  it("schweigt bei unbekanntem Slug", () => {
    // Die Langform, die der Speicher NICHT fuehrt, und eine erfundene.
    expect(enAdminPhrase("en", cz("Testort", "zlin-region"))).toBeUndefined();
    expect(enAdminPhrase("en", cz("Testort", "karlovy-vary"))).toBeUndefined();
    expect(enAdminPhrase("en", cz("Testort", ""))).toBeUndefined();
  });
});
