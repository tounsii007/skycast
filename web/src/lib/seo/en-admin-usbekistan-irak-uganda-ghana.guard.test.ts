// USBEKISTAN, IRAK, UGANDA, GHANA — der Waechter dazu.
//
// Messungen in en-admin-copy (13.10.2026): UZ 8.000 Ortszeilen / 14 Slugs, IQ 22.443 / 19,
// UG 11.455 / 4, GH 15.964 / 16 — alle vier treffen die amtliche Zahl. Die 53 Namen sind
// einzeln am gezeichneten Text des Regions-Hubs gelesen.
//
// Zwei Dinge haette ein grobes Raster verschluckt, und beide stehen hier namentlich: Iraks
// `halabja` mit einer EINZIGEN Ortszeile, und Ghanas sieben Regionen von 2019.
import { describe, expect, it } from "vitest";
import {
  enAdminPhrase, GH_ADMIN_COUNT, hasEnAdmin, IQ_ADMIN_COUNT, UG_ADMIN_COUNT, UZ_ADMIN_COUNT,
} from "./en-admin-copy";

const bau = (cc: string) => (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: cc });
const uz = bau("UZ");
const iq = bau("IQ");
const ug = bau("UG");
const gh = bau("GH");

const UZ_ALLE = [
  "andijan-region", "bukhara", "fergana", "jizzakh-region", "karakalpakstan", "namangan",
  "navoiy-region", "qashqadaryo", "samarqand-region", "sirdaryo-region", "surxondaryo-region",
  "tashkent", "tashkent-region", "xorazm-region",
] as const;

const IQ_ALLE = [
  "al-qadisiyah", "anbar", "babil", "baghdad", "basra", "dhi-qar", "diyala", "duhok", "erbil",
  "halabja", "karbala", "kirkuk", "maysan", "muthanna", "najaf", "nineveh", "salah-ad-din",
  "sulaymaniyah", "wasit",
] as const;

const UG_ALLE = ["central-region", "eastern-region", "northern-region", "western-region"] as const;

const GH_ALLE = [
  "ahafo", "ashanti", "bono", "bono-east", "central", "eastern", "greater-accra", "north-east",
  "northern", "oti", "savannah", "upper-east", "upper-west", "volta", "western", "western-north",
] as const;

/** Die sieben, die es vor der Neugliederung von 2018/19 nicht gab. */
const GH_NEUE = ["ahafo", "bono", "bono-east", "north-east", "oti", "savannah", "western-north"] as const;

describe("Usbekistan: 12 Viloyats, Karakalpakstan und die Stadt Taschkent", () => {
  it("deckt alle 14 gemessenen Einheiten ab", () => {
    expect(UZ_ALLE.length).toBe(14);
    expect(UZ_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(14);
    expect(UZ_ALLE.filter((r) => !hasEnAdmin(uz("Testort", r))), "ohne Zeile").toEqual([]);
  });

  it("verlaesst sich NICHT auf das Suffix — der Speicher traegt es nur zur Haelfte", () => {
    // Vier Einheiten stehen OHNE `-region` da, acht MIT. Beide Richtungen muessen stimmen:
    // weder darf `fergana` fehlen, noch darf `andijan` (ohne Suffix) etwas liefern.
    expect(enAdminPhrase("en", uz("Margilan", "fergana"))).toContain("the Fergana Region");
    expect(enAdminPhrase("en", uz("Chust", "namangan"))).toContain("the Namangan Region");
    expect(enAdminPhrase("en", uz("Gijduvon", "bukhara"))).toContain("the Bukhara Region");
    expect(enAdminPhrase("en", uz("Shahrisabz", "qashqadaryo"))).toContain("the Qashqadaryo Region");
    for (const falsch of ["andijan", "samarqand", "jizzakh", "navoiy", "sirdaryo", "surxondaryo",
      "xorazm", "fergana-region", "bukhara-region", "namangan-region", "qashqadaryo-region"]) {
      expect(enAdminPhrase("en", uz("Testort", falsch)), falsch).toBeUndefined();
    }
  });

  it("trennt die Stadt Taschkent vom Gebiet Taschkent", () => {
    const stadt = enAdminPhrase("en", uz("Yunusobod", "tashkent"))!;
    const gebiet = enAdminPhrase("en", uz("Angren", "tashkent-region"))!;
    expect(stadt).toContain("the city of Tashkent");
    expect(gebiet).toContain("the Tashkent Region");
    expect(stadt).not.toBe(gebiet);
    // Die Stadt selbst schweigt ueber die Tautologie-Pruefung …
    expect(enAdminPhrase("en", uz("Tashkent", "tashkent"))).toBeUndefined();
    // … ein gleichnamiger Ort IM GEBIET aber nicht: die Stadt liegt gar nicht darin.
    expect(enAdminPhrase("en", uz("Tashkent", "tashkent-region"))).toContain("the Tashkent Region");
  });

  it("nennt Karakalpakstan eine Republik und keine Viloyat", () => {
    const s = enAdminPhrase("en", uz("Nukus", "karakalpakstan"))!;
    expect(s).toContain("the Republic of Karakalpakstan");
    expect(s).not.toMatch(/Region/);
  });

  it("druckt die gemischte Schreibung des Speichers unveraendert", () => {
    // Usbekische Lateinschrift neben englischer — das sind NAMEN, keine Zeichenfehler.
    expect(enAdminPhrase("en", uz("Testort", "surxondaryo-region"))).toContain("Surxondaryo");
    expect(enAdminPhrase("en", uz("Testort", "xorazm-region"))).toContain("Xorazm");
    expect(enAdminPhrase("en", uz("Testort", "samarqand-region"))).toContain("Samarqand");
    expect(enAdminPhrase("en", uz("Testort", "andijan-region"))).toContain("Andijan");
    // Nicht „Samarkand", nicht „Andijon", nicht „Surkhandarya".
    expect(enAdminPhrase("en", uz("Testort", "samarqand-region"))).not.toContain("Samarkand");
    expect(enAdminPhrase("en", uz("Testort", "andijan-region"))).not.toContain("Andijon");
  });
});

describe("Irak: 19 Gouvernements", () => {
  it("deckt alle 19 gemessenen Gouvernements ab", () => {
    expect(IQ_ALLE.length).toBe(19);
    expect(IQ_ADMIN_COUNT).toBe(19);
    expect(IQ_ALLE.filter((r) => !hasEnAdmin(iq("Testort", r))), "ohne Zeile").toEqual([]);
    for (const r of IQ_ALLE) {
      expect(enAdminPhrase("en", iq("Testort", r))!, r).toContain("Governorate");
    }
  });

  it("fuehrt Halabja — die Einheit mit einer EINZIGEN Ortszeile", () => {
    // 19 ist die Zahl seit 2014. Eine 18er-Liste waere genau um dieses Gouvernement zu kurz,
    // und eine Kachelmessung ohne Vierteilung dichter Kacheln haette es verloren.
    expect(enAdminPhrase("en", iq("Sayid Sadiq", "halabja"))).toContain("the Halabja Governorate");
    // Die Stadt Halabja selbst schweigt, der Ort daneben nicht.
    expect(enAdminPhrase("en", iq("Halabja", "halabja"))).toBeUndefined();
  });

  it("druckt den Artikel so, wie der Speicher ihn fuehrt", () => {
    // `Al-Qadisiyah` traegt ihn, `Anbar`, `Muthanna` und `Basra` nicht — obwohl sie amtlich
    // Al Anbar, Al Muthanna und Al Basrah heissen. Namen werden nicht vereinheitlicht.
    expect(enAdminPhrase("en", iq("Afak", "al-qadisiyah"))).toContain("the Al-Qadisiyah Governorate");
    expect(enAdminPhrase("en", iq("Fallujah", "anbar"))).toContain("the Anbar Governorate");
    expect(enAdminPhrase("en", iq("Fallujah", "anbar"))).not.toContain("Al Anbar");
    expect(enAdminPhrase("en", iq("Rumaytha", "muthanna"))).not.toContain("Al Muthanna");
    expect(enAdminPhrase("en", iq("Zubayr", "basra"))).not.toContain("Al Basrah");
  });

  it("schweigt, wo das Gouvernement wie seine Hauptstadt heisst", () => {
    for (const ort of ["Baghdad", "Erbil", "Kirkuk", "Najaf", "Karbala", "Sulaymaniyah", "Duhok"]) {
      expect(enAdminPhrase("en", iq(ort, ort.toLowerCase())), ort).toBeUndefined();
    }
    // Aber ein ANDERER Ort desselben Gouvernements bekommt seinen Satz — das ist der
    // Unterschied zwischen „richtig stumm" und „kaputt".
    expect(enAdminPhrase("en", iq("Abu Ghraib", "baghdad"))).toContain("the Baghdad Governorate");
    expect(enAdminPhrase("en", iq("Soran", "erbil"))).toContain("the Erbil Governorate");
  });
});

describe("Uganda: vier Regionen", () => {
  it("deckt alle vier ab", () => {
    expect(UG_ALLE.length).toBe(4);
    expect(UG_ADMIN_COUNT).toBe(4);
    expect(UG_ALLE.filter((r) => !hasEnAdmin(ug("Testort", r))), "ohne Zeile").toEqual([]);
  });

  it("nennt das Land — Ghana fuehrt dieselben Himmelsrichtungen", () => {
    for (const r of UG_ALLE) {
      expect(enAdminPhrase("en", ug("Testort", r))!, r).toContain("of Uganda");
    }
    expect(enAdminPhrase("en", ug("Mbale", "eastern-region"))).toContain("the Eastern Region of Uganda");
    // Und die ugandische Form traegt das Ebenenwort IM SLUG, die ghanaische nicht.
    for (const r of ["eastern", "central", "northern", "western"]) {
      expect(enAdminPhrase("en", ug("Testort", r)), r).toBeUndefined();
    }
  });

  it("kennt die Distrikte NICHT — sie stehen nicht auf admin1", () => {
    for (const r of ["wakiso", "gulu", "mbarara", "jinja"]) {
      expect(enAdminPhrase("en", ug("Testort", r)), r).toBeUndefined();
    }
  });
});

describe("Ghana: 16 Regionen, die Gliederung von 2019", () => {
  it("deckt alle 16 gemessenen Regionen ab", () => {
    expect(GH_ALLE.length).toBe(16);
    expect(GH_ADMIN_COUNT).toBe(16);
    expect(GH_ALLE.filter((r) => !hasEnAdmin(gh("Testort", r))), "ohne Zeile").toEqual([]);
  });

  it("fuehrt die sieben Regionen, die es vor 2019 nicht gab", () => {
    // Eine abgeschriebene Zehnerliste haette sie stumm gelassen — und waere gruen geblieben.
    for (const r of GH_NEUE) {
      expect(enAdminPhrase("en", gh("Testort", r))!, r).toContain("Region of Ghana");
    }
    expect(enAdminPhrase("en", gh("Techiman", "bono-east"))).toContain("the Bono East Region of Ghana");
    expect(enAdminPhrase("en", gh("Dambai", "oti"))).toContain("the Oti Region of Ghana");
    // Und die EINE, die es nicht mehr gibt: Brong-Ahafo wurde 2019 dreigeteilt.
    expect(enAdminPhrase("en", gh("Testort", "brong-ahafo"))).toBeUndefined();
  });

  it("nennt das Land und traegt kein ugandisches Suffix", () => {
    for (const r of GH_ALLE) {
      expect(enAdminPhrase("en", gh("Testort", r))!, r).toContain("of Ghana");
    }
    expect(enAdminPhrase("en", gh("Koforidua", "eastern"))).toContain("the Eastern Region of Ghana");
    for (const r of ["eastern-region", "central-region", "northern-region", "western-region"]) {
      expect(enAdminPhrase("en", gh("Testort", r)), r).toBeUndefined();
    }
  });

  it("schweigt bei Ashanti nur fuer einen gleichnamigen Ort", () => {
    expect(enAdminPhrase("en", gh("Kumasi", "ashanti"))).toContain("the Ashanti Region of Ghana");
    expect(enAdminPhrase("en", gh("Ashanti", "ashanti"))).toBeUndefined();
  });
});

describe("alle vier zusammen", () => {
  it("schweigt ohne Region, bei unbekanntem Slug und im Schatten", () => {
    expect(enAdminPhrase("en", uz("Testort", ""))).toBeUndefined();
    expect(enAdminPhrase("en", iq("Testort", "mosul"))).toBeUndefined();
    expect(enAdminPhrase("en", { ...gh("Testort", "ashanti"), shadowed: true })).toBeUndefined();
    expect(enAdminPhrase("de", gh("Testort", "ashanti"))).toBeUndefined();
  });
});
