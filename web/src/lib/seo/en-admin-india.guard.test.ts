// DIE INDISCHE VERWALTUNGSZEILE — der Waechter dazu.
//
// Begruendung und Messung stehen an `IN_STAATEN` in en-admin-copy. Kurz: Indien ist mit 2.688
// Stadt-URLs der groesste Einzelblock des Sitemaps, hat kein Marktkorpus, und am ausgelieferten
// v1.41.36 trug 1 von 18 Seiten einen eigenen englischen Absatz. Die Einheit kommt darum aus dem
// ORT (`city.region`, der admin1-Slug) statt aus einem Korpus.
//
// Die 36 Slugs unten sind GEMESSEN, nicht aufgeschrieben: `/api/map/places` ueber 42 Kacheln
// (68-98° Ost, 6-37° Nord) lieferte 3.620 Ortszeilen und genau diese 36 Werte. Der Test fuehrt
// sie einzeln auf, damit ein spaeter nachgetragener Staat nicht still ohne Ebene bleibt — und
// damit niemand die Liste durch eine Schleife ueber die Tabelle selbst ersetzt, die immer gruen
// waere ([[waechter-traegt-die-laenderliste-als-literal]]).
import { describe, expect, it } from "vitest";
import { enAdminPhrase, hasEnAdmin, IN_ADMIN_COUNT } from "./en-admin-copy";

/** Die 28 Staaten, wie der Platzspeicher sie sluggt. */
const STAATEN = [
  "andhra-pradesh", "arunachal-pradesh", "assam", "bihar", "chhattisgarh", "goa", "gujarat",
  "haryana", "himachal-pradesh", "jharkhand", "karnataka", "kerala", "madhya-pradesh",
  "maharashtra", "manipur", "meghalaya", "mizoram", "nagaland", "odisha", "punjab", "rajasthan",
  "sikkim", "tamil-nadu", "telangana", "tripura", "uttar-pradesh", "uttarakhand", "west-bengal",
] as const;

/** Die 8 Unionsterritorien. Delhi traegt seinen eigenen Ebenennamen. */
const TERRITORIEN = [
  "andaman-and-nicobar", "chandigarh", "dadra-and-nagar-haveli-and-daman-and-diu",
  "jammu-and-kashmir", "ladakh", "lakshadweep", "puducherry", "delhi",
] as const;

const ort = (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: "IN" });

describe("die indische Verwaltungszeile", () => {
  it("deckt alle 36 gemessenen Einheiten ab", () => {
    expect(STAATEN.length).toBe(28);
    expect(TERRITORIEN.length).toBe(8);
    // Faellt, sobald die Tabelle und diese Liste auseinanderlaufen.
    expect(IN_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(36);
    const stumm: string[] = [];
    for (const r of [...STAATEN, ...TERRITORIEN]) {
      if (!hasEnAdmin(ort("Testort", r))) stumm.push(r);
    }
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("nennt Staaten „state“ und Territorien „union territory“", () => {
    // Die Ebene ist eine Tatsache, nicht eine Formulierung — und sie ist 2019 fuer zwei Einheiten
    // GEAENDERT worden: Jammu and Kashmir und Ladakh sind seither Unionsterritorien.
    expect(enAdminPhrase("en", ort("Golaghat", "assam"))).toContain("the Indian state of Assam");
    expect(enAdminPhrase("en", ort("Leh", "ladakh"))).toContain("the union territory of Ladakh");
    expect(enAdminPhrase("en", ort("Srinagar", "jammu-and-kashmir")))
      .toContain("the union territory of Jammu and Kashmir");
    expect(enAdminPhrase("en", ort("Kavaratti", "lakshadweep")))
      .toContain("the union territory of Lakshadweep");
    // Delhi ist keines von beiden.
    expect(enAdminPhrase("en", ort("Najafgarh", "delhi")))
      .toContain("the National Capital Territory of Delhi");
    // Und kein Staat wird zum Territorium.
    for (const r of STAATEN) {
      const s = enAdminPhrase("en", ort("Testort", r))!;
      expect(s, r).toContain("Indian state of");
      expect(s, r).not.toContain("union territory");
    }
  });

  it("schweigt bei einem unbekannten oder fehlenden Slug", () => {
    // Eine Ortszeile ohne Region gibt es wirklich (die Insel Bitra, 1 von 3.620). Besser still
    // als eine erfundene Ebene.
    expect(enAdminPhrase("en", ort("Bitra", ""))).toBeUndefined();
    expect(enAdminPhrase("en", { name: "Bitra", slug: "bitra", countryCode: "IN" })).toBeUndefined();
    expect(enAdminPhrase("en", ort("Testort", "orissa"))).toBeUndefined(); // alte Schreibung
    expect(enAdminPhrase("en", ort("Testort", "pondicherry"))).toBeUndefined();
  });

  it("schweigt, wo der Ort wie seine Einheit heisst", () => {
    // Chandigarh, Delhi und Puducherry sind Stadt UND Einheit. „Chandigarh lies in the union
    // territory of Chandigarh" waere keine Auskunft ([[tautologie-ist-keine-auskunft]]).
    expect(enAdminPhrase("en", ort("Chandigarh", "chandigarh"))).toBeUndefined();
    expect(enAdminPhrase("en", ort("Delhi", "delhi"))).toBeUndefined();
    expect(enAdminPhrase("en", ort("Puducherry", "puducherry"))).toBeUndefined();
    // Ein ANDERER Ort in derselben Einheit bekommt die Zeile aber.
    expect(enAdminPhrase("en", ort("Najafgarh", "delhi"))).toBeTruthy();
    expect(enAdminPhrase("en", ort("Karaikal", "puducherry"))).toBeTruthy();
  });

  it("zieht verschiedene Fassungen fuer verschiedene Orte", () => {
    const saetze = ["golaghat", "patna", "imphal", "shimla", "aizawl", "gangtok"]
      .map((s, i) => enAdminPhrase("en", ort(`Ort${i}`, "assam", s))!);
    // Drei Fassungen, sechs Orte — mehr als eine muss vorkommen.
    expect(new Set(saetze.map((s) => s.replace(/Ort\d/, "X"))).size).toBeGreaterThan(1);
  });

  it("bleibt bei anderen Sprachen und geschatteten Orten still", () => {
    expect(enAdminPhrase("de", ort("Golaghat", "assam"))).toBeUndefined();
    expect(enAdminPhrase("en", { ...ort("Golaghat", "assam"), shadowed: true })).toBeUndefined();
  });
});
