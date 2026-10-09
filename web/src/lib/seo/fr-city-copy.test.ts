// WÄCHTER für die französische Ortsschicht (Kampagne 05.10.2026: französische Texte für
// französische Orte, und nur dafür). Schwester von us-city-copy.test.ts.
//
// Die Schicht hat zwei Eigenschaften, die sie ohne Wächter still verlieren kann.
//
// DER UMFANG. Sie darf ausschliesslich bei lang="fr" UND einem französischen Ort greifen. Ein
// Gabarit, das versehentlich auch für Berlin oder für die deutsche Fassung von Lyon zieht,
// macht aus einer sauber abgegrenzten Kampagne ein Sprachleck — und genau das war die eine
// Vorgabe. Die ersten Tests prüfen deshalb die NEGATIVFÄLLE: dass es für Lyon auf Französisch
// etwas gibt, sieht man beim Lesen; dass es für Lyon auf Deutsch nichts gibt, sieht man nur so.
// Besonders heikel sind die französischsprachigen NACHBARN — Belgien, die Schweiz, Monaco,
// Luxemburg, Kanada, der Maghreb: gleiche Sprache, teils gleiche Ortsnamen (Valence liegt auch
// in Wallonien), und ein Departement-Satz über einen belgischen Ort wäre schlicht falsch.
//
// DIE SPRACHE. Vier Fehlerklassen hat die erste Sonde am 05.10.2026 gefunden, alle vier
// unsichtbar beim Lesen des Gabarits und erst im gerenderten Satz zu sehen:
//
//   « dans Rhône »            Ein Departementsname trägt einen Artikel, und die Präposition
//                             verschmilzt mit ihm. Kein Gabarit darf eine Präposition direkt
//                             vor {dep} oder {reg} setzen; dafür gibt es {depIn} und {regDe},
//                             die ihren Artikel schon mitbringen.
//   « parler de le mistral »  {vent} trägt seinen eigenen Artikel, also darf keine Präposition
//                             davorstehen. Er steht nur in APPOSITION zwischen Gedankenstrichen.
//   « les alizés se lève »    …und nie vor einem Verb: La Réunion hat alizés im Plural, Lyon
//                             eine bise im Singular, und ein Gabarit kann nicht beides
//                             kongruieren. Die Apposition löst beide Fälle auf einmal.
//   841 gleiche Absätze       Von 3.003 gerenderten waren 841 wörtlich identisch. Dreiunddreissig
//                             Gemeinden der Île-de-France teilen Departement, Region UND
//                             Klimatyp; nur ihr `cadre` trennt sie. Seither ist {cadre} in jedem
//                             Gabarit Pflicht — eine strukturelle Zusage, keine Ratsche.
//
// Die Prüfungen lesen die GABARITS und nicht nur die Ausgabe: ein Fehler, der nur bei der einen
// Gemeinde auftritt, die gerade auf dieses Gabarit gehasht wird, wäre sonst eine Frage des
// Zufalls statt eine Frage des Wächters.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { slugify } from "@/lib/slug";
import { OUTLOOK_CITIES } from "@/lib/outlook-cities";
import {
  FR_CC,
  FR_VILLES,
  FR_HOMONYME_SLUGS,
  frTerritoire,
  CLIMAT_NOM,
  CLIMAT_MECANIQUE,
  CLIMAT_MECANIQUE_2,
  depIn,
  regDe,
  FR_SPOTS,
  FR_SPOT_KEYS,
  frSpotFaits,
  frVilleFaits,
  estPageFrFr,
  HOULE,
  HUMIDITE,
  SOLEIL } from "./fr-city-facts";
import { FR_CITY_TITRE, FR_CITY_VIEWS, FR_CITY_GABARITS, FR_SPOT_VIEWS, FR_VUE_TITRES, FR_VUE_TITRE_VUES, frCityCopy, frCityFaq, frCityTitle, frGabarit, frSpotCopy, frViewTitle, frQuartierPhrase } from "./fr-city-copy";
import { FR_SITUATIONS } from "./fr-city-districts";
import { frInterpolate, frKeep } from "./fr-liaison";
import { localizedCity } from "@/lib/place-i18n";
import { TITLE_BODY_BUDGET, titleWidth } from "./title-clamp";
import { BEACHES, SKI, MOUNTAINS } from "@/lib/travel-data";
import { curatedSlug } from "@/lib/seo/curated";
import { cityVerticalDescription } from "./city-vertical-meta";

const CLES = Object.keys(FR_VILLES);

/** Der Ort, wie ihn die Ansichten durchreichen — Name und Slug aus dem Schlüssel. */
function ortVon(cle: string) {
  const [cc, slug] = cle.split("/");
  return { name: slug, slug, countryCode: cc.toUpperCase() };
}

describe("fr-city-copy: das Tor", () => {
  it("greift in keiner anderen Sprache als Französisch", () => {
    const lecks: string[] = [];
    for (const lang of ["en", "de", "es", "it", "nl", "pt", "ca", "ro", "ar", "ja"]) {
      for (const cle of CLES.slice(0, 15)) {
        for (const vue of FR_CITY_VIEWS) {
          if (frCityCopy(vue, lang, ortVon(cle))) lecks.push(`${lang}/${cle}/${vue}`);
        }
      }
      if (frCityTitle("Lyon", lang, { countryCode: "FR", name: "Lyon", slug: "lyon" })) {
        lecks.push(`${lang}: Titel`);
      }
    }
    expect(lecks).toEqual([]);
    // …und auf Französisch sehr wohl, sonst misst der Test nur sich selbst.
    expect(frCityCopy("air", "fr", { countryCode: "FR", name: "Lyon", slug: "lyon" })).toBeTruthy();
  });

  it("greift ausserhalb Frankreichs nicht, auch nicht auf Französisch", () => {
    // Die gefährlichsten sind die französischsprachigen Nachbarn: gleiche Sprache, teils
    // gleiche Ortsnamen, und ein Departementsatz über Lüttich wäre schlicht falsch.
    for (const cc of ["BE", "CH", "LU", "MC", "CA", "SN", "MA", "TN", "CI", "DE", "IT", "ES"]) {
      expect(estPageFrFr("fr", cc), `${cc} darf die Frankreich-Schicht nicht lesen`).toBe(false);
      expect(frCityCopy("air", "fr", { countryCode: cc, name: "Valence", slug: "valence" })).toBeUndefined();
      expect(frCityTitle("Valence", "fr", { countryCode: cc, name: "Valence", slug: "valence" })).toBeUndefined();
    }
    // Und die Metropole plus die fünf DROM sehr wohl.
    for (const cc of ["FR", "RE", "MQ", "GP", "GF", "YT"]) expect(FR_CC.has(cc)).toBe(true);
  });

  it("bedient keinen verdeckten Namensvetter", () => {
    expect(frVilleFaits({ countryCode: "FR", name: "saint-denis", slug: "saint-denis", shadowed: true }))
      .toBeUndefined();
    expect(frVilleFaits({ countryCode: "FR", name: "saint-denis", slug: "saint-denis" })).toBeTruthy();
  });
});

describe("fr-city-copy: die Faktentabelle", () => {
  it("führt jeden Schlüssel als <cc>/<slug> in Kleinschreibung, mit einem Code aus FR_CC", () => {
    const schlecht: string[] = [];
    for (const cle of CLES) {
      if (cle !== cle.toLowerCase()) schlecht.push(`${cle}: nicht klein geschrieben`);
      const [cc, slug] = cle.split("/");
      if (!cc || !slug) schlecht.push(`${cle}: kein <cc>/<slug>`);
      else {
        if (!FR_CC.has(cc.toUpperCase())) schlecht.push(`${cle}: ${cc} steht nicht in FR_CC`);
        // Der Slug muss ein Fixpunkt von slugify sein, sonst erreicht ihn der Nachschlag nie —
        // genau die Falle, an der to/nukualofa eine ganze Charge lang nirgends gerendert hat.
        if (slugify(slug) !== slug) schlecht.push(`${cle}: slugify("${slug}") ergibt "${slugify(slug)}"`);
      }
    }
    expect(schlecht).toEqual([]);
    expect(CLES.length, "die Tabelle ist leer — die Sonde misst sich selbst").toBeGreaterThan(100);
  });

  it("hat keinen Schluessel, den der Quelltext anders zaehlt als die Laufzeit", () => {
    // DER BEFUND (06.10.2026): beim Nachtragen von Saint-Leu stand ein GESCHUETZTES
    // Leerzeichen vor dem Doppelpunkt des Schluessels — `"fr/saint-leu" :` statt `":`.
    // TypeScript nimmt U+00A0 als Whitespace hin, also schwieg der Compiler, und alle 10.782
    // Tests blieben gruen. Unsichtbar wurde die Zeile nur fuer die WERKZEUGE: der
    // Schluessel-Regex, mit dem die Charge ihren Arbeitsvorrat gegen die Sitemap abgleicht,
    // traf sie nicht mehr, und der Ort galt weiter als offen.
    //
    // Das geschuetzte Leerzeichen gehoert in franzoesische PROSA (vor : ; ? !) und nie in die
    // Syntax. Dieser Vergleich sieht jede weitere Stelle dieser Art, ohne sie aufzaehlen zu
    // muessen: was die Datei als Schluessel schreibt, muss die Laufzeit auch als Schluessel
    // kennen.
    const quelle = readFileSync(join(__dirname, "fr-city-facts.ts"), "utf8");
    // DIE LAENDERLISTE WIRD ABGELEITET, NICHT ABGESCHRIEBEN. Sie stand hier als Literal
    // `(?:fr|re|mq|gp|gf|yt)`, und als am 09.10.2026 NC und PF zu FR_CC kamen, zaehlte der Test
    // die fuenf neuen Zeilen nicht mit und wurde rot — fuer die falsche Ursache. Ein Waechter,
    // dessen Grundgesamtheit man von Hand nachfuehren muss, misst irgendwann die falsche Menge.
    const codes = [...FR_CC].map((c) => c.toLowerCase()).join("|");
    const imText = quelle.match(new RegExp(`"(?:${codes})/[a-z0-9-]+":`, "g"))?.length ?? 0;
    expect(imText, "Quelltext und Laufzeit zaehlen verschieden viele Schluessel")
      .toBe(Object.keys(FR_VILLES).length);
  });

  it("gibt jeder Zeile ein Departement und eine Region, die die Artikeltabellen kennen", () => {
    const fehlt: string[] = [];
    for (const [cle, f] of Object.entries(FR_VILLES)) {
      if (!depIn(f.dep)) fehlt.push(`${cle}: Departement "${f.dep}" fehlt in DEP_IN`);
      if (!regDe(f.reg)) fehlt.push(`${cle}: Region "${f.reg}" fehlt in REG_DE`);
      if (!CLIMAT_NOM[f.climat] || !CLIMAT_MECANIQUE[f.climat]) fehlt.push(`${cle}: Klimatyp ohne Text`);
      if (!f.cadre || f.cadre.length < 15) fehlt.push(`${cle}: cadre fehlt oder ist zu kurz`);
      // Das cadre ist eine Präpositionalgruppe hinter einem Komma: ein Satzzeichen darin
      // bricht jedes Gabarit, das danach weiterschreibt.
      if (/[.!?]/.test(f.cadre)) fehlt.push(`${cle}: cadre enthält ein Satzzeichen`);
      if (f.cadre[0] !== f.cadre[0].toLowerCase()) fehlt.push(`${cle}: cadre beginnt gross`);
      if (f.vent && !/^(le|la|les|l')/.test(f.vent)) fehlt.push(`${cle}: vent ohne Artikel`);
    }
    expect(fehlt).toEqual([]);
  });

  it("gibt keinen zwei Gemeinden denselben Rahmen", () => {
    // Das ist die Voraussetzung dafür, dass kein Absatz sich wiederholt — siehe unten.
    const gesehen = new Map<string, string>();
    const doppelt: string[] = [];
    for (const [cle, f] of Object.entries(FR_VILLES)) {
      const vorher = gesehen.get(f.cadre);
      if (vorher) doppelt.push(`${cle} wiederholt ${vorher}`);
      else gesehen.set(f.cadre, cle);
    }
    expect(doppelt).toEqual([]);
  });
});

describe("fr-city-copy: die vier Sprachfallen", () => {
  const ALLE = Object.entries(FR_CITY_GABARITS).flatMap(([vue, pool]) =>
    [...pool.base, ...(pool.vent ?? [])].map((t) => [vue, t] as const),
  );

  it("liest überhaupt Gabarits", () => {
    expect(ALLE.length).toBeGreaterThan(50);
    expect(FR_CITY_VIEWS.length).toBe(22);
  });

  it("setzt nie eine Präposition direkt vor {dep} oder {reg}", () => {
    const PRAEP = /\b(?:de|du|des|d'|dans|en|au|aux|sur|vers|pour)\s*\{(dep|reg)\}/i;
    expect(ALLE.filter(([, t]) => PRAEP.test(t)).map(([v, t]) => `${v}: ${t.slice(0, 90)}`)).toEqual([]);
  });

  it("setzt {vent} nur in Apposition zwischen Gedankenstrichen", () => {
    const schlecht: string[] = [];
    for (const [vue, t] of ALLE) {
      if (!t.includes("{vent}")) continue;
      if (!t.includes("— {vent} —")) schlecht.push(`${vue}: {vent} nicht in Apposition — ${t.slice(0, 90)}`);
      if (/^\{vent\}/.test(t)) schlecht.push(`${vue}: {vent} am Satzanfang, der Artikel bliebe klein`);
    }
    expect(schlecht).toEqual([]);
  });

  it("stellt {vent} nur in den vent-Pool, nie in den base-Pool", () => {
    const schlecht: string[] = [];
    for (const [vue, pool] of Object.entries(FR_CITY_GABARITS)) {
      for (const t of pool.base) if (t.includes("{vent}")) schlecht.push(`${vue}: {vent} im base-Pool`);
    }
    expect(schlecht).toEqual([]);
  });

  it("trägt {cadre} in JEDEM Gabarit", () => {
    // Der strukturelle Grund, warum es keine zwei gleichen Absätze gibt. Departement, Region
    // und Klimatyp sind bei dreiunddreissig Gemeinden der Île-de-France identisch, das cadre
    // bei keinen zweien. Ein Gabarit ohne {cadre} bringt die 841 Wiederholungen zurück.
    expect(ALLE.filter(([, t]) => !t.includes("{cadre}")).map(([v, t]) => `${v}: ${t.slice(0, 80)}`)).toEqual([]);
  });
});

describe("fr-city-copy: der gerenderte Satz", () => {
  // EIN Durchlauf, dann eine Behauptung — 143 Gemeinden x 19 Ansichten sind 2.717 Absätze,
  // und eine expect()-Zeile je Absatz kostet mehr als der Test wert ist.
  const RENDU: Array<[string, string, string]> = [];
  for (const cle of CLES) {
    const f = FR_VILLES[cle];
    for (const vue of FR_CITY_VIEWS) {
      if (FR_SPOT_VIEWS.has(vue)) continue; // ski/beach gehoeren den kuratierten Orten
      const s = frGabarit(vue, "Testville", f, `${cle}|${vue}`);
      if (s) RENDU.push([cle, vue, s]);
    }
  }

  it("rendert jede Ansicht für jede Gemeinde", () => {
    // Eine runde Null — oder eine kleine Zahl — wäre ein Selbstbefund der Sonde und kein
    // Befund über die Schicht.
    // `surf` ist die erste Ansicht mit einer eigenen DATEN-Tuer: sie erscheint nur, wo die
    // Fiche `eau: "mer"` traegt. Die Erwartung bleibt deshalb eine Formel und wird keine
    // abgelesene Zahl — sonst misst sie nur, was gerade herauskam.
    const auBord = CLES.filter((c) => FR_VILLES[c].eau === "mer").length;
    expect(auBord).toBeGreaterThan(50);
    const sansPorte = FR_CITY_VIEWS.length - FR_SPOT_VIEWS.size - 1;
    expect(RENDU.length).toBe(CLES.length * sansPorte + auBord);
  });

  it("lässt keine Fuge stehen und bleibt ein Absatz", () => {
    const schlecht: string[] = [];
    for (const [cle, vue, s] of RENDU) {
      if (/\{\w+\}/.test(s)) schlecht.push(`${cle}/${vue}: offene Fuge — ${s.slice(0, 80)}`);
      if (!s.includes("Testville")) schlecht.push(`${cle}/${vue}: der Ortsname wurde nicht eingesetzt`);
      if (s.includes('"')) schlecht.push(`${cle}/${vue}: gerades ASCII-Anführungszeichen`);
      if (s.length < 130) schlecht.push(`${cle}/${vue}: nur ${s.length} Zeichen`);
      // Die Hauptseite traegt zwei Saetze statt einem, also ein eigenes Dach.
      const dach = vue === "weather" ? 520 : 480;
      if (s.length > dach) schlecht.push(`${cle}/${vue}: ${s.length} Zeichen, zu lang für einen Absatz`);
    }
    expect(schlecht.slice(0, 20).join("\n")).toBe("");
  });

  it("schreibt französische Typografie und keinen doppelten Doppelpunkt", () => {
    const schlecht: string[] = [];
    for (const [cle, vue, s] of RENDU) {
      const nackt = s.match(/ [:;?!]/g);
      if (nackt) schlecht.push(`${cle}/${vue}: ${nackt.length}x blankes Leerzeichen vor Satzzeichen`);
      if ((s.match(/:/g) ?? []).length > 1) schlecht.push(`${cle}/${vue}: zwei Doppelpunkte in einem Satz`);
      if (/\b(?:de|dans|en|pour|sur)\s+(?:le|la|les)\s+(?:le|la|les)\b/.test(s)) {
        schlecht.push(`${cle}/${vue}: doppelter Artikel`);
      }
    }
    expect(schlecht.slice(0, 20).join("\n")).toBe("");
  });

  it("gibt keinen zwei Gemeinden in derselben Ansicht denselben Satz", () => {
    const doppelt: string[] = [];
    for (const vue of FR_CITY_VIEWS) {
      const gesehen = new Map<string, string>();
      for (const [cle, v, s] of RENDU) {
        if (v !== vue) continue;
        const vorher = gesehen.get(s);
        if (vorher) doppelt.push(`${vue}: ${cle} wiederholt ${vorher}`);
        else gesehen.set(s, cle);
      }
    }
    // NULL und keine Ratsche — siehe die {cadre}-Zusage oben.
    expect(doppelt.slice(0, 15).join("\n"), `${doppelt.length} Wiederholungen`).toBe("");
  });

  it("wechselt die Klimaproposition zwischen den Ansichten einer Gemeinde", () => {
    // Derselbe Ort erscheint auf neunzehn Ansichten. Ohne Wechsel endete Strasbourg sechs
    // von sechs Absätzen auf derselben Proposition von 150 Zeichen — ein Leser, der vom
    // Regenradar auf die Pollenseite wechselt, liest sie dann wörtlich wieder. Ein HASH
    // reichte nicht (noch vier von fünf); die Alternanz hängt deshalb am Rang der Ansicht.
    const einseitig: string[] = [];
    for (const cle of CLES) {
      const f = FR_VILLES[cle];
      const texte = RENDU.filter(([c]) => c === cle).map(([, , s]) => s);
      const erste = texte.filter((s) => s.includes(CLIMAT_MECANIQUE[f.climat])).length;
      const zweite = texte.filter((s) => s.includes(CLIMAT_MECANIQUE_2[f.climat])).length;
      if (erste + zweite >= 4 && (erste === 0 || zweite === 0)) {
        einseitig.push(`${cle}: ${erste}x erste, ${zweite}x zweite Proposition`);
      }
    }
    expect(einseitig).toEqual([]);
  });

  it("gibt derselben Gemeinde auf zwei Ansichten nie denselben Satz", () => {
    // Wer vom Regenradar auf die Pollenseite derselben Stadt wechselt, darf nicht zweimal
    // dasselbe lesen — der Grund, warum der Hash die Ansicht mit einbezieht.
    const doppelt: string[] = [];
    for (const cle of CLES) {
      const gesehen = new Map<string, string>();
      for (const [c, vue, s] of RENDU) {
        if (c !== cle) continue;
        const vorher = gesehen.get(s);
        if (vorher) doppelt.push(`${cle}: ${vue} wiederholt ${vorher}`);
        else gesehen.set(s, vue);
      }
    }
    expect(doppelt.slice(0, 15).join("\n")).toBe("");
  });
});

describe("fr-city-copy: der Titel", () => {
  it("trägt das Wort, das die Messung oben nennt, und keine Formel, die es nicht gibt", () => {
    const t = frCityTitle("Lyon", "fr", { countryCode: "FR", name: "Lyon", slug: "lyon" })!;
    expect(t).toContain("demain");
    expect(t).toContain("15 jours");
    // « 16 jours » ist die deutsche Gewohnheit, « 14 jours » ein Kalque aus dem Englischen
    // (Trends FR: 0).
    expect(t).not.toContain("16 jours");
    expect(t).not.toContain("14 jours");
    // Und die Reihenfolge innerhalb der Queue ist die Wertigkeit: « demain » (Trends FR 56)
    // steht VOR dem Komma, der Horizont (3) dahinter. clampTitle isst von hinten, also
    // verliert ein langer Gemeindename den Horizont und nie « demain ».
    expect(t.indexOf("demain")).toBeLessThan(t.indexOf(","));
    expect(t.indexOf(",")).toBeLessThan(t.indexOf("15 jours"));
    // Der Kopf traegt die Postleitzahl, weil alle sechs Wettbewerber sie tragen.
    expect(t).toContain("(69000)");
    expect(t.indexOf("(69000)")).toBeLessThan(t.indexOf("—"));
  });

  // ── DIESER WAECHTER PRUEFT DAS ERGEBNIS, NICHT DIE VORLAGE ──────────────────────────────
  // Der Test darueber liest den Titel EINER Gemeinde mit vier Buchstaben und ist deshalb
  // jahrelang gruen geblieben, waehrend die Vorlage « Météo {city} aujourd'hui et demain —
  // Prévisions à 15 jours » bei ALLEN 593 Gemeinden geschnitten wurde: 55 Einheiten fuer
  // « Apt » gegen 49 Budget. « 15 jours » stand in der Vorlage und wurde null Mal
  // ausgeliefert. Gezaehlt wird darum ab jetzt NACH clampTitle und ueber die ganze Tabelle.
  //
  // Keine der drei Zusagen ist eine Schwelle aus dem Zufall. Zwei sind Nullen, und die dritte
  // sagt nicht WIE OFT der Horizont ueberlebt, sondern dass er nur dort fehlt, wo das Budget
  // ihn zwingend verbietet. Eine Vorlage, die ihn ohne Not verliert, wird rot.
  it("liefert nach dem Deckel, was er verspricht — bei jeder Gemeinde der Tabelle", () => {
    const ohneDemain: string[] = [];
    const ohneCp: string[] = [];
    const grundlosOhneHorizont: string[] = [];
    let gezaehlt = 0;

    for (const [schluessel, faits] of Object.entries(FR_VILLES)) {
      if (!schluessel.startsWith("fr/")) continue;
      // Der Anzeigename laesst sich aus dem Slug nicht zurueckrechnen, und fuer die BREITE
      // genuegt er: nur sie entscheidet, wo der Deckel schneidet.
      const label = schluessel.slice(3).split("-")
        .map((stueck) => stueck.charAt(0).toUpperCase() + stueck.slice(1)).join("-");
      const titel = frCityTitle(label, "fr", { countryCode: "FR", name: label, slug: label })!;
      gezaehlt += 1;

      if (!titel.includes("demain")) ohneDemain.push(`${label}: ${titel}`);
      if (faits.cp && !titel.includes(faits.cp)) ohneCp.push(`${label}: ${titel}`);
      if (!titel.includes("15 jours")) {
        // Fehlt der Horizont, muss die VOLLE Fassung ueber dem Budget liegen. Liegt sie
        // darunter, hat die Vorlage ihn aus Nachlaessigkeit verloren, nicht aus Platzmangel.
        const voll = frInterpolate(
          faits.cp ? FR_CITY_TITRE.avecCp! : FR_CITY_TITRE.sansCp,
          { city: label, cp: faits.cp },
          false,
        );
        if (titleWidth(voll) <= TITLE_BODY_BUDGET) {
          grundlosOhneHorizont.push(`${titleWidth(voll)}: ${voll}`);
        }
      }
    }

    expect(gezaehlt).toBeGreaterThan(550);
    expect(ohneDemain.slice(0, 8).join("\n")).toBe("");
    expect(ohneCp.slice(0, 8).join("\n")).toBe("");
    expect(grundlosOhneHorizont.slice(0, 8).join("\n")).toBe("");
  });

  // Und die Gegenprobe zum Mirage: eine Vorlage OHNE Gedankenstrich findet keinen
  // Schnittpunkt, kommt ungeschnitten zurueck (title-clamp.ts:159) und laesst dann Google
  // schneiden. Die echte Vorlage muss also einen tragen.
  it("traegt einen Trenner, an dem der Deckel ueberhaupt schneiden kann", () => {
    for (const gabarit of [FR_CITY_TITRE.avecCp!, FR_CITY_TITRE.sansCp]) {
      expect(gabarit).toContain(" — ");
      // Der Kopf bis zum Trenner muss fuer den LAENGSTEN Gemeindenamen der Tabelle passen,
      // sonst verliert eine Gemeinde nicht die Queue, sondern ihren eigenen Namen.
      const laengster = Object.keys(FR_VILLES)
        .filter((k) => k.startsWith("fr/"))
        .reduce((a, b) => (b.length > a.length ? b : a))
        .slice(3);
      const kopf = frInterpolate(gabarit.slice(0, gabarit.indexOf(" — ")),
                                 { city: laengster, cp: "00000" }, false);
      expect(titleWidth(kopf)).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    }
  });
});

describe("fr-city-copy: die Meta-Description der Nebenansichten", () => {
  // cityVerticalDescription ist der EINZIGE Flaschenhals fuer die Beschreibungen aller
  // Nebenansichten, (en)- wie (intl)-Routen. Ein Einbau deckt siebzehn Ansichten ab — und
  // genau deshalb muss der Waechter hier das Tor pruefen und nicht nur den Text.
  const ANNECY = { name: "Annecy", lat: 45.9, countryCode: "FR", slug: "annecy" };
  const BERLIN = { name: "Berlin", lat: 52.5, countryCode: "DE" };
  const BASE = "Base.";

  it("fuehrt auf Franzoesisch mit dem franzoesischen Absatz", () => {
    const d = cityVerticalDescription("air", "fr", ANNECY, BASE);
    expect(d).toContain("Haute-Savoie");
    expect(d).toContain("ATMO");
    expect(d).toContain(BASE);
  });

  it("laesst jede andere Sprache und jedes andere Land unveraendert", () => {
    // Derselbe Ort auf Deutsch: der alte Breitengrad-Absatz, kein Departement.
    const de = cityVerticalDescription("air", "de", ANNECY, BASE);
    expect(de).not.toContain("Haute-Savoie");
    expect(de).not.toContain("ATMO");
    // Und ein auslaendischer Ort auf Franzoesisch: ebenfalls unveraendert.
    expect(cityVerticalDescription("air", "fr", BERLIN, BASE)).not.toContain("ATMO");
  });

  it("laesst die Ansichten ohne franzoesisches Gabarit unangetastet", () => {
    // tomorrow und weekend laufen ueber windowVariantDescription und haben keinen
    // Gemeinde-Gabarit; die Beschreibung muss dort bleiben, was sie war.
    const vorher = cityVerticalDescription("tomorrow", "de", ANNECY, BASE);
    const nachher = cityVerticalDescription("tomorrow", "fr", ANNECY, BASE);
    expect(vorher).toBeTruthy();
    expect(nachher).not.toContain("Haute-Savoie");
  });
});

describe("fr-city-copy: die FAQ", () => {
  it("antwortet nur fuer franzoesische Orte auf Franzoesisch", () => {
    expect(frCityFaq("fr", { countryCode: "FR", name: "Lyon", slug: "lyon" }).length).toBeGreaterThan(0);
    for (const lang of ["en", "de", "es", "it"]) {
      expect(frCityFaq(lang, { countryCode: "FR", name: "Lyon", slug: "lyon" })).toEqual([]);
    }
    for (const cc of ["BE", "CH", "DE", "CA", "MA"]) {
      expect(frCityFaq("fr", { countryCode: cc, name: "Valence", slug: "valence" })).toEqual([]);
    }
    expect(frCityFaq("fr", { countryCode: "FR", name: "Saint-Denis", slug: "saint-denis", shadowed: true })).toEqual([]);
  });

  it("stellt Wind- und Wasserfrage nur dort, wo die Zeile sie traegt", () => {
    const schlecht: string[] = [];
    for (const [cle, f] of Object.entries(FR_VILLES)) {
      const [cc, slug] = cle.split("/");
      const faq = frCityFaq("fr", { countryCode: cc.toUpperCase(), name: slug, slug });
      // Eine Frage immer (Klimatyp), dazu je eine fuer den benannten Wind und fuer das
      // Wasser. Beide nur dort, wo die Zeile sie wirklich traegt.
      // DREI Fragen immer: der Klimatyp, « ville humide » und « beaucoup de soleil » — die
      // beiden letzten seit dem 09.10.2026, beide im Block « Autres questions » gemessen. Dazu
      // je eine fuer den benannten Wind und fuer das Wasser, nur wo die Zeile sie traegt.
      const erwartet = 3 + (f.vent ? 1 : 0) + (f.eau ? 1 : 0);
      if (faq.length !== erwartet) schlecht.push(`${cle}: ${faq.length} Fragen statt ${erwartet}`);
      if (!f.vent && faq.some((x) => /vent souffle/.test(x.q))) schlecht.push(`${cle}: Windfrage ohne Wind`);
      if (!f.eau && faq.some((x) => /température de l'eau/.test(x.q))) schlecht.push(`${cle}: Wasserfrage ohne Wasser`);
      if (f.eau === "lac" && faq.some((x) => /de mer/.test(x.q))) schlecht.push(`${cle}: Meerfrage an einem See`);
    }
    expect(schlecht.slice(0, 15).join("\n")).toBe("");
  });

  it("schreibt vollstaendige, franzoesisch gesetzte Antworten", () => {
    const schlecht: string[] = [];
    for (const cle of CLES) {
      const [cc, slug] = cle.split("/");
      for (const { q, a } of frCityFaq("fr", { countryCode: cc.toUpperCase(), name: slug, slug }, "Testville")) {
        // Franzoesische Typografie: geschuetztes Leerzeichen vor dem Fragezeichen.
        if (/ \?$/.test(q)) schlecht.push(`${cle}: blankes Leerzeichen vor dem Fragezeichen`);
        if (!q.endsWith("?")) schlecht.push(`${cle}: Frage ohne Fragezeichen`);
        if (/ [:;!]/.test(a)) schlecht.push(`${cle}: blankes Leerzeichen vor Satzzeichen in der Antwort`);
        if (!q.includes("Testville")) schlecht.push(`${cle}: Ortsname fehlt in der Frage`);
        if (a.length < 140) schlecht.push(`${cle}: Antwort nur ${a.length} Zeichen`);
        if (/\{\w+\}/.test(a) || /\{\w+\}/.test(q)) schlecht.push(`${cle}: offene Fuge`);
      }
    }
    expect(schlecht.slice(0, 15).join("\n")).toBe("");
  });

  it("gibt keinen zwei Gemeinden dieselbe Antwort, mit MASKIERTEM Ortsnamen", () => {
    // Die Maske ist der Punkt. Ohne sie misst dieser Test nur, dass zwei Staedte verschieden
    // heissen — und eine Antwort, die sich allein im eingesetzten Namen unterscheidet, ist
    // genau die Vorlagenhaftigkeit, gegen die der ganze Faktenapparat geschrieben ist.
    const gesehen = new Map<string, string>();
    const doppelt: string[] = [];
    for (const cle of CLES) {
      const [cc, slug] = cle.split("/");
      for (const { a } of frCityFaq("fr", { countryCode: cc.toUpperCase(), name: slug, slug }, "X")) {
        const vorher = gesehen.get(a);
        if (vorher) doppelt.push(`${cle} wiederholt ${vorher}`);
        else gesehen.set(a, cle);
      }
    }
    expect(doppelt.slice(0, 10).join(String.fromCharCode(10)), `${doppelt.length} gleiche Antworten`).toBe("");
  });
});

describe("fr-city-copy: erreicht die Tabelle echte Orte?", () => {
  // DER BEFUND, DER DIESEN TEST ERZWUNGEN HAT (05.10.2026). Zwei Schluessel der ersten Charge
  // haben NIE gerendert, und kein Waechter hat es gesehen:
  //
  //   "fr/dunkerque"           Der Ortsspeicher fuehrt Dunkerque unter seinem ENGLISCHEN Namen
  //                            "Dunkirk" (86.263 Einwohner). slugify("Dunkirk") = "dunkirk".
  //   "fr/evry-courcouronnes"  Der Speicher fuehrt "Évry" (51.900), nicht den Namen der
  //                            fusionierten Gemeinde. slugify("Évry") = "evry".
  //
  // Beide Zeilen sahen beim Lesen tadellos aus. Genau die Fehlerklasse, an der `to/nukualofa`
  // im Stadtportraet-Korpus eine ganze Charge lang still danebenlag.
  //
  // OUTLOOK_CITIES ist die im Repo liegende Top-200-je-Land-Teilmenge, also die einzige
  // Ortsnamensquelle, die OHNE Datenbank zur Verfuegung steht. Fuer Frankreich reicht sie bis
  // 42.294 Einwohner hinunter — unterhalb davon kann sie nichts bestaetigen, und ein Fehlen
  // ist dort KEIN Befund. Oberhalb der 50.000, der Schwelle der lokalisierten Nebenansichten
  // (SECONDARY_CITY_MIN_POP via cityDataRobotsLang), ist es einer.
  const FR_LISTE = OUTLOOK_CITIES.filter((c) => c.countryCode === "FR");

  /** Arrondissements und Pariser Quartiere sind STADTTEILE, keine Gemeinden: sie teilen das
   *  Wetter ihrer Stadt und haben kein eigenes Departement. Der Ortsspeicher fuehrt sie mit
   *  eigener Einwohnerzahl, was sie in jede Rangliste spuelt. */
  const STADTTEIL = /^(Paris \d|\d+e Arrondissement|Lyon \d|Marseille \d)/i;
  const QUARTIER = new Set(["Gare", "Maison Blanche", "Picpus", "Roquette", "Juan-les-Pins"]);
  const GEMEINDEN = FR_LISTE.filter((c) => !STADTTEIL.test(c.name) && !QUARTIER.has(c.name));

  it("liest ueberhaupt eine Liste", () => {
    expect(FR_LISTE.length).toBeGreaterThan(150);
    expect(GEMEINDEN.length).toBeGreaterThan(120);
  });

  it("fuehrt JEDE franzoesische Gemeinde ab 50.000 Einwohnern", () => {
    // Das ist die Schwelle, ab der die neunzehn Nebenansichten auf Franzoesisch indexierbar
    // sind. Eine Gemeinde darueber ohne Eintrag heisst: neunzehn Seiten ohne den Absatz.
    const fehlt = GEMEINDEN
      .filter((c) => c.pop >= 50_000 && !FR_VILLES[`fr/${slugify(c.name)}`])
      .map((c) => `${c.name} (${c.pop}) -> fr/${slugify(c.name)}`);
    expect(fehlt).toEqual([]);
  });

  it("hat keinen Schluessel, den in der Liste ein ANDERER Name belegt", () => {
    // Die Gegenrichtung: ein Schluessel, der zwar schreibbar aussieht, aber im Speicher gar
    // nicht existiert. Bestaetigt wird nur, was die Liste abdeckt; darunter schweigt sie.
    const ausListe = new Set(GEMEINDEN.map((c) => slugify(c.name)));
    const meine = Object.keys(FR_VILLES).filter((k) => k.startsWith("fr/")).map((k) => k.slice(3));
    const bestaetigt = meine.filter((s) => ausListe.has(s));
    // RATSCHE, keine Null: die Tabelle fuehrt bewusst auch Orte unter 42.294 (Chamonix,
    // Saint-Tropez, Deauville, Étretat, die Korsen), die diese Liste nicht kennt. Die Zahl
    // darf STEIGEN, und sie darf nicht fallen, ohne dass jemand nachsieht warum.
    expect(bestaetigt.length, `nur ${bestaetigt.length} von ${meine.length} Schluesseln bestaetigt`)
      .toBeGreaterThanOrEqual(155);
  });
});

describe("fr-city-copy: die eigenen Titel der Nebenansichten", () => {
  const LYON = { countryCode: "FR", name: "Lyon", slug: "lyon" };

  it("ersetzt AQI durch den franzoesischen Index", () => {
    const t = frViewTitle("air", "Lyon", "fr", LYON)!;
    expect(t).toContain("Qualité de l'air");
    expect(t).toContain("ATMO");
    // « AQI » ist kein franzoesisches Wort fuer die Sache; der erste Treffer auf
    // « qualité de l'air lyon » ist Atmo Auvergne-Rhône-Alpes, betitelt « Indice ATMO - Lyon ».
    expect(t).not.toContain("AQI");
    // Und « pollens » gehoert auf die Pollenseite, die ihren eigenen Titel hat - sonst
    // bewerben sich zwei Seiten desselben Sites um dieselbe Anfrage.
    expect(t).not.toContain("pollen");
  });

  it("sagt Canicule statt « stress thermique », das auf Trends NULL misst", () => {
    const t = frViewTitle("heat", "Lyon", "fr", LYON)!;
    expect(t).toContain("Canicule");
    expect(t).toContain("vigilance");
    // Gemessen 08.10.2026, Trends FR, zwoelf Monate, EINE Vergleichsreihe: canicule 7,3 gegen
    // stress thermique 0,0. Der Kalk « thermomètre mouillé » (wet-bulb) stand im gemeinsamen
    // Titel und wird in Frankreich nicht getippt.
    expect(t.toLowerCase()).not.toContain("stress thermique");
    expect(t.toLowerCase()).not.toContain("thermomètre mouillé");
  });

  it("sagt « risque d'incendie » und « feux de forêt » statt des Kalks « météo des feux »", () => {
    const t = frViewTitle("fire", "Lyon", "fr", LYON)!;
    expect(t).toContain("Risque d'incendie");
    expect(t).toContain("feux de forêt");
    expect(t.toLowerCase()).not.toContain("météo des feux");
  });

  it("traegt in der Agrar-Ansicht den Code postal — die EINZIGE Ansicht, wo er gemessen ist", () => {
    const t = frViewTitle("farming", "Reims", "fr", { countryCode: "FR", name: "Reims", slug: "reims" })!;
    expect(t).toContain("(51100)");
    expect(t).toContain("15 jours");
    // Der gemeinsame Titel versprach « température du sol, humidité et bilan hydrique » — drei
    // richtige Groessen, nach denen auf Franzoesisch niemand unter diesem Namen sucht.
    expect(t.toLowerCase()).not.toContain("bilan hydrique");
    // …und ohne Fiche (also ohne cp) faellt er auf die Variante ohne Klammer zurueck, statt
    // « () » zu schreiben.
    const sansFiche = frViewTitle("farming", "Trifouillis", "fr", { countryCode: "FR", name: "Trifouillis", slug: "trifouillis-les-oies" })!;
    expect(sansFiche).not.toContain("(");
    expect(sansFiche).toContain("Météo agricole");
  });

  it("nennt bei den Pollen die ABSICHT, nicht nur das Taxon", () => {
    const t = frViewTitle("pollen", "Lyon", "fr", LYON)!;
    expect(t).toContain("Pollens");
    expect(t).toContain("allergie");
  });

  it("gilt NUR fuer franzoesische Orte auf Franzoesisch — fuer jede der fuenf Ansichten", () => {
    // Beim ATMO-Titel ist das Tor keine Kosmetik: ATMO ist ein FRANZOESISCHER Landesindex. Im
    // Titel der franzoesischen Seite von Mailand oder Genf waere er schlicht falsch. Fuer die
    // anderen vier ist es die Vorgabe der Kampagne.
    for (const vue of FR_VUE_TITRE_VUES) {
      for (const lang of ["en", "de", "es", "it", "nl", "pt"]) {
        expect(frViewTitle(vue, "Lyon", lang, LYON), `${vue}/${lang}`).toBeUndefined();
      }
      for (const cc of ["BE", "CH", "LU", "MC", "CA", "MA", "TN", "IT", "DE"]) {
        expect(
          frViewTitle(vue, "Valence", "fr", { countryCode: cc, name: "Valence", slug: "valence" }),
          `${vue}/${cc}`,
        ).toBeUndefined();
      }
    }
  });

  it("zieht den Ortsnamen durch die franzoesische Bindung", () => {
    // ps() tut das fuer Franzoesisch, also muss die Umgehung es auch tun — in beide Richtungen:
    // Elision vor Vokal und Verschmelzung mit dem Artikel eines Ortsnamens.
    const avignon = { countryCode: "FR", name: "Avignon", slug: "avignon" };
    expect(frViewTitle("air", "Avignon", "fr", avignon)).not.toContain("de Avignon");
    const havre = { countryCode: "FR", name: "Le Havre", slug: "le-havre" };
    for (const vue of FR_VUE_TITRE_VUES) {
      const t = frViewTitle(vue, "Le Havre", "fr", havre)!;
      expect(t, vue).not.toContain("à Le Havre");
    }
  });

  it("verliert bei KEINER der 418 Gemeinden den Ortsnamen oder sprengt den Deckel", () => {
    // Das ist die harte Zusage der Laengenmessung vom 08.10.2026: der KOPF — alles vor dem
    // Gedankenstrich — passt fuer den laengsten Gemeindenamen der Tabelle (48 Einheiten bei
    // Budget 49, Sainte-Geneviève-des-Bois). Der Schwanz ist ein gemessener Bonus und ueberlebt
    // je nach Ansicht auf 73 bis 85 Prozent der Gemeinden; der Kopf ist die Garantie.
    const trop: string[] = [];
    const sansNom: string[] = [];
    for (const cle of CLES) {
      const [cc, slug] = cle.split("/");
      const nom = slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("-");
      for (const vue of FR_VUE_TITRE_VUES) {
        // `surf` hat eine eigene Tuer (`eau: "mer"`) und schweigt im Binnenland — das ist der
        // Sinn der Tuer und kein Mangel. Geprueft wird, was ausgeliefert WIRD.
        const t = frViewTitle(vue, nom, "fr", { countryCode: cc.toUpperCase(), name: nom, slug });
        if (!t) continue;
        if (titleWidth(t) > TITLE_BODY_BUDGET) trop.push(`${cle}/${vue}: ${titleWidth(t)} — ${t}`);
        if (!t.includes(nom)) sansNom.push(`${cle}/${vue}: ${t}`);
      }
    }
    expect(trop).toEqual([]);
    expect(sansNom).toEqual([]);
  });

  // ── DER NAMENSSCHUTZ, UND WARUM EIN TITLE-CASE-SLUG IHN UNSICHTBAR MACHT ───────────────
  // Der Test darueber zaehlt mit `nom = slug.split("-").map(…).join("-")`, also mit
  // « Le-Havre » — EIN Wort. `ownArticle` in fr-liaison.ts liest « Le » und « Les » nur als
  // eigenes Wort, mit Leerzeichen danach; an einem Bindestrich greift es nicht. Darum ist er
  // gruen geblieben, waehrend die Route « Le Havre » durchreicht und der Titel « au Havre »
  // ausliefert: das Etikett steht dann NICHT mehr in der Zeichenkette, und clampTitle verwirft
  // ein `keep`, das es nicht findet (`keepArg && s.includes(keepArg)`), und schneidet ohne
  // jeden Namensschutz. Gemessen am 09.10.2026: 30 Gemeinden je `à {city}`-Gabarit.
  //
  // Gezaehlt wird darum mit dem Etikett, das die Route wirklich durchreicht — dem Namen des
  // Ortsspeichers durch `localizedCity`. Der reicht in Frankreich bis 42.294 Einwohner
  // hinunter; darunter bleibt nur der Slug, und dort wird der fuehrende Artikel als EIGENES
  // Wort geschrieben, weil genau das die Eigenschaft ist, um die es hier geht. Beide Wege
  // nennen am Ende dieselben dreissig Schluessel.
  const ETIKETT = new Map<string, string>();
  for (const c of OUTLOOK_CITIES) {
    const cle = `${c.countryCode.toLowerCase()}/${slugify(c.name)}`;
    if (FR_VILLES[cle] && !ETIKETT.has(cle)) ETIKETT.set(cle, localizedCity(c.name, "fr", c.countryCode));
  }
  const titreCase = (s: string) => s.split("-").map((p) => (p ? p[0].toUpperCase() + p.slice(1) : p)).join("-");
  function etikett(cle: string): string {
    const vu = ETIKETT.get(cle);
    if (vu) return vu;
    const slug = cle.split("/")[1];
    const m = /^(les|le|la)-(.+)$/.exec(slug);
    return m ? `${titreCase(m[1])} ${titreCase(m[2])}` : titreCase(slug);
  }

  /** Das gemessene Leitwort einer Ansicht: alles vor der Fente, ohne die Praeposition, die
   *  sich mit dem Artikel des Namens verschmelzen kann. Aus dem Gabarit GELESEN und nicht
   *  abgeschrieben — eine Liste von Hand wuerde beim naechsten Umschreiben still veralten. */
  function motDeTete(gabarit: string): string {
    return gabarit.split("{city}")[0].replace(/\s+(?:à|de|du|des|d['’])\s*$/u, "").trim();
  }

  /** Der rohe, ungekappte Titel — um zu wissen, welche FORM des Namens eingesetzt wurde. */
  function rohTitel(vue: (typeof FR_VUE_TITRE_VUES)[number], cle: string, label: string): string {
    const t = FR_VUE_TITRES[vue];
    const cp = t.avecCp ? frVilleFaits(ortVon(cle))?.cp : undefined;
    return frInterpolate(cp ? t.avecCp! : t.sansCp, { city: label, cp }, false);
  }

  it("schuetzt den Namen auch dort, wo die Praeposition seinen Artikel schluckt", () => {
    // DIE DREISSIG NAMENTLICH. Ohne diese Liste ist der Fall beim naechsten Mal wieder
    // unsichtbar, und er betrifft nicht irgendwelche Randgemeinden, sondern Le Mans, Le Havre
    // und Les Sables-d'Olonne. Wird sie rot, ist entweder eine Zeile dazugekommen (dann
    // gehoert sie hinein) oder die Kontraktion ist verschwunden (dann gehoert sie heraus).
    const KONTRAHIERT = [
      "fr/le-blanc", "fr/le-blanc-mesnil", "fr/le-bouscat", "fr/le-cannet", "fr/le-chesnay",
      "fr/le-creusot", "fr/le-grand-quevilly", "fr/le-havre", "fr/le-kremlin-bicetre",
      "fr/le-mans", "fr/le-mee-sur-seine", "fr/le-perreux-sur-marne", "fr/le-petit-quevilly",
      "fr/le-plessis-robinson", "fr/le-puy-en-velay", "fr/le-raincy",
      "fr/le-touquet-paris-plage", "fr/le-vigan", "fr/les-andelys", "fr/les-lilas",
      "fr/les-mureaux", "fr/les-sables-dolonne", "fr/les-ulis", "gp/le-gosier", "gp/le-moule",
      "gp/les-abymes", "mq/le-lamentin", "mq/le-robert", "re/le-port", "re/le-tampon",
    ];
    const gemessen = CLES.filter((cle) => {
      const label = etikett(cle);
      return !rohTitel("air", cle, label).includes(label);
    });
    expect([...gemessen].sort()).toEqual([...KONTRAHIERT].sort());

    for (const cle of gemessen) {
      const label = etikett(cle);
      const roh = rohTitel("air", cle, label);
      // Das Etikett wuerde clampTitle wegwerfen; frKeep liefert die Form, die wirklich drinsteht.
      expect(roh.includes(label), `${cle}: «${roh}» enthaelt «${label}»`).toBe(false);
      expect(roh.includes(frKeep(roh, label)), `${cle}: «${roh}»`).toBe(true);
      for (const vue of FR_VUE_TITRE_VUES) {
        const t = frViewTitle(vue, label, "fr", ortVon(cle));
        if (!t) continue;
        // « Le Mans » → « au Mans »: der Artikel ist weg, der Name selbst muss drin sein.
        expect(t, `${cle}/${vue}: «${t}»`).toContain(label.replace(/^(?:Le|Les)\s+/, ""));
        expect(titleWidth(t), `${cle}/${vue} ueber Budget: «${t}»`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
      }
    }
  });

  it("laesst den weiblichen und den elidierten Artikel IM Namen — er verschmilzt nicht", () => {
    // Die Gegenprobe, und sie ist der Grund, warum frKeep die FERTIGE Zeichenkette befragt
    // statt den Artikel vom Etikett abzuziehen: « à La Rochelle » und « à L'Aquila » sind
    // korrektes Franzoesisch, dort bleibt der Name ganz. Ein `keep`, das blind « La »
    // abschnitte, waere hier falsch — und bei mehr Orten als bei den dreissig oben.
    const feminin = CLES.filter((cle) => /^(?:La|L['’])/.test(etikett(cle)));
    expect(feminin.length).toBeGreaterThan(20);
    for (const cle of feminin) {
      const label = etikett(cle);
      const roh = rohTitel("air", cle, label);
      expect(roh, `${cle}: «${roh}»`).toContain(label);
      expect(frKeep(roh, label), cle).toBe(label);
    }
  });

  it("liefert auf der GANZEN Tabelle drei Nullen: Budget, eingesetzte Ortsform, Leitwort", () => {
    // Drei Nullen, keine Schwelle aus dem Zufall. Die mittlere ist die, um die es geht: nicht
    // « das Etikett steht im Titel » (bei den dreissig oben steht es dort nie), sondern « die
    // Form, die frInterpolate EINGESETZT hat, hat die Kappung ueberlebt ». Verliert sie ein
    // Ort, teilen zwei Orte denselben <title>.
    const trop: string[] = [];
    const sansNom: string[] = [];
    const sansTete: string[] = [];
    let gezaehlt = 0;
    for (const cle of CLES) {
      const label = etikett(cle);
      for (const vue of FR_VUE_TITRE_VUES) {
        const t = frViewTitle(vue, label, "fr", ortVon(cle));
        if (!t) continue;
        gezaehlt++;
        const roh = rohTitel(vue, cle, label);
        if (titleWidth(t) > TITLE_BODY_BUDGET) trop.push(`${cle}/${vue}: ${titleWidth(t)} — ${t}`);
        if (!t.includes(frKeep(roh, label))) sansNom.push(`${cle}/${vue}: «${t}» (roh «${roh}»)`);
        const tete = motDeTete(FR_VUE_TITRES[vue].avecCp ?? FR_VUE_TITRES[vue].sansCp);
        if (!t.includes(tete)) sansTete.push(`${cle}/${vue}: «${t}» ohne «${tete}»`);
      }
    }
    expect(gezaehlt).toBeGreaterThan(3000);
    expect(trop.slice(0, 8).join("\n")).toBe("");
    expect(sansNom.slice(0, 8).join("\n")).toBe("");
    expect(sansTete.slice(0, 8).join("\n")).toBe("");
  });

  // ── DIE VIERTE NULL: KEINE ZWEI SEITEN MIT DEM GLEICHEN <title> ────────────────────────
  //
  // Die drei Nullen darueber messen jeden Titel FUER SICH — Budget, eingesetzte Ortsform,
  // Leitwort — und waren am 09.10.2026 alle gruen, waehrend achtzehn Seitenpaare buchstaben-
  // gleiche Titel auslieferten. Der Defekt ist keine Eigenschaft eines Titels, sondern eine
  // Eigenschaft des PAARES, also sieht ihn kein Test, der einen Titel ansieht.
  //
  // Die Ursache war nie der Deckel und nie der Namensschutz: es ist echte Homonymie. Dieselben
  // Ortsnamen gibt es auf dem Festland UND auf La Réunion, und die Vorlagen nannten nur den
  // Namen. Saint-Denis de La Réunion hat 154.765 Einwohner, Saint-Denis in Seine-Saint-Denis
  // 96.128 — zwei indexierbare Seiten, also genau der Fall, aus dem die Search Console
  // „Duplicate title tags" macht und Google eine der beiden als Dublette aussortiert.
  const TITRES_DE = (cle: string) => {
    const label = etikett(cle);
    const out = new Map<string, string>();
    const principal = frCityTitle(label, "fr", ortVon(cle));
    if (principal) out.set("__principale", principal);
    for (const vue of FR_VUE_TITRE_VUES) {
      const t = frViewTitle(vue, label, "fr", ortVon(cle));
      if (t) out.set(vue, t);
    }
    return out;
  };

  it("liefert die vierte Null: kein <title> zweimal, ueber die ganze Tabelle mal alle Ansichten", () => {
    const parTitre = new Map<string, string[]>();
    let gezaehlt = 0;
    for (const cle of CLES) {
      for (const [vue, t] of TITRES_DE(cle)) {
        gezaehlt++;
        const cle2 = `${vue}\u0000${t}`;
        const vu = parTitre.get(cle2);
        if (vu) vu.push(cle);
        else parTitre.set(cle2, [cle]);
      }
    }
    // Gemessen am 09.10.2026: 631 Schluessel, neun Titelfunktionen (die Hauptseite und acht
    // Ansichten), 5.129 gerenderte Titel — `surf` schweigt auf 550 Binnenlandgemeinden.
    expect(gezaehlt).toBe(5129);
    const collisions = [...parTitre]
      .filter(([, v]) => v.length > 1)
      .map(([k, v]) => `${k.split("\u0000")[0]}: «${k.split("\u0000")[1]}» → ${v.join(" + ")}`)
      .sort();
    expect(collisions.join("\n")).toBe("");
  });

  it("nennt die drei Namenspaare NAMENTLICH — sonst wird der Fall wieder unsichtbar", () => {
    // Ohne diese Liste steht die vierte Null allein da, und eine Null beweist nicht, dass die
    // Messung ueberhaupt etwas angesehen hat. Die drei Paare sind die Grundgesamtheit, aus der
    // sie entsteht; wird diese Pruefung rot, ist entweder ein Name dazugekommen (dann gehoert
    // er hinein) oder die Tabelle hat eine Zeile verloren.
    expect(FR_HOMONYME_SLUGS).toEqual(["saint-denis", "saint-leu", "saint-louis"]);
    for (const [slug, metropole, outremer] of [
      ["saint-denis", "fr/saint-denis", "re/saint-denis"],
      ["saint-leu", "fr/saint-leu", "re/saint-leu"],
      ["saint-louis", "fr/saint-louis", "re/saint-louis"],
    ]) {
      expect(FR_VILLES[metropole], metropole).toBeDefined();
      expect(FR_VILLES[outremer], outremer).toBeDefined();
      expect(etikett(metropole), slug).toBe(etikett(outremer));
      const a = TITRES_DE(metropole);
      const b = TITRES_DE(outremer);
      // Beide Seiten gibt es, auf derselben Ansicht, mit demselben Etikett — und trotzdem
      // nie denselben Titel. Das ist die Zusage; die Zaehlung darueber ist ihr Beweis.
      let gemeinsam = 0;
      for (const [vue, t] of a) {
        const u = b.get(vue);
        if (!u) continue;
        gemeinsam++;
        expect(t, `${slug}/${vue}`).not.toBe(u);
        // Und das unterscheidende Merkmal steht im KOPF, vor dem Trennzeichen: clampTitle gibt
        // den Schwanz zuerst auf, ein Merkmal im Schwanz waere auf halben Seiten weg.
        const tete = (s: string) => s.split(" — ")[0];
        expect(tete(t), `${slug}/${vue}: Kopf traegt kein Merkmal`).not.toBe(tete(u));
      }
      // Die Hauptseite und die sieben Ansichten, die das Festland rendert (ohne `surf`).
      expect(gemeinsam, `${slug}: gemeinsame Ansichten`).toBe(8);
      // Der Zusatz steht auf der Seite des TERRITORIUMS, nicht auf der des Festlands — die drei
      // gemessenen Gruende stehen an frTerritoire in fr-city-facts.ts.
      expect(frTerritoire(ortVon(outremer)), outremer).toBe("La Réunion");
      expect(frTerritoire(ortVon(metropole)), metropole).toBeUndefined();
      for (const t of a.values()) expect(t, metropole).not.toContain("(La Réunion)");
    }
  });

  it("zaehlt die Gegenfrage, die ueber den Umfang entscheidet: KEIN Homonym im Inland", () => {
    // Die Schluessel sind eindeutig, die ETIKETTEN muessen es nicht sein — und was man an der
    // Zahl 3 nicht sieht, ist, wo diese drei liegen. Gemessen am 09.10.2026: kein Paar
    // innerhalb des Festlands, keines zwischen zwei Ueberseegebieten. Waere eines dabei, waere
    // „der Zusatz traegt das Territorium" die falsche Regel — zwei Festlandgemeinden haben
    // dasselbe.
    for (const slug of FR_HOMONYME_SLUGS) {
      const art = CLES.filter((c) => c.slice(c.indexOf("/") + 1) === slug).map((c) => c.split("/")[0]);
      expect(art.length, slug).toBe(2);
      expect([...art].sort(), slug).toEqual(["fr", "re"]);
    }
    // Und die Ableitung selbst: Etikett-Homonyme SIND Slug-Homonyme. Haette ein Ortsspeicher-
    // Etikett zwei verschiedene Slugs auf denselben Namen gebracht, wuerde FR_HOMONYMES das
    // Paar nicht sehen und die vierte Null waere ein Zufall.
    const parEtikett = new Map<string, string[]>();
    for (const cle of CLES) {
      const e = etikett(cle);
      const vu = parEtikett.get(e);
      if (vu) vu.push(cle);
      else parEtikett.set(e, [cle]);
    }
    const dupE = [...parEtikett]
      .filter(([, v]) => v.length > 1)
      .map(([e, v]) => `${e}: ${v.join(" + ")}`)
      .sort();
    expect(dupE).toEqual([
      "Saint-Denis: fr/saint-denis + re/saint-denis",
      "Saint-Leu: re/saint-leu + fr/saint-leu",
      "Saint-Louis: re/saint-louis + fr/saint-louis",
    ]);
  });

  it("fasst nur die kollidierenden Seiten an — achtzehn Titel, nicht 5.129", () => {
    // Ein Merkmal auf 631 Titel zu verteilen, kostet 631-mal ein Schwanzwort, um achtzehn
    // Seiten zu retten. Diese Zahl ist deshalb die eigentliche Zusage des Korrektivs: waechst
    // sie, ohne dass die Tabelle gewachsen ist, feuert die Bedingung zu breit.
    const avec: string[] = [];
    for (const cle of CLES) {
      for (const [vue, t] of TITRES_DE(cle)) {
        if (t.includes("(La Réunion)")) avec.push(`${cle}/${vue}`);
      }
    }
    expect(avec.length).toBe(18);
    // Die sechs Ansichten OHNE eigenes Unterscheidungsmerkmal, und nur die: die Hauptseite und
    // `farming` tragen den Code postal (zwei Homonyme haben nie denselben), `surf` schweigt im
    // Binnenland, also gibt es dort kein zweites Titel und keine Kollision.
    const vues = [...new Set(avec.map((s) => s.split("/")[2]))].sort();
    expect(vues).toEqual(["air", "fire", "flood", "heat", "nowcast", "pollen"]);
    expect([...new Set(avec.map((s) => s.split("/").slice(0, 2).join("/")))].sort())
      .toEqual(["re/saint-denis", "re/saint-leu", "re/saint-louis"]);
  });

  // ── UND WARUM DIESER WAECHTER DIE QUELLE LIEST UND NICHT DAS VERHALTEN ──────────────────
  //
  // Weil das Verhalten heute IDENTISCH ist. Gemessen am 09.10.2026, 631 Orte mal acht
  // Ansichten, einmal mit `label` und einmal mit `frKeep(titre, label)` als `keep`: Zeichen
  // fuer Zeichen dieselben Titel. Der Grund steht in title-clamp.ts — ein verworfenes `keep`
  // aendert nur, WELCHEN Trennpunkt die Suche nimmt, und da der Kopf jedes dieser Gabarite
  // fuer den breitesten Namen der Tabelle passt, war es immer der erste. Wer `frKeep` wieder
  // durch `label` ersetzt, bekommt von jeder Verhaltenspruefung dieser Datei ein Gruen.
  //
  // Die Zusage ist also keine ueber die heutigen Titel, sondern eine ueber die KONSTRUKTION:
  // der Deckel bekommt die Form, die im Titel steht, und nicht die, von der der Aufrufer
  // ausgeht. Sie wird gebraucht, sobald ein Kopf laenger wird oder ein Gabarit das Leitwort
  // vor den Namen setzt, wie es elf Sprachen der gemeinsamen Vorlage tun — dann verlieren
  // genau die dreissig Gemeinden oben ihren Namen, lautlos und alle gleichzeitig.
  it("gibt dem Deckel die EINGESETZTE Namensform, nicht das Etikett des Aufrufers", () => {
    const src = readFileSync(join(__dirname, "fr-city-copy.ts"), "utf8");
    for (const nom of ["frViewTitle", "frCityTitle"]) {
      const debut = src.indexOf(`export function ${nom}(`);
      expect(debut, `${nom} nicht gefunden — umbenannt?`).toBeGreaterThan(-1);
      const fin = src.indexOf("\n}", debut);
      const corps = fin === -1 ? src.slice(debut) : src.slice(debut, fin + 2);
      expect(corps, `${nom}: ruft clampTitle nicht`).toContain("clampTitle(");
      expect(corps, `${nom}: gibt clampTitle ein keep, das frInterpolate verwandelt haben kann`)
        .toContain("frKeep(");
      // UND ZWAR IN JEDEM clampTitle-AUFRUF DIESES RUMPFS, nicht irgendwo darin. Die erste
      // Fassung dieser Pruefung suchte statt dessen nach dem alten « , label) » mit
      // /clampTitle\([^)]*,\s*label\)/ — und wurde auf dem FERTIGEN Code rot, weil `[^)]*`
      // bis in « frKeep(titre » hineinlief und dort sein « , label) » fand. Ein Waechter, der
      // ueber eine Klammergrenze laeuft, meldet einen Fehler, den es nicht gibt.
      for (const appel of corps.split("clampTitle(").slice(1)) {
        const args = appel.slice(0, appel.indexOf(";"));
        expect(args, `${nom}: clampTitle(${args.slice(0, 60)}…) ohne frKeep`).toContain("frKeep(");
      }
    }
  });

  it("laesst keine Fente roh stehen", () => {
    for (const cle of CLES.slice(0, 60)) {
      const [cc, slug] = cle.split("/");
      for (const vue of FR_VUE_TITRE_VUES) {
        const t = frViewTitle(vue, slug, "fr", { countryCode: cc.toUpperCase(), name: slug, slug });
        if (!t) continue;
        expect(t, `${cle}/${vue}`).not.toMatch(/\{[a-z]+\}/);
        expect(t, `${cle}/${vue}`).not.toContain("()");
      }
    }
  });
});

describe("fr-city-facts: der Code postal", () => {
  /** Die VIER Zeilen, die bewusst keinen Code postal tragen, weil sie keine Gemeinde sind:
   *  drei Ballungsraeume/Villes nouvelles und das Saône-et-Loire-Flurstueck aus der Messung vom
   *  06.10.2026 — die einzige Gemeinde namens Saint-Leu liegt auf La Réunion. Die Liste steht
   *  hier und nicht in der Quelle, damit eine fuenfte stillschweigend hinzukommende Luecke
   *  auffaellt statt durchzurutschen. */
  const OHNE_CP = new Set([
    "fr/marne-la-vallee", "fr/saint-quentin-en-yvelines", "fr/cergy-pontoise", "fr/saint-leu",
  ]);

  it("steht auf jeder Zeile, die eine Gemeinde ist", () => {
    const fehlt = Object.entries(FR_VILLES)
      .filter(([k, f]) => !f.cp && !OHNE_CP.has(k))
      .map(([k]) => k);
    expect(fehlt).toEqual([]);
    // …und die vier Ausnahmen tragen auch wirklich keinen, sonst misst der Test nur sich selbst.
    for (const k of OHNE_CP) expect(FR_VILLES[k]?.cp, k).toBeUndefined();
  });

  it("ist fuenfstellig und faengt mit der Departementsnummer an", () => {
    // Die einzige Stelle Frankreichs, an der beide auseinanderlaufen, ist Korsika: die
    // Departements heissen seit 1976 2A und 2B, die Postleitzahlen blieben bei 20.
    const falsch: string[] = [];
    for (const [k, f] of Object.entries(FR_VILLES)) {
      if (!f.cp) continue;
      if (!/^\d{5}$/.test(f.cp)) falsch.push(`${k}: « ${f.cp} » ist nicht fuenfstellig`);
      const erwartet = f.num === "2A" || f.num === "2B" ? "20" : f.num.padStart(2, "0");
      if (!f.cp.startsWith(erwartet)) falsch.push(`${k}: cp ${f.cp} passt nicht zu dep ${f.num}`);
    }
    expect(falsch).toEqual([]);
  });

  it("steht im gerenderten Satz, wo die Vorlage ihn verlangt", () => {
    // Die Fente darf nicht roh durchkommen, und sie muss auch wirklich irgendwo erscheinen.
    const lille = frCityCopy("climate", "fr", { countryCode: "FR", name: "Lille", slug: "lille" })!;
    expect(lille).toContain("(59000, Nord)");
    for (const vue of FR_CITY_VIEWS) {
      for (const cle of CLES.slice(0, 40)) {
        const t = frCityCopy(vue, "fr", ortVon(cle));
        if (t) expect(t, `${cle}/${vue}`).not.toContain("{cp}");
      }
    }
  });

  it("laesst JEDE Ansicht auch ohne Code postal einen Absatz rendern", () => {
    // Das ist die Zusage, auf der die Ausschluss-Regel in frGabarit steht: ein Gabarit mit {cp}
    // wird verworfen, wenn die Fiche keinen hat — also muss in jeder Ansicht mindestens eins
    // ohne {cp} uebrig bleiben. Sonst verlieren vier Orte ihren Absatz auf neunzehn Seiten,
    // und zwar lautlos.
    const stumm: string[] = [];
    for (const cle of OHNE_CP) {
      if (!FR_VILLES[cle]) continue;
      for (const vue of FR_CITY_VIEWS) {
        // `surf` schweigt im Binnenland durch seine EIGENE Tuer, nicht wegen des fehlenden
        // Code postal. Die Zusage hier gilt den Gabariten mit {cp}, nicht den Daten-Tueren.
        if (vue === "surf" && FR_VILLES[cle]?.eau !== "mer") continue;
        if (!frCityCopy(vue, "fr", ortVon(cle))) stumm.push(`${cle}/${vue}`);
      }
    }
    expect(stumm).toEqual([]);
    // Und strukturell statt nur an diesen vier gemessen: JEDE Ansicht hat ein Gabarit ohne {cp}.
    const ohneAusweg = FR_CITY_VIEWS.filter((v) => FR_CITY_GABARITS[v].base.every((t) => t.includes("{cp}")));
    expect(ohneAusweg).toEqual([]);
  });
});

describe("die franzoesische Schicht: das geschuetzte Leerzeichen gehoert in die PROSA, nie in die Syntax", () => {
  /** GEFUNDEN AM 08.10.2026, und zwar daran, dass ein Editierwerkzeug eine Zeile nicht mehr traf,
   *  die beim Lesen tadellos aussah: in `(dIn !== undefined || !t.includes(…))` stand vor jedem
   *  `!` ein U+00A0 statt eines Leerzeichens. Eine franzoesische Typografie-Regel verlangt das
   *  geschuetzte Leerzeichen vor « : ; ? ! » — und ein Durchgang hatte sie auf den CODE
   *  angewandt, wo `!`, `?`, `:` und `??` genauso aussehen wie franzoesische Satzzeichen.
   *
   *  TypeScript nimmt U+00A0 als Whitespace hin, also compiliert alles und alle Tests bleiben
   *  gruen. Unsichtbar wird die Zeile nur fuer die WERKZEUGE. Dieselbe Falle hatte am 06.10. in
   *  dieser Datei schon einmal einen Schluessel (`"fr/saint-leu" :`) fuer jede Schluessel-Regex
   *  verschwinden lassen; derselbe Durchgang hatte ausserdem vier OBJEKTSCHLUESSEL in
   *  airport-hub-locales, outdoor-hub-locales und dataset-var-loc-romance getroffen.
   *
   *  Der Test liest deshalb den Quelltext und prueft, was NACH dem Entfernen aller
   *  Zeichenketten und Kommentare uebrig bleibt — in den Zeichenketten selbst ist das
   *  geschuetzte Leerzeichen richtig und Pflicht. */
  const NBSP = " ";

  /** Entfernt Zeichenketten und Zeilenkommentare, laesst den Rest stehen. Grob, aber fuer die
   *  eine Frage „bleibt ein NBSP uebrig?" genau genug. */
  function nurCode(zeile: string): string {
    let out = "";
    let quote: string | null = null;
    for (let i = 0; i < zeile.length; i++) {
      const c = zeile[i];
      if (quote) {
        if (c === "\\") { i++; continue; }
        if (c === quote) quote = null;
        continue;
      }
      if (c === '"' || c === "'" || c === "`") { quote = c; continue; }
      if (c === "/" && zeile[i + 1] === "/") break;
      out += c;
    }
    return out;
  }

  for (const datei of ["fr-city-copy.ts", "fr-city-facts.ts", "fr-liaison.ts"]) {
    it(`${datei} traegt keins in der Syntax`, () => {
      const zeilen = readFileSync(join(__dirname, datei), "utf8").split("\n");
      const treffer: string[] = [];
      let imBlock = false;
      zeilen.forEach((z, i) => {
        const t = z.trim();
        if (imBlock) { if (t.includes("*/")) imBlock = false; return; }
        if (t.startsWith("/*")) { if (!t.includes("*/")) imBlock = true; return; }
        if (t.startsWith("*") || t.startsWith("//")) return;
        if (z.includes(NBSP) && nurCode(z).includes(NBSP)) {
          treffer.push(`${datei}:${i + 1}  ${t.replaceAll(NBSP, "<NBSP>").slice(0, 100)}`);
        }
      });
      expect(treffer).toEqual([]);
    });
  }
});
describe("fr-city-copy: die kuratierten Orte (Straende und Skistationen)", () => {
  // DIE ERREICHBARKEITSPRUEFUNG, und sie ist hier so noetig wie bei den Gemeinden: viermal in
  // dieser Kampagne stand ein Schluessel auf einem Ort, den es nicht gibt (Dunkirk, Évry,
  // Cherbourg, und einmal ein geschuetztes Leerzeichen in der Syntax). Der Bestand liegt
  // diesmal IM REPO (lib/travel-data), also laesst er sich ohne Datenbank gegenpruefen —
  // und der Schluessel ist curatedSlug(name), nicht slugify.
  const AUS_DATEN = new Set(
    [...BEACHES, ...SKI, ...MOUNTAINS].filter((d) => d.countryCode === "FR").map((d) => curatedSlug(d.name)),
  );

  it("liest ueberhaupt einen Bestand", () => {
    expect(AUS_DATEN.size).toBeGreaterThan(70);
    expect(FR_SPOT_KEYS.length).toBeGreaterThan(60);
  });

  it("hat keinen Schluessel, den travel-data nicht kennt", () => {
    const unerreichbar = FR_SPOT_KEYS.filter((k) => !AUS_DATEN.has(k));
    expect(unerreichbar).toEqual([]);
  });

  it("deckt jeden franzoesischen Strand und jede Station ab", () => {
    // Zwoelf Straende heissen wie ihre Gemeinde und werden aus FR_VILLES bedient; der Rest
    // braucht eine eigene Zeile. Beides zusammen muss den Bestand decken.
    const fehlt = [...AUS_DATEN].filter(
      (s) => !frSpotFaits({ name: s.replace(/-/g, " "), countryCode: "FR" }) && !FR_SPOTS[s] && !FR_VILLES[`fr/${s}`],
    );
    expect(fehlt).toEqual([]);
  });

  it("gibt keinen zwei Orten denselben Rahmen", () => {
    const gesehen = new Map<string, string>();
    const doppelt: string[] = [];
    for (const [k, f] of [...Object.entries(FR_SPOTS), ...Object.entries(FR_VILLES)]) {
      const vorher = gesehen.get(f.cadre);
      if (vorher) doppelt.push(`${k} wiederholt ${vorher}`);
      else gesehen.set(f.cadre, k);
    }
    expect(doppelt.slice(0, 10).join(String.fromCharCode(10))).toBe("");
  });

  it("rendert beide Ansichten fuer jeden kuratierten Ort, ohne offene Fuge", () => {
    const schlecht: string[] = [];
    let gesehen = 0;
    for (const [k, f] of Object.entries(FR_SPOTS)) {
      for (const vue of ["ski", "beach"] as const) {
        const s = frGabarit(vue, "Testlieu", f, `${k}|${vue}`);
        if (!s) { schlecht.push(`${k}/${vue}: nichts gerendert`); continue; }
        gesehen++;
        if (/\{\w+\}/.test(s)) schlecht.push(`${k}/${vue}: offene Fuge`);
        if (!s.includes("Testlieu")) schlecht.push(`${k}/${vue}: Name nicht eingesetzt`);
        if (/ [:;?!]/.test(s)) schlecht.push(`${k}/${vue}: blankes Leerzeichen vor Satzzeichen`);
        if (s.length < 130 || s.length > 480) schlecht.push(`${k}/${vue}: ${s.length} Zeichen`);
      }
    }
    expect(gesehen, "die Sonde hat nichts gesehen").toBeGreaterThan(100);
    expect(schlecht.slice(0, 15).join(String.fromCharCode(10))).toBe("");
  });

  it("greift nur auf Franzoesisch und nur in Frankreich", () => {
    expect(frSpotCopy("ski", "fr", { countryCode: "FR", name: "Val Thorens" })).toBeTruthy();
    for (const lang of ["en", "de", "it"]) {
      expect(frSpotCopy("ski", lang, { countryCode: "FR", name: "Val Thorens" })).toBeUndefined();
    }
    for (const cc of ["CH", "IT", "AT", "AD"]) {
      expect(frSpotCopy("ski", "fr", { countryCode: cc, name: "Zermatt" })).toBeUndefined();
    }
  });

  it("bedient die zwoelf Straende, die wie ihre Gemeinde heissen, aus FR_VILLES", () => {
    for (const nom of ["Biarritz", "Sète", "Deauville", "Étretat", "Saint-Malo", "Arcachon"]) {
      expect(frSpotCopy("beach", "fr", { countryCode: "FR", name: nom }), nom).toBeTruthy();
    }
  });
});

describe("fr-city-facts: die Ueberseedepartements", () => {
  /** Die DROM-Orte, die die SITEMAP am 08.10.2026 fuehrte — gemessen, nicht geschaetzt:
   *  /sitemaps/cities-0..6.xml trug 24.863 /weather/-URLs, davon diese 28 unter reunion/,
   *  martinique/, guadeloupe/, french-guiana/ und mayotte/. Die Tabelle kannte neun davon.
   *
   *  Die Liste steht HIER und nicht in der Quelle, damit sie eine Zusage ist und keine
   *  Beschreibung: verschwindet ein Ort aus der Tabelle, wird der Test rot statt die Luecke
   *  stillschweigend zu uebernehmen. Waechst die Sitemap, gehoert die neue Zeile zuerst hierher. */
  const SITEMAP_DROM: ReadonlyArray<[string, string]> = [
    ["reunion", "saint-denis"], ["reunion", "saint-paul"], ["reunion", "saint-pierre"],
    ["reunion", "le-tampon"], ["reunion", "saint-andre"], ["reunion", "saint-louis"],
    ["reunion", "saint-joseph"], ["reunion", "saint-benoit"], ["reunion", "la-possession"],
    ["reunion", "le-port"], ["reunion", "sainte-marie"], ["reunion", "sainte-suzanne"],
    ["reunion", "saint-leu"], ["reunion", "piton-saint-leu"],
    ["martinique", "fort-de-france"], ["martinique", "le-lamentin"], ["martinique", "le-robert"],
    ["guadeloupe", "les-abymes"], ["guadeloupe", "baie-mahault"], ["guadeloupe", "le-gosier"],
    ["guadeloupe", "le-moule"], ["guadeloupe", "petit-bourg"], ["guadeloupe", "sainte-anne"],
    ["french-guiana", "cayenne"], ["french-guiana", "kourou"], ["french-guiana", "matoury"],
    ["french-guiana", "saint-laurent-du-maroni"],
    ["mayotte", "mamoudzou"],
  ];
  const CC: Record<string, string> = {
    reunion: "re", martinique: "mq", guadeloupe: "gp", "french-guiana": "gf", mayotte: "yt",
  };

  it("fuehrt JEDEN DROM-Ort, den die Sitemap kennt", () => {
    const fehlt = SITEMAP_DROM
      .filter(([pays, slug]) => !FR_VILLES[`${CC[pays]}/${slug}`])
      .map(([pays, slug]) => `/weather/${pays}/${slug} -> ${CC[pays]}/${slug}`);
    expect(fehlt).toEqual([]);
  });

  it("gibt jedem DROM-Ort einen EIGENEN cadre", () => {
    // Neunzehn der achtundzwanzig teilen Departement, Region UND Klimatyp — bei den
    // Reunionnais sind es vierzehn. Der `cadre` ist das Einzige, was sie trennt, genau wie bei
    // den dreiunddreissig Gemeinden der Ile-de-France in der ersten Sonde.
    const cadres = SITEMAP_DROM.map(([p, s]) => FR_VILLES[`${CC[p]}/${s}`]?.cadre).filter(Boolean);
    expect(new Set(cadres).size, "cadres doppelt").toBe(cadres.length);
  });

  it("nennt in einer TROPISCHEN Antwort keinen Monatsnamen", () => {
    // Der Befund vom 08.10.2026: die Antwort auf die Wassertemperatur nannte « septembre » und
    // « juin » so, als lese sie jemand in Frankreich — und stand damit auf acht DROM-Seiten
    // live. La Reunion liegt auf 21 Grad SUED: dort ist September Fruehling mit laenger
    // werdenden Tagen, das Gegenteil des Satzes. Den anderen Halbkreis zu nennen hilft nicht,
    // denn Guadeloupe, Martinique und Guyane liegen NOERDLICH des Aequators. Eine Vorlage, die
    // beides bedient, darf gar keinen Monat nennen.
    const MOIS = /\b(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\b/i;
    const fautes: string[] = [];
    for (const [cle, f] of Object.entries(FR_VILLES)) {
      if (f.climat !== "tropical") continue;
      for (const { q, a } of frCityFaq("fr", ortVon(cle))) {
        if (MOIS.test(a)) fautes.push(`${cle} — ${q} : « ${a.match(MOIS)![0]} »`);
      }
    }
    expect(fautes).toEqual([]);
    // …und die metropolitane Fassung nennt sie sehr wohl, sonst misst der Test nur sich selbst.
    const nice = frCityFaq("fr", ortVon("fr/nice")).map((x) => x.a).join(" ");
    expect(nice).toMatch(MOIS);
  });

  it("gibt den tropischen Orten auch wirklich die tropische Antwort", () => {
    const re = frCityFaq("fr", ortVon("re/saint-leu")).find((x) => x.q.includes("eau de mer"));
    expect(re, "Saint-Leu hat keine Wasserfrage").toBeTruthy();
    expect(re!.a).toContain("Sous les tropiques");
    expect(re!.a).toContain("alizés");
    const fr = frCityFaq("fr", ortVon("fr/biarritz")).find((x) => x.q.includes("eau de mer"));
    expect(fr!.a).not.toContain("Sous les tropiques");
  });
});

describe("fr-city-facts: die Guyane ist nicht die Antillen", () => {
  it("nennt auf keiner guyanischen Seite einen Zyklon", () => {
    // GEFUNDEN AM 08.10.2026 BEIM GEGENLESEN DES GERENDERTEN SATZES, nicht beim Lesen der
    // Vorlage: die zweite Klimaproposition des Typs `tropical` sagte « la saison des pluies est
    // aussi la saison cyclonique, et c'est le relief qui décide quel versant reçoit l'essentiel
    // de l'eau ». Beides ist in Cayenne falsch. Die Guyane liegt auf FUENF Grad noerdlicher
    // Breite, unter der Schwelle, ab der sich ein Zyklon ueberhaupt bilden kann — sie liegt
    // ausserhalb des Guertels —, und sie ist eine Kuestenebene unter Wald, ohne Luv- und
    // Leeseite. Der Satz stand vor dieser Passe schon auf Cayenne live und waere auf vier
    // Seiten gewachsen. Seither hat die Guyane ihren eigenen Typ `equatorial`.
    const fautes: string[] = [];
    for (const [cle, f] of Object.entries(FR_VILLES)) {
      if (f.climat !== "equatorial") continue;
      const textes = [
        ...FR_CITY_VIEWS.map((v) => frCityCopy(v, "fr", ortVon(cle))),
        ...frCityFaq("fr", ortVon(cle)).map((x) => x.a),
      ].filter(Boolean) as string[];
      // Geprueft wird die BEHAUPTUNG, nicht das blosse Wort: eine Vorlage darf anderswo von
      // Zyklonen sprechen, nur nicht der Guyane eine Zyklonsaison zuschreiben. Der erste Entwurf
      // dieses Tests verbot das Wort `cyclon` ueberhaupt und fiel ueber meinen eigenen Ersatztext,
      // der ihn in der VERNEINUNG trug — ein Waechter am falschen Gegenstand.
      for (const t of textes) if (/saison cyclonique/i.test(t)) fautes.push(`${cle} : « ${t.slice(0, 110)}… »`);
    }
    expect(fautes).toEqual([]);
  });

  it("…und die Inseln sehr wohl, sonst misst der Test nur sich selbst", () => {
    const insulaires = Object.entries(FR_VILLES).filter(([, f]) => f.climat === "tropical");
    expect(insulaires.length).toBeGreaterThan(10);
    const tous = insulaires.flatMap(([cle]) =>
      FR_CITY_VIEWS.map((v) => frCityCopy(v, "fr", ortVon(cle))).filter(Boolean) as string[]);
    expect(tous.some((t) => /cyclonique/i.test(t)), "keine einzige Insel nennt die Zyklonsaison").toBe(true);
  });

  it("gibt allen vier guyanischen Orten den aequatorialen Typ und keinem anderen", () => {
    const eq = Object.entries(FR_VILLES).filter(([, f]) => f.climat === "equatorial").map(([k]) => k).sort();
    expect(eq).toEqual(["gf/cayenne", "gf/kourou", "gf/matoury", "gf/saint-laurent-du-maroni"]);
  });
});

describe("fr-city-districts: die Arrondissements und Quartiere", () => {
  /** Die 53 Slugs, die die SITEMAP am 09.10.2026 unter /weather/france/ fuehrte und fuer die es
   *  KEINE Fiche gibt — 448 URLs, 395 mit Fiche. Die Liste steht hier und nicht in der Quelle,
   *  damit sie eine Zusage ist: faellt eine Zeile weg, wird der Test rot, statt die Luecke
   *  stillschweigend zu uebernehmen. Waechst die Sitemap, gehoert der neue Slug zuerst hierher. */
  const SITEMAP_OHNE_FICHE = [
    "bel-air", "folie-mericourt", "gare", "hopital-saint-louis", "juan-les-pins",
    "lyon-01", "lyon-02", "lyon-03", "lyon-04", "lyon-05", "lyon-06", "lyon-07", "lyon-08", "lyon-09",
    "maison-blanche",
    "marseille-1er-arrondissement", "marseille-2e-arrondissement", "marseille-3e-arrondissement",
    "marseille-4e-arrondissement", "marseille-5e-arrondissement", "marseille-6e-arrondissement",
    "marseille-7e-arrondissement", "marseille-8e-arrondissement", "marseille-9e-arrondissement",
    "marseille-10e-arrondissement", "marseille-11e-arrondissement", "marseille-12e-arrondissement",
    "marseille-13e-arrondissement", "marseille-14e-arrondissement", "marseille-15e-arrondissement",
    "paris-03-temple", "paris-04-hotel-de-ville", "paris-05-pantheon", "paris-06-luxembourg",
    "paris-07-palais-bourbon", "paris-08-elysee", "paris-09-opera", "paris-10-entrepot",
    "paris-11-popincourt", "paris-12-reuilly", "paris-13-gobelins", "paris-14-observatoire",
    "paris-15-vaugirard", "paris-16-passy", "paris-17-batignolles-monceau",
    "paris-18-buttes-montmartre", "paris-19-buttes-chaumont", "paris-20-menilmontant",
    "picpus", "quinze-vingts", "roquette", "saint-ambroise", "sainte-marguerite",
  ] as const;

  const ortMit = (slug: string) => ({ name: slug, slug, countryCode: "FR" });

  it("deckt JEDEN der 53 Slugs ab", () => {
    const fehlt = SITEMAP_OHNE_FICHE.filter((s) => !FR_SITUATIONS[s]);
    expect(fehlt).toEqual([]);
    expect(Object.keys(FR_SITUATIONS).length).toBe(SITEMAP_OHNE_FICHE.length);
  });

  it("ueberschneidet sich mit KEINER Fiche", () => {
    // Die beiden Tabellen bedienen denselben Aufrufer nacheinander. Ein Slug in beiden hiesse,
    // dass die Lagephrase nie erscheint — oder schlimmer, dass sie eine Gemeinde beschreibt.
    const doppelt = Object.keys(FR_SITUATIONS).filter((s) => FR_VILLES[`fr/${s}`]);
    expect(doppelt).toEqual([]);
  });

  it("greift NUR auf Franzoesisch und NUR fuer Frankreich", () => {
    for (const lang of ["en", "de", "es", "it", "nl", "pt"]) {
      expect(frQuartierPhrase(lang, ortMit("picpus")), lang).toBeUndefined();
    }
    for (const cc of ["BE", "CH", "LU", "MC", "CA", "MA", "TN"]) {
      expect(frQuartierPhrase("fr", { name: "Picpus", slug: "picpus", countryCode: cc }), cc).toBeUndefined();
    }
    // …und fuer einen Ort MIT Fiche schweigt sie, sonst konkurrierten zwei Absaetze.
    expect(frQuartierPhrase("fr", { name: "Lyon", slug: "lyon", countryCode: "FR" })).toBeUndefined();
    // …aber fuer die 53 sehr wohl, sonst misst der Test nur sich selbst.
    expect(frQuartierPhrase("fr", { name: "Picpus", slug: "picpus", countryCode: "FR" })).toContain("Picpus");
  });

  it("rendert bei allen 53 einen vollstaendigen Satz", () => {
    const fautes: string[] = [];
    for (const slug of Object.keys(FR_SITUATIONS)) {
      const p = frQuartierPhrase("fr", ortMit(slug));
      if (!p) { fautes.push(`${slug}: nichts`); continue; }
      if (/\{[a-z]+\}/.test(p)) fautes.push(`${slug}: rohe Fente — ${p}`);
      if (!p.endsWith(".")) fautes.push(`${slug}: kein Punkt — ${p}`);
      // Der Bezugsort MUSS drinstehen; er ist das, was die Lage ueberhaupt verortet.
      if (!p.includes(FR_SITUATIONS[slug].ville)) fautes.push(`${slug}: ohne Bezugsort — ${p}`);
      // Der Lead einer Meta-Description wird bei ~160 Zeichen geschnitten; ein Satz, der allein
      // schon darueber liegt, verliert sein Ende in der SERP.
      if (p.length > 110) fautes.push(`${slug}: ${p.length} Zeichen — ${p}`);
    }
    expect(fautes).toEqual([]);
  });

  it("gibt die Mittelpunkts-Formel NUR Arrondissements", () => {
    // Das ist der gemessene Punkt, nicht Geschmack: unter zwei Kilometern ist die Himmelsrichtung
    // Rauschen, und die 1., 3., 4., 5. und 6. Arrondissements SIND das Zentrum ihrer Stadt. Der
    // einzige Quartier unter zwei Kilometern ist Juan-les-Pins (1,6 km vom Gemeindemittelpunkt
    // von Antibes) — und es ist gerade NICHT das Herz von Antibes, sondern dessen Seebad. Die
    // Formel auf ihn anzuwenden waere falsch gewesen.
    const coeur = Object.keys(FR_SITUATIONS)
      .map((s) => [s, frQuartierPhrase("fr", ortMit(s))!] as const)
      .filter(([, p]) => p.includes("occupe le cœur"));
    expect(coeur.length).toBeGreaterThan(0);
    for (const [slug] of coeur) {
      expect(FR_SITUATIONS[slug].arrondissement, `${slug} ist kein Arrondissement`).toBeDefined();
      expect(FR_SITUATIONS[slug].km, `${slug}`).toBeLessThan(2);
    }
    const jlp = frQuartierPhrase("fr", { name: "Juan-les-Pins", slug: "juan-les-pins", countryCode: "FR" })!;
    expect(jlp).not.toContain("cœur");
    // …und die Verschmelzung greift auch hier: « d'Antibes », nie « de Antibes ».
    expect(jlp).toContain("d'Antibes");
  });

  it("traegt nur gemessene Abstaende", () => {
    const absurd = Object.entries(FR_SITUATIONS)
      .filter(([, v]) => !(v.km > 0 && v.km < 20))
      .map(([k, v]) => `${k}: ${v.km} km`);
    expect(absurd).toEqual([]);
    // Jede Richtung traegt ihre Praeposition schon mit — « au nord », « à l'est » —, sonst
    // entstuende « à au nord ».
    const mauvaise = Object.entries(FR_SITUATIONS)
      .filter(([, v]) => !/^(au |à l')/.test(v.direction))
      .map(([k, v]) => `${k}: « ${v.direction} »`);
    expect(mauvaise).toEqual([]);
  });

  it("sagt NICHTS ueber das Wetter oder die Zugehoerigkeit", () => {
    // Die Zusage, auf der diese Schicht steht: ueber die Wetterunterschiede ZWISCHEN den
    // Quartieren einer Stadt gibt es hier keine Daten, und eine Zugehoerigkeit behauptet der
    // Satz nicht — « à 2 km au sud-est d'Antibes » stimmt, « est un quartier d'Antibes » waere
    // eine Verwaltungsaussage, die diese Tabelle nicht belegen kann.
    const VERBOTEN = /\b(climat|pluie|vent|température|ensoleill|canicule|quartier de|arrondissement de la commune|dépend de|rattaché)\b/i;
    const fautes = Object.keys(FR_SITUATIONS)
      .map((s) => [s, frQuartierPhrase("fr", ortMit(s))!] as const)
      .filter(([, p]) => VERBOTEN.test(p))
      .map(([s, p]) => `${s}: ${p}`);
    expect(fautes).toEqual([]);
  });
});

describe("fr-city-copy: die Surf-Ansicht", () => {
  const ort = (cle: string) => {
    const [cc, slug] = cle.split("/");
    return { name: slug, slug, countryCode: cc.toUpperCase() };
  };
  const AU_BORD = Object.entries(FR_VILLES).filter(([, f]) => f.eau === "mer");
  const DANS_LES_TERRES = Object.entries(FR_VILLES).filter(([, f]) => f.eau !== "mer");

  it("schreibt nur fuer Gemeinden AM MEER", () => {
    expect(AU_BORD.length).toBeGreaterThan(50);
    const dehors = DANS_LES_TERRES
      .filter(([cle]) => frCityCopy("surf", "fr", ort(cle)))
      .map(([cle]) => cle);
    expect(dehors).toEqual([]);
    // …und fuer die am Meer sehr wohl, sonst misst der Test nur sich selbst.
    const muets = AU_BORD.filter(([cle]) => !frCityCopy("surf", "fr", ort(cle))).map(([cle]) => cle);
    expect(muets).toEqual([]);
  });

  it("gibt dem TITEL dieselbe Tuer wie dem Absatz", () => {
    // GEFUNDEN AM 09.10.2026 BEIM GEGENLESEN DES RENDERS, nicht beim Lesen der Vorlage: der
    // Absatz schwieg fuer Troyes und Annecy, der Titel aber lieferte « Surf report Troyes ».
    // Ein Titel ist ein Versprechen; dieses war leer. Seither prueft frViewTitle `eau` selbst.
    for (const [cle] of DANS_LES_TERRES.slice(0, 80)) {
      expect(frViewTitle("surf", cle.split("/")[1], "fr", ort(cle)), cle).toBeUndefined();
    }
    expect(frViewTitle("surf", "Troyes", "fr", { name: "Troyes", slug: "troyes", countryCode: "FR" }))
      .toBeUndefined();
    expect(frViewTitle("surf", "Biarritz", "fr", { name: "Biarritz", slug: "biarritz", countryCode: "FR" }))
      .toContain("Surf report");
    // Ein Ort ganz ohne Fiche bekommt ebenfalls keinen Surf-Titel.
    expect(frViewTitle("surf", "Picpus", "fr", { name: "Picpus", slug: "picpus", countryCode: "FR" }))
      .toBeUndefined();
  });

  it("hat fuer JEDE Kuestenfamilie eine eigene Meeresklausel", () => {
    // Vier Klimata tragen Meergemeinden, und das sind vier verschiedene Meere. Eine einzige
    // Formel fuer alle vier waere irgendwo falsch — genau der Fehler, den die Antwort zur
    // Wassertemperatur unter den Tropen gemacht hatte.
    const familles = new Set(AU_BORD.map(([, f]) => f.climat));
    for (const c of familles) expect(HOULE[c], `HOULE fehlt fuer ${c}`).toBeTruthy();
    expect(familles.size).toBeGreaterThanOrEqual(4);
  });

  it("gibt keiner Kueste die Klausel einer anderen", () => {
    const fautes: string[] = [];
    for (const [cle, f] of AU_BORD) {
      const t = frCityCopy("surf", "fr", ort(cle))!;
      for (const [climat, clause] of Object.entries(HOULE)) {
        if (climat === f.climat) continue;
        if (clause && t.includes(clause)) fautes.push(`${cle} (${f.climat}) traegt die Klausel von ${climat}`);
      }
    }
    expect(fautes).toEqual([]);
  });

  it("behauptet in keinem gemeinsamen Gabarit etwas ueber die GEZEITEN", () => {
    // Die Falle, die beim Schreiben auffiel: die Marée verschiebt die Baenke an der
    // atlantischen Fassade und tut in der Mittelmeerkueste nichts — dort zaehlt der Tidenhub
    // in Zentimetern. Ein Satz darueber im gemeinsamen Gabarit waere in Biarritz richtig und
    // in Sète falsch. Er steht deshalb nirgends.
    const gabarits = [...FR_CITY_GABARITS.surf.base, ...(FR_CITY_GABARITS.surf.vent ?? [])];
    for (const g of gabarits) expect(g, g.slice(0, 50)).not.toMatch(/mar[ée]e|tidal|marnage/i);
    // Und in keiner der vier Klauseln.
    for (const [c, clause] of Object.entries(HOULE)) expect(clause, c).not.toMatch(/mar[ée]e|marnage/i);
  });

  it("nennt die Woerter, die die SERP nennt", () => {
    const biarritz = frCityCopy("surf", "fr", { name: "Biarritz", slug: "biarritz", countryCode: "FR" })!;
    const tous = [...FR_CITY_GABARITS.surf.base, ...(FR_CITY_GABARITS.surf.vent ?? [])].join(" ");
    // « surf report », « météo surf », « houle », « période », « direction » — gemessen am
    // 09.10.2026 auf « surf biarritz prévisions » und « hauteur des vagues hossegor ».
    expect(tous).toContain("surf report");
    expect(tous).toContain("météo surf");
    expect(tous).toContain("période");
    expect(tous).toContain("direction");
    expect(biarritz).toContain("houle");
  });
});

describe("fr-city-copy: Radar und Hochwasser", () => {
  const LYON = { countryCode: "FR", name: "Lyon", slug: "lyon" };

  it("setzt « en direct » in den KOPF des Radartitels, den Horizont in die Queue", () => {
    const t = frViewTitle("nowcast", "Lyon", "fr", LYON)!;
    expect(t).toContain("Radar de pluie");
    expect(t).toContain("en direct");
    // Die Stufenleiter: was ueberall ueberleben soll, steht vor dem Gedankenstrich.
    // Gemessen statt gehofft: « en direct » steht im Kopf und ueberlebt auf 100 % der
    // Gemeinden, der Horizont in der Queue auf 75 % — gegen 48 % beim gemeinsamen Titel.
    expect(t).toContain("2 heures");
    expect(t.indexOf("en direct")).toBeLessThan(t.indexOf("2 heures"));
    // « pluie dans l'heure » ist der PRODUKTNAME von Météo-France, keine Anfrage: auf
    // « pluie dans l'heure rennes » (09.10.2026) liefert die ganze SERP gewoehnliche
    // Vorhersageseiten, und keine verwandte Suche greift die Formel auf.
    expect(t).not.toContain("dans l'heure");
  });

  it("sagt beim Hochwasser « vigilance crue » und nicht « perspectives »", () => {
    const t = frViewTitle("flood", "Lyon", "fr", LYON)!;
    expect(t).toContain("Risque d'inondation");
    expect(t).toContain("vigilance crue");
    // « perspectives » ist die Uebersetzung von « outlook » und ueberlebte den Deckel auf
    // einem Prozent der Seiten.
    expect(t.toLowerCase()).not.toContain("perspectives");
    // UND NICHT « zone inondable »: gemessen am 09.10.2026 auf « risque inondation nîmes » ist
    // diese Anfrage institutionell — PPRI, Géorisques, Katasterkarten, historische Hochwasser.
    // Eine Abflussvorhersage auf diese Absicht zu klassieren hiesse, sie nicht zu bedienen.
    expect(t.toLowerCase()).not.toContain("zone inondable");
  });

  it("gilt auch hier nur fuer franzoesische Orte auf Franzoesisch", () => {
    for (const vue of ["nowcast", "flood"] as const) {
      for (const lang of ["en", "de", "es", "it", "nl"]) {
        expect(frViewTitle(vue, "Lyon", lang, LYON), `${vue}/${lang}`).toBeUndefined();
      }
      for (const cc of ["BE", "CH", "LU", "MC", "CA", "MA"]) {
        expect(frViewTitle(vue, "Valence", "fr", { countryCode: cc, name: "Valence", slug: "valence" }), `${vue}/${cc}`)
          .toBeUndefined();
      }
    }
  });
});

describe("fr-city-copy: « ville humide » und « beaucoup de soleil »", () => {
  const ortVon2 = (cle: string) => {
    const [cc, slug] = cle.split("/");
    return { countryCode: cc.toUpperCase(), name: slug, slug };
  };

  it("stellt beide Fragen bei JEDER Gemeinde", () => {
    const fehlt: string[] = [];
    for (const cle of Object.keys(FR_VILLES)) {
      const qs = frCityFaq("fr", ortVon2(cle)).map((x) => x.q);
      if (!qs.some((q) => /ville humide/.test(q))) fehlt.push(`${cle}: ohne Feuchtefrage`);
      if (!qs.some((q) => /beaucoup de soleil/.test(q))) fehlt.push(`${cle}: ohne Sonnenfrage`);
    }
    expect(fehlt.slice(0, 10)).toEqual([]);
  });

  it("trennt in der Feuchte-Antwort die JOURS vom CUMUL", () => {
    // Das ist der gemessene Punkt und nicht Stil: « humide » meint zwei Groessen, die
    // auseinanderlaufen. Brest fuehrt die Zahl der Regentage (« 160 jours par an », Titel der
    // ersten Seite am 09.10.2026) und fuehrt den Jahresniederschlag NICHT; ein Herbstepisode
    // bringt Montpellier an einem Tag, was Brest in einem Monat bekommt. Eine Antwort, die den
    // Unterschied nicht nennt, beantwortet die Frage nicht.
    for (const cle of Object.keys(FR_VILLES).slice(0, 60)) {
      const a = frCityFaq("fr", ortVon2(cle)).find((x) => /ville humide/.test(x.q))!.a;
      expect(a, cle).toMatch(/JOURS/);
      expect(a, cle).toMatch(/MILLIMÈTRES/);
    }
  });

  it("behauptet beim Sonnenschein KEINEN Rang", () => {
    // Die Frage ruft nach einem Palmares — « Montpellier est-elle la ville la plus ensoleillée
    // de France ? » —, und diese Tabelle traegt keine Sonnenstunden. Ein Rang waere erfunden.
    const RANG = /la plus ensoleill|classement|record de soleil|championne|première ville/i;
    const fautes: string[] = [];
    for (const cle of Object.keys(FR_VILLES)) {
      const a = frCityFaq("fr", ortVon2(cle)).find((x) => /beaucoup de soleil/.test(x.q))?.a ?? "";
      if (RANG.test(a)) fautes.push(`${cle}: ${a.slice(0, 90)}`);
    }
    expect(fautes).toEqual([]);
  });

  it("gibt keinem Klima die Klausel eines anderen", () => {
    const fautes: string[] = [];
    for (const [cle, f] of Object.entries(FR_VILLES)) {
      const faq = frCityFaq("fr", ortVon2(cle));
      const h = faq.find((x) => /ville humide/.test(x.q))!.a;
      const s = faq.find((x) => /beaucoup de soleil/.test(x.q))!.a;
      for (const [c, t] of Object.entries(HUMIDITE)) {
        if (c !== f.climat && h.includes(t)) fautes.push(`${cle} (${f.climat}) traegt HUMIDITE von ${c}`);
      }
      for (const [c, t] of Object.entries(SOLEIL)) {
        if (c !== f.climat && s.includes(t)) fautes.push(`${cle} (${f.climat}) traegt SOLEIL von ${c}`);
      }
    }
    expect(fautes.slice(0, 10)).toEqual([]);
  });

  it("setzt in keinem SATZ zwei Doppelpunkte", () => {
    // Gefunden am 09.10.2026 beim Gegenlesen: die Vorlage endet auf « … se répartit : » und die
    // mediterrane Klausel fing selbst mit einem Doppelpunkt an — zwei im selben Satz, was im
    // Franzoesischen nicht geht. Der bestehende Waechter prueft das an den GABARITEN, nicht an
    // den FAQ-Antworten; hier fehlte er.
    const fautes: string[] = [];
    for (const cle of Object.keys(FR_VILLES)) {
      for (const { q, a } of frCityFaq("fr", ortVon2(cle))) {
        for (const phrase of a.split(/(?<=[.!?])\s+/)) {
          if ((phrase.match(/:/g) ?? []).length > 1) {
            fautes.push(`${cle} — ${q} : « ${phrase.slice(0, 80)} »`);
          }
        }
      }
    }
    expect(fautes.slice(0, 8)).toEqual([]);
    // …und er faengt wirklich etwas: derselbe Satz mit zwei Doppelpunkten muss rot werden.
    const faux = "A : b : c.";
    expect(faux.split(/(?<=[.!?])\s+/).some((p) => (p.match(/:/g) ?? []).length > 1)).toBe(true);
  });

  it("nennt in keiner der beiden Antworten einen MONAT", () => {
    // « Quel est le mois le plus chaud ? » steht im selben Block und bleibt UNBEANTWORTET: die
    // Monatsnormalen liegen in einem geladenen ClimateSite (climate-city-facts), nicht in
    // dieser Tabelle, und frCityFaq ist synchron. Die Klimaseite zeigt sie dort, wo sie da
    // sind. Eine geratene Antwort laese sich wie eine gewusste — dieselbe Begruendung, aus der
    // am 05.10. die Frage nach der besten Reisezeit abgelehnt wurde.
    const MOIS = /\b(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\b/i;
    const fautes: string[] = [];
    for (const cle of Object.keys(FR_VILLES)) {
      for (const x of frCityFaq("fr", ortVon2(cle))) {
        if (/ville humide|beaucoup de soleil/.test(x.q) && MOIS.test(x.a)) fautes.push(`${cle}: ${x.q}`);
      }
    }
    expect(fautes).toEqual([]);
  });
});

describe("fr-city-facts: die Kollektivitaeten des Pazifiks", () => {
  /** Die fuenf Slugs, die die SITEMAP am 09.10.2026 unter new-caledonia/ und
   *  french-polynesia/ fuehrte. Alle fuenf in Produktion gesondet: 200, kein noindex,
   *  535 bis 560 KB. Wie bei den DROM steht die Liste HIER und nicht in der Quelle. */
  const SITEMAP_COM: ReadonlyArray<[string, string]> = [
    ["nc", "noumea"], ["nc", "mont-dore"],
    ["pf", "papeete"], ["pf", "faaa"], ["pf", "punaauia"],
  ];
  const ortC = (cc: string, slug: string) => ({ name: slug, slug, countryCode: cc.toUpperCase() });

  it("fuehrt jeden der fuenf", () => {
    const fehlt = SITEMAP_COM.filter(([cc, s]) => !FR_VILLES[`${cc}/${s}`]).map(([cc, s]) => `${cc}/${s}`);
    expect(fehlt).toEqual([]);
    for (const cc of ["NC", "PF"]) expect(FR_CC.has(cc), cc).toBe(true);
  });

  it("spricht dort NICHT von einem Departement", () => {
    // Das ist der ganze Grund fuer das Feld `collectivite`. Die Nouvelle-Caledonie und die
    // Polynesie francaise haben keines, und der Satz, den die FAQ ueberall sonst schreibt —
    // « c'est à cette échelle départementale que sont publiées les vigilances » — waere dort
    // schlicht falsch: die Vigilances kommen von Météo-France Nouvelle-Calédonie und
    // Météo-France Polynésie française, auf der Ebene des TERRITORIUMS.
    const fautes: string[] = [];
    for (const [cc, slug] of SITEMAP_COM) {
      const f = FR_VILLES[`${cc}/${slug}`];
      expect(f.collectivite, `${cc}/${slug} ohne collectivite`).toBeTruthy();
      for (const { q, a } of frCityFaq("fr", ortC(cc, slug))) {
        if (/départemental|du département|le département/i.test(a)) fautes.push(`${cc}/${slug} — ${q}`);
        // Und die Territoriumsnummer darf nie neben der Provinz stehen: 988 bezeichnet die
        // Nouvelle-Caledonie, nicht die Province Sud.
        if (new RegExp(`${f.dep}\\s*\\(${f.num}\\)`).test(a)) fautes.push(`${cc}/${slug}: ${f.dep} (${f.num})`);
      }
    }
    expect(fautes).toEqual([]);
  });

  it("nennt dafuer die Kollektivitaet und ihren Wetterdienst", () => {
    for (const [cc, slug] of SITEMAP_COM) {
      const f = FR_VILLES[`${cc}/${slug}`];
      const a = frCityFaq("fr", ortC(cc, slug))[0].a;
      expect(a, `${cc}/${slug}`).toContain(f.collectivite!);
      expect(a, `${cc}/${slug}`).toContain("Météo-France");
    }
  });

  it("laesst den Departementssatz ueberall sonst stehen", () => {
    // Die Gegenprobe: ohne sie misst der Test nur sich selbst.
    const lyon = frCityFaq("fr", { name: "Lyon", slug: "lyon", countryCode: "FR" })[0].a;
    expect(lyon).toContain("départementale");
    const saintDenis = frCityFaq("fr", { name: "Saint-Denis", slug: "saint-denis", countryCode: "RE" })[0].a;
    expect(saintDenis).toContain("départementale");
  });

  it("traegt den vom SERP gemessenen Code postal", () => {
    // Gemessen am 09.10.2026: « Meteo Nouméa (98800) - Province Sud », « Meteo Papeete (98714)
    // - Iles du Vent ». Zwei Gemeinden tragen zwei amtliche Codes, und die SERP hat getrennt.
    expect(FR_VILLES["nc/noumea"].cp).toBe("98800");
    expect(FR_VILLES["pf/papeete"].cp).toBe("98714");
    expect(FR_VILLES["nc/mont-dore"].cp).toBe("98809");
    expect(FR_VILLES["pf/punaauia"].cp).toBe("98718");
    // …und NICHT 98717: dieser Code, den zwei Konkurrenztitel fuer Punaauia schreiben, steht in
    // der amtlichen Basis von La Poste ueberhaupt nicht. Die SERP gibt die Konvention, nicht
    // die Zahlen.
    expect(FR_VILLES["pf/punaauia"].cp).not.toBe("98717");
  });
});
