// DIE TANSANISCHE VERWALTUNGSZEILE — der Waechter dazu.
//
// Messung an `TZ_REGIONEN` in en-admin-copy: 9 Kacheln (29-41° Ost, 12° Sued bis 1° Nord),
// 786 Ortszeilen, 31 admin1-Slugs — genau Tansanias 31 Regionen (26 Festland, 5 Sansibar).
//
// Die Slugs stehen EINZELN ([[waechter-traegt-die-laenderliste-als-literal]]).
import { describe, expect, it } from "vitest";
import { enAdminPhrase, hasEnAdmin, TZ_ADMIN_COUNT } from "./en-admin-copy";

/** Die 26 Festlandregionen. */
const FESTLAND = [
  "arusha", "dar-es-salaam-region", "dodoma", "geita", "iringa", "kagera", "katavi", "kigoma",
  "kilimanjaro", "lindi", "manyara", "mara", "mbeya", "morogoro", "mtwara", "mwanza", "njombe",
  "pwani", "rukwa", "ruvuma", "shinyanga", "simiyu", "singida", "songwe", "tabora", "tanga",
] as const;
/** Die fuenf sansibarischen. */
const SANSIBAR = [
  "pemba-north", "pemba-south", "zanzibar-central-south", "zanzibar-north", "zanzibar-urban-west",
] as const;

const tz = (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: "TZ" });

describe("die tansanische Verwaltungszeile", () => {
  it("deckt alle 31 gemessenen Regionen ab", () => {
    expect(FESTLAND.length).toBe(26);
    expect(SANSIBAR.length).toBe(5);
    expect(TZ_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(31);
    const stumm = [...FESTLAND, ...SANSIBAR].filter((r) => !hasEnAdmin(tz("Testort", r)));
    expect(stumm, "Regionen ohne Zeile").toEqual([]);
  });

  it("schreibt die drei Namen richtig, die nicht ihre Slug-Titelschreibung sind", () => {
    // Suffix abwerfen …
    expect(enAdminPhrase("en", tz("Kigamboni", "dar-es-salaam-region")))
      .toContain("the Dar es Salaam region.");
    expect(enAdminPhrase("en", tz("Kigamboni", "dar-es-salaam-region"))).not.toContain("Region region");
    // … und die beiden Doppelregionen mit Schraegstrich, nicht mit Leerzeichen.
    expect(enAdminPhrase("en", tz("Koani", "zanzibar-central-south")))
      .toContain("the Zanzibar Central/South region");
    expect(enAdminPhrase("en", tz("Mkokotoni", "zanzibar-urban-west")))
      .toContain("the Zanzibar Urban/West region");
    for (const r of ["zanzibar-central-south", "zanzibar-urban-west"]) {
      expect(enAdminPhrase("en", tz("Testort", r))!, r).not.toMatch(/Central South|Urban West/);
    }
  });

  it("nennt alle 31 „region“", () => {
    for (const r of [...FESTLAND, ...SANSIBAR]) {
      const s = enAdminPhrase("en", tz("Testort", r))!;
      expect(s, r).toMatch(/ region\.$/);
      expect(s, r).not.toContain("province");
    }
  });

  it("schweigt, wo die Region nach ihrer Hauptstadt heisst", () => {
    for (const [name, region] of [
      ["Arusha", "arusha"], ["Mbeya", "mbeya"], ["Dodoma", "dodoma"], ["Tanga", "tanga"],
      ["Iringa", "iringa"], ["Mtwara", "mtwara"], ["Lindi", "lindi"], ["Tabora", "tabora"],
      ["Kigoma", "kigoma"], ["Mwanza", "mwanza"], ["Morogoro", "morogoro"],
      ["Dar es Salaam", "dar-es-salaam-region"],
    ] as const) {
      expect(enAdminPhrase("en", tz(name, region)), `${name}/${region}`).toBeUndefined();
    }
    // Ein anderer Ort in derselben Region bekommt die Zeile.
    expect(enAdminPhrase("en", tz("Kigamboni", "dar-es-salaam-region"))).toBeTruthy();
    expect(enAdminPhrase("en", tz("Monduli", "arusha"))).toContain("the Arusha region");
  });

  it("schweigt bei unbekanntem Slug", () => {
    // Die Region, die 2016 geteilt wurde, und eine erfundene.
    expect(enAdminPhrase("en", tz("Testort", "zanzibar"))).toBeUndefined();
    expect(enAdminPhrase("en", tz("Testort", "dar-es-salaam"))).toBeUndefined();
    expect(enAdminPhrase("en", tz("Testort", ""))).toBeUndefined();
  });
});
