// VIETNAM UND AETHIOPIEN — der Waechter dazu.
//
// Beide Laender waren zwei Iterationen lang AUFGESCHOBEN, weil ich erst am gezeichneten Text
// sehen wollte, welche Schreibung und welche Ebene die Seite selbst fuehrt. Jetzt gelesen:
// Vietnam 674 Ortszeilen / 34 Slugs (die Zahl NACH der Reform von 2025), Aethiopien 1.103 / 14
// (nach den Umgliederungen 2020-2023).
//
// Dieser Test haelt vor allem die ZURUECKHALTUNG fest: was der Speicher falsch oder veraltet
// fuehrt, wird hier NICHT korrigiert, weil es Namen sind und keine Zeichenfehler. Ohne den Test
// waere das spaeter nicht von Nachlaessigkeit zu unterscheiden.
import { describe, expect, it } from "vitest";
import { enAdminPhrase, ET_ADMIN_COUNT, hasEnAdmin, VN_ADMIN_COUNT } from "./en-admin-copy";

const bau = (cc: string) => (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: cc });
const vn = bau("VN");
const et = bau("ET");

/** Die fuenf Einheiten, die der Speicher selbst als Stadt ausweist. */
const VN_STAEDTE = ["hanoi", "ho-chi-minh-city-hcmc", "da-nang-city", "can-tho-city", "hai-phong"] as const;
/** Die 29 uebrigen. */
const VN_PROVINZEN = [
  "an-giang", "bac-ninh", "ca-mau", "cao-bang-province", "dak-lak", "dien-bien-province",
  "dong-nai", "dong-thap", "gia-lai", "ha-tinh-province", "hung-yen-province", "khanh-hoa",
  "lai-chau-province", "lam-dong", "lang-son-province", "lao-cai", "nghe-an-province",
  "ninh-binh", "phu-tho", "quang-ngai", "quang-ninh", "quang-tri", "son-la-province",
  "tay-ninh", "thai-nguyen", "thanh-hoa-province", "thua-thien-hue-province", "tuyen-quang",
  "vinh-long",
] as const;

const ET_ALLE = [
  "addis-ababa", "afar", "amhara", "binshangul-gumuz", "central-ethiopia-regional-state",
  "dire-dawa", "gambela", "harari", "oromiya", "sidama-region", "somali",
  "south-ethiopia-regional-state", "south-west-ethiopia-peoples-region", "tigray",
] as const;

describe("Vietnam: 34 Einheiten", () => {
  it("deckt alle 34 gemessenen Einheiten ab", () => {
    expect(VN_STAEDTE.length + VN_PROVINZEN.length).toBe(34);
    expect(VN_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(34);
    const stumm = [...VN_STAEDTE, ...VN_PROVINZEN].filter((r) => !hasEnAdmin(vn("Testort", r)));
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
    // Die Slugmenge ist die von NACH der Reform: die 2025 aufgeloesten Provinzen sind weg.
    for (const alt of ["ha-nam", "nam-dinh", "binh-duong", "ba-ria-vung-tau", "soc-trang"]) {
      expect(enAdminPhrase("en", vn("Testort", alt)), alt).toBeUndefined();
    }
  });

  it("druckt die Schreibung des Speichers — auch die ungleichmaessige", () => {
    // 22 der 34 Namen tragen die vollen Diakritika, 12 nicht. Zwoelf vietnamesische Namen aus dem
    // Gedaechtnis zu diakritisieren waere eine NAMENSaenderung, nicht die Berichtigung eines
    // Zeichenfehlers — jedes falsch gesetzte Zeichen ergaebe einen anderen Namen.
    expect(enAdminPhrase("en", vn("Vinh", "nghe-an-province"))).toContain("Nghệ An");
    expect(enAdminPhrase("en", vn("Ha Long", "quang-ninh"))).toContain("Quảng Ninh");
    expect(enAdminPhrase("en", vn("Bien Hoa", "dong-nai"))).toContain("Đồng Nai");
    // Und die ohne — unangetastet.
    expect(enAdminPhrase("en", vn("Dong Ha", "quang-tri"))).toContain("the Vietnamese province of Quang Tri");
    expect(enAdminPhrase("en", vn("Buon Ma Thuot", "dak-lak"))).toContain("Dak Lak");
  });

  it("laesst Huế als PROVINZ stehen, weil der Speicher es so fuehrt", () => {
    // Seit 2025 ist das die Municipality Huế. Der Speicher ist hinterher, und nach der Regel
    // dieser Reihe wird ein Name nicht geaendert — der Rueckstand ist ein Befund an den DATEN.
    const s = enAdminPhrase("en", vn("Phu Bai", "thua-thien-hue-province"))!;
    expect(s).toContain("the Vietnamese province of Thừa Thiên Huế");
    expect(s).not.toContain("municipality");
  });

  it("nennt die fuenf Staedte des Speichers Staedte und schweigt bei ihnen selbst", () => {
    for (const r of VN_STAEDTE) {
      expect(enAdminPhrase("en", vn("Testort", r))!, r).toContain("the municipality of");
    }
    expect(enAdminPhrase("en", vn("Hanoi", "hanoi"))).toBeUndefined();
    expect(enAdminPhrase("en", vn("Ho Chi Minh City", "ho-chi-minh-city-hcmc"))).toBeUndefined();
    expect(enAdminPhrase("en", vn("Thu Duc", "ho-chi-minh-city-hcmc"))).toContain("Ho Chi Minh City");
  });
});

describe("Aethiopien: 12 Regionen und 2 Stadtstaaten", () => {
  it("deckt alle 14 gemessenen Einheiten ab", () => {
    expect(ET_ALLE.length).toBe(14);
    expect(ET_ADMIN_COUNT).toBe(14);
    const stumm = ET_ALLE.filter((r) => !hasEnAdmin(et("Testort", r)));
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
    // Die vier jungen Einheiten von 2020-2023 — eine aeltere Liste haette sie nicht gekannt.
    for (const neu of ["sidama-region", "south-west-ethiopia-peoples-region",
      "south-ethiopia-regional-state", "central-ethiopia-regional-state"]) {
      expect(hasEnAdmin(et("Testort", neu)), neu).toBe(true);
    }
  });

  it("sagt das Ebenenwort NIE zweimal", () => {
    // Drei Namen tragen es schon („South Ethiopia Regional State"). Eine Vorlage ergaebe
    // „the South Ethiopia Regional State Region".
    for (const r of ET_ALLE) {
      const s = enAdminPhrase("en", et("Testort", r))!;
      expect(s, r).toBeTruthy();
      expect((s.match(/Region|Regional State/g) ?? []).length, `${r}: „${s}"`).toBeLessThan(2);
    }
    expect(enAdminPhrase("en", et("Bonga", "south-west-ethiopia-peoples-region")))
      .toContain("the South West Ethiopia Peoples' Region");
    expect(enAdminPhrase("en", et("Hawassa", "sidama-region"))).toContain("the Sidama Region");
  });

  it("behaelt die Makrons des Speichers", () => {
    // „Gambela" statt „Gambēla" waere eine Namensaenderung, nicht die Berichtigung eines
    // Zeichenfehlers.
    // NICHT mit „Gambela" als Ortsnamen pruefen: die Tautologie-Pruefung normalisiert das Makron
    // weg, „Gambela" in Gambēla ist also richtig STUMM. Der Test hat mir den Denkfehler gezeigt.
    expect(enAdminPhrase("en", et("Gambela", "gambela")), "namensgleich, also stumm").toBeUndefined();
    expect(enAdminPhrase("en", et("Itang", "gambela"))).toContain("Gambēla");
    expect(enAdminPhrase("en", et("Asosa", "binshangul-gumuz"))).toContain("Bīnshangul Gumuz");
    expect(enAdminPhrase("en", et("Semera", "afar"))).toContain("Āfar");
  });

  it("nennt die zwei Stadtstaaten ohne Ebenenwort und schweigt bei ihnen selbst", () => {
    const s = enAdminPhrase("en", et("Akaki", "addis-ababa"))!;
    expect(s).toContain("Addis Ababa");
    expect(s).not.toContain("Region");
    expect(enAdminPhrase("en", et("Addis Ababa", "addis-ababa"))).toBeUndefined();
    expect(enAdminPhrase("en", et("Dire Dawa", "dire-dawa"))).toBeUndefined();
  });
});
