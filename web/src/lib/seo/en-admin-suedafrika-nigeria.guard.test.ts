// DIE SUEDAFRIKANISCHE UND DIE NIGERIANISCHE VERWALTUNGSZEILE — der Waechter dazu.
//
// Messungen an `ZA_PROVINZEN` und `NG_STAATEN` in en-admin-copy: Suedafrika 2.233 Ortszeilen mit
// 9 admin1-Slugs, Nigeria 1.328 Zeilen mit 37. Beide treffen die amtliche Zahl: 9 Provinzen, und
// 36 Staaten + Hauptstadtterritorium.
//
// Die Slugs stehen EINZELN ([[waechter-traegt-die-laenderliste-als-literal]]).
import { describe, expect, it } from "vitest";
import { enAdminPhrase, hasEnAdmin, NG_ADMIN_COUNT, ZA_ADMIN_COUNT } from "./en-admin-copy";

/** Die fuenf beschreibenden Namen — sie tragen ihren Artikel VOR dem Namen. */
const ZA_MIT_ARTIKEL = ["eastern-cape", "free-state", "north-west", "northern-cape", "western-cape"] as const;
/** Die vier Eigennamen — sie stehen hinter „the province of“. */
const ZA_EIGENNAMEN = ["gauteng", "kwazulu-natal", "limpopo", "mpumalanga"] as const;

/** Die 28 Slugs MIT `-state`-Suffix. */
const NG_MIT_SUFFIX = [
  "abia-state", "akwa-ibom-state", "bayelsa-state", "benue-state", "borno-state",
  "cross-river-state", "ebonyi-state", "edo-state", "ekiti-state", "enugu-state", "gombe-state",
  "imo-state", "jigawa-state", "kaduna-state", "kano-state", "katsina-state", "kogi-state",
  "kwara-state", "nasarawa-state", "niger-state", "ogun-state", "ondo-state", "osun-state",
  "oyo-state", "plateau-state", "rivers-state", "taraba-state", "yobe-state", "zamfara-state",
] as const;
/** Die sieben ohne. */
const NG_OHNE_SUFFIX = ["adamawa", "anambra", "bauchi", "delta", "kebbi", "lagos", "sokoto"] as const;

const bau = (cc: string) => (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: cc });
const za = bau("ZA");
const ng = bau("NG");

describe("die suedafrikanische Verwaltungszeile", () => {
  it("deckt alle 9 gemessenen Provinzen ab", () => {
    expect(ZA_MIT_ARTIKEL.length + ZA_EIGENNAMEN.length).toBe(9);
    expect(ZA_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(9);
    const stumm = [...ZA_MIT_ARTIKEL, ...ZA_EIGENNAMEN].filter((r) => !hasEnAdmin(za("Testort", r)));
    expect(stumm, "Provinzen ohne Zeile").toEqual([]);
  });

  it("setzt den Artikel je Name richtig — keine Vorlage taugt fuer beide Haelften", () => {
    // Beschreibende Namen: „the Eastern Cape province“, NICHT „the province of the Eastern Cape“.
    for (const r of ZA_MIT_ARTIKEL) {
      const s = enAdminPhrase("en", za("Testort", r))!;
      expect(s, r).toMatch(/ the [A-Z][\w ]* province\./);
      expect(s, r).not.toContain("the province of the");
    }
    // Eigennamen: „the province of Limpopo“, NICHT „the Limpopo province“.
    for (const r of ZA_EIGENNAMEN) {
      const s = enAdminPhrase("en", za("Testort", r))!;
      expect(s, r).toContain("the province of ");
    }
    expect(enAdminPhrase("en", za("Gqeberha", "eastern-cape"))).toContain("the Eastern Cape province.");
    expect(enAdminPhrase("en", za("Polokwane", "limpopo"))).toContain("the province of Limpopo.");
  });

  it("schweigt bei unbekanntem Slug", () => {
    // Die alte Provinz, die 1994 verschwand, und eine erfundene.
    expect(enAdminPhrase("en", za("Testort", "transvaal"))).toBeUndefined();
    expect(enAdminPhrase("en", za("Testort", ""))).toBeUndefined();
  });
});

describe("die nigerianische Verwaltungszeile", () => {
  it("deckt alle 37 gemessenen Einheiten ab", () => {
    expect(NG_MIT_SUFFIX.length).toBe(29);
    expect(NG_OHNE_SUFFIX.length).toBe(7);
    expect(NG_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(37);
    const stumm = [...NG_MIT_SUFFIX, ...NG_OHNE_SUFFIX, "fct"].filter((r) => !hasEnAdmin(ng("Testort", r)));
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("wirft das `-state`-Suffix ab", () => {
    for (const r of NG_MIT_SUFFIX) {
      const s = enAdminPhrase("en", ng("Testort", r))!;
      expect(s, r).toBeTruthy();
      expect(s, r).not.toMatch(/State\./);
    }
    expect(enAdminPhrase("en", ng("Maiduguri", "borno-state"))).toContain("the Nigerian state of Borno.");
  });

  it("nennt das Hauptstadtterritorium nicht „state“ — und schaltet Abuja NICHT stumm", () => {
    // Abuja LIEGT im Territorium, es ist nicht dasselbe. Das ist eine Auskunft, keine Tautologie.
    const s = enAdminPhrase("en", ng("Abuja", "fct"))!;
    expect(s, "Abuja wurde stumm geschaltet").toBeTruthy();
    expect(s).toContain("the Federal Capital Territory");
    expect(s).not.toContain("state of");
  });

  it("schweigt bei Lagos selbst", () => {
    // Staat UND Stadt, und die groesste Seite des Landes.
    expect(enAdminPhrase("en", ng("Lagos", "lagos"))).toBeUndefined();
    // Ein anderer Ort im Staat bekommt die Zeile.
    expect(enAdminPhrase("en", ng("Ikorodu", "lagos"))).toContain("the Nigerian state of Lagos");
  });
});
