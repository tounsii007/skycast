// KONGO-KINSHASA, PERU, CÔTE D'IVOIRE, KENIA — der Waechter dazu.
//
// Messungen in en-admin-copy: CD 1.072 Ortszeilen / 26 Slugs, PE 2.490 / 26, CI 1.179 / 14,
// KE 687 / 47 — alle treffen die amtliche Zahl. Die 113 Namen sind am gezeichneten Text gelesen.
import { describe, expect, it } from "vitest";
import {
  CD_ADMIN_COUNT, CI_ADMIN_COUNT, enAdminPhrase, hasEnAdmin, KE_ADMIN_COUNT, PE_ADMIN_COUNT,
} from "./en-admin-copy";

const bau = (cc: string) => (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: cc });
const cd = bau("CD");
const pe = bau("PE");
const ci = bau("CI");
const ke = bau("KE");

const CD_ALLE = [
  "bas-congo", "bas-uele", "east-kasai", "equateur", "haut-katanga", "haut-lomami", "haut-uele",
  "ituri", "kasai", "kasai-central", "kinshasa", "kwango", "kwilu", "lomami", "lualaba",
  "mai-ndombe", "maniema", "mongala", "nord-ubangi", "north-kivu", "sankuru", "south-kivu",
  "sud-ubangi", "tanganyika", "tshopo", "tshuapa",
] as const;

const PE_DEPARTEMENTS = [
  "amazonas", "ancash", "apurimac-department", "arequipa", "ayacucho", "cajamarca-department",
  "cuzco-department", "huancavelica", "huanuco-department", "ica", "junin", "la-libertad",
  "lambayeque", "lima-region", "loreto", "madre-de-dios", "moquegua-department", "pasco",
  "piura", "puno", "san-martin-department", "tacna", "tumbes", "ucayali",
] as const;

const CI_DISTRIKTE = [
  "bas-sassandra-district", "comoe-district", "denguele-district", "goh-djiboua",
  "lacs-district", "lagunes-district", "montagnes", "sassandra-marahoue", "savanes-district",
  "vallee-du-bandama-district", "woroba", "zanzan-district",
] as const;

const KE_ALLE = [
  "baringo", "bomet-county", "bungoma-county", "busia-county", "elegeyo-marakwet",
  "embu-county", "garissa-county", "homa-bay-county", "isiolo-county", "kajiado-county",
  "kakamega-county", "kericho-county", "kiambu-county", "kilifi-county", "kirinyaga-county",
  "kisii-county", "kisumu-county", "kitui-county", "kwale-county", "laikipia", "lamu",
  "machakos-county", "makueni-county", "mandera-county", "marsabit-county", "meru-county",
  "migori-county", "mombasa-county", "muranga", "nairobi-county", "nakuru-county", "nandi",
  "narok-county", "nyamira-county", "nyandarua-county", "nyeri-county", "samburu-county",
  "siaya-county", "taita-taveta", "tana-river-county", "tharaka-nithi", "trans-nzoia",
  "turkana-county", "uasin-gishu-county", "vihiga-county", "wajir-county", "west-pokot-county",
] as const;

describe("Kongo-Kinshasa: 26 Provinzen", () => {
  it("deckt alle 26 gemessenen Provinzen ab", () => {
    expect(CD_ALLE.length).toBe(26);
    expect(CD_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(26);
    expect(CD_ALLE.filter((r) => !hasEnAdmin(cd("Testort", r))), "ohne Zeile").toEqual([]);
    // 26 ist die Zahl NACH der Neugliederung von 2015 — die alten elf sind nicht mehr drin.
    for (const alt of ["katanga", "orientale", "bandundu", "kasai-occidental", "kasai-oriental"]) {
      expect(enAdminPhrase("en", cd("Testort", alt)), alt).toBeUndefined();
    }
  });

  it("druckt die gemischten Konventionen des Speichers unveraendert", () => {
    // Englisch und Franzoesisch stehen im Speicher NEBENEINANDER, und `bas-congo` traegt den
    // alten Namen (seit 2015 Kongo-Central). Das sind NAMEN, keine Zeichenfehler.
    expect(enAdminPhrase("en", cd("Goma", "north-kivu"))).toContain("the province of North Kivu");
    expect(enAdminPhrase("en", cd("Gemena", "sud-ubangi"))).toContain("the province of Sud-Ubangi");
    expect(enAdminPhrase("en", cd("Matadi", "bas-congo"))).toContain("the province of Bas-Congo");
    expect(enAdminPhrase("en", cd("Testort", "bas-congo"))).not.toContain("Kongo-Central");
    expect(enAdminPhrase("en", cd("Mbandaka", "equateur"))).toContain("Équateur");
  });

  it("nennt Kinshasa eine ville-province", () => {
    const s = enAdminPhrase("en", cd("Ngaliema", "kinshasa"))!;
    expect(s).toContain("the city-province of Kinshasa");
    expect(enAdminPhrase("en", cd("Kinshasa", "kinshasa"))).toBeUndefined();
  });
});

describe("Peru: „Lima“ steht zweimal", () => {
  it("deckt alle 26 gemessenen Einheiten ab", () => {
    expect(PE_DEPARTEMENTS.length).toBe(24);
    expect(PE_ADMIN_COUNT).toBe(26);
    const stumm = [...PE_DEPARTEMENTS, "callao", "lima-province"]
      .filter((r) => !hasEnAdmin(pe("Testort", r)));
    expect(stumm, "ohne Zeile").toEqual([]);
  });

  it("trennt das Departamento Lima von der Provinz Lima", () => {
    // Beide drucken im Speicher „Lima" — dasselbe Muster wie Mexiko und Zagreb.
    const dep = enAdminPhrase("en", pe("Huacho", "lima-region"))!;
    const prov = enAdminPhrase("en", pe("Miraflores", "lima-province"))!;
    expect(dep).toContain("the department of Lima");
    expect(prov).toContain("the Lima Province");
    expect(dep).not.toBe(prov);
    // Die STADT Lima liegt in der Provinz und schweigt dort.
    expect(enAdminPhrase("en", pe("Lima", "lima-province"))).toBeUndefined();
    // Callao ist weder das eine noch das andere.
    expect(enAdminPhrase("en", pe("Bellavista", "callao"))).toContain("the Callao Region");
  });

  it("behaelt die spanischen Diakritika", () => {
    expect(enAdminPhrase("en", pe("Moyobamba", "san-martin-department"))).toContain("San Martín");
    expect(enAdminPhrase("en", pe("Huancayo", "junin"))).toContain("Junín");
    expect(enAdminPhrase("en", pe("Abancay", "apurimac-department"))).toContain("Apurímac");
    expect(enAdminPhrase("en", pe("Tingo Maria", "huanuco-department"))).toContain("Huánuco");
  });
});

describe("Côte d'Ivoire: 12 Distrikte und 2 autonome", () => {
  it("deckt alle 14 gemessenen Distrikte ab", () => {
    expect(CI_DISTRIKTE.length).toBe(12);
    expect(CI_ADMIN_COUNT).toBe(14);
    const stumm = [...CI_DISTRIKTE, "abidjan-autonomous-district", "yamoussoukro"]
      .filter((r) => !hasEnAdmin(ci("Testort", r)));
    expect(stumm, "ohne Zeile").toEqual([]);
  });

  it("gibt den zwei autonomen Distrikten ihre eigene Ebene", () => {
    // Ein „the Abidjan District" waere die falsche Art.
    expect(enAdminPhrase("en", ci("Cocody", "abidjan-autonomous-district")))
      .toContain("the autonomous district of Abidjan");
    expect(enAdminPhrase("en", ci("Attiegouakro", "yamoussoukro")))
      .toContain("the autonomous district of Yamoussoukro");
    for (const r of CI_DISTRIKTE) {
      const s = enAdminPhrase("en", ci("Testort", r))!;
      expect(s, r).toMatch(/ District\.$/);
      expect(s, r).not.toContain("autonomous");
    }
  });

  it("behaelt die franzoesischen Diakritika", () => {
    expect(enAdminPhrase("en", ci("Aboisso", "comoe-district"))).toContain("Comoé");
    expect(enAdminPhrase("en", ci("Odienne", "denguele-district"))).toContain("Denguélé");
    expect(enAdminPhrase("en", ci("Bouake", "vallee-du-bandama-district"))).toContain("Vallée du Bandama");
  });
});

describe("Kenia: 47 Counties, zwei davon falsch gespeichert", () => {
  it("deckt alle 47 gemessenen Counties ab", () => {
    expect(KE_ALLE.length).toBe(47);
    expect(KE_ADMIN_COUNT).toBe(47);
    expect(KE_ALLE.filter((r) => !hasEnAdmin(ke("Testort", r))), "ohne Zeile").toEqual([]);
    for (const r of KE_ALLE) {
      expect(enAdminPhrase("en", ke("Testort", r))!, r).toMatch(/ County\.$/);
    }
  });

  it("berichtigt die zwei Zeichenfehler des Speichers", () => {
    // „Tharaka - Nithi" mit Leerzeichen um den Bindestrich, und „Elegeyo-Marakwet" mit einem „e"
    // zu viel. Dieselben Einheiten, nur falsch geschrieben — wie „Vysočina" und „Suchitepéquez".
    const t = enAdminPhrase("en", ke("Chuka", "tharaka-nithi"))!;
    expect(t).toContain("Tharaka-Nithi County");
    expect(t).not.toContain("Tharaka - Nithi");
    const e = enAdminPhrase("en", ke("Iten", "elegeyo-marakwet"))!;
    expect(e).toContain("Elgeyo-Marakwet County");
    expect(e).not.toContain("Elegeyo");
  });

  it("behaelt Murang'a mit seinem Apostroph", () => {
    // Der Speicher fuehrt den typografischen Apostroph; das ist kein Fehler.
    expect(enAdminPhrase("en", ke("Kangema", "muranga"))).toContain("Murang’a County");
  });

  it("schweigt bei den Staedten, die wie ihr County heissen", () => {
    expect(enAdminPhrase("en", ke("Nairobi", "nairobi-county"))).toBeUndefined();
    expect(enAdminPhrase("en", ke("Mombasa", "mombasa-county"))).toBeUndefined();
    expect(enAdminPhrase("en", ke("Nakuru", "nakuru-county"))).toBeUndefined();
    expect(enAdminPhrase("en", ke("Naivasha", "nakuru-county"))).toBeTruthy();
  });
});
