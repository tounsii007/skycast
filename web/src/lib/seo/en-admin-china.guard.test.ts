// DIE CHINESISCHE VERWALTUNGSZEILE — der Waechter dazu.
//
// Messung an `CN_PROVINZEN` in en-admin-copy: 66 Kacheln, 5.899 Ortszeilen, 31 admin1-Slugs —
// genau Chinas 22 Provinzen, 5 autonome Gebiete und 4 regierungsunmittelbare Staedte. Hongkong,
// Macau und Taiwan tragen eigene Laendercodes und kommen hier nicht vor.
//
// Die 31 Slugs stehen EINZELN, nicht als Schleife ueber die Tabelle — eine Schleife ueber die
// eigene Quelle ist immer gruen ([[waechter-traegt-die-laenderliste-als-literal]]).
import { describe, expect, it } from "vitest";
import { CN_ADMIN_COUNT, enAdminPhrase, hasEnAdmin } from "./en-admin-copy";

const PROVINZEN = [
  "anhui", "fujian", "gansu", "guangdong", "guizhou", "hainan", "hebei", "heilongjiang", "henan",
  "hubei", "hunan", "jiangsu", "jiangxi", "jilin", "liaoning", "qinghai", "shaanxi", "shandong",
  "shanxi", "sichuan", "yunnan", "zhejiang",
] as const;
const AUTONOM = ["inner-mongolia", "guangxi", "ningxia", "tibet", "xinjiang"] as const;
const STAEDTE = ["beijing", "chongqing", "shanghai", "tianjin"] as const;

const ort = (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: "CN" });

describe("die chinesische Verwaltungszeile", () => {
  it("deckt alle 31 gemessenen Einheiten ab", () => {
    expect(PROVINZEN.length).toBe(22);
    expect(AUTONOM.length).toBe(5);
    expect(STAEDTE.length).toBe(4);
    expect(CN_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(31);
    const stumm = [...PROVINZEN, ...AUTONOM, ...STAEDTE].filter((r) => !hasEnAdmin(ort("Testort", r)));
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("haelt Shanxi und Shaanxi auseinander", () => {
    // Zwei verschiedene Provinzen, ein Buchstabe Unterschied. Beide stehen in der Messung.
    const a = enAdminPhrase("en", ort("Taiyuan", "shanxi"))!;
    const b = enAdminPhrase("en", ort("Xian", "shaanxi"))!;
    expect(a).toContain("province of Shanxi");
    expect(b).toContain("province of Shaanxi");
    expect(a).not.toContain("Shaanxi");
  });

  it("nennt die Ebene richtig: Provinz, autonomes Gebiet, Stadt", () => {
    expect(enAdminPhrase("en", ort("Hangzhou", "zhejiang"))).toContain("the Chinese province of Zhejiang");
    expect(enAdminPhrase("en", ort("Hohhot", "inner-mongolia"))).toContain("the Inner Mongolia Autonomous Region");
    expect(enAdminPhrase("en", ort("Urumqi", "xinjiang"))).toContain("the Xinjiang Uygur Autonomous Region");
    expect(enAdminPhrase("en", ort("Nanning", "guangxi"))).toContain("the Guangxi Zhuang Autonomous Region");
    expect(enAdminPhrase("en", ort("Wuzhong", "ningxia"))).toContain("the Ningxia Hui Autonomous Region");
    expect(enAdminPhrase("en", ort("Shigatse", "tibet"))).toContain("the Tibet Autonomous Region");
    expect(enAdminPhrase("en", ort("Jiading", "shanghai"))).toContain("the municipality of Shanghai");
    // Keine Provinz wird zum Gebiet und keine Stadt zur Provinz.
    for (const r of PROVINZEN) {
      const s = enAdminPhrase("en", ort("Testort", r))!;
      expect(s, r).toContain("Chinese province of");
      expect(s, r).not.toContain("Autonomous Region");
      expect(s, r).not.toContain("municipality");
    }
    for (const r of STAEDTE) {
      expect(enAdminPhrase("en", ort("Testort", r))!, r).toContain("the municipality of");
    }
  });

  it("schweigt, wo der Ort wie seine Einheit heisst", () => {
    // Alle vier regierungsunmittelbaren Staedte sind Stadt UND Einheit.
    for (const r of STAEDTE) {
      const name = r[0].toUpperCase() + r.slice(1);
      expect(enAdminPhrase("en", ort(name, r)), r).toBeUndefined();
    }
    // Ein anderer Ort in derselben Einheit bekommt die Zeile.
    expect(enAdminPhrase("en", ort("Jiading", "shanghai"))).toBeTruthy();
  });

  it("schweigt bei unbekanntem oder fehlendem Slug", () => {
    // Zwei der 5.899 Zeilen tragen gar keine Region (Chongming unter ihnen).
    expect(enAdminPhrase("en", ort("Chongming", ""))).toBeUndefined();
    // Eigene Laendercodes, also hier unbekannt — und auch kein stiller Fehlgriff.
    for (const r of ["hong-kong", "macau", "taiwan", "xizang"]) {
      expect(enAdminPhrase("en", ort("Testort", r)), r).toBeUndefined();
    }
  });
});
