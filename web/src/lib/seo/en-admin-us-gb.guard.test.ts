// DIE USA UND GROSSBRITANNIEN — der Waechter dazu.
//
// Beide Laender haben ein KORPUS, aber hatten keinen Verwaltungszweig: wo der Korpus schweigt,
// gab es keinen Rueckfall. US-Sitemap 2.142 Stadt-URLs bei 1.944 Korpusorten, GB 586 bei 476.
//
// Die Messung hat zweimal richtig AUSGESEHEN und war falsch — dieser Test haelt beide Faelle fest.
import { describe, expect, it } from "vitest";
import { enAdminPhrase, GB_ADMIN_COUNT, hasEnAdmin, US_ADMIN_COUNT } from "./en-admin-copy";

const bau = (cc: string) => (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: cc });
const us = bau("US");
const gb = bau("GB");

/** Alle 50 Staaten, einzeln. */
const STAATEN = [
  "alabama", "alaska", "arizona", "arkansas", "california", "colorado", "connecticut",
  "delaware", "florida", "georgia", "hawaii", "idaho", "illinois", "indiana", "iowa", "kansas",
  "kentucky", "louisiana", "maine", "maryland", "massachusetts", "michigan", "minnesota",
  "mississippi", "missouri", "montana", "nebraska", "nevada", "new-hampshire", "new-jersey",
  "new-mexico", "new-york", "north-carolina", "north-dakota", "ohio", "oklahoma", "oregon",
  "pennsylvania", "rhode-island", "south-carolina", "south-dakota", "tennessee", "texas",
  "utah", "vermont", "virginia", "washington", "west-virginia", "wisconsin", "wyoming",
] as const;

/** Die acht Slugs, deren Hub-Adresse eine STADT auflöst. */
const STADT_KOLLISION = [
  "california", "florida", "michigan", "nevada", "ohio", "oregon", "washington", "wyoming",
] as const;

const GB_ALLE = ["england", "northern-ireland", "scotland", "wales"] as const;

describe("die USA: 50 Staaten und der District of Columbia", () => {
  it("deckt alle 51 Einheiten ab — und Vermont ist dabei", () => {
    expect(STAATEN.length).toBe(50);
    expect(US_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(51);
    const stumm = [...STAATEN, "district-of-columbia"].filter((r) => !hasEnAdmin(us("Testort", r)));
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
    // VERMONT NAMENTLICH. Das grobe Raster lieferte 50 Slugs, und 50 sah nach „50 Staaten" aus —
    // es waren 49 Staaten und der District of Columbia. Nicht der Rahmen war zu eng, sondern der
    // CAP: in denselben Kacheln fuellten Massachusetts und New Hampshire die 500 Zeilen.
    expect(enAdminPhrase("en", us("Montpelier", "vermont"))).toContain("the US state of Vermont");
  });

  it("traegt keinen Klammerzusatz der Seite in den Satz", () => {
    // Acht Slugs loesen eine STADT auf („California (Maryland)", „Washington (District of
    // Columbia)"), weil es Orte gibt, die wie ein Staat heissen.
    for (const r of STADT_KOLLISION) {
      const s = enAdminPhrase("en", us("Testort", r))!;
      expect(s, r).toBeTruthy();
      expect(s, r).not.toContain("(");
    }
    expect(enAdminPhrase("en", us("Lexington Park", "maryland"))).toContain("the US state of Maryland");
    expect(enAdminPhrase("en", us("Grand Rapids", "michigan"))).toContain("the US state of Michigan");
  });

  it("nennt das Land, weil Georgia auch ein Staat in Europa ist", () => {
    // Beide stehen im Sitemap — dasselbe Argument wie bei Punjab (IN gegen PK).
    const s = enAdminPhrase("en", us("Macon", "georgia"))!;
    expect(s).toContain("the US state of Georgia");
    expect(s).not.toMatch(/\bthe state of Georgia\b/);
    for (const r of STAATEN) {
      expect(enAdminPhrase("en", us("Testort", r))!, r).toContain("the US state of");
    }
  });

  it("nennt den District of Columbia keinen Staat und laesst Washington seinen Satz", () => {
    const s = enAdminPhrase("en", us("Washington", "district-of-columbia"))!;
    expect(s, "Washington wurde stumm geschaltet").toBeTruthy();
    expect(s).toContain("the District of Columbia");
    expect(s).not.toContain("state of");
  });

  it("schweigt bei unbekanntem Slug", () => {
    // Die Territorien tragen eigene Laendercodes (PR, GU, VI, MP, AS).
    for (const r of ["puerto-rico", "guam", "american-samoa", ""]) {
      expect(enAdminPhrase("en", us("Testort", r)), r).toBeUndefined();
    }
  });
});

describe("Grossbritannien: vier Nationen", () => {
  it("deckt alle vier ab und nennt kein Ebenenwort", () => {
    expect(GB_ALLE.length).toBe(4);
    expect(GB_ADMIN_COUNT).toBe(4);
    expect(GB_ALLE.filter((r) => !hasEnAdmin(gb("Testort", r))), "ohne Zeile").toEqual([]);
    expect(enAdminPhrase("en", gb("Harrogate", "england"))).toContain("England");
    expect(enAdminPhrase("en", gb("Inverness", "scotland"))).toContain("Scotland");
    expect(enAdminPhrase("en", gb("Bangor", "wales"))).toContain("Wales");
    expect(enAdminPhrase("en", gb("Derry", "northern-ireland"))).toContain("Northern Ireland");
    for (const r of GB_ALLE) {
      const s = enAdminPhrase("en", gb("Testort", r))!;
      expect(s, r).not.toMatch(/province|county|region|state/i);
    }
  });

  it("schweigt, wo kein admin1 steht — ein Viertel des Landes", () => {
    // 548 von 2.247 Ortszeilen tragen gar keine Region. Dort kann diese Schicht nichts sagen,
    // und das ist richtig.
    expect(enAdminPhrase("en", gb("Balgillo", ""))).toBeUndefined();
    // Und die Grafschaften stehen NICHT auf admin1.
    for (const r of ["yorkshire", "kent", "devon", "greater-london"]) {
      expect(enAdminPhrase("en", gb("Testort", r)), r).toBeUndefined();
    }
  });
});
