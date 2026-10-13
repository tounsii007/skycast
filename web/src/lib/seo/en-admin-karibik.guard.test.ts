// KUBA, GUATEMALA, HONDURAS, DOMINIKANISCHE REPUBLIK — der Waechter dazu.
//
// Messungen in en-admin-copy: CU 1.314 Ortszeilen / 16 Slugs, DO 722 / 32, HN 653 / 18,
// GT 235 / 22. Alle vier treffen die amtliche Zahl.
//
// ALLE 88 NAMEN SIND AM GEZEICHNETEN TEXT GELESEN, keiner abgeleitet — 60 an indexierbaren
// Regions-Hubs, die uebrigen 28 an den `noindex`-Hubs, die es trotzdem gibt. Dieser Test haelt
// die gelesenen Schreibungen fest, besonders die Diakritika, die die Slugs abwerfen.
import { describe, expect, it } from "vitest";
import {
  CU_ADMIN_COUNT, DO_ADMIN_COUNT, enAdminPhrase, GT_ADMIN_COUNT, hasEnAdmin, HN_ADMIN_COUNT,
} from "./en-admin-copy";

const bau = (cc: string) => (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: cc });
const cu = bau("CU");
const gt = bau("GT");
const hn = bau("HN");
const dom = bau("DO");

const CU_ALLE = [
  "artemisa", "camaguey", "ciego-de-avila-province", "cienfuegos-province", "granma-province",
  "guantanamo-province", "havana", "holguin-province", "isla-de-la-juventud",
  "las-tunas-province", "matanzas-province", "mayabeque", "pinar-del-rio",
  "sancti-spiritus-province", "santiago-de-cuba-province", "villa-clara-province",
] as const;

const GT_ALLE = [
  "alta-verapaz", "baja-verapaz", "chimaltenango", "chiquimula", "el-progreso", "escuintla",
  "guatemala", "huehuetenango", "izabal-department", "jalapa", "jutiapa", "peten", "quiche",
  "quetzaltenango", "retalhuleu", "sacatepequez", "san-marcos", "santa-rosa-department",
  "solola", "suchitepeque", "totonicapan", "zacapa",
] as const;

const HN_ALLE = [
  "atlantida-department", "bay-islands", "choluteca-department", "colon-department",
  "comayagua-department", "copan-department", "cortes-department", "el-paraiso-department",
  "francisco-morazan-department", "gracias-a-dios-department", "intibuca-department",
  "la-paz-department", "lempira-department", "ocotepeque-department", "olancho-department",
  "santa-barbara-department", "valle-department", "yoro-department",
] as const;

const DO_ALLE = [
  "azua-province", "baoruco-province", "barahona-province", "dajabon", "duarte-province",
  "el-seibo", "elias-pina", "espaillat-province", "hato-mayor-province", "hermanas-mirabal",
  "independencia", "la-altagracia-province", "la-romana", "la-vega", "maria-trinidad-sanchez",
  "monsenor-nouel", "monte-cristi-province", "monte-plata-province", "nacional",
  "pedernales-province", "peravia", "puerto-plata", "samana", "san-cristobal",
  "san-jose-de-ocoa", "san-juan-province", "san-pedro-de-macoris", "sanchez-ramirez",
  "santiago-province", "santiago-rodriguez", "santo-domingo-province", "valverde-province",
] as const;

describe("die vier karibischen Verwaltungszeilen", () => {
  it("decken alle 88 gemessenen Einheiten ab", () => {
    expect(CU_ALLE.length).toBe(16);
    expect(GT_ALLE.length).toBe(22);
    expect(HN_ALLE.length).toBe(18);
    expect(DO_ALLE.length).toBe(32);
    expect(CU_ADMIN_COUNT).toBe(16);
    expect(GT_ADMIN_COUNT).toBe(22);
    expect(HN_ADMIN_COUNT).toBe(18);
    expect(DO_ADMIN_COUNT).toBe(32);
    const stumm: string[] = [];
    for (const [f, liste] of [[cu, CU_ALLE], [gt, GT_ALLE], [hn, HN_ALLE], [dom, DO_ALLE]] as const) {
      for (const r of liste) if (!hasEnAdmin(f("Testort", r))) stumm.push(r);
    }
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("behalten die spanischen Diakritika, die die Slugs abwerfen", () => {
    // Jede dieser Schreibungen ist an ihrem Hub gelesen, nicht abgeleitet.
    expect(enAdminPhrase("en", cu("Moron", "ciego-de-avila-province"))).toContain("Ciego de Ávila");
    expect(enAdminPhrase("en", cu("Nuevitas", "camaguey"))).toContain("Camagüey");
    expect(enAdminPhrase("en", cu("Trinidad", "sancti-spiritus-province"))).toContain("Sancti Spíritus");
    expect(enAdminPhrase("en", cu("Vinales", "pinar-del-rio"))).toContain("Pinar del Río");
    expect(enAdminPhrase("en", gt("Antigua", "sacatepequez"))).toContain("Sacatepéquez");
    expect(enAdminPhrase("en", gt("Flores", "peten"))).toContain("Petén");
    expect(enAdminPhrase("en", gt("Panajachel", "solola"))).toContain("Sololá");
    expect(enAdminPhrase("en", hn("Tegucigalpa", "francisco-morazan-department"))).toContain("Francisco Morazán");
    expect(enAdminPhrase("en", hn("La Esperanza", "intibuca-department"))).toContain("Intibucá");
    expect(enAdminPhrase("en", hn("Puerto Cortes", "cortes-department"))).toContain("Cortés");
    expect(enAdminPhrase("en", dom("Nagua", "maria-trinidad-sanchez"))).toContain("María Trinidad Sánchez");
    expect(enAdminPhrase("en", dom("Bonao", "monsenor-nouel"))).toContain("Monseñor Nouel");
    expect(enAdminPhrase("en", dom("Las Terrenas", "samana"))).toContain("Samaná");
  });

  it("druckt Suchitepéquez voll aus — der Speicher fuehrt den Namen beschnitten", () => {
    // Im Speicher steht „Suchitepeque", das Departement heisst Suchitepéquez. Dieselbe begruendete
    // Ausnahme wie „Vysočina" in Tschechien: eine Seite soll einen falschen Namen nicht an einer
    // zweiten Stelle wiederholen. Der Test haelt die Entscheidung fest.
    const s = enAdminPhrase("en", gt("Mazatenango", "suchitepeque"))!;
    expect(s).toContain("Suchitepéquez");
    expect(s).not.toContain("Suchitepeque ");
  });

  it("nennt die drei Einheiten richtig, die keine Provinz und kein Departement sind", () => {
    expect(enAdminPhrase("en", cu("Nueva Gerona", "isla-de-la-juventud")))
      .toContain("the special municipality of Isla de la Juventud");
    // Plural, traegt seinen Artikel selbst — wie die Northwest Territories.
    const bay = enAdminPhrase("en", hn("Roatan", "bay-islands"))!;
    expect(bay).toContain("the Bay Islands department");
    expect(bay).not.toContain("department of the Bay Islands");
    // „Nacional" allein ist kein Name.
    const dn = enAdminPhrase("en", dom("Santo Domingo", "nacional"))!;
    expect(dn, "Santo Domingo wurde stumm geschaltet").toBeTruthy();
    expect(dn).toContain("the Distrito Nacional");
    expect(dn).not.toContain("province of Nacional");
  });

  it("haelt die Provinz Santo Domingo und den Distrito Nacional auseinander", () => {
    const prov = enAdminPhrase("en", dom("Boca Chica", "santo-domingo-province"))!;
    expect(prov).toContain("the Dominican province of Santo Domingo");
    expect(prov).not.toContain("Distrito");
  });

  it("nennt ueberall das Land — ausser bei Guatemalas Departement Guatemala", () => {
    for (const r of CU_ALLE.filter((x) => x !== "isla-de-la-juventud")) {
      expect(enAdminPhrase("en", cu("Testort", r))!, r).toContain("the Cuban province of");
    }
    for (const r of HN_ALLE.filter((x) => x !== "bay-islands")) {
      expect(enAdminPhrase("en", hn("Testort", r))!, r).toContain("the Honduran department of");
    }
    for (const r of DO_ALLE.filter((x) => x !== "nacional")) {
      expect(enAdminPhrase("en", dom("Testort", r))!, r).toContain("the Dominican province of");
    }
    for (const r of GT_ALLE.filter((x) => x !== "guatemala")) {
      expect(enAdminPhrase("en", gt("Testort", r))!, r).toContain("the Guatemalan department of");
    }
    // „the Guatemalan department of Guatemala" waere zirkulaer.
    const g = enAdminPhrase("en", gt("Villa Nueva", "guatemala"))!;
    expect(g).toContain("the Guatemala Department");
    expect(g).not.toContain("Guatemalan department of Guatemala");
  });

  it("schweigt, wo der Ort wie seine Einheit heisst, und bei unbekanntem Slug", () => {
    expect(enAdminPhrase("en", cu("Havana", "havana"))).toBeUndefined();
    expect(enAdminPhrase("en", cu("Matanzas", "matanzas-province"))).toBeUndefined();
    expect(enAdminPhrase("en", dom("Azua", "azua-province"))).toBeUndefined();
    expect(enAdminPhrase("en", hn("Comayagua", "comayagua-department"))).toBeUndefined();
    // Ein anderer Ort derselben Einheit bekommt die Zeile.
    expect(enAdminPhrase("en", cu("Cardenas", "matanzas-province"))).toBeTruthy();
    // Unbekannt: die alte kubanische Provinz und ein Tippfehler.
    expect(enAdminPhrase("en", cu("Testort", "la-habana"))).toBeUndefined();
    expect(enAdminPhrase("en", gt("Testort", "suchitepequez"))).toBeUndefined();
  });
});
