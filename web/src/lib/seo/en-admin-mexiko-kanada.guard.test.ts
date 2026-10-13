// DIE MEXIKANISCHE UND DIE KANADISCHE VERWALTUNGSZEILE — der Waechter dazu.
//
// Messungen an `MX_STAATEN` und `CA_PROVINZEN` in en-admin-copy: Mexiko 3.010 Ortszeilen mit 32
// admin1-Slugs, Kanada 2.548 Zeilen mit 13. Beide treffen die amtliche Zahl: 31 Staaten +
// Mexiko-Stadt, und 10 Provinzen + 3 Territorien.
//
// Die Slugs stehen EINZELN ([[waechter-traegt-die-laenderliste-als-literal]]).
import { describe, expect, it } from "vitest";
import { CA_ADMIN_COUNT, enAdminPhrase, hasEnAdmin, MX_ADMIN_COUNT } from "./en-admin-copy";

/** Die 30 gewoehnlichen Staaten — ohne den Staat México und ohne Mexiko-Stadt. */
const MX_GEWOEHNLICH = [
  "aguascalientes", "baja-california", "baja-california-sur", "campeche", "chiapas", "chihuahua",
  "coahuila", "colima", "durango", "guanajuato", "guerrero", "hidalgo", "jalisco", "michoacan",
  "morelos", "nayarit", "nuevo-leon", "oaxaca", "puebla", "queretaro", "quintana-roo",
  "san-luis-potosi", "sinaloa", "sonora", "tabasco", "tamaulipas", "tlaxcala", "veracruz",
  "yucatan", "zacatecas",
] as const;
/** Die fuenf mit Diakritika — sie duerfen nicht entakzentuiert werden. */
const MX_AKZENTE: ReadonlyArray<readonly [string, string]> = [
  ["michoacan", "Michoacán"], ["nuevo-leon", "Nuevo León"], ["queretaro", "Querétaro"],
  ["san-luis-potosi", "San Luis Potosí"], ["yucatan", "Yucatán"],
];

const CA_PROV = [
  "alberta", "british-columbia", "manitoba", "new-brunswick", "newfoundland-and-labrador",
  "nova-scotia", "ontario", "prince-edward-island", "quebec", "saskatchewan",
] as const;
const CA_TERR = ["northwest-territories", "nunavut", "yukon"] as const;

const bau = (cc: string) => (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: cc });
const mx = bau("MX");
const ca = bau("CA");

describe("die mexikanische Verwaltungszeile", () => {
  it("deckt alle 32 gemessenen Einheiten ab", () => {
    expect(MX_GEWOEHNLICH.length).toBe(30);
    expect(MX_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(32);
    const stumm = [...MX_GEWOEHNLICH, "mexico", "mexico-city"].filter((r) => !hasEnAdmin(mx("Testort", r)));
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("haelt den Staat México, Mexiko-Stadt und das LAND auseinander", () => {
    // „the Mexican state of Mexico" waere vom Land nicht zu unterscheiden.
    const staat = enAdminPhrase("en", mx("Toluca", "mexico"))!;
    expect(staat).toContain("the State of México");
    expect(staat).not.toContain("the Mexican state of Mexico");
    // Mexiko-Stadt ist kein Staat.
    const stadt = enAdminPhrase("en", mx("Coyoacan", "mexico-city"))!;
    expect(stadt).toContain("Mexico City");
    expect(stadt).not.toContain("state");
    // Und die beiden Saetze sind verschieden.
    expect(staat).not.toBe(stadt);
    // Die Stadt selbst schweigt.
    expect(enAdminPhrase("en", mx("Mexico City", "mexico-city"))).toBeUndefined();
  });

  it("behaelt die Diakritika", () => {
    for (const [slug, name] of MX_AKZENTE) {
      const s = enAdminPhrase("en", mx("Testort", slug))!;
      expect(s, slug).toContain(name);
    }
    // Und keiner der fuenf steht entakzentuiert da.
    for (const [slug, name] of MX_AKZENTE) {
      const ohne = name.normalize("NFD").replace(/[̀-ͯ]/g, "");
      expect(enAdminPhrase("en", mx("Testort", slug))!, slug).not.toContain(`of ${ohne}.`);
    }
  });

  it("nennt bei den 30 gewoehnlichen das Land mit", () => {
    for (const r of MX_GEWOEHNLICH) {
      expect(enAdminPhrase("en", mx("Testort", r))!, r).toContain("the Mexican state of");
    }
  });

  it("schweigt bei unbekanntem Slug", () => {
    expect(enAdminPhrase("en", mx("Testort", "distrito-federal"))).toBeUndefined();
    expect(enAdminPhrase("en", mx("Testort", ""))).toBeUndefined();
  });
});

describe("die kanadische Verwaltungszeile", () => {
  it("deckt alle 13 gemessenen Einheiten ab", () => {
    expect(CA_PROV.length).toBe(10);
    expect(CA_TERR.length).toBe(3);
    expect(CA_ADMIN_COUNT).toBe(13);
    const stumm = [...CA_PROV, ...CA_TERR].filter((r) => !hasEnAdmin(ca("Testort", r)));
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("setzt den Artikel bei den Territorien je Name richtig", () => {
    // „the Northwest Territories" ist ein PLURAL und traegt seinen Artikel selbst.
    const nwt = enAdminPhrase("en", ca("Hay River", "northwest-territories"))!;
    expect(nwt).toContain("the Northwest Territories");
    expect(nwt).not.toContain("the territory of the Northwest Territories");
    // Yukon und Nunavut nicht.
    expect(enAdminPhrase("en", ca("Dawson", "yukon"))).toContain("the territory of Yukon");
    expect(enAdminPhrase("en", ca("Iqaluit", "nunavut"))).toContain("the territory of Nunavut");
  });

  it("nennt bei den zehn Provinzen das Land mit und nie „territory“", () => {
    for (const r of CA_PROV) {
      const s = enAdminPhrase("en", ca("Testort", r))!;
      expect(s, r).toContain("the Canadian province of");
      expect(s, r).not.toContain("territory");
    }
  });

  it("schweigt bei unbekanntem Slug", () => {
    // Die Provinz, die es nicht gibt, und der alte Name Neufundlands.
    expect(enAdminPhrase("en", ca("Testort", "newfoundland"))).toBeUndefined();
    expect(enAdminPhrase("en", ca("Testort", ""))).toBeUndefined();
  });
});
