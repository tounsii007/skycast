// DIE LETZTEN KORPUSLAENDER OHNE VERWALTUNGSZWEIG — der Waechter dazu.
//
// Aegypten, Libyen, die Schweiz, Oesterreich, Mauretanien, Australien, Finnland. Messungen vom
// 13.10.2026 stehen in en-admin-copy; dieser Test haelt die Mengen, die Ebenenwoerter und die
// drei Stellen fest, an denen die Messung meine Annahme KORRIGIERT hat.
import { describe, expect, it } from "vitest";
import {
  AT_ADMIN_COUNT, AU_ADMIN_COUNT, CH_ADMIN_COUNT, EG_ADMIN_COUNT, enAdminPhrase, FI_ADMIN_COUNT,
  hasEnAdmin, LY_ADMIN_COUNT, MR_ADMIN_COUNT,
} from "./en-admin-copy";

const bau = (cc: string) => (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: cc });
const eg = bau("EG");
const ly = bau("LY");
const ch = bau("CH");
const at = bau("AT");
const mr = bau("MR");
const au = bau("AU");
const fi = bau("FI");
const eh = bau("EH");

const EG_ALLE = [
  "alexandria", "aswan", "asyut", "beheira", "sohag", "matruh", "qena", "sharqia", "ismailia",
  "red-sea", "new-valley", "faiyum", "north-sinai", "dakahlia", "beni-suweif", "port-said",
  "luxor", "gharbia", "suez", "giza", "kafr-el-sheikh", "south-sinai", "minya", "qalyubia",
  "monufia", "cairo", "damietta",
] as const;

const LY_ALLE = [
  "al-butnan", "al-jabal-al-akhdar", "al-jafarah", "al-jufrah", "al-kufrah", "al-marj",
  "al-marqab", "al-wahat", "an-nuqat-al-khams", "az-zawiyah", "banghazi", "darnah", "ghat",
  "jabal-al-gharbi", "misratah", "murzuq-district", "nalut", "sabha-district", "surt",
  "tripoli", "wadi-al-hayat", "wadi-ash-shati",
] as const;

const CH_ALLE = [
  "aargau", "appenzell-ausserrhoden", "appenzell-innerrhoden", "basel-city", "basel-landschaft",
  "bern", "fribourg", "geneva", "glarus", "grisons", "jura", "lucerne", "neuchatel",
  "nidwalden", "obwalden", "saint-gallen", "schaffhausen", "schwyz", "solothurn", "thurgau",
  "ticino", "uri", "valais", "vaud", "zug", "zurich",
] as const;

const AT_ALLE = [
  "burgenland", "carinthia", "lower-austria", "state-of-salzburg", "state-of-vienna", "styria",
  "tyrol", "upper-austria", "vorarlberg",
] as const;

const MR_ALLE = [
  "adrar", "assaba", "brakna", "dakhlet-nouadhibou", "gorgol", "guidimaka", "hodh-ech-chargi",
  "hodh-el-gharbi", "inchiri", "nouakchott-north", "nouakchott-south", "nouakchott-west",
  "tagant", "tiris-zemmour", "trarza",
] as const;

const AU_STAATEN = [
  "new-south-wales", "queensland", "south-australia", "tasmania", "victoria",
  "western-australia",
] as const;
const AU_TERRITORIEN = ["australian-capital-territory", "northern-territory"] as const;

const FI_ALLE = [
  "central-finland", "central-ostrobothnia", "kainuu", "kanta-hame", "kymenlaakso", "lapland",
  "north-karelia", "north-ostrobothnia", "north-savo", "ostrobothnia", "paijat-hame",
  "pirkanmaa", "satakunta", "south-karelia", "south-ostrobothnia", "south-savo",
  "southwest-finland", "uusimaa",
] as const;

describe("Aegypten: 27 Gouvernorate", () => {
  it("deckt alle 27 ab und nennt jedes ein Gouvernorat", () => {
    expect(EG_ALLE.length).toBe(27);
    expect(EG_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(27);
    expect(EG_ALLE.filter((r) => !hasEnAdmin(eg("Testort", r))), "ohne Zeile").toEqual([]);
    for (const r of EG_ALLE) {
      expect(enAdminPhrase("en", eg("Testort", r))!, r).toMatch(/ Governorate\.$/);
    }
  });

  it("schweigt bei den Gouvernoraten, die wie ihre Hauptstadt heissen", () => {
    for (const [stadt, r] of [["Cairo", "cairo"], ["Alexandria", "alexandria"],
      ["Luxor", "luxor"], ["Suez", "suez"], ["Port Said", "port-said"], ["Giza", "giza"],
      ["Damietta", "damietta"], ["Minya", "minya"], ["Aswan", "aswan"], ["Sohag", "sohag"]] as const) {
      expect(enAdminPhrase("en", eg(stadt, r)), r).toBeUndefined();
    }
    // Und die 226 Orte im Gouvernorat Alexandria, die NICHT so heissen, bekommen die Auskunft.
    expect(enAdminPhrase("en", eg("Borg El Arab", "alexandria"))).toContain("the Alexandria Governorate");
  });

  it("prueft die Tautologie gegen die Schreibung des ORTSSPEICHERS, nicht die des Hubs", () => {
    // `bare` wird gegen `place.name` geprueft, und das ist die Schreibung der Ortsliste. Der Hub
    // druckt „Asyut", die Ortsliste „Assiut" — ohne diese Zuordnung stuende dort
    // „Assiut lies in the Asyut Governorate".
    expect(enAdminPhrase("en", eg("Assiut", "asyut"))).toBeUndefined();
    expect(enAdminPhrase("en", eg("Al Fayyum", "faiyum"))).toBeUndefined();
    expect(enAdminPhrase("en", eg("Banī Suwayf", "beni-suweif"))).toBeUndefined();
    expect(enAdminPhrase("en", eg("Kafr ash Shaykh", "kafr-el-sheikh"))).toBeUndefined();
    expect(enAdminPhrase("en", eg("Marsá Maţrūḩ", "matruh"))).toBeUndefined();
    // Der gedruckte Name bleibt aber der des Hubs.
    expect(enAdminPhrase("en", eg("Dayrut", "asyut"))).toContain("the Asyut Governorate");
  });
});

describe("Libyen: 22 Distrikte", () => {
  it("deckt alle 22 ab — die Zahl NACH der Neugliederung von 2007", () => {
    expect(LY_ALLE.length).toBe(22);
    expect(LY_ADMIN_COUNT).toBe(22);
    expect(LY_ALLE.filter((r) => !hasEnAdmin(ly("Testort", r))), "ohne Zeile").toEqual([]);
    for (const r of LY_ALLE) {
      expect(enAdminPhrase("en", ly("Testort", r))!, r).toContain("the district of");
    }
    // Die alten Einheiten, die es nicht mehr gibt.
    for (const alt of ["fezzan", "tripolitania", "cyrenaica", "al-aziziyah", "yafran"]) {
      expect(enAdminPhrase("en", ly("Testort", alt)), alt).toBeUndefined();
    }
  });

  it("druckt den Namen des Hubs und schweigt bei der Schreibung der Ortsliste", () => {
    // `the district of Al Jabal al Akhdar` statt `the Al Jabal al Akhdar District` — mit dem
    // arabischen Artikel waere „the Al ..." doppelt.
    expect(enAdminPhrase("en", ly("Shahhat", "al-jabal-al-akhdar")))
      .toContain("the district of Al Jabal al Akhdar");
    expect(enAdminPhrase("en", ly("Testort", "az-zawiyah"))).toContain("the district of Zawiya");
    expect(enAdminPhrase("en", ly("Az Zāwīyah", "az-zawiyah"))).toBeUndefined();
    expect(enAdminPhrase("en", ly("Sirte", "surt"))).toBeUndefined();
    expect(enAdminPhrase("en", ly("Murzuk", "murzuq-district"))).toBeUndefined();
    expect(enAdminPhrase("en", ly("Tripoli", "tripoli"))).toBeUndefined();
    // Die Makrons in „Nālūt" sind eine Umschrift und kein Zeichenfehler — sie bleiben.
    expect(enAdminPhrase("en", ly("Kabaw", "nalut"))).toContain("Nālūt");
  });
});

describe("Die Schweiz: 26 Kantone", () => {
  it("deckt alle 26 ab und nennt jeden einen Kanton", () => {
    expect(CH_ALLE.length).toBe(26);
    expect(CH_ADMIN_COUNT).toBe(26);
    expect(CH_ALLE.filter((r) => !hasEnAdmin(ch("Testort", r))), "ohne Zeile").toEqual([]);
    for (const r of CH_ALLE) {
      expect(enAdminPhrase("en", ch("Testort", r))!, r).toContain("the canton of");
    }
    // Keine Halbkantone-Dubletten und keine Bezirke.
    for (const x of ["basel", "appenzell", "unterwalden", "oberland", "engiadina"]) {
      expect(enAdminPhrase("en", ch("Testort", x)), x).toBeUndefined();
    }
  });

  it("schweigt bei den Staedten, die wie ihr Kanton heissen — auch bei anderer Schreibung", () => {
    expect(enAdminPhrase("en", ch("Bern", "bern"))).toBeUndefined();
    expect(enAdminPhrase("en", ch("Zürich", "zurich"))).toBeUndefined();
    // DIESE DREI waeren ohne eigene `bare`-Zuordnung durchgefallen: der Hub druckt die englische
    // Form, die Ortsliste die ortsuebliche.
    expect(enAdminPhrase("en", ch("Luzern", "lucerne")), "Luzern/Lucerne").toBeUndefined();
    expect(enAdminPhrase("en", ch("Sankt Gallen", "saint-gallen")), "Sankt Gallen/St. Gallen").toBeUndefined();
    expect(enAdminPhrase("en", ch("Basel", "basel-city")), "Basel/Basel-City").toBeUndefined();
    // Appenzell behaelt seinen Satz: es gibt ZWEI Appenzell, das ist eine Auskunft.
    expect(enAdminPhrase("en", ch("Appenzell", "appenzell-innerrhoden")))
      .toContain("the canton of Appenzell Innerrhoden");
    // Und ein Ort im Kanton Luzern, der nicht Luzern heisst, bekommt sie.
    expect(enAdminPhrase("en", ch("Sursee", "lucerne"))).toContain("the canton of Lucerne");
  });
});

describe("Oesterreich: 9 Bundeslaender", () => {
  it("deckt alle 9 ab und setzt das Ebenenwort selbst", () => {
    expect(AT_ALLE.length).toBe(9);
    expect(AT_ADMIN_COUNT).toBe(9);
    expect(AT_ALLE.filter((r) => !hasEnAdmin(at("Testort", r))), "ohne Zeile").toEqual([]);
    for (const r of AT_ALLE) {
      const s = enAdminPhrase("en", at("Testort", r))!;
      expect(s, r).toContain("the state of");
      // Die Slugs `state-of-salzburg` und `state-of-vienna` duerfen das Wort nicht ZWEIMAL
      // in den Satz tragen.
      expect(s.match(/state of/g)!.length, r).toBe(1);
    }
    expect(enAdminPhrase("en", at("Bad Ischl", "upper-austria"))).toContain("the state of Upper Austria");
  });

  it("schweigt bei Salzburg und Wien selbst", () => {
    expect(enAdminPhrase("en", at("Salzburg", "state-of-salzburg"))).toBeUndefined();
    expect(enAdminPhrase("en", at("Vienna", "state-of-vienna"))).toBeUndefined();
    // Die Wiener Bezirke dagegen nicht — sie tragen eigene Namen.
    expect(enAdminPhrase("en", at("Döbling", "state-of-vienna"))).toContain("the state of Vienna");
    // Die BEZIRKE stehen nicht auf admin1.
    for (const x of ["salzburg", "vienna", "innsbruck-land", "wien"]) {
      expect(enAdminPhrase("en", at("Testort", x)), x).toBeUndefined();
    }
  });
});

describe("Mauretanien: 15 Regionen — nicht 13", () => {
  it("deckt alle 15 ab, Nouakchotts drei eingeschlossen", () => {
    expect(MR_ALLE.length).toBe(15);
    expect(MR_ADMIN_COUNT, "13 waere die Zahl VOR 2014").toBe(15);
    expect(MR_ALLE.filter((r) => !hasEnAdmin(mr("Testort", r))), "ohne Zeile").toEqual([]);
    // DIE DREI, die eine abgeschriebene Liste stumm gelassen haette.
    expect(enAdminPhrase("en", mr("Dar Naim", "nouakchott-north")))
      .toContain("the Nouakchott North region");
    expect(enAdminPhrase("en", mr("Ksar", "nouakchott-west"))).toContain("the Nouakchott West region");
    expect(enAdminPhrase("en", mr("Arafat", "nouakchott-south")))
      .toContain("the Nouakchott South region");
    for (const r of MR_ALLE) {
      expect(enAdminPhrase("en", mr("Testort", r))!, r).toMatch(/ region\.$/);
    }
    // Die EINE Region von vor 2014, die es so nicht mehr gibt.
    expect(enAdminPhrase("en", mr("Testort", "nouakchott"))).toBeUndefined();
  });
});

describe("Australien: 6 Staaten und 2 Territorien", () => {
  it("deckt alle 8 ab", () => {
    expect(AU_STAATEN.length + AU_TERRITORIEN.length).toBe(8);
    expect(AU_ADMIN_COUNT).toBe(8);
    expect([...AU_STAATEN, ...AU_TERRITORIEN].filter((r) => !hasEnAdmin(au("Testort", r))))
      .toEqual([]);
  });

  it("nennt die zwei Territorien KEINEN Staat", () => {
    for (const r of AU_STAATEN) {
      expect(enAdminPhrase("en", au("Testort", r))!, r).toContain("the state of");
    }
    for (const r of AU_TERRITORIEN) {
      const s = enAdminPhrase("en", au("Testort", r))!;
      expect(s, r).not.toContain("state of");
      expect(s, r).toContain("Territory");
    }
    expect(enAdminPhrase("en", au("Gungahlin", "australian-capital-territory")))
      .toContain("the Australian Capital Territory");
    expect(enAdminPhrase("en", au("Katherine", "northern-territory")))
      .toContain("the Northern Territory");
  });

  it("kennt keinen neunten Slug — Jervis Bay traegt gar keine Region", () => {
    for (const x of ["jervis-bay-territory", "jervis-bay", "norfolk-island", ""]) {
      expect(enAdminPhrase("en", au("Wreck Bay", x)), x).toBeUndefined();
    }
  });
});

describe("Finnland: 18 Landschaften", () => {
  it("deckt alle 18 ab — Åland ist ein eigenes Land und fehlt nicht", () => {
    expect(FI_ALLE.length).toBe(18);
    expect(FI_ADMIN_COUNT).toBe(18);
    expect(FI_ALLE.filter((r) => !hasEnAdmin(fi("Testort", r))), "ohne Zeile").toEqual([]);
    for (const r of FI_ALLE) {
      expect(enAdminPhrase("en", fi("Testort", r))!, r).toContain("the region of");
    }
    expect(enAdminPhrase("en", fi("Mariehamn", "aland")), "Åland hat AX").toBeUndefined();
  });

  it("berichtigt die fehlenden Umlaute in Päijät-Häme", () => {
    // Der Speicher druckt „Paijat-Hame", die SCHWESTERZEILE aber „Kanta-Häme". Er kann die
    // Umlaute also — damit ist es ein Zeichenfehler und kein anderer Name.
    const p = enAdminPhrase("en", fi("Heinola", "paijat-hame"))!;
    expect(p).toContain("Päijät-Häme");
    expect(p).not.toContain("Paijat-Hame");
    expect(enAdminPhrase("en", fi("Riihimäki", "kanta-hame"))).toContain("Kanta-Häme");
  });
});

describe("Westsahara: bewusst KEINE Zeile", () => {
  it("schweigt, weil der Speicher dort keine Verwaltungsebene fuehrt", () => {
    // Alle 46 Ortszeilen tragen „(ohne)". Ein erfundenes „Laâyoune-Sakia El Hamra" waere genau
    // das, was diese Reihe nicht tut.
    for (const x of ["", "laayoune-sakia-el-hamra", "laayoune", "dakhla-oued-ed-dahab"]) {
      expect(enAdminPhrase("en", eh("Laayoune", x)), x).toBeUndefined();
    }
  });
});

describe("die sieben Zweige sprechen nur fuer ihr eigenes Land", () => {
  it("laesst keinen Slug ueber die Grenze", () => {
    // `adrar` ist eine mauretanische Region UND eine algerische Provinz; `victoria` steht in
    // Australien und auf den Seychellen; `jura` in der Schweiz und in Frankreich.
    expect(enAdminPhrase("en", { name: "Testort", slug: "t", region: "adrar", countryCode: "MR" }))
      .toContain("the Adrar region");
    expect(enAdminPhrase("en", { name: "Testort", slug: "t", region: "lapland", countryCode: "SE" }))
      .toBeUndefined();
    expect(enAdminPhrase("en", { name: "Testort", slug: "t", region: "victoria", countryCode: "SC" }))
      .toBeUndefined();
    expect(enAdminPhrase("en", { name: "Testort", slug: "t", region: "tyrol", countryCode: "IT" }))
      .toBeUndefined();
    // Und nur auf Englisch.
    expect(enAdminPhrase("de", { name: "Testort", slug: "t", region: "bern", countryCode: "CH" }))
      .toBeUndefined();
  });
});
