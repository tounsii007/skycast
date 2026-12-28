// BELGIEN, UNGARN, GRIECHENLAND, RUMAENIEN — der Waechter dazu.
//
// Messungen in en-admin-copy: BE 476 Ortszeilen / 3 Slugs, HU 435 / 20, GR 1.195 / 13,
// RO 799 / 42. Alle vier treffen die amtliche Zahl: Belgien fuehrt auf admin1 seine drei
// REGIONEN (nicht die zehn Provinzen), Ungarn 19 Komitate + Budapest, Griechenland 13 Regionen,
// Rumaenien 41 Kreise + Bukarest.
//
// Die Slugs stehen EINZELN ([[waechter-traegt-die-laenderliste-als-literal]]).
import { describe, expect, it } from "vitest";
import {
  BE_ADMIN_COUNT, enAdminPhrase, GR_ADMIN_COUNT, hasEnAdmin, HU_ADMIN_COUNT, RO_ADMIN_COUNT,
} from "./en-admin-copy";

const BE_ALLE = ["brussels-capital", "flanders", "wallonia"] as const;

const HU_ALLE = [
  "bacs-kiskun", "baranya", "bekes-county", "borsod-abauj-zemplen", "csongrad", "fejer",
  "gyor-moson-sopron", "hajdu-bihar", "heves-county", "jasz-nagykun-szolnok",
  "komarom-esztergom", "nograd", "pest-county", "somogy-county", "szabolcs-szatmar-bereg",
  "tolna-county", "vas-county", "veszprem", "zala-county",
] as const;

const GR_ALLE = [
  "attica", "central-greece", "central-macedonia", "crete", "east-macedonia-and-thrace",
  "epirus", "ionian-islands", "north-aegean", "peloponnese", "south-aegean", "thessaly",
  "west-greece", "west-macedonia",
] as const;
/** Die vier, die ihren Artikel VOR dem Namen tragen. */
const GR_MIT_ARTIKEL = ["ionian-islands", "north-aegean", "peloponnese", "south-aegean"] as const;

const RO_ALLE = [
  "alba", "arad-county", "arges", "bacau-county", "bihor-county", "bistrita-nasaud-county",
  "botosani-county", "braila-county", "brasov-county", "buzau-county", "calarasi-county",
  "caras-severin-county", "cluj-county", "constanta-county", "covasna-county",
  "dambovita-county", "dolj", "galati-county", "giurgiu-county", "gorj-county",
  "harghita-county", "hunedoara-county", "ialomita-county", "iasi-county", "ilfov",
  "maramures", "mehedinti-county", "mures-county", "neamt-county", "olt", "prahova",
  "salaj-county", "satu-mare-county", "sibiu-county", "suceava", "teleorman-county",
  "timis-county", "tulcea-county", "valcea-county", "vaslui-county", "vrancea",
] as const;

const bau = (cc: string) => (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: cc });
const be = bau("BE");
const hu = bau("HU");
const gr = bau("GR");
const ro = bau("RO");

describe("Belgien: admin1 ist die Region", () => {
  it("deckt die drei gemessenen Regionen ab und sagt nie „province“", () => {
    expect(BE_ALLE.length).toBe(3);
    expect(BE_ADMIN_COUNT).toBe(3);
    for (const r of BE_ALLE) {
      const s = enAdminPhrase("en", be("Testort", r))!;
      expect(s, r).toBeTruthy();
      // Belgien hat zehn Provinzen, aber der Speicher fuehrt die drei Regionen.
      expect(s.toLowerCase(), r).not.toContain("province");
    }
    expect(enAdminPhrase("en", be("Leuven", "flanders"))).toContain("Flanders");
    expect(enAdminPhrase("en", be("Ixelles", "brussels-capital"))).toContain("the Brussels-Capital Region");
  });

  it("schweigt bei unbekanntem Slug", () => {
    // Eine der zehn Provinzen — sie steht NICHT auf admin1.
    expect(enAdminPhrase("en", be("Testort", "antwerp"))).toBeUndefined();
    expect(enAdminPhrase("en", be("Testort", "east-flanders"))).toBeUndefined();
  });
});

describe("Ungarn: 19 Komitate und Budapest", () => {
  it("deckt alle 20 gemessenen Einheiten ab", () => {
    expect(HU_ALLE.length).toBe(19);
    expect(HU_ADMIN_COUNT).toBe(20);
    const stumm = [...HU_ALLE, "budapest"].filter((r) => !hasEnAdmin(hu("Testort", r)));
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("behaelt die Diakritika, die der Slug abwirft", () => {
    // Am gezeichneten Text nachgelesen: die Hubs drucken „Győr-Moson-Sopron“,
    // „Borsod-Abaúj-Zemplén“, „Fejér“.
    expect(enAdminPhrase("en", hu("Mosonmagyarovar", "gyor-moson-sopron")))
      .toContain("Győr-Moson-Sopron County");
    expect(enAdminPhrase("en", hu("Kazincbarcika", "borsod-abauj-zemplen")))
      .toContain("Borsod-Abaúj-Zemplén County");
    expect(enAdminPhrase("en", hu("Dunaujvaros", "fejer"))).toContain("Fejér County");
    expect(enAdminPhrase("en", hu("Salgobanya", "nograd"))).toContain("Nógrád County");
  });

  it("wirft das `-county`-Suffix ab und nennt Budapest kein Komitat", () => {
    expect(enAdminPhrase("en", hu("Szentendre", "pest-county"))).toContain("Pest County");
    expect(enAdminPhrase("en", hu("Szentendre", "pest-county"))).not.toContain("Pest County County");
    const b = enAdminPhrase("en", hu("Csepel", "budapest"))!;
    expect(b).toContain("Budapest");
    expect(b).not.toContain("County");
    expect(enAdminPhrase("en", hu("Budapest", "budapest"))).toBeUndefined();
  });
});

describe("Griechenland: 13 Regionen", () => {
  it("deckt alle 13 gemessenen Regionen ab", () => {
    expect(GR_ALLE.length).toBe(13);
    expect(GR_ADMIN_COUNT).toBe(13);
    const stumm = GR_ALLE.filter((r) => !hasEnAdmin(gr("Testort", r)));
    expect(stumm, "Regionen ohne Zeile").toEqual([]);
  });

  it("setzt den Artikel je Name richtig", () => {
    for (const r of GR_MIT_ARTIKEL) {
      const s = enAdminPhrase("en", gr("Testort", r))!;
      expect(s, r).toMatch(/ region\.$/);
      expect(s, r).not.toContain("the region of");
    }
    for (const r of GR_ALLE.filter((x) => !(GR_MIT_ARTIKEL as readonly string[]).includes(x))) {
      expect(enAdminPhrase("en", gr("Testort", r))!, r).toContain("the region of ");
    }
  });

  it("schreibt die Namen so, wie der Speicher sie fuehrt", () => {
    // Am gezeichneten Text nachgelesen: „West Greece“, nicht „Western Greece“.
    expect(enAdminPhrase("en", gr("Patras", "west-greece"))).toContain("the region of West Greece");
    expect(enAdminPhrase("en", gr("Kavala", "east-macedonia-and-thrace")))
      .toContain("the region of East Macedonia and Thrace");
    for (const r of GR_ALLE) {
      expect(enAdminPhrase("en", gr("Testort", r))!, r).not.toMatch(/Western|Eastern/);
    }
  });
});

describe("Rumaenien: 41 Kreise und Bukarest", () => {
  it("deckt alle 42 gemessenen Einheiten ab", () => {
    expect(RO_ALLE.length).toBe(41);
    expect(RO_ADMIN_COUNT).toBe(42);
    const stumm = [...RO_ALLE, "bucharest"].filter((r) => !hasEnAdmin(ro("Testort", r)));
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("behaelt die Komma-Cedille und die uebrigen Diakritika", () => {
    // Am gezeichneten Text nachgelesen: „Iași“, „Brașov“, „Timiș“ — mit ș, nicht mit ş oder s.
    expect(enAdminPhrase("en", ro("Pascani", "iasi-county"))).toContain("Iași County");
    expect(enAdminPhrase("en", ro("Fagaras", "brasov-county"))).toContain("Brașov County");
    expect(enAdminPhrase("en", ro("Lugoj", "timis-county"))).toContain("Timiș County");
    expect(enAdminPhrase("en", ro("Ramnicu Valcea", "valcea-county"))).toContain("Vâlcea County");
    expect(enAdminPhrase("en", ro("Roman", "neamt-county"))).toContain("Neamț County");
    // Und keiner steht entakzentuiert da.
    for (const r of RO_ALLE) {
      const s = enAdminPhrase("en", ro("Testort", r))!;
      expect(s, r).not.toMatch(/\b(Iasi|Brasov|Timis|Valcea|Neamt|Galati|Constanta) County/);
    }
  });

  it("wirft das `-county`-Suffix ab und nennt Bukarest keinen Kreis", () => {
    expect(enAdminPhrase("en", ro("Pascani", "iasi-county"))).not.toContain("County County");
    const b = enAdminPhrase("en", ro("Otopeni", "bucharest"))!;
    expect(b).toContain("Bucharest");
    expect(b).not.toContain("County");
    expect(enAdminPhrase("en", ro("Bucharest", "bucharest"))).toBeUndefined();
  });
});
