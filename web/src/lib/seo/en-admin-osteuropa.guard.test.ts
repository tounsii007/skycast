// SERBIEN, BULGARIEN, SLOWAKEI, NORWEGEN, KROATIEN, LITAUEN, IRLAND — der Waechter dazu.
//
// Messungen in en-admin-copy: BG 28 Provinzen, HR 21 Einheiten, NO 15 Fylker, LT 10 Kreise,
// SK 8 Regionen, IE 4 PROVINZEN, RS 2 — alle treffen die amtliche Zahl. Alle 88 Namen sind am
// gezeichneten Text gelesen.
import { describe, expect, it } from "vitest";
import {
  BG_ADMIN_COUNT, enAdminPhrase, hasEnAdmin, HR_ADMIN_COUNT, IE_ADMIN_COUNT, LT_ADMIN_COUNT,
  NO_ADMIN_COUNT, RS_ADMIN_COUNT, SK_ADMIN_COUNT,
} from "./en-admin-copy";

const bau = (cc: string) => (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: cc });
const rs = bau("RS");
const bg = bau("BG");
const sk = bau("SK");
const no = bau("NO");
const hr = bau("HR");
const lt = bau("LT");
const ie = bau("IE");

const BG_ALLE = [
  "blagoevgrad", "burgas", "dobrich", "gabrovo", "haskovo", "kardzhali", "kyustendil", "lovech",
  "montana", "pazardzhik", "pernik", "pleven", "plovdiv", "razgrad", "ruse", "shumen",
  "silistra", "sliven", "smolyan", "sofia", "sofia-capital", "stara-zagora", "targovishte",
  "varna", "veliko-tarnovo", "vidin", "vratsa", "yambol",
] as const;
const SK_ALLE = [
  "banska-bystrica-region", "bratislava-region", "kosice-region", "nitra-region",
  "presov-region", "trencin-region", "trnava-region", "zilina-region",
] as const;
const NO_ALLE = [
  "agder", "akershus", "buskerud", "finnmark", "innlandet", "more-og-romsdal", "nordland",
  "oslo", "ostfold", "rogaland", "telemark", "troms", "trondelag", "vestfold", "vestland",
] as const;
const HR_ALLE = [
  "bjelovar-bilogora", "brod-posavina", "county-of-osijek-baranja", "dubrovnik-neretva",
  "istria", "karlovac", "koprivnica-krizevci", "krapina-zagorje", "lika-senj", "medimurje",
  "pozega-slavonia", "primorje-gorski-kotar", "sibenik-knin", "sisak-moslavina",
  "split-dalmatia", "varazdin", "virovitica-podravina", "vukovar-srijem", "zadar", "zagreb",
  "zagreb-county",
] as const;
const LT_ALLE = [
  "alytus", "kaunas", "klaipeda-county", "marijampole-county", "panevezys", "siauliai",
  "taurage-county", "telsiai", "utena", "vilnius",
] as const;
const IE_ALLE = ["connacht", "leinster", "munster", "ulster"] as const;
const RS_ALLE = ["central-serbia", "vojvodina"] as const;

describe("die sieben ost- und nordeuropaeischen Verwaltungszeilen", () => {
  it("decken alle 88 gemessenen Einheiten ab", () => {
    expect(BG_ALLE.length).toBe(28);
    expect(SK_ALLE.length).toBe(8);
    expect(NO_ALLE.length).toBe(15);
    expect(HR_ALLE.length).toBe(21);
    expect(LT_ALLE.length).toBe(10);
    expect(IE_ALLE.length).toBe(4);
    expect(RS_ALLE.length).toBe(2);
    expect(BG_ADMIN_COUNT).toBe(28);
    expect(SK_ADMIN_COUNT).toBe(8);
    expect(NO_ADMIN_COUNT).toBe(15);
    expect(HR_ADMIN_COUNT).toBe(21);
    expect(LT_ADMIN_COUNT).toBe(10);
    expect(IE_ADMIN_COUNT).toBe(4);
    expect(RS_ADMIN_COUNT).toBe(2);
    const stumm: string[] = [];
    for (const [f, liste] of [[bg, BG_ALLE], [sk, SK_ALLE], [no, NO_ALLE], [hr, HR_ALLE],
      [lt, LT_ALLE], [ie, IE_ALLE], [rs, RS_ALLE]] as const) {
      for (const r of liste) if (!hasEnAdmin(f("Testort", r))) stumm.push(r);
    }
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("Norwegen hat die 15 Fylker NACH der Reform von 2024", () => {
    // Vorher 11, davor 18. Eine abgeschriebene Liste waere hier doppelt veraltet.
    expect(enAdminPhrase("en", no("Lillestrom", "akershus"))).toContain("the county of Akershus");
    expect(enAdminPhrase("en", no("Sarpsborg", "ostfold"))).toContain("the county of Østfold");
    expect(enAdminPhrase("en", no("Skien", "telemark"))).toContain("the county of Telemark");
    expect(enAdminPhrase("en", no("Alesund", "more-og-romsdal"))).toContain("Møre og Romsdal");
    expect(enAdminPhrase("en", no("Steinkjer", "trondelag"))).toContain("Trøndelag");
    // Die Fylker, die es seit 2024 NICHT mehr gibt.
    for (const alt of ["viken", "vestfold-og-telemark", "troms-og-finnmark", "hordaland",
      "sogn-og-fjordane", "aust-agder", "vest-agder", "hedmark", "oppland"]) {
      expect(enAdminPhrase("en", no("Testort", alt)), alt).toBeUndefined();
    }
  });

  it("nennt Troms, nicht die Stadt Tromsø", () => {
    // `/weather/norway/troms` druckt „Tromsø" — das ist die STADT. Die Einheit heisst Troms.
    const s = enAdminPhrase("en", no("Harstad", "troms"))!;
    expect(s).toContain("the county of Troms");
    expect(s).not.toContain("Tromsø");
  });

  it("nennt Munster, nicht Münster", () => {
    // Der Hub IST der Hub (Titel „Munster Weather", im Hub-Sitemap), aber seine H1 und sein
    // JSON-LD-Breadcrumb drucken den deutschen Stadtnamen — `localizedRegion` schiebt den
    // Verwaltungsnamen durch die Exonymtabelle. Diese Schicht macht das NICHT mit.
    const s = enAdminPhrase("en", ie("Limerick", "munster"))!;
    expect(s).toContain("the province of Munster");
    expect(s).not.toContain("Münster");
    // Und Irland fuehrt die vier PROVINZEN, nicht die 26 Grafschaften.
    expect(enAdminPhrase("en", ie("Testort", "cork"))).toBeUndefined();
    expect(enAdminPhrase("en", ie("Testort", "galway"))).toBeUndefined();
  });

  it("trennt die Doppelnamen durch die Ebene", () => {
    // Beide drucken im Speicher „Zagreb"; die Stadt ist eine eigene Einheit.
    const stadt = enAdminPhrase("en", hr("Novi Zagreb", "zagreb"))!;
    const komitat = enAdminPhrase("en", hr("Samobor", "zagreb-county"))!;
    expect(stadt).toContain("the City of Zagreb");
    expect(komitat).toContain("Zagreb County");
    expect(stadt).not.toBe(komitat);
    // Dasselbe bei Sofia.
    const prov = enAdminPhrase("en", bg("Botevgrad", "sofia"))!;
    const hauptstadt = enAdminPhrase("en", bg("Bankya", "sofia-capital"))!;
    expect(prov).toContain("the province of Sofia");
    expect(hauptstadt).toContain("the Sofia-Capital province");
    expect(prov).not.toBe(hauptstadt);
  });

  it("behaelt die Diakritika und berichtigt Telšiai", () => {
    expect(enAdminPhrase("en", sk("Poprad", "presov-region"))).toContain("the Prešov Region");
    expect(enAdminPhrase("en", sk("Martin", "zilina-region"))).toContain("the Žilina Region");
    expect(enAdminPhrase("en", sk("Brezno", "banska-bystrica-region"))).toContain("Banská Bystrica");
    expect(enAdminPhrase("en", hr("Knin", "sibenik-knin"))).toContain("Šibenik-Knin");
    expect(enAdminPhrase("en", hr("Cakovec", "medimurje"))).toContain("Međimurje");
    expect(enAdminPhrase("en", lt("Palanga", "klaipeda-county"))).toContain("Klaipėda");
    expect(enAdminPhrase("en", lt("Kelme", "siauliai"))).toContain("Šiauliai");
    // Der Speicher schreibt „Telsiai" ohne Hatschek.
    const t = enAdminPhrase("en", lt("Mazeikiai", "telsiai"))!;
    expect(t).toContain("Telšiai County");
    expect(t).not.toContain("Telsiai");
  });

  it("nennt Serbiens Vojvodina autonome Provinz und schweigt bei Namensgleichheit", () => {
    expect(enAdminPhrase("en", rs("Novi Sad", "vojvodina"))).toContain("the autonomous province of Vojvodina");
    expect(enAdminPhrase("en", rs("Nis", "central-serbia"))).toContain("Central Serbia");
    // Viele Einheiten heissen wie ihre Hauptstadt.
    expect(enAdminPhrase("en", bg("Burgas", "burgas"))).toBeUndefined();
    expect(enAdminPhrase("en", lt("Vilnius", "vilnius"))).toBeUndefined();
    expect(enAdminPhrase("en", no("Oslo", "oslo"))).toBeUndefined();
    expect(enAdminPhrase("en", hr("Karlovac", "karlovac"))).toBeUndefined();
    // Ein anderer Ort derselben Einheit bekommt die Zeile.
    expect(enAdminPhrase("en", bg("Nesebar", "burgas"))).toBeTruthy();
  });
});
