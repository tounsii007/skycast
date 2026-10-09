// WÄCHTER für die maghrebinische Ortsschicht (Kampagne 08.10.2026: französische Texte für die
// Orte des frankophonen Maghreb, und nur dafür). Schwester von fr-city-copy.test.ts.
//
// Die Schicht hat drei Eigenschaften, die sie ohne Wächter still verlieren kann.
//
// DER UMFANG. Sie darf ausschliesslich bei lang="fr" UND einem Ort in Marokko, Algerien oder
// Tunesien greifen. Besonders heikel sind hier zwei Nachbarschaften, und beide prüft dieser
// Wächter als NEGATIVfall, weil man sie beim Lesen nicht sieht:
//   • Die FRANZÖSISCHE Schicht. `fr-city-copy` nennt den Maghreb selbst als Gefahr, und
//     umgekehrt gilt dasselbe: ein Departementsatz über Oran wäre so falsch wie ein Wilayasatz
//     über Lyon. Die beiden Tore sind durch FR_CC gegen MAGHREB_CC disjunkt — der Test weist
//     das für JEDEN Schlüssel beider Tabellen nach, nicht an einer Stichprobe.
//   • Die übrigen FRANKOPHONEN Länder. Belgien, die Schweiz, Kanada, Senegal, Côte d'Ivoire:
//     gleiche Sprache, und „Mohammedia" liegt sowohl in Marokko als auch in Algerien.
//   • Und die übrigen NORDAFRIKANISCHEN. Ägypten und Libyen sind Nordafrika, aber nicht
//     frankophon, und dürfen nichts bekommen.
//
// DIE SPRACHE. Dieselben drei Fallen wie in Frankreich, plus die Elision:
//   « de Alger »           Keine Präposition vor {adm}; dafür gibt es {sub}, das seine
//                          Präposition, das Wort der Verwaltungsebene und die Elision schon
//                          mitbringt. `fr-liaison` löst sie hier NICHT — es kennt „Alger" nicht.
//   « de le sirocco »      {vent} trägt seinen Artikel, steht also nur in Apposition.
//   « le sirocco se lève » …und nie vor einem vom Gabarit konjugierten Verb.
//
// DIE EINZIGARTIGKEIT. Vierzehn Orte der Wilaya Alger teilen Verwaltungsebene, Nummer UND
// Klimatyp; sechs Orte von Casablanca-Settat ebenso. Nur ihr `cadre` trennt sie. {cadre} ist
// deshalb in JEDEM Gabarit Pflicht, und der Test rendert ALLE Orte auf ALLEN Ansichten und
// verlangt null wörtliche Dubletten — strukturell, nicht statistisch. Genau das war die Lehre
// der französischen Schicht, die ohne diese Zusage 841 identische Absätze von 3.003 lieferte.
//
// Die Prüfungen lesen die GABARITS und nicht nur die Ausgabe: ein Fehler, der nur bei dem einen
// Ort auftritt, der gerade auf dieses Gabarit gehasht wird, wäre sonst eine Frage des Zufalls
// statt eine Frage des Wächters.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { slugify } from "@/lib/slug";
import {
  ADM_IN_KEYS,
  CLIMAT_MAGHREB_MECANIQUE,
  CLIMAT_MAGHREB_MECANIQUE_2,
  CLIMAT_MAGHREB_NOM,
  MAGHREB_CC,
  MAGHREB_VILLES,
  admIn,
  estPageFrMaghreb,
  maghrebVilleFaits,
} from "./maghreb-city-facts";
import {
  MAGHREB_CITY_GABARITS,
  MAGHREB_CITY_VIEWS,
  MAGHREB_VUE_TITRES,
  maghrebCityCopy,
  maghrebCityFaq,
  maghrebCityTitle,
  maghrebGabarit,
  maghrebViewTitle,
} from "./maghreb-city-copy";
import { FR_CC, FR_VILLES } from "./fr-city-facts";
import { frCityCopy } from "./fr-city-copy";
import { cityVerticalDescription } from "./city-vertical-meta";
import { localizedCity } from "@/lib/place-i18n";
import { OUTLOOK_CITIES } from "@/lib/outlook-cities";
import { frInterpolate, frKeep } from "./fr-liaison";
import { TITLE_BODY_BUDGET, titleWidth } from "./title-clamp";
import { langIsAdministrative, langMatchesCountry } from "./lang-country";
import { ADMIN_LANG_SECONDARY_MIN_POP, cityDataRobotsLang } from "./robots";

const CLES = Object.keys(MAGHREB_VILLES);

/** Der Ort, wie ihn die Ansichten durchreichen — Name und Slug aus dem Schlüssel. */
function ortVon(cle: string) {
  const [cc, slug] = cle.split("/");
  return { name: slug, slug, countryCode: cc.toUpperCase() };
}

/** Alle Gabarit-Zeichenketten einer Ansicht, Basis und Wind zusammen. */
function gabaritsVon(view: (typeof MAGHREB_CITY_VIEWS)[number]): string[] {
  const g = MAGHREB_CITY_GABARITS[view];
  return [...g.base, ...(g.vent ?? [])];
}

const ALLE_GABARITS = MAGHREB_CITY_VIEWS.flatMap(gabaritsVon);

describe("maghreb-city: der Umfang", () => {
  it("greift für einen maghrebinischen Ort auf Französisch", () => {
    const texte = maghrebCityCopy("weather", "fr", ortVon("ma/casablanca"));
    expect(texte).toBeTruthy();
    expect(texte).toContain("Casablanca");
  });

  it("greift in KEINER anderen Sprache — auch nicht in der Landessprache", () => {
    for (const lang of ["ar", "en", "de", "es", "it", "pt", "nl", "ja"]) {
      expect(maghrebCityCopy("weather", lang, ortVon("ma/casablanca"))).toBeUndefined();
      expect(maghrebCityFaq(lang, ortVon("ma/casablanca"))).toEqual([]);
      expect(maghrebCityTitle("Casablanca", lang, ortVon("ma/casablanca"))).toBeUndefined();
    }
  });

  it("greift für KEIN anderes Land — die frankophonen Nachbarn eingeschlossen", () => {
    // „Mohammedia" liegt in Marokko UND in Algerien, „Mansoura" in Algerien UND in Ägypten:
    // der Ländercode, nicht der Name, entscheidet.
    for (const cc of ["FR", "BE", "CH", "CA", "LU", "MC", "SN", "CI", "ML", "CD", "EG", "LY", "MR", "EH"]) {
      expect(maghrebCityCopy("weather", "fr", { name: "casablanca", slug: "casablanca", countryCode: cc })).toBeUndefined();
      expect(maghrebCityFaq("fr", { name: "oran", slug: "oran", countryCode: cc })).toEqual([]);
    }
  });

  it("greift nicht ohne Ländercode", () => {
    expect(maghrebCityCopy("weather", "fr", { name: "casablanca", slug: "casablanca" })).toBeUndefined();
    expect(estPageFrMaghreb("fr", undefined)).toBe(false);
  });

  it("greift nicht für einen verdeckten Zwilling", () => {
    expect(maghrebCityCopy("weather", "fr", { ...ortVon("ma/casablanca"), shadowed: true })).toBeUndefined();
    expect(maghrebVilleFaits({ ...ortVon("dz/oran"), shadowed: true })).toBeUndefined();
  });

  it("ist von der französischen Schicht disjunkt — in BEIDE Richtungen, für JEDEN Schlüssel", () => {
    // Nicht an einer Stichprobe: die beiden Tore dürfen sich auf keiner einzigen Seite beide
    // öffnen, sonst stünden zwei Absätze untereinander, die dasselbe über verschiedene Länder
    // behaupten.
    for (const cle of CLES) {
      expect(frCityCopy("weather", "fr", ortVon(cle)), cle).toBeUndefined();
    }
    for (const cle of Object.keys(FR_VILLES)) {
      expect(maghrebCityCopy("weather", "fr", ortVon(cle)), cle).toBeUndefined();
    }
    for (const cc of MAGHREB_CC) expect(FR_CC.has(cc)).toBe(false);
    for (const cc of FR_CC) expect(MAGHREB_CC.has(cc)).toBe(false);
  });

  it("liefert für jeden Schlüssel der Tabelle auf JEDER Ansicht einen Absatz", () => {
    // Eine Verwaltungsebene ohne ADM_IN-Zeile würde die Gabarite mit {sub} aus der Ziehung
    // nehmen — und wenn ALLE Gabarite einer Ansicht {sub} tragen, bliebe die Seite stumm.
    for (const cle of CLES) {
      for (const view of MAGHREB_CITY_VIEWS) {
        expect(maghrebCityCopy(view, "fr", ortVon(cle)), `${cle} / ${view}`).toBeTruthy();
      }
    }
  });
});

describe("maghreb-city: die Sprache", () => {
  it("setzt NIE eine Präposition vor {adm} — es steht nur in Klammern", () => {
    for (const t of ALLE_GABARITS) {
      for (const m of t.matchAll(/(.{0,12})\{adm\}/g)) {
        expect(m[1].endsWith("("), `« ${m[0]} »`).toBe(true);
      }
    }
  });

  it("führt {vent} nur in Apposition zwischen Gedankenstrichen", () => {
    for (const t of ALLE_GABARITS) {
      for (const m of t.matchAll(/(.{0,2})\{vent\}(.{0,2})/g)) {
        expect(m[1], `« …${m[0]}… »`).toBe("— ");
        expect(m[2], `« …${m[0]}… »`).toBe(" —");
      }
    }
  });

  it("setzt {vent} nur in Gabarite, die auch im vent-Topf liegen", () => {
    for (const view of MAGHREB_CITY_VIEWS) {
      for (const t of MAGHREB_CITY_GABARITS[view].base) {
        expect(t.includes("{vent}"), `${view}: Basisgabarit mit {vent}`).toBe(false);
      }
    }
  });

  it("verlangt {cadre} in JEDEM Gabarit", () => {
    for (const view of MAGHREB_CITY_VIEWS) {
      for (const t of gabaritsVon(view)) {
        expect(t.includes("{cadre}"), `${view}: « ${t.slice(0, 60)}… »`).toBe(true);
      }
    }
  });

  it("schreibt Französisch mit ASCII-Apostroph, wie das ganze Repo", () => {
    const quelle = readFileSync(join(__dirname, "maghreb-city-copy.ts"), "utf8");
    const faits = readFileSync(join(__dirname, "maghreb-city-facts.ts"), "utf8");
    expect(quelle.includes("’")).toBe(false);
    expect(faits.includes("’")).toBe(false);
  });

  it("setzt das geschützte Leerzeichen vor dem Fragezeichen der FAQ", () => {
    // Hausregel aus typography.guard: „French keeps the protected space before ; : ? ! »".
    // Der Wächter dort geht nach Dateinamen und sieht diese Datei nicht — also prüft sie es
    // selbst, statt den Fehler der Schwesterschicht zu wiederholen.
    const faq = maghrebCityFaq("fr", ortVon("ma/casablanca"));
    expect(faq.length).toBeGreaterThan(0);
    for (const { q } of faq) {
      expect(q.endsWith(" ?"), q).toBe(true);
      expect(q.includes(" ?"), q).toBe(false);
    }
  });

  it("setzt das geschützte Leerzeichen auch vor Doppelpunkt, Semikolon und Ausrufezeichen", () => {
    // Dieselbe Hausregel, und sie betrifft die Gabarite genauso wie die FAQ: achtzehn von ihnen
    // tragen einen erklärenden Doppelpunkt. Geprüft wird am GERENDERTEN Satz, nicht an der
    // Quelle, weil nur dort steht, was der Leser sieht.
    for (const cle of CLES) {
      const f = MAGHREB_VILLES[cle];
      const [, slug] = cle.split("/");
      for (const view of MAGHREB_CITY_VIEWS) {
        const t = maghrebGabarit(view, slug, f, `${slug}|${view}`) ?? "";
        expect(t, `${cle}/${view}`).not.toMatch(/ [:;?!]/);
      }
    }
  });

  it("hält das geschützte Leerzeichen aus der SYNTAX heraus", () => {
    // Die Falle vom 06.10.2026: ein U+00A0 vor dem Doppelpunkt eines Schlüssels lässt tsc und
    // alle Tests grün und macht die Zeile nur für die WERKZEUGE unsichtbar. Gegenprobe ist
    // nicht das Lesen, sondern der Abgleich: so viele Schlüssel, wie die QUELLE schreibt, muss
    // die Laufzeit kennen.
    const quelle = readFileSync(join(__dirname, "maghreb-city-facts.ts"), "utf8");
    const tabelle = quelle.slice(
      quelle.indexOf("export const MAGHREB_VILLES"),
      quelle.indexOf("export const CLIMAT_MAGHREB_NOM"),
    );
    const inQuelle = [...tabelle.matchAll(/^ {2}"(ma|dz|tn)\/[a-z0-9-]+":/gm)].length;
    expect(inQuelle).toBe(CLES.length);
  });
});

describe("maghreb-city: die Tabelle", () => {
  it("trägt nur wohlgeformte Schlüssel der drei Länder", () => {
    for (const cle of CLES) {
      expect(cle, cle).toMatch(/^(ma|dz|tn)\/[a-z0-9-]+$/);
      const [, slug] = cle.split("/");
      expect(slugify(slug), cle).toBe(slug);
    }
  });

  it("kennt für JEDE Verwaltungsebene die Präposition", () => {
    for (const cle of CLES) {
      const f = MAGHREB_VILLES[cle];
      expect(admIn(f.adm), `${cle}: « ${f.adm} » fehlt in ADM_IN`).toBeTruthy();
    }
  });

  it("führt keine ungenutzte Präpositionszeile mit", () => {
    const benutzt = new Set(CLES.map((c) => MAGHREB_VILLES[c].adm));
    for (const k of ADM_IN_KEYS) expect(benutzt.has(k), `ADM_IN: « ${k} » wird von keinem Ort benutzt`).toBe(true);
  });

  it("gibt die Wilayanummer NUR in Algerien", () => {
    for (const cle of CLES) {
      const f = MAGHREB_VILLES[cle];
      if (cle.startsWith("dz/")) {
        expect(f.num, cle).toMatch(/^\d{2}$/);
        expect(Number(f.num), cle).toBeGreaterThanOrEqual(1);
        expect(Number(f.num), cle).toBeLessThanOrEqual(58);
      } else {
        expect(f.num, cle).toBeUndefined();
      }
    }
  });

  it("gibt denselben Ortsnamen nie zweimal dieselbe Wilayanummer bei verschiedener Ebene", () => {
    const parNom = new Map<string, string>();
    for (const cle of CLES) {
      const f = MAGHREB_VILLES[cle];
      if (!f.num) continue;
      const vu = parNom.get(f.adm);
      if (vu) expect(f.num, `${f.adm}: Nummer ${vu} und ${f.num}`).toBe(vu);
      else parNom.set(f.adm, f.num);
    }
  });

  it("trägt für jeden Klimatyp beide Mechanik-Sätze", () => {
    for (const cle of CLES) {
      const c = MAGHREB_VILLES[cle].climat;
      expect(CLIMAT_MAGHREB_NOM[c], cle).toBeTruthy();
      expect(CLIMAT_MAGHREB_MECANIQUE[c], cle).toBeTruthy();
      expect(CLIMAT_MAGHREB_MECANIQUE_2[c], cle).toBeTruthy();
    }
  });

  it("schreibt cadre als Ergänzung, nie als Satz", () => {
    for (const cle of CLES) {
      const { cadre } = MAGHREB_VILLES[cle];
      expect(cadre, cle).not.toMatch(/[.!?]$/);
      expect(cadre[0], cle).toBe(cadre[0].toLowerCase());
    }
  });

  it("gibt dem Wind seinen Artikel mit", () => {
    for (const cle of CLES) {
      const { vent } = MAGHREB_VILLES[cle];
      if (vent) expect(vent, cle).toMatch(/^(le|la|les|l')/);
    }
  });
});

describe("maghreb-city: die Einzigartigkeit", () => {
  it("rendert keine zwei wörtlich gleichen Absätze — über alle Orte und alle Ansichten", () => {
    const vus = new Map<string, string>();
    const doubles: string[] = [];
    for (const cle of CLES) {
      const f = MAGHREB_VILLES[cle];
      const [, slug] = cle.split("/");
      for (const view of MAGHREB_CITY_VIEWS) {
        const t = maghrebGabarit(view, slug, f, `${slug}|${view}`);
        if (!t) continue;
        const vu = vus.get(t);
        if (vu) doubles.push(`${vu} = ${cle}/${view}`);
        else vus.set(t, `${cle}/${view}`);
      }
    }
    expect(doubles.slice(0, 5)).toEqual([]);
    expect(vus.size).toBe(CLES.length * MAGHREB_CITY_VIEWS.length);
  });

  it("schliesst denselben Ort nicht auf zwei Ansichten mit derselben Mechanik ab", () => {
    // Der Grund für ZWEI Mechanik-Tabellen: Strassburg schloss sechs von sechs Ansichten auf
    // derselben 150-Zeichen-Proposition ab, und ein Leser, der vom Radar zu den Pollen wechselt,
    // las sie wörtlich wieder. Die Alternanz hängt am RANG der Ansicht, also muss jeder Ort
    // beide Tabellen benutzen.
    for (const cle of CLES) {
      const f = MAGHREB_VILLES[cle];
      const [, slug] = cle.split("/");
      const textes = MAGHREB_CITY_VIEWS.map((v) => maghrebGabarit(v, slug, f, `${slug}|${v}`) ?? "");
      const m1 = CLIMAT_MAGHREB_MECANIQUE[f.climat];
      const m2 = CLIMAT_MAGHREB_MECANIQUE_2[f.climat];
      expect(textes.some((t) => t.includes(m1)), `${cle}: erste Mechanik nie benutzt`).toBe(true);
      expect(textes.some((t) => t.includes(m2)), `${cle}: zweite Mechanik nie benutzt`).toBe(true);
    }
  });
});

describe("maghreb-city: Titel und FAQ", () => {
  it("nennt im Titel die Verwaltungsebene, oder die Nummer wenn sie nichts Neues sagt", () => {
    expect(maghrebCityTitle("Marrakech", "fr", ortVon("ma/marrakesh"))).toContain("(Marrakech-Safi)");
    // Alger liegt in der Wilaya Alger: der Name sagt nichts, die Nummer schon.
    expect(maghrebCityTitle("Alger", "fr", ortVon("dz/algiers"))).toContain("(16)");
    // Sfax liegt im Gouvernorat Sfax und Tunesien hat keine Nummer — also bleibt nur der Name,
    // und der Platz geht an die beiden gemessenen Horizontformeln.
    expect(maghrebCityTitle("Sfax", "fr", ortVon("tn/sfax"))).toBe("Météo Sfax — demain et 15 jours");
  });

  it("hält JEDEN Titel der Tabelle im Budget — sonst wirft der Deckel die Horizontformel weg", () => {
    // Die Eigenschaft, nicht die Zahl. Die erste Fassung dieser Vorlage ergab « Météo {v} ({s})
    // — aujourd'hui, demain et prévisions à 15 jours » und ueberschritt das Budget bei ALLEN
    // 223 Orten; `clampTitle` schnitt am ersten « — » und liess jeden Titel ohne den gemessenen
    // Suchzusatz zurueck. Gezaehlt wird hier mit dem Namen, den die Seite wirklich einsetzt.
    const zuLang: string[] = [];
    for (const cle of CLES) {
      const [cc, slug] = cle.split("/");
      const nom = localizedCity(slug, "fr", cc.toUpperCase());
      const t = maghrebCityTitle(nom, "fr", ortVon(cle))!;
      if (titleWidth(t) > TITLE_BODY_BUDGET) zuLang.push(`${t} (${titleWidth(t)})`);
    }
    expect(zuLang.slice(0, 5)).toEqual([]);
  });

  it("behält die Horizontformel in jedem Titel, und die Ebene wo sie hineinpasst", () => {
    let mitEbene = 0;
    for (const cle of CLES) {
      const [cc, slug] = cle.split("/");
      const t = maghrebCityTitle(localizedCity(slug, "fr", cc.toUpperCase()), "fr", ortVon(cle))!;
      expect(t, cle).toContain("15 jours");
      if (/\(/.test(t)) mitEbene++;
    }
    // Keine feste Zahl — eine Ratsche, die nur nicht schlechter werden darf. Beim Schreiben
    // waren es 189 von 223; der Rest sind die Orte mit den längsten Regionsnamen, und dort
    // enthält die Region den Ortsnamen ohnehin schon.
    expect(mitEbene / CLES.length).toBeGreaterThan(0.75);
  });

  it("gibt für einen Ort ohne Zeile keinen Titel", () => {
    expect(maghrebCityTitle("Zagora", "fr", { name: "zagora", slug: "zagora", countryCode: "MA" })).toBeUndefined();
    expect(maghrebViewTitle("air", "Zagora", "fr", { name: "zagora", slug: "zagora", countryCode: "MA" })).toBeUndefined();
  });

  it("schreibt im Luftgüte-Titel IQA und nicht AQI", () => {
    expect(MAGHREB_VUE_TITRES.air).toContain("IQA");
    expect(MAGHREB_VUE_TITRES.air).not.toContain("AQI");
    // UND `indice IQA` STEHT AN ERSTER STELLE DER LISTE, nicht irgendwo darin. Das ist keine
    // Typografie: `clampTitle` schneidet an der ERSTEN Listengrenze, die ins Budget passt, also
    // entscheidet die Reihenfolge der Glieder, welches Wort ausgeliefert wird. Als `pollution`
    // vorn stand, erreichte `indice IQA` 33 % der 223 Orte; jetzt 99 % (gemessen 09.10.2026).
    expect(MAGHREB_VUE_TITRES.air.split(" — ")[1]).toMatch(/^indice IQA,/);
    // Und was fuer Casablanca AUSGELIEFERT wird — gekappt, denn der rohe Titel ist 73 Einheiten
    // breit. Bis zum 09.10.2026 stand hier die rohe Zeichenkette, weil nichts kappte.
    const t = maghrebViewTitle("air", "Casablanca", "fr", ortVon("ma/casablanca"));
    expect(t).toBe("Qualité de l'air à Casablanca — indice IQA");
  });

  it("stellt die Windfrage nur dort, wo ein Wind benannt ist", () => {
    const avec = maghrebCityFaq("fr", ortVon("ma/casablanca"));
    expect(avec.some((f) => f.q.includes("Quel vent"))).toBe(true);
    const sans = maghrebCityFaq("fr", ortVon("dz/constantine"));
    expect(sans.some((f) => f.q.includes("Quel vent"))).toBe(false);
  });

  it("stellt die Wasserfrage nur am Wasser, und unterscheidet Ozean von Meer", () => {
    const atlantique = maghrebCityFaq("fr", ortVon("ma/agadir")).find((f) => f.q.includes("température de la mer"));
    expect(atlantique?.a).toContain("courant froid des Canaries");
    const mediterranee = maghrebCityFaq("fr", ortVon("dz/bejaia")).find((f) => f.q.includes("température de la mer"));
    expect(mediterranee).toBeTruthy();
    expect(mediterranee?.a).not.toContain("Canaries");
    const sansEau = maghrebCityFaq("fr", ortVon("ma/marrakesh"));
    expect(sansEau.some((f) => f.q.includes("température de la mer"))).toBe(false);
  });

  it("stellt die Schneefrage nur an der kuratierten Station, nicht am Klimatyp", () => {
    // Der gemessene Negativbefund vom 09.10.2026 ist der eigentliche Inhalt dieser Prüfung:
    // Azrou und Midelt tragen denselben `climat: "montagne"` und liegen im selben Gebirge,
    // Azrou siebzehn Kilometer von Ifrane — und ihre Suchanfragen kennen „neige" NICHT.
    // Würde das Merkmal je aus dem Klimatyp abgeleitet, wäre diese Prüfung rot.
    const ifrane = maghrebCityFaq("fr", ortVon("ma/ifrane"));
    expect(ifrane.some((f) => f.q.includes("neige"))).toBe(true);
    for (const cle of ["ma/azrou", "ma/midelt", "ma/khenifra", "dz/aflou"]) {
      const faq = maghrebCityFaq("fr", ortVon(cle));
      expect(faq.some((f) => f.q.includes("neige")), cle).toBe(false);
      expect(MAGHREB_VILLES[cle].climat, cle).toBe("montagne");
    }
  });

  it("nennt keine Zahl in der FAQ — sie altert, die Mechanik nicht", () => {
    for (const cle of CLES) {
      for (const { a } of maghrebCityFaq("fr", ortVon(cle))) {
        expect(a, `${cle}: « ${a.slice(0, 50)}… »`).not.toMatch(/\d+\s?°/);
      }
    }
  });
});

describe("maghreb-city: die Meta-Beschreibung der Nebenansichten", () => {
  it("führt den maghrebinischen Absatz als Lead", () => {
    // Geprüft wird der cadre und nicht das Leitwort der Ansicht: der cadre ist das, was diese
    // Beschreibung von der jeder anderen Stadt unterscheidet, und genau das fehlte dem
    // sonnengeometrischen Absatz, der aus der BREITE allein kam.
    const place = { name: "casablanca", slug: "casablanca", lat: 33.59, countryCode: "MA" };
    const desc = cityVerticalDescription("air", "fr", place, "Base.");
    expect(desc).toContain("Chaouia");
  });

  it("nennt auf JEDER Luftgüte-Variante den IQA", () => {
    // Gefunden, weil die Probe oben zuerst auf „IQA" prüfte und rot wurde: Casablanca hat einen
    // benannten Wind, das Wind-Gabarit zog, und es nannte den Index nicht — die Seite wäre also
    // ohne ihr gemessenes Leitwort in die SERP gegangen. Der Topf einer Ansicht muss ihr Wort
    // GESCHLOSSEN tragen, nicht mehrheitlich.
    for (const t of [...MAGHREB_CITY_GABARITS.air.base, ...(MAGHREB_CITY_GABARITS.air.vent ?? [])]) {
      expect(t, `« ${t.slice(0, 60)}… »`).toContain("IQA");
    }
  });

  it("lässt jede andere Sprache und jedes andere Land unberührt", () => {
    const base = "Base inchangée.";
    const maAr = cityVerticalDescription("air", "ar", { name: "casablanca", slug: "casablanca", lat: 33.59, countryCode: "MA" }, base);
    const frLyon = cityVerticalDescription("air", "fr", { name: "lyon", slug: "lyon", lat: 45.76, countryCode: "FR" }, base);
    expect(maAr).not.toContain("IQA");
    expect(frLyon).not.toContain("IQA");
  });
});

describe("maghreb: das Indexierungstor", () => {
  it("behandelt Französisch im Maghreb als Verwaltungssprache, nicht als Sprache vor Ort", () => {
    for (const cc of ["MA", "DZ", "TN"]) {
      expect(langIsAdministrative("fr", cc), cc).toBe(true);
      // Arabisch bleibt die Sprache VOR ORT: die beiden Stufen dürfen sich nicht vermischen,
      // sonst konkurrierten zwei eigene Seiten um dieselbe Anfrage.
      expect(langMatchesCountry("fr", cc), cc).toBe(false);
      expect(langMatchesCountry("ar", cc), cc).toBe(true);
    }
  });

  it("öffnet die Nebenansichten ab der eigenen Schranke und nicht darunter", () => {
    const ort = (pop: number) => ({ pop, countryCode: "DZ", slug: "constantine" });
    // Constantine, 448 028 Einwohner: bis zum 08.10.2026 noindex, weil die 500k-Schranke für
    // den maschinellen Zwilling eines FREMDEN Ortes geschrieben war.
    expect(cityDataRobotsLang(ort(448_028), true, "fr")).toBeUndefined();
    expect(cityDataRobotsLang(ort(ADMIN_LANG_SECONDARY_MIN_POP), true, "fr")).toBeUndefined();
    expect(cityDataRobotsLang(ort(ADMIN_LANG_SECONDARY_MIN_POP - 1), true, "fr")).toEqual({ index: false, follow: true });
  });

  it("lässt die Schranke jeder anderen Sprache und jedes anderen Landes stehen", () => {
    // Ein fremder Ort in fremder Sprache bleibt bei 500k — der Zweck der alten Schranke ist
    // nicht aufgeweicht, nur auf den Fall beschränkt, den sie beschreibt.
    expect(cityDataRobotsLang({ pop: 300_000, countryCode: "FI", slug: "tampere" }, true, "fr")).toEqual({ index: false, follow: true });
    expect(cityDataRobotsLang({ pop: 300_000, countryCode: "EG", slug: "tanta" }, true, "fr")).toEqual({ index: false, follow: true });
    expect(cityDataRobotsLang({ pop: 300_000, countryCode: "MA", slug: "safi" }, true, "de")).toEqual({ index: false, follow: true });
  });
});

// ── DER WAECHTER DES NEBENANSICHTS-TITELS, UEBER DIE GANZE TABELLE ──────────────────────────
//
// Bis zum 09.10.2026 ging dieser Zweig durch GAR KEINEN Deckel: die Route schreibt
// `maghrebViewTitle(…) ?? … ?? ps(…)`, und nur `ps()` geht durch `maybeClampTitle`. Der
// Funktionskommentar behauptete wörtlich das Gegenteil („l'appelant passe le résultat tel quel
// à son clamp habituel"), und genau deshalb hat es niemand nachgesehen. Gemessen waren
// **223 von 223** Titeln über dem Budget — die ganze Schicht, keine Ausnahme.
describe("Maghreb-Ortsschicht — der Nebenansichts-Titel", () => {
  /** Slug → der Name, den der Ortsspeicher SCHREIBT. Nur die Breite des AUSGELIEFERTEN Namens
   *  entscheidet, wo der Deckel schneidet. */
  const SPEICHER: Record<string, string> = Object.fromEntries(
    OUTLOOK_CITIES.filter((c) => c.countryCode === "MA" || c.countryCode === "DZ" || c.countryCode === "TN")
      .map((c) => [`${c.countryCode.toLowerCase()}/${slugify(c.name)}`, c.name]),
  );
  const etikett = (cle: string) => {
    const [cc, slug] = cle.split("/");
    return localizedCity(
      SPEICHER[cle] ?? slug.split("-").map((t) => t.charAt(0).toUpperCase() + t.slice(1)).join(" "),
      "fr",
      cc.toUpperCase(),
    );
  };

  // Drei Zusagen, alle drei Nullen:
  //   (a) kein Titel über dem Rumpfbudget von 49 Einheiten,
  //   (b) keiner ohne seine ORTSFORM — und das ist nicht dasselbe wie das Etikett, s. u.,
  //   (c) keiner ohne das Kopfwort „Qualité de l'air".
  // Dazu eine Ratsche auf den ganz wegfallenden Schwanz: gemessen 3 von 223 am 09.10.2026.
  it("haelt bei JEDEM der 223 Orte Budget, Ortsform und Kopfwort", () => {
    const ueber: string[] = [];
    const ohneForm: string[] = [];
    const ohneKopfwort: string[] = [];
    let ohneSchwanz = 0;
    for (const cle of CLES) {
      const name = etikett(cle);
      const t = maghrebViewTitle("air", name, "fr", ortVon(cle));
      expect(t, `${cle}: keine Vorlage`).toBeTruthy();
      // DIE ORTSFORM, NICHT DAS ETIKETT. `frInterpolate` zieht den Artikel eines Namens in die
      // Präposition — „à Le Kram" ist kein Französisch, „au Kram" ist es —, also steht „Le Kram"
      // gar nicht in der fertigen Zeichenkette. Ein Wächter, der auf das Etikett prüft, meldet
      // hier einen Fehler, den es nicht gibt; einer, der die Prüfung deshalb ganz weglässt,
      // übersieht den, den es gibt. `frKeep` liefert genau die eingesetzte Form, und sie ist
      // auch das, was `clampTitle` als `keep` bekommt.
      const roh = frInterpolate(MAGHREB_VUE_TITRES.air, { city: name }, false);
      const form = frKeep(roh, name);
      if (titleWidth(t!) > TITLE_BODY_BUDGET) ueber.push(`${cle}: ${titleWidth(t!)} – «${t}»`);
      if (!t!.includes(form)) ohneForm.push(`${cle}: «${t}» (erwartete Form «${form}»)`);
      if (!t!.includes("Qualité de l'air")) ohneKopfwort.push(`${cle}: «${t}»`);
      if (!t!.includes(" — ")) ohneSchwanz++;
    }
    expect(CLES.length, "die Sonde sah zu wenige Orte").toBeGreaterThan(200);
    expect(ueber.slice(0, 8).join(" | "), `${ueber.length} Titel ueber dem Budget`).toBe("");
    expect(ohneForm.slice(0, 8).join(" | "), `${ohneForm.length} Titel ohne ihre Ortsform`).toBe("");
    expect(ohneKopfwort.slice(0, 8).join(" | "), `${ohneKopfwort.length} Titel ohne Kopfwort`).toBe("");
    expect(
      ohneSchwanz,
      `der Schwanz faellt bei ${ohneSchwanz} von ${CLES.length} Orten ganz weg (gemessen waren 3)`,
    ).toBeLessThanOrEqual(3);
  });

  // Die beiden Orte, an denen der Artikel in die Präposition wandert — namentlich, damit der
  // Fall nicht wieder unsichtbar wird. Ohne `frKeep` schnitt `clampTitle` sie OHNE Namensschutz.
  it("schuetzt den Namen auch dort, wo die Praeposition seinen Artikel schluckt", () => {
    const kontrahiert = CLES.filter((cle) => {
      const name = etikett(cle);
      return !frInterpolate(MAGHREB_VUE_TITRES.air, { city: name }, false).includes(name);
    });
    expect(kontrahiert, "die Kontraktion gibt es in dieser Tabelle nicht mehr")
      .toEqual(["tn/le-kram", "tn/le-bardo"]);
    for (const cle of kontrahiert) {
      const name = etikett(cle);
      const t = maghrebViewTitle("air", name, "fr", ortVon(cle))!;
      // „Le Kram" → „au Kram": der Artikel ist weg, der Name selbst muss drin sein.
      expect(t, `${cle}: «${t}»`).toContain(name.replace(/^(Le|Les)\s+/, ""));
      expect(titleWidth(t), `${cle} ueber Budget: «${t}»`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    }
  });

  // Der KOPF muss fuer den breitesten Namen der Tabelle passen, sonst verliert ein Ort nicht den
  // Schwanz, sondern seinen eigenen Namen.
  it("traegt ein Trennzeichen, und der Kopf passt fuer den breitesten Namen", () => {
    const breitester = CLES.map(etikett).reduce((a, b) => (titleWidth(b) > titleWidth(a) ? b : a));
    expect(MAGHREB_VUE_TITRES.air).toContain(" — ");
    const kopf = MAGHREB_VUE_TITRES.air
      .slice(0, MAGHREB_VUE_TITRES.air.indexOf(" — "))
      .split("{city}").join(breitester);
    expect(titleWidth(kopf), `Kopf ${titleWidth(kopf)} bei «${breitester}»`)
      .toBeLessThanOrEqual(TITLE_BODY_BUDGET);
  });

  // EIN TITEL, DEN KEINE ROUTE AUFRUFT, IST TOTER TEXT. Darum liest dieser Test die ROUTE.
  it("wird fuer jede Ansicht der Tabelle auch wirklich von einer Route aufgerufen", () => {
    const ORT: Record<string, string> = {
      air: "app/(intl)/[lang]/air-quality/[...slug]/page.tsx",
    };
    for (const v of Object.keys(MAGHREB_VUE_TITRES)) {
      const wo = ORT[v];
      expect(wo, `${v}: kein Ort in dieser Liste`).toBeTruthy();
      const src = readFileSync(join(process.cwd(), "src", wo), "utf8");
      expect(src.includes(`maghrebViewTitle("${v}"`), `${wo} ruft maghrebViewTitle("${v}") nicht auf`).toBe(true);
    }
  });
});
