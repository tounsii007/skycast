// NORDMAZEDONIEN UND BELARUS — der Waechter dazu.
//
// Messungen in en-admin-copy: MK 436 Ortszeilen / 71 Gemeinden, BY 481 / 7 Einheiten. Beide
// treffen die amtliche Zahl. Alle 78 Namen sind am gezeichneten Text gelesen.
import { describe, expect, it } from "vitest";
import { BY_ADMIN_COUNT, enAdminPhrase, hasEnAdmin, MK_ADMIN_COUNT } from "./en-admin-copy";

const bau = (cc: string) => (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: cc });
const mk = bau("MK");
const by = bau("BY");

/** Alle 71 gemessenen Gemeinden, einzeln. */
const MK_ALLE = [
  "arachinovo", "berovo", "bitola", "bogdanci", "bogovinje", "bosilovo", "brvenica",
  "centar-zhupa", "cesinovo-oblesevo", "chashka", "chucher-sandevo", "debar", "debarca",
  "delchevo", "demir-hisar", "demir-kapija", "dojran", "dolneni", "gevgelija", "gostivar",
  "grad-skopje", "gradsko", "ilinden", "jegunovce", "karbinci", "kavadarci", "kichevo",
  "kochani", "konche", "kratovo", "kriva-palanka", "krivogashtani", "krushevo", "kumanovo",
  "lipkovo", "lozovo", "makedonska-kamenica", "makedonski-brod", "mavrovo-and-rostusa",
  "mogila", "negotino", "novaci", "novo-selo", "ohrid", "pehchevo", "petrovec", "plasnica",
  "prilep", "probishtip", "radovish", "rankovce", "resen", "rosoman", "shtip", "sopiste",
  "staro-nagorichane", "struga", "strumica", "studenichani", "sveti-nikole", "tearce",
  "tetovo", "valandovo", "vasilevo", "veles", "vevchani", "vinica", "vrapchishte",
  "zelenikovo", "zhelino", "zrnovci",
] as const;

const BY_ALLE = ["brest", "grodnenskaya", "homyel-voblasc", "minsk", "minsk-city", "mogilev", "vitebsk"] as const;

describe("Nordmazedonien: 71 Gemeinden", () => {
  it("deckt alle 71 gemessenen Gemeinden ab", () => {
    expect(MK_ALLE.length).toBe(71);
    expect(MK_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(71);
    const stumm = MK_ALLE.filter((r) => !hasEnAdmin(mk("Testort", r)));
    expect(stumm, "Gemeinden ohne Zeile").toEqual([]);
  });

  it("druckt die drei kyrillisch gespeicherten Namen LATEINISCH", () => {
    // Im Speicher stehen „Петровец", „Арачиново", „Старо Нагоричане" — auf einer englischen
    // Seite. Gedruckt wird die Umschrift, die der Slug und die uebrigen 68 Namen verwenden.
    for (const [slug, name] of [
      ["petrovec", "Petrovec"], ["arachinovo", "Arachinovo"],
      ["staro-nagorichane", "Staro Nagorichane"],
    ] as const) {
      const s = enAdminPhrase("en", mk("Testort", slug))!;
      expect(s, slug).toContain(name);
      // Kein kyrillisches Zeichen darf im Satz stehen.
      expect(/[Ѐ-ӿ]/.test(s), `${slug}: „${s}"`).toBe(false);
    }
    // Und in keiner der 71 Zeilen steht Kyrillisch.
    for (const r of MK_ALLE) {
      expect(/[Ѐ-ӿ]/.test(enAdminPhrase("en", mk("Testort", r))!), r).toBe(false);
    }
  });

  it("nennt Grad Skopje die Stadt und die uebrigen Gemeinden", () => {
    expect(enAdminPhrase("en", mk("Aerodrom", "grad-skopje"))).toContain("the City of Skopje");
    expect(enAdminPhrase("en", mk("Aerodrom", "grad-skopje"))).not.toContain("municipality of Grad");
    expect(enAdminPhrase("en", mk("Makedonski Brod", "makedonska-kamenica")))
      .toContain("the municipality of Makedonska Kamenica");
    expect(enAdminPhrase("en", mk("Testort", "cesinovo-oblesevo"))).toContain("Češinovo-Obleševo");
    expect(enAdminPhrase("en", mk("Testort", "mavrovo-and-rostusa"))).toContain("Mavrovo and Rostuša");
  });

  it("schweigt beim namensgleichen Hauptort, nicht bei den uebrigen", () => {
    // Das war der Punkt, an dem mein erster Verdacht falsch war: die Gemeinden tragen 60, 55,
    // 44 Orte — nur der eine namensgleiche schweigt.
    expect(enAdminPhrase("en", mk("Kratovo", "kratovo"))).toBeUndefined();
    expect(enAdminPhrase("en", mk("Bitola", "bitola"))).toBeUndefined();
    expect(enAdminPhrase("en", mk("Shivec", "kratovo"))).toBeTruthy();
  });
});

describe("Belarus: 6 Gebiete und die Stadt Minsk", () => {
  it("deckt alle 7 gemessenen Einheiten ab", () => {
    expect(BY_ALLE.length).toBe(7);
    expect(BY_ADMIN_COUNT).toBe(7);
    const stumm = BY_ALLE.filter((r) => !hasEnAdmin(by("Testort", r)));
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("nennt das Ebenenwort EINMAL und auf Englisch", () => {
    // Der Speicher fuehrt „Homyel' Voblasc'" — „Voblasc'" ist das belarussische Ebenenwort.
    const s = enAdminPhrase("en", by("Rechytsa", "homyel-voblasc"))!;
    expect(s).toContain("the Homyel Region");
    expect(s).not.toContain("Voblasc");
    expect(s.toLowerCase().match(/region/g)?.length).toBe(1);
  });

  it("gibt der Adjektivform ihr Nomen, ohne den Stamm zu aendern", () => {
    // „Grodnenskaya" ist eine Adjektivform. Sie bekommt ihr Nomen — aber „Grodno" waere ein
    // ANDERER Name, und die Regel der Reihe ist: Zeichenfehler berichtigen, Namen nicht aendern.
    const s = enAdminPhrase("en", by("Lida", "grodnenskaya"))!;
    expect(s).toContain("the Grodnenskaya Region");
    expect(s).not.toContain("Grodno Region");
  });

  it("haelt das Gebiet Minsk und die Stadt Minsk auseinander", () => {
    const gebiet = enAdminPhrase("en", by("Barysaw", "minsk"))!;
    const stadt = enAdminPhrase("en", by("Uruchcha", "minsk-city"))!;
    expect(gebiet).toContain("the Minsk Region");
    expect(stadt).toContain("the city of Minsk");
    expect(gebiet).not.toBe(stadt);
    // Die Stadt selbst schweigt …
    expect(enAdminPhrase("en", by("Minsk", "minsk-city"))).toBeUndefined();
    // … ein Ort namens Minsk im GEBIET aber nicht, denn die Stadt liegt dort nicht. Darum ist
    // `bare` beim Gebiet „Minsk Region" und nicht „Minsk".
    expect(enAdminPhrase("en", by("Minsk", "minsk"))).toBeTruthy();
  });
});
