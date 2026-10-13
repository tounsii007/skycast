// KOLUMBIEN, ARGENTINIEN, VENEZUELA, CHILE — der Waechter dazu.
//
// Messungen in en-admin-copy: CO 33 Einheiten, AR 24, VE 25, CL 16 — alle treffen die amtliche
// Zahl. Alle 98 Namen sind am gezeichneten Text gelesen, und das hat drei Dinge gefunden, die
// dieser Test festhaelt: drei kolumbianische Hub-Adressen sind STADTSEITEN, sechs Namen stehen im
// Speicher unakzentuiert, und zwei venezuelanische Namen sind veraltet — aber eben Namen und
// keine Zeichenfehler, darum bleiben sie.
import { describe, expect, it } from "vitest";
import {
  AR_ADMIN_COUNT, CL_ADMIN_COUNT, CO_ADMIN_COUNT, enAdminPhrase, hasEnAdmin, VE_ADMIN_COUNT,
} from "./en-admin-copy";

const bau = (cc: string) => (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: cc });
const co = bau("CO");
const ar = bau("AR");
const ve = bau("VE");
const cl = bau("CL");

const CO_ALLE = [
  "amazonas-department", "antioquia", "arauca-department", "atlantico", "bogota-dc", "bolivar",
  "boyaca", "caldas-department", "caqueta", "casanare-department", "cauca-department",
  "cesar-department", "choco", "cordoba", "cundinamarca", "guainia-department",
  "guaviare-department", "huila-department", "la-guajira-department", "magdalena-department",
  "meta-department", "narino", "norte-de-santander-department", "putumayo-department",
  "quindio-department", "risaralda-department", "san-andres-y-providencia",
  "santander-department", "sucre-department", "tolima-department", "valle-del-cauca-department",
  "vaupes", "vichada-department",
] as const;

const AR_ALLE = [
  "buenos-aires", "buenos-aires-fd", "catamarca", "chaco", "chubut", "cordoba", "corrientes",
  "entre-rios", "formosa", "jujuy", "la-pampa", "la-rioja", "mendoza", "misiones", "neuquen",
  "rio-negro", "salta", "san-juan", "san-luis", "santa-cruz", "santa-fe",
  "santiago-del-estero", "tierra-del-fuego", "tucuman",
] as const;

const VE_ALLE = [
  "amazonas", "anzoategui", "apure", "aragua", "barinas", "bolivar", "carabobo", "cojedes",
  "delta-amacuro", "dependencias-federales", "distrito-federal", "falcon", "guarico", "lara",
  "merida", "miranda", "monagas", "nueva-esparta", "portuguesa", "sucre", "tachira", "trujillo",
  "vargas", "yaracuy", "zulia",
] as const;

const CL_ALLE = [
  "antofagasta", "araucania", "arica-y-parinacota-region", "atacama", "aysen", "biobio",
  "coquimbo-region", "los-lagos-region", "los-rios-region", "maule-region", "nuble",
  "ohiggins-region", "region-of-magallanes", "santiago-metropolitan", "tarapaca", "valparaiso",
] as const;

describe("die vier suedamerikanischen Verwaltungszeilen", () => {
  it("decken alle 98 gemessenen Einheiten ab", () => {
    expect(CO_ALLE.length).toBe(33);
    expect(AR_ALLE.length).toBe(24);
    expect(VE_ALLE.length).toBe(25);
    expect(CL_ALLE.length).toBe(16);
    expect(CO_ADMIN_COUNT).toBe(33);
    expect(AR_ADMIN_COUNT).toBe(24);
    expect(VE_ADMIN_COUNT).toBe(25);
    expect(CL_ADMIN_COUNT).toBe(16);
    const stumm: string[] = [];
    for (const [f, liste] of [[co, CO_ALLE], [ar, AR_ALLE], [ve, VE_ALLE], [cl, CL_ALLE]] as const) {
      for (const r of liste) if (!hasEnAdmin(f("Testort", r))) stumm.push(r);
    }
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("traegt KEINEN Klammerzusatz der Seite in den Satz", () => {
    // `/weather/colombia/narino` ist eine STADTSEITE und druckt „Nariño (Antioquia)"; der Zusatz
    // ist die Unterscheidung der Seite, nicht Teil des Namens. Und `amazonas-department` ist der
    // Hub und druckt „Amazonas (Colombia)" — auch dort gehoert der Zusatz nicht in den Satz.
    for (const r of CO_ALLE) {
      const s = enAdminPhrase("en", co("Testort", r))!;
      expect(s, r).toBeTruthy();
      expect(s, r).not.toContain("(");
    }
    expect(enAdminPhrase("en", co("Pasto", "narino"))).toContain("the Colombian department of Nariño");
    expect(enAdminPhrase("en", co("Leticia", "amazonas-department")))
      .toContain("the Colombian department of Amazonas");
  });

  it("berichtigt die sechs unakzentuierten Namen des Speichers", () => {
    expect(enAdminPhrase("en", ar("Parana", "entre-rios"))).toContain("Entre Ríos");
    expect(enAdminPhrase("en", ar("Yerba Buena", "tucuman"))).toContain("Tucumán");
    expect(enAdminPhrase("en", cl("Chillan", "biobio"))).toContain("Biobío");
    expect(enAdminPhrase("en", cl("Villarrica", "araucania"))).toContain("Araucanía");
    expect(enAdminPhrase("en", co("Providencia", "san-andres-y-providencia")))
      .toContain("San Andrés y Providencia");
    expect(enAdminPhrase("en", co("Suba", "bogota-dc"))).toContain("Bogotá");
    // Und keiner steht entakzentuiert da.
    for (const [f, liste] of [[ar, AR_ALLE], [cl, CL_ALLE], [co, CO_ALLE]] as const) {
      for (const r of liste) {
        expect(enAdminPhrase("en", f("Testort", r))!, r)
          .not.toMatch(/\b(Entre Rios|Tucuman|Biobio|Araucania|San Andres|Bogota)\b/);
      }
    }
  });

  it("laesst die VERALTETEN venezuelanischen Namen stehen", () => {
    // `vargas` heisst seit 2019 La Guaira, `distrito-federal` ist der Hauptstadtdistrikt. Das
    // sind keine Zeichenfehler, sondern andere Namen — sie hier zu ersetzen hiesse, dass
    // Fliesstext und Breadcrumb derselben Seite zwei verschiedene Namen tragen. Der Befund
    // gehoert an die DATEN. Dieser Test haelt die Entscheidung fest.
    expect(enAdminPhrase("en", ve("Catia La Mar", "vargas"))).toContain("the Venezuelan state of Vargas");
    expect(enAdminPhrase("en", ve("El Valle", "distrito-federal"))).toContain("the Federal District");
    expect(enAdminPhrase("en", ve("Testort", "vargas"))).not.toContain("La Guaira");
  });

  it("haelt die Provinz Buenos Aires und die Stadt auseinander", () => {
    const prov = enAdminPhrase("en", ar("Mar del Plata", "buenos-aires"))!;
    const stadt = enAdminPhrase("en", ar("Palermo", "buenos-aires-fd"))!;
    expect(prov).toContain("the Argentine province of Buenos Aires");
    expect(stadt).toContain("the Autonomous City of Buenos Aires");
    expect(prov).not.toBe(stadt);
    // „Buenos Aires F.D." erklaert im Fliesstext nichts.
    expect(stadt).not.toContain("F.D.");
  });

  it("nennt das Land, und Chile sein Ebenenwort hinten", () => {
    for (const r of CO_ALLE.filter((x) => x !== "bogota-dc")) {
      expect(enAdminPhrase("en", co("Testort", r))!, r).toContain("the Colombian department of");
    }
    for (const r of AR_ALLE.filter((x) => x !== "buenos-aires-fd")) {
      expect(enAdminPhrase("en", ar("Testort", r))!, r).toContain("the Argentine province of");
    }
    for (const r of VE_ALLE.filter((x) => !["distrito-federal", "dependencias-federales"].includes(x))) {
      expect(enAdminPhrase("en", ve("Testort", r))!, r).toContain("the Venezuelan state of");
    }
    for (const r of CL_ALLE) {
      expect(enAdminPhrase("en", cl("Testort", r))!, r).toMatch(/ Region\.$/);
    }
  });

  it("schweigt bei Namensgleichheit und unbekanntem Slug", () => {
    // Viele suedamerikanische Einheiten heissen wie ihre Hauptstadt.
    expect(enAdminPhrase("en", co("Antioquia", "antioquia"))).toBeUndefined();
    expect(enAdminPhrase("en", ar("Córdoba", "cordoba"))).toBeUndefined();
    expect(enAdminPhrase("en", ar("Salta", "salta"))).toBeUndefined();
    expect(enAdminPhrase("en", ve("Mérida", "merida"))).toBeUndefined();
    expect(enAdminPhrase("en", cl("Antofagasta", "antofagasta"))).toBeUndefined();
    // Unbekannt.
    expect(enAdminPhrase("en", cl("Testort", "magallanes"))).toBeUndefined();
    expect(enAdminPhrase("en", ve("Testort", "la-guaira"))).toBeUndefined();
    expect(enAdminPhrase("en", co("Testort", ""))).toBeUndefined();
  });
});
