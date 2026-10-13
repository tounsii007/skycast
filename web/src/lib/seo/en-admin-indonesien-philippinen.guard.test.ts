// DIE INDONESISCHE UND DIE PHILIPPINISCHE VERWALTUNGSZEILE — der Waechter dazu.
//
// Messungen an `ID_PROVINZEN` und `PH_REGIONEN` in en-admin-copy: Indonesien 5.017 Ortszeilen mit
// 38 admin1-Slugs, Philippinen 2.045 Zeilen mit 17. Indonesien hat 38 Provinzen, die Philippinen
// fuehren auf admin1 ihre 17 REGIONEN (nicht die 82 Provinzen).
//
// Die Slugs stehen EINZELN ([[waechter-traegt-die-laenderliste-als-literal]]).
import { describe, expect, it } from "vitest";
import { enAdminPhrase, hasEnAdmin, ID_ADMIN_COUNT, PH_ADMIN_COUNT } from "./en-admin-copy";

/** Die vier papuanischen Provinzen von 2022/2023 — der Teil, den eine aeltere Liste nicht hat. */
const ID_PAPUA = ["central-papua", "highland-papua", "south-papua", "southwest-papua", "papua", "west-papua"] as const;
const ID_UEBRIGE = [
  "aceh", "bali", "bangka-belitung-islands", "banten", "bengkulu", "central-java",
  "central-kalimantan", "central-sulawesi", "east-java", "east-kalimantan", "east-nusa-tenggara",
  "gorontalo", "jambi", "lampung", "maluku", "north-kalimantan", "north-maluku", "north-sulawesi",
  "north-sumatra", "riau", "riau-islands", "south-kalimantan", "south-sulawesi", "south-sumatra",
  "southeast-sulawesi", "west-java", "west-kalimantan", "west-nusa-tenggara", "west-sulawesi",
  "west-sumatra",
] as const;
const ID_SONDER_SLUGS = ["jakarta", "yogyakarta"] as const;

const PH_ALLE = [
  "autonomous-region-in-muslim-mindanao", "bicol-region", "cagayan-valley", "calabarzon",
  "caraga", "central-luzon", "central-visayas", "cordillera", "davao-region", "eastern-visayas",
  "ilocos", "mimaropa", "national-capital-region", "northern-mindanao", "soccsksargen",
  "western-visayas", "zamboanga-peninsula",
] as const;

const bau = (cc: string) => (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: cc });
const id = bau("ID");
const ph = bau("PH");

describe("die indonesische Verwaltungszeile", () => {
  it("deckt alle 38 gemessenen Provinzen ab, die vier neuen papuanischen eingeschlossen", () => {
    expect(ID_PAPUA.length + ID_UEBRIGE.length + ID_SONDER_SLUGS.length).toBe(38);
    expect(ID_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(38);
    const stumm = [...ID_PAPUA, ...ID_UEBRIGE, ...ID_SONDER_SLUGS].filter((r) => !hasEnAdmin(id("Testort", r)));
    expect(stumm, "Provinzen ohne Zeile").toEqual([]);
    // `south-papua` ist mit 550 Orten die zweitgroesste Einheit des Landes — eine Liste mit 34
    // Provinzen haette sie und ihre drei Geschwister stumm gelassen.
    expect(enAdminPhrase("en", id("Merauke", "south-papua"))).toContain("the Indonesian province of South Papua");
  });

  it("nennt Jakarta und Yogyakarta nicht „province“", () => {
    expect(enAdminPhrase("en", id("Bekasi", "jakarta"))).toContain("the Special Capital Region of Jakarta");
    expect(enAdminPhrase("en", id("Sleman", "yogyakarta"))).toContain("the Special Region of Yogyakarta");
    for (const r of ID_SONDER_SLUGS) {
      expect(enAdminPhrase("en", id("Testort", r))!, r).not.toContain("province");
    }
    // Und die Stadt selbst schweigt.
    expect(enAdminPhrase("en", id("Jakarta", "jakarta"))).toBeUndefined();
    expect(enAdminPhrase("en", id("Yogyakarta", "yogyakarta"))).toBeUndefined();
  });

  it("schweigt bei unbekanntem Slug", () => {
    // Die Provinz, die es seit 2022 nicht mehr allein gibt, und eine erfundene.
    expect(enAdminPhrase("en", id("Testort", "irian-jaya"))).toBeUndefined();
    expect(enAdminPhrase("en", id("Testort", ""))).toBeUndefined();
  });
});

describe("die philippinische Verwaltungszeile", () => {
  it("deckt alle 17 gemessenen Regionen ab", () => {
    expect(PH_ALLE.length).toBe(17);
    expect(PH_ADMIN_COUNT).toBe(17);
    const stumm = PH_ALLE.filter((r) => !hasEnAdmin(ph("Testort", r)));
    expect(stumm, "Regionen ohne Zeile").toEqual([]);
  });

  it("sagt NIE „province“ — admin1 ist hier die Region", () => {
    // Die Philippinen haben 82 Provinzen, aber der Platzspeicher fuehrt die 17 Regionen. Ein
    // „province“ waere fuer alle 2.045 Zeilen falsch.
    for (const r of PH_ALLE) {
      const s = enAdminPhrase("en", ph("Testort", r))!;
      expect(s, r).toBeTruthy();
      expect(s.toLowerCase(), r).not.toContain("province");
    }
  });

  it("druckt fuer die ARMM den HEUTIGEN Namen", () => {
    // Der Slug traegt den 2019 abgeloesten Namen. Ihn zu drucken, weil er im Slug steht, waere
    // eine falsche Auskunft an 134 Orte.
    const s = enAdminPhrase("en", ph("Budta", "autonomous-region-in-muslim-mindanao"))!;
    expect(s).toContain("the Bangsamoro Autonomous Region in Muslim Mindanao");
    expect(s).not.toMatch(/\bthe Autonomous Region in Muslim Mindanao\b/);
  });

  it("schweigt bei Davao und Zamboanga — die Region traegt den Stadtnamen", () => {
    // „Davao lies in the Davao Region“ ist dieselbe leere Auskunft wie „Kemerovo belongs to
    // Kemerovo Oblast“. Dafuer ist `bare` dort absichtlich kuerzer als der Regionsname.
    expect(enAdminPhrase("en", ph("Davao", "davao-region"))).toBeUndefined();
    expect(enAdminPhrase("en", ph("Zamboanga", "zamboanga-peninsula"))).toBeUndefined();
    // Andere Orte derselben Regionen bekommen die Zeile.
    expect(enAdminPhrase("en", ph("Tagum", "davao-region"))).toContain("the Davao Region");
    expect(enAdminPhrase("en", ph("Dipolog", "zamboanga-peninsula"))).toContain("the Zamboanga Peninsula region");
  });
});
