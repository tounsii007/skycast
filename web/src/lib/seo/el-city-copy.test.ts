// WÄCHTER für die griechische Ortsschicht (Kampagne 06.10.2026: griechische Texte für
// griechische Orte, und nur dafür). Schwester von pt-city-copy.test.ts, fr-city-copy.test.ts
// und us-city-copy.test.ts.
//
// Die Schicht hat drei Eigenschaften, die sie ohne Wächter still verlieren kann.
//
// DER UMFANG. Sie darf ausschliesslich bei lang="el" UND einem griechischen Ort greifen. Der
// gefährliche Nachbar ist hier nicht Italien oder Bulgarien, sondern ZYPERN: gleiche Sprache,
// griechische Ortsnamen, eigener Staat — und ein griechischer NOMOS über Limassol wäre eine
// falsche AUSSAGE, kein Stilfehler. Dahinter die griechischsprachigen Toponyme Südalbaniens und
// der türkischen Ägäisküste. Die ersten Tests prüfen deshalb die NEGATIVFÄLLE.
//
// DIE SPRACHE. Vier Fehlerklassen, alle vier dem Griechischen eigen und keine davon beim Lesen
// der Vorlage sichtbar:
//
//   «στην πόλη Λάρισα»  Die Fluchtform des Übersetzers, und die Zeile, an der ein Grieche sieht,
//                       dass ein Text nicht für ihn geschrieben wurde. Die GEMEINSAMEN
//                       griechischen Strings dieses Projekts benutzen sie überall, weil {c}
//                       nicht deklinierbar ist. Keine Vorlage dieser Schicht darf eine
//                       Präposition direkt vor den Namen setzen; dafür gibt es {sePoli},
//                       {apoPoli} und {tisPoli}, die die Kasusform mitbringen.
//   «στην Θεσσαλονίκη»  Das AUSLAUT-NY. «στη(ν)» behält das ν vor Vokal und vor κ, π, τ, ξ, ψ,
//                       μπ, ντ, γκ, τσ, τζ und verliert es vor jedem anderen Konsonanten. Der
//                       Test rechnet die Regel UNABHÄNGIG von der Implementierung nach, Ort für
//                       Ort, aus einer hier ausgeschriebenen Buchstabenliste.
//   «τα Χανιά βρίσκεται» Die NUMERUS-Kongruenz. Acht Namen der Tabelle sind Plurale — τα Χανιά,
//                       τα Ιωάννινα, τα Τρίκαλα, τα Γρεβενά, οι Σέρρες, οι Αχαρνές, οι Συκιές,
//                       οι Άγιοι Ανάργυροι — und bei ihnen ändert sich jedes Verb.
//   «ο μελτέμι»         μελτέμι ist NEUTRUM, Plural τα μελτέμια; ο Βαρδάρης ist Maskulin
//                       Singular. Eine Vorlage kann nicht mit beiden kongruieren, also darf
//                       hinter {anemos} nichts stehen, was kongruiert — nur die Apposition
//                       zwischen Gedankenstrichen.
//
// DIE WIEDERHOLUNG. Nomos, Klima und Wind sind für die 57 Athener und die 18 Thessaloniki-
// Vororte dieser Tabelle identisch; nur das `plaisio` trennt sie. Deshalb ist {plaisio} in JEDER
// Vorlage Pflicht — eine strukturelle Zusage, keine Statistik, die eines Tages nicht mehr gilt.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { slugify } from "@/lib/slug";
import { OUTLOOK_CITIES } from "@/lib/outlook-cities";
import { localizedCity } from "@/lib/place-i18n";
import { TITLE_BODY_BUDGET, titleWidth, clampTitle } from "./title-clamp";
import { PRIMARY_CITY_MIN_POP } from "./place-format";
import {
  EL_CC,
  EL_POLEIS,
  EL_POLEIS_KLEIDIA,
  type ElKlima,
  KLIMA_EPITHETO,
  KLIMA_MICHANISMOS,
  KLIMA_MICHANISMOS_2,
  KLIMA_ONOMA,
  apoOnoma,
  einaiPlithyntikos,
  einaiSelidaElGr,
  elKeep,
  elOnoma,
  elPoliFakela,
  krataeiTelikoN,
  meArthro,
  seOnoma,
  theseTou,
  tisOnoma,
  touNomou,
} from "./el-city-facts";
import {
  EL_CITY_FORMES,
  EL_OPSIS_PERIGRAFES,
  elViewDesc,
  EL_CITY_VIEWS,
  EL_OPSIS_TITLOI,
  elCityCopy,
  elCityFaq,
  elCityTitle,
  elForma,
  elViewTitle,
} from "./el-city-copy";
import { cityVerticalDescription } from "./city-vertical-meta";
import { AMBIGUOUS_SLUGS, AMBIGUOUS_TWINS } from "@/generated/ambiguous-slugs";

/** Die Zwillingstabelle als Map: "GR/<slug>" -> [[regionSlug, regionName, haeltDenBlossenSlug]]. */
const AMB_TWINS = new Map(AMBIGUOUS_TWINS as unknown as Iterable<[string, [string, string, boolean][]]>);

const KLEIDIA = EL_POLEIS_KLEIDIA;

/** Der Ort, wie die Ansichten ihn durchreichen — Name und Slug aus dem Schlüssel. */
function topos(kleidi: string) {
  const rest = kleidi.slice(3);
  const i = rest.indexOf("/");
  // `gr/<perifereia>/<slug>` gehoert einem VERDECKTEN Zwilling, und die Route reicht ihn genau so
  // durch: mit Region UND mit shadowed. Ohne beides findet er seine Zeile nicht — das ist der Sinn.
  if (i >= 0) {
    const region = rest.slice(0, i);
    const slug = rest.slice(i + 1);
    return { name: slug, slug, countryCode: "GR", region, shadowed: true };
  }
  return { name: rest, slug: rest, countryCode: "GR" };
}

/** Das blosse Ortsslug eines Schluessels, ohne die Region. */
function gymnoSlug(kleidi: string): string {
  const rest = kleidi.slice(3);
  const i = rest.indexOf("/");
  return i >= 0 ? rest.slice(i + 1) : rest;
}

/** Der griechische Anzeigename je Slug — aus dem ORTSSPEICHER plus place-i18n, nie aus dem
 *  lateinischen Slug title-gecastet: «gr/athens» liefert «Αθήνα», und nur dessen Breite
 *  entscheidet, wo der Deckel schneidet. Am Slug ist die Flexion ausserdem UNSICHTBAR — genau
 *  daran ist der franzoesische Artikelfall jahrelang vorbeigelaufen («Le-Havre» mit Bindestrich
 *  ist EIN Wort, und der Waechter blieb gruen). */
const EL_SPEICHER: Record<string, string> = Object.fromEntries(
  OUTLOOK_CITIES.filter((c) => c.countryCode === "GR").map((c) => [slugify(c.name), c.name]),
);
function onomaApoSpeicher(kleidi: string): string {
  const slug = gymnoSlug(kleidi);
  const roh = EL_SPEICHER[slug]
    ?? slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  return localizedCity(roh, "el", "GR");
}

/** Die griechischsprachigen Nachbarn und ein paar beliebige andere Länder. Zypern zuerst. */
const ELLINOFONA = ["CY", "AL", "TR", "BG", "MK", "IT", "DE", "US", "AU", "CA"];

/** Der Name, wie die Tabelle ihn in der Praxis sieht — aus dem Exonym, nicht aus dem Slug. */
const ONOMATA: Record<string, string> = {};
for (const k of KLEIDIA) ONOMATA[k] = EL_POLEIS[k]!.plaisio; // Platzhalter, s. unten

describe("el-city-copy: das Tor", () => {
  it("greift in keiner anderen Sprache als Griechisch", () => {
    const LANGS = ["en", "de", "fr", "es", "it", "pt", "nl", "pl", "cs", "sk", "sl", "hr", "bg",
      "ro", "hu", "tr", "ru", "uk", "sv", "da", "nb", "fi", "is", "et", "lv", "lt", "ca", "ar",
      "fa", "ja", "ko", "zh", "vi"];
    const leckt: string[] = [];
    for (const lang of LANGS) {
      for (const k of KLEIDIA.slice(0, 40)) {
        for (const v of EL_CITY_VIEWS) {
          if (elCityCopy(v, lang, topos(k)) !== undefined) leckt.push(`${lang}/${k}/${v}`);
        }
        if (elCityTitle("X", lang, topos(k)) !== undefined) leckt.push(`title ${lang}/${k}`);
        if (elViewTitle("air", "X", lang, topos(k)) !== undefined) leckt.push(`air ${lang}/${k}`);
        if (elCityFaq(lang, topos(k)).length) leckt.push(`faq ${lang}/${k}`);
      }
    }
    expect(leckt, `Leck in fremder Sprache: ${JSON.stringify(leckt.slice(0, 8))}`).toEqual([]);
  });

  it("greift ausserhalb Griechenlands nicht, auch nicht auf Griechisch", () => {
    const leckt: string[] = [];
    for (const cc of ELLINOFONA) {
      for (const k of KLEIDIA.slice(0, 40)) {
        const p = { ...topos(k), countryCode: cc };
        for (const v of EL_CITY_VIEWS) if (elCityCopy(v, "el", p) !== undefined) leckt.push(`${cc}/${k}/${v}`);
        if (elCityTitle("X", "el", p) !== undefined) leckt.push(`title ${cc}/${k}`);
        if (elViewTitle("pollen", "X", "el", p) !== undefined) leckt.push(`pollen ${cc}/${k}`);
        if (elCityFaq("el", p).length) leckt.push(`faq ${cc}/${k}`);
      }
    }
    expect(leckt, `Leck ausserhalb Griechenlands: ${JSON.stringify(leckt.slice(0, 8))}`).toEqual([]);
  });

  it("greift ohne Land gar nicht", () => {
    const p = { name: "athens", slug: "athens" };
    expect(elCityCopy("weather", "el", p)).toBeUndefined();
    expect(einaiSelidaElGr("el", undefined)).toBe(false);
    expect(EL_CC.has("GR")).toBe(true);
    expect(EL_CC.has("CY")).toBe(false);
  });

  it("gibt einem verdeckten Namensvetter NIE die Zeile des blossen Slugs", () => {
    // Die Zusage ist nicht «verdeckt heisst nichts», sondern «verdeckt ERBT nicht»: die Zeile des
    // blossen Slugs spricht von der ANDEREN Stadt, und ihr Nomos waere hier eine falsche Aussage.
    // Ohne Region bleibt dem Zwilling also nichts — mit seiner eigenen, regionsqualifizierten
    // Zeile bekommt er seine eigene, und die ist fuer ihn wahr (Test darunter).
    for (const k of KLEIDIA.filter((x) => !x.slice(3).includes("/")).slice(0, 20)) {
      const p = { ...topos(k), shadowed: true, region: undefined };
      expect(elPoliFakela(p)).toBeUndefined();
      expect(elCityCopy("weather", "el", p)).toBeUndefined();
      expect(elCityFaq("el", p)).toEqual([]);
      // Und auch MIT einer Region darf er die blosse Zeile nicht erben.
      const q = { ...topos(k), shadowed: true, region: "thessaly" };
      expect(elPoliFakela(q)).toBeUndefined();
    }
  });

  it("gibt einem verdeckten Zwilling seine EIGENE, regionsqualifizierte Zeile", () => {
    const regional = KLEIDIA.filter((k) => k.slice(3).includes("/"));
    expect(regional.length, "keine regionsqualifizierte Zeile mehr in der Tabelle").toBeGreaterThan(0);
    for (const k of regional) {
      const p = topos(k); // traegt region UND shadowed
      expect(elPoliFakela(p), `${k} findet seine eigene Zeile nicht`).toBeDefined();
      expect(elCityCopy("weather", "el", p), `${k} ohne Absatz`).toBeTruthy();
      // Dieselbe Stadt OHNE Region faellt auf nichts zurueck, nicht auf die Zeile des Zwillings.
      expect(elPoliFakela({ ...p, region: undefined })).toBeUndefined();
    }
  });
});

describe("el-city-facts: die Tabelle", () => {
  it("fuehrt jeden Schluessel als gr/<slug> in Kleinschreibung", () => {
    // Zwei erlaubte Formen: `gr/<slug>` und, fuer einen verdeckten Zwilling, `gr/<region>/<slug>`.
    const bad = KLEIDIA.filter((k) => {
      if (k !== k.toLowerCase() || !k.startsWith("gr/")) return true;
      const teile = k.slice(3).split("/");
      if (teile.length > 2) return true;
      return teile.some((s) => slugify(s) !== s);
    });
    expect(bad, `kein gr/<slug> und kein gr/<region>/<slug>: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("gibt jeder Zeile einen Nomos im GENITIV", () => {
    // Der Genitiv ist der Punkt der ganzen Kampagne: meteo.gr schreibt «νομού ΧΑΝΙΩΝ», und das
    // Feld wird genau dort eingesetzt. Jeder griechische Nomos-Genitiv endet auf -ς oder -ων.
    const bad = KLEIDIA.filter((k) => !/(?:ς|ων|ών|ου|ού)$/.test(EL_POLEIS[k]!.nomos));
    expect(bad.map((k) => `${k}: ${EL_POLEIS[k]!.nomos}`), "kein Genitiv").toEqual([]);
  });

  it("gibt KEINEN zwei Orten dasselbe plaisio", () => {
    // Die Zusage, die aus dem französischen Befund folgt: 841 wortgleiche Absätze von 3.003,
    // weil Departement, Klima und Wind für Nachbarorte identisch sind. Hier trennt nur das
    // plaisio — also muss es eindeutig sein, sonst sind zwei Absätze wortgleich.
    const nach = new Map<string, string[]>();
    for (const k of KLEIDIA) {
      const pl = EL_POLEIS[k]!.plaisio;
      nach.set(pl, [...(nach.get(pl) ?? []), k]);
    }
    const doppelt = [...nach.entries()].filter(([, ks]) => ks.length > 1);
    expect(doppelt, `gleiches plaisio: ${JSON.stringify(doppelt)}`).toEqual([]);
  });

  it("schreibt jedes plaisio als PRAEPOSITIONALE Fuege, ohne konjugiertes Verb", () => {
    // Es landet hinter einem Komma in Saetzen, deren Subjekt woanders steht. Ein Hauptsatz dort
    // ergibt zwei Subjekte in einer Periode.
    const bad = KLEIDIA.filter((k) => {
      const pl = EL_POLEIS[k]!.plaisio;
      return !/^(?:στ|σε |ανάμεσα|απέναντι|γύρω|κάτω|πάνω|ψηλά|δίπλα|μέσα|ακριβώς|εκεί|ανατολικά|δυτικά|βόρεια|νότια|βορειο|νοτιο)/.test(pl) || /[.;]/.test(pl);
    });
    expect(bad.map((k) => `${k}: ${EL_POLEIS[k]!.plaisio}`)).toEqual([]);
  });

  it("kennt fuer jeden Klimatyp alle vier Tabellen", () => {
    const typen = new Set(KLEIDIA.map((k) => EL_POLEIS[k]!.klima));
    for (const t of typen) {
      expect(KLIMA_ONOMA[t], `KLIMA_ONOMA.${t}`).toBeTruthy();
      expect(KLIMA_EPITHETO[t], `KLIMA_EPITHETO.${t}`).toBeTruthy();
      expect(KLIMA_MICHANISMOS[t], `KLIMA_MICHANISMOS.${t}`).toBeTruthy();
      expect(KLIMA_MICHANISMOS_2[t], `KLIMA_MICHANISMOS_2.${t}`).toBeTruthy();
      // Das Epitheton ist dieselbe Typologie OHNE das Kopfwort — sonst steht «κλίμα» zweimal.
      expect(KLIMA_ONOMA[t]).toMatch(/κλίμα/);
      expect(KLIMA_EPITHETO[t]).not.toMatch(/κλίμα/);
    }
  });

  it("setzt NUR die drei belegten Winde, und keinen vierten", () => {
    // Ein Wind in der falschen Stadt ist eine falsche DIAPISTOSE, kein Stilfehler. Die Liste
    // kommt aus «ΤΟΠΙΚΟΙ ΑΝΕΜΟΙ ΣΤΗΝ ΕΛΛΑΔΑ» der Akademie Athen plus der Regionalrotation der
    // Etesien. μελτέμι ist NEUTRUM — «τα μελτέμια», nie «οι μελτέμια».
    const ERLAUBT = new Set(["τα μελτέμια", "ο Βαρδάρης", "ο μαΐστρος"]);
    const bad = KLEIDIA.filter((k) => EL_POLEIS[k]!.anemos && !ERLAUBT.has(EL_POLEIS[k]!.anemos!));
    expect(bad.map((k) => `${k}: ${EL_POLEIS[k]!.anemos}`)).toEqual([]);
  });

  it("setzt das Meltemi in KEINEN ionischen und in keinen thermaischen Ort", () => {
    // Der wahrscheinlichste Fehler der ganzen Kampagne: das Meltemi ist ein ÄGÄISCHER Wind. Es
    // weht nicht in Korfu, Zakynthos, Kefalonia (Ionisches Meer), nicht in Patras (Patraïkos)
    // und nicht in Thessaloniki (Thermaikos — dort weht der Vardaris).
    const bad = KLEIDIA.filter((k) => {
      const f = EL_POLEIS[k]!;
      return f.anemos === "τα μελτέμια" && (f.klima === "ionio" || f.klima === "thermaikos" || f.klima === "dytiko" || f.klima === "ipeirotiko");
    });
    expect(bad, `Meltemi ausserhalb der Aegaeis: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("setzt den Vardaris nur im Nomos Thessaloniki und in der Axios-Ebene", () => {
    const bad = KLEIDIA.filter((k) => {
      const f = EL_POLEIS[k]!;
      return f.anemos === "ο Βαρδάρης" && !["Θεσσαλονίκης", "Πέλλας", "Ημαθίας", "Κιλκίς"].includes(f.nomos);
    });
    expect(bad.map((k) => `${k}: ${EL_POLEIS[k]!.nomos}`)).toEqual([]);
  });

  it("gibt `limani` nur Orten, die auch am Wasser liegen", () => {
    const bad = KLEIDIA.filter((k) => EL_POLEIS[k]!.limani && EL_POLEIS[k]!.nero !== "thalassa");
    expect(bad, `Faehrhafen ohne Meer: ${JSON.stringify(bad)}`).toEqual([]);
  });

  // ── KEIN EIGENNAME ZWEIMAL IN EINER PERIODE ────────────────────────────────────────────────
  //
  // Gefunden am 07.10.2026 beim Review der eigenen Arbeit, und zwar durch LESEN der gerenderten
  // Ausgabe, nicht durch einen Test: der Klimatyp `attiko` nannte die Pindos im Klimanamen UND im
  // Mechanismus, also stand in jedem Satz der rund vierzig attischen Orte «στη σκιά βροχής της
  // Πίνδου, ... η οροσειρά της Πίνδου κρατάει». Gemessen 836 Saetze. Dazu 28 weitere Zeilen, deren
  // `plaisio` ein Wort mit dem Klimatext oder mit dem Nomos teilte.
  //
  // Dies ist dieselbe Klasse wie «κλίμα» zweimal, nur mit Eigennamen — und dieselbe Klasse, die in
  // der ITALIENISCHEN Schicht als «Ναυάγιο Ναυάγιο» auftrat. Der Mechanismus bedient viele Orte,
  // das `plaisio` genau einen: deshalb wird im Konfliktfall IMMER das plaisio umgeschrieben.
  const GROSS = /(?<![Α-Ωα-ωΆ-Ώά-ώ])[ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩΆΈΉΊΌΎΏ][α-ωάέήίόύώϊϋΐΰ]{3,}/gu;
  // «Κοπέν» ist die zweite Haelfte von «Köppen» in griechischer Schreibung und kein Ortsname.
  const KEIN_NAME = new Set(["Κοπέν", "Αυτό", "Αυτή", "Στην", "Στη", "Στον", "Στο", "Στα", "Στις", "Στους"]);
  const eigennamen = (s: string) => [...s.matchAll(GROSS)].map((m) => m[0]).filter((w) => !KEIN_NAME.has(w));

  it("laesst keinen Klimatyp seinen Berg im Mechanismus wiederholen", () => {
    const schlimm: string[] = [];
    for (const k of Object.keys(KLIMA_ONOMA) as ElKlima[]) {
      const imNamen = new Set([...eigennamen(KLIMA_ONOMA[k] ?? ""), ...eigennamen(KLIMA_EPITHETO[k] ?? "")]);
      for (const tab of [KLIMA_MICHANISMOS, KLIMA_MICHANISMOS_2]) {
        const m = tab[k];
        if (!m) continue;
        const doppelt = [...new Set(eigennamen(m).filter((w) => imNamen.has(w)))];
        if (doppelt.length) schlimm.push(`${k}: ${doppelt.join(", ")}`);
      }
    }
    expect(schlimm, `Klimaname und Mechanismus nennen denselben Eigennamen: ${JSON.stringify(schlimm)}`).toEqual([]);
  });

  it("haelt jeden Klimanamen als NOMINALPHRASE, ohne eigene Relativfuege", () => {
    // Gefunden beim Lesen der Charge 2: der Typ `oreino` hiess «ορεινό κλίμα του εσωτερικού,
    // ΟΠΟΥ το υψόμετρο μετράει …», und die Vorlagen haengen ihren Mechanismus nach Bauart hinter
    // ein eigenes «όπου» oder «στο οποίο» (so steht es an KLIMA_MICHANISMOS geschrieben). Ergebnis
    // auf jeder Bergstadt: «… κλίμα του εσωτερικού, όπου το υψόμετρο μετράει …, όπου κάθε εκατό
    // μέτρα …» — zwei Relativsaetze hintereinander. Gemessen 51 Saetze.
    //
    // Die vierzehn Schwestern waren schon Nominalphrasen («μεσογειακό κλίμα της Πελοποννήσου, με
    // ξηρό καλοκαίρι και ήπιο παραθαλάσσιο χειμώνα»); `oreino` war der Ausreisser. Die Zusage ist
    // damit keine neue Regel, sondern die, der die Tabelle ohnehin folgte.
    //
    // «απ' όπου» ist AUSGENOMMEN und zwar gemessen: es steht in einem plaisio («πάνω στο βράχο
    // απ' όπου πέφτουν οι καταρράκτες») und ist eine andere, idiomatische Fuege. Die erste
    // Messung hielt 27 solche Saetze faelschlich fuer Treffer.
    const FUEGEN = ["όπου", "στο οποίο", "στην οποία", "στα οποία", "εκείνο όπου"];
    const schlimm: string[] = [];
    for (const k of Object.keys(KLIMA_ONOMA) as ElKlima[]) {
      for (const [lbl, s] of [["onoma", KLIMA_ONOMA[k]], ["epitheto", KLIMA_EPITHETO[k]]] as const) {
        if (!s) continue;
        const ohneApo = s.split("απ' όπου").join("");
        const treffer = FUEGEN.filter((f) => ohneApo.includes(f));
        if (treffer.length) schlimm.push(`${k}/${lbl}: «${treffer.join(", ")}» in ${s}`);
      }
    }
    expect(schlimm, `Klimaname mit eigener Relativfuege: ${JSON.stringify(schlimm)}`).toEqual([]);

    // UND DASSELBE FUER DAS plaisio, aus demselben Grund und mit demselben Befund: die Chalkida
    // hiess «πάνω στον Εύριπο, στο στενό ΟΠΟΥ το ρεύμα αλλάζει φορά», und das waren die letzten
    // 13 der gemessenen Saetze. Jetzt «με το ρεύμα που αλλάζει φορά» — dieselbe Tatsache, keine
    // zweite Fuege. «απ' όπου» und «εκεί που» bleiben erlaubt: beide sind andere Fuegungen und
    // kollidieren nicht mit der des Mechanismus.
    const plaisia: string[] = [];
    for (const [key, f] of Object.entries(EL_POLEIS)) {
      const ohneApo = f.plaisio.split("απ' όπου").join("");
      const treffer = FUEGEN.filter((x) => ohneApo.includes(x));
      if (treffer.length) plaisia.push(`${key}: «${treffer.join(", ")}» in ${f.plaisio}`);
    }
    expect(plaisia, `plaisio mit eigener Relativfuege: ${JSON.stringify(plaisia)}`).toEqual([]);
  });

  it("laesst kein `plaisio` ein Wort mit seinem eigenen Klimatext teilen", () => {
    const schlimm: string[] = [];
    for (const [key, f] of Object.entries(EL_POLEIS)) {
      const imPlaisio = new Set(eigennamen(f.plaisio));
      for (const s of [KLIMA_ONOMA[f.klima], KLIMA_EPITHETO[f.klima], KLIMA_MICHANISMOS[f.klima], KLIMA_MICHANISMOS_2[f.klima]]) {
        if (!s) continue;
        const doppelt = [...new Set(eigennamen(s).filter((w) => imPlaisio.has(w)))];
        if (doppelt.length) schlimm.push(`${key} (${f.klima}): ${doppelt.join(", ")}`);
      }
    }
    expect(schlimm, `plaisio und Klimatext nennen denselben Eigennamen: ${JSON.stringify(schlimm)}`).toEqual([]);
  });

  it("laesst keinen Klimanamen den NOMOS eines seiner eigenen Orte nennen", () => {
    // Gefunden beim Lesen der Charge 3, und es war ein NEUER Fehler meiner eigenen Hand: der
    // Typ `saronikos` hiess «ημίξηρο νησιωτικό κλίμα του Σαρωνικού, στη σκιά ΤΗΣ ΑΤΤΙΚΗΣ και της
    // Πελοποννήσου», und alle vier argosaronischen Orte liegen im νομό ΑΤΤΙΚΗΣ. Jeder Satz sagte
    // damit «ακολουθεί το κλίμα του νομού Αττικής, …, στη σκιά της Αττικής» — zweimal dasselbe
    // Wort, und zwar in derselben Periode.
    //
    // Der Waechter darueber prueft das `plaisio` gegen den Klimatext und hat das nicht gesehen,
    // weil der Nomos aus einem DRITTEN Feld kommt. Diese Zusage schliesst die Luecke: ein
    // Klimaname darf den Nomos keines Ortes nennen, der ihn traegt. Gemessen war `saronikos` der
    // einzige Fall — die vierzehn anderen Typen nennen Gebirge, Meere und Landschaften, und
    // keines davon ist ein Nomosname.
    const schlimm: string[] = [];
    for (const [key, f] of Object.entries(EL_POLEIS)) {
      for (const [lbl, s] of [["onoma", KLIMA_ONOMA[f.klima]], ["epitheto", KLIMA_EPITHETO[f.klima]]] as const) {
        if (s && eigennamen(s).includes(f.nomos)) schlimm.push(`${key}: ${f.klima}/${lbl} nennt «${f.nomos}»`);
      }
    }
    expect(schlimm, `Klimaname nennt den Nomos seines Orts: ${JSON.stringify(schlimm)}`).toEqual([]);
  });

  it("nennt den Nomos im `plaisio` nur dort, wo das Wort einen ANDEREN Ort bezeichnet", () => {
    // Die Regel ist NICHT «das plaisio darf den Nomos nicht nennen». Gemessen am 07.10.2026 taten
    // das 41 Zeilen, und in 24 davon bezeichnet das Wort nicht den Nomos, sondern die STADT, die
    // INSEL oder den FLUSS gleichen Namens — «στα δυτικά υψώματα της Θεσσαλονίκης» meint die Stadt,
    // und ohne sie hiesse es «auf den westlichen Hoehen» von nichts. Genau diese 24 stehen hier
    // benannt; die anderen 17 sind umgeschrieben. Eine NEUE Zeile, die den Nomos als Region nennt,
    // faellt damit auf, statt still durchzugehen — und wer eine berechtigte hinzufuegt, schreibt
    // sie hier mit dazu und sagt im Commit, welcher Ort gemeint ist.
    const BERECHTIGT = new Set([
      // Vororte und Satelliten der STADT Thessaloniki
      "gr/stavroupoli", "gr/oraiokastro", "gr/thermi", "gr/chalkidona", "gr/epanomi", "gr/koufalia",
      "gr/efkarpia", "gr/menemeni", "gr/pefka",
      // der STADT Kavala
      "gr/chrysoupolis", "gr/eleftheres",
      // dem GEBIRGE Rodopi
      "gr/arriana",
      // dem FLUSS Evros
      "gr/alexandroupoli", "gr/orestiada",
      // dem SEE von Kastoria
      "gr/argos-orestiko",
      // den STAEDTEN Larisa, Ioannina, Iraklio
      "gr/giannouli", "gr/anatoli", "gr/nea-alikarnassos", "gr/gazi", "gr/arkalochori",
      // dem FLUSS Pineios von Ilia (nicht dem thessalischen gleichen Namens — daher der Zusatz)
      "gr/gastouni",
      // den INSELN Lesbos und Samos
      "gr/mytilene", "gr/neon-karlovasion", "gr/pythagoreio",
    ]);
    const nennen = Object.entries(EL_POLEIS)
      .filter(([, f]) => eigennamen(f.plaisio).includes(f.nomos))
      .map(([k]) => k);
    const unerwartet = nennen.filter((k) => !BERECHTIGT.has(k));
    expect(unerwartet, `plaisio nennt den Nomos ohne Grund: ${JSON.stringify(unerwartet)}`).toEqual([]);
    // Und die Liste darf nicht Zeilen fuehren, die es nicht mehr gibt.
    const tot = [...BERECHTIGT].filter((k) => !nennen.includes(k));
    expect(tot, `in der Liste, aber nicht mehr im Befund: ${JSON.stringify(tot)}`).toEqual([]);
  });

  it("nennt in jedem `thesi` den Nomos, weil das der Zweck des Feldes ist", () => {
    const bad = KLEIDIA.filter((k) => {
      const f = EL_POLEIS[k]!;
      return f.thesi !== undefined && !f.thesi.includes(f.nomos);
    });
    expect(bad.map((k) => `${k}: ${EL_POLEIS[k]!.thesi}`)).toEqual([]);
  });
});

// ── DAS AUSLAUT-NY, unabhaengig nachgerechnet ───────────────────────────────────────────────
//
// Die Regel steht hier als Buchstabenliste und NICHT als Aufruf der Implementierung, damit der
// Test sie wirklich prueft und nicht nur sich selbst bestaetigt.
const VOKALE = "αάεέηήιίϊΐοόυύϋΰωώ";
const STIMMLOSE = "κπτξψ";
const DIGRAFEN = ["μπ", "ντ", "γκ", "τσ", "τζ"];
function sollNyBehalten(wort: string): boolean {
  const w = wort.trim().toLowerCase();
  if (DIGRAFEN.some((d) => w.startsWith(d))) return true;
  return VOKALE.includes(w[0]!) || STIMMLOSE.includes(w[0]!);
}

describe("el-city-facts: die griechische Flexion", () => {
  it("rechnet das Auslaut-Ny fuer JEDEN Ort der Tabelle richtig", () => {
    const bad: string[] = [];
    for (const k of KLEIDIA) {
      const f = EL_POLEIS[k]!;
      if (f.genos !== "f") continue;
      const name = f.ait ?? k.slice(3);
      const got = seOnoma(name, f);
      const soll = sollNyBehalten(name) ? "στην" : "στη";
      if (!got.startsWith(`${soll} `)) bad.push(`${k}: ${got} — erwartet «${soll} …»`);
      const apo = apoOnoma(name, f);
      const sollApo = sollNyBehalten(name) ? "από την" : "από τη";
      if (!apo.startsWith(`${sollApo} `)) bad.push(`${k}: ${apo} — erwartet «${sollApo} …»`);
    }
    expect(bad, `Auslaut-Ny falsch:\n${bad.join("\n")}`).toEqual([]);
  });

  it("prueft die Regel an den Beispielen, an denen man sie erkennt", () => {
    expect(krataeiTelikoN("Αθήνα")).toBe(true);    // Vokal
    expect(krataeiTelikoN("Πάτρα")).toBe(true);    // π
    expect(krataeiTelikoN("Καβάλα")).toBe(true);   // κ
    expect(krataeiTelikoN("Κω")).toBe(true);       // κ
    expect(krataeiTelikoN("Τρίπολη")).toBe(true);  // τ
    expect(krataeiTelikoN("Ξάνθη")).toBe(true);    // ξ
    expect(krataeiTelikoN("Θεσσαλονίκη")).toBe(false); // θ
    expect(krataeiTelikoN("Λάρισα")).toBe(false);  // λ
    expect(krataeiTelikoN("Ρόδο")).toBe(false);    // ρ
    expect(krataeiTelikoN("Δράμα")).toBe(false);   // δ
    expect(krataeiTelikoN("Βέροια")).toBe(false);  // β
    expect(krataeiTelikoN("Χαλκίδα")).toBe(false); // χ
    expect(krataeiTelikoN("Σητεία")).toBe(false);  // σ
    expect(krataeiTelikoN("Μυτιλήνη")).toBe(false); // μ
  });

  it("setzt beim Maskulin IMMER στον, sonst waere es nicht vom Neutrum zu unterscheiden", () => {
    const bad = KLEIDIA.filter((k) => {
      const f = EL_POLEIS[k]!;
      return f.genos === "m" && !seOnoma(f.ait ?? k.slice(3), f).startsWith("στον ");
    });
    expect(bad).toEqual([]);
  });

  it("waehlt fuer jeden Numerus und jedes Genus das richtige Artikelpaar", () => {
    const ERW: Record<string, [string, string]> = {
      m: ["ο", "στον"], f: ["η", "στη"], n: ["το", "στο"],
      np: ["τα", "στα"], mp: ["οι", "στους"], fp: ["οι", "στις"],
    };
    const bad: string[] = [];
    for (const k of KLEIDIA) {
      const f = EL_POLEIS[k]!;
      const name = k.slice(3);
      const [art, prep] = ERW[f.genos]!;
      if (!meArthro(name, f.genos, false).startsWith(`${art} `)) bad.push(`${k} Artikel`);
      const se = seOnoma(f.ait ?? name, f);
      if (!se.startsWith(`${prep} `) && !(f.genos === "f" && se.startsWith("στην "))) bad.push(`${k} ${se}`);
    }
    expect(bad).toEqual([]);
  });

  it("schreibt am Satzanfang ein GROSSES Artikel-Wort", () => {
    for (const k of KLEIDIA.slice(0, 30)) {
      const f = EL_POLEIS[k]!;
      expect(meArthro("Χ", f.genos, true)[0]).toMatch(/[ΟΗΤΑΙ]/);
    }
  });

  it("stimmt den Numerus des Nomos-Satzes ab: τα Χανιά βρισκΟΝΤΑΙ", () => {
    const bad: string[] = [];
    for (const k of KLEIDIA) {
      const f = EL_POLEIS[k]!;
      if (f.thesi) continue; // eine eigene Zeile stimmt selbst ab, s. Test oben
      const t = theseTou(f);
      const soll = einaiPlithyntikos(f.genos) ? "βρίσκονται" : "βρίσκεται";
      if (!t.startsWith(soll)) bad.push(`${k}: ${t}`);
    }
    expect(bad, `Numerus falsch:\n${bad.join("\n")}`).toEqual([]);
  });

  it("gibt dem Genitiv den Artikel seines Genus", () => {
    const bad: string[] = [];
    for (const k of KLEIDIA) {
      const f = EL_POLEIS[k]!;
      const g = tisOnoma(f);
      if (!g) { bad.push(`${k}: keine Genitivform`); continue; }
      const soll = f.genos === "f" ? "της " : einaiPlithyntikos(f.genos) ? "των " : "του ";
      if (!g.startsWith(soll)) bad.push(`${k}: ${g} — erwartet «${soll}…»`);
    }
    expect(bad, `Genitiv-Artikel:\n${bad.join("\n")}`).toEqual([]);
  });

  it("schreibt touNomou mit dem Wort, das die Messung nennt", () => {
    for (const k of KLEIDIA.slice(0, 20)) {
      expect(touNomou(EL_POLEIS[k]!)).toBe(`του νομού ${EL_POLEIS[k]!.nomos}`);
    }
  });
});

describe("el-city-copy: die vier Sprachfallen in den Vorlagen", () => {
  const ALLE = EL_CITY_VIEWS.flatMap((v) => [
    ...EL_CITY_FORMES[v].base.map((t) => [v, "base", t] as const),
    ...(EL_CITY_FORMES[v].anemos ?? []).map((t) => [v, "anemos", t] as const),
  ]);

  it("liest ueberhaupt Vorlagen", () => {
    // 22 seit 07.10.2026: faq, airhistory und climaterisk kamen dazu, nachdem die Apgrafi der
    // Routen gezeigt hat, dass drei ortsbezogene Ansichten KEINE Sprachschicht hatten — und die
    // «faq» hatte die Fuege sogar schon, in allen vier Maerkten leer.
    expect(EL_CITY_VIEWS.length).toBe(22);
    expect(ALLE.length).toBeGreaterThan(60);
  });

  it("setzt NIE eine Praeposition direkt vor den Ortsnamen", () => {
    // «στην πόλη Λάρισα» und «σε Πάτρα» sind beide Fluchtformen — die eine des Übersetzers, die
    // andere schlicht falsch. {sePoli}, {apoPoli} und {tisPoli} bringen den Kasus mit.
    const bad = ALLE.filter(([, , t]) => /\b(?:σε|σ[τ][ηοαι]ν?|από|για|με|προς|της|του|των)\s+\{(?:poli|OPoli|oPoli)\}/.test(t));
    expect(bad.map(([v, , t]) => `${v}: ${t.slice(0, 90)}`)).toEqual([]);
  });

  it("schreibt nirgends «στην πόλη» oder «για την πόλη» — das ist die Fluchtform", () => {
    const bad = ALLE.filter(([, , t]) => /(?:στην|για την|η) πόλη \{/.test(t));
    expect(bad.map(([v, , t]) => `${v}: ${t.slice(0, 90)}`)).toEqual([]);
  });

  it("benutzt {poli} nie als Subjekt — dafuer gibt es {OPoli} mit dem Artikel", () => {
    const bad = ALLE.filter(([, , t]) => /(?:^|\. )\{poli\}/.test(t));
    expect(bad.map(([v, , t]) => `${v}: ${t.slice(0, 90)}`)).toEqual([]);
  });

  it("stellt {michanismos} IMMER hinter eine Unterordnung", () => {
    // Die Proposition ist ein vollständiger Hauptsatz mit eigenem Subjekt. Direkt hinter ein
    // Nomen gestellt ergäbe sie zwei Subjekte in derselben Periode.
    const bad = ALLE.filter(([, , t]) => {
      for (const m of t.matchAll(/\{michanismos\}/g)) {
        const vor = t.slice(Math.max(0, m.index! - 36), m.index!);
        if (!/(?:όπου|στο οποίο|στην οποία|που)\s*$/.test(vor)) return true;
      }
      return false;
    });
    expect(bad.map(([v, , t]) => `${v}: …${t.slice(-110)}`)).toEqual([]);
  });

  it("setzt {anemos} nur in Apposition zwischen Gedankenstrichen", () => {
    const bad = ALLE.filter(([, , t]) => t.includes("{anemos}") && !t.includes("— {anemos} —"));
    expect(bad.map(([v, , t]) => `${v}: ${t.slice(0, 90)}`)).toEqual([]);
  });

  it("laesst hinter {anemos} nichts stehen, was mit ihm kongruieren wuerde", () => {
    // «τα μελτέμια» ist Plural, «ο Βαρδάρης» Singular. Ein Relativsatz oder ein Pronomen direkt
    // dahinter kongruiert mit einem Numerus, den die Vorlage nicht kennt.
    const bad = ALLE.filter(([, , t]) => /— \{anemos\} — (?:που|ο οποίος|τα οποία|αυτός|αυτά)\b/.test(t));
    expect(bad.map(([v, , t]) => `${v}: ${t.slice(0, 120)}`)).toEqual([]);
  });

  it("setzt {anemos} nur in den anemos-Pool, nie in den base-Pool", () => {
    const bad = ALLE.filter(([, pool, t]) => pool === "base" && t.includes("{anemos}"));
    expect(bad.map(([v]) => v)).toEqual([]);
  });

  it("traegt {plaisio} in JEDER Vorlage", () => {
    const bad = ALLE.filter(([, , t]) => !t.includes("{plaisio}"));
    expect(bad.map(([v, p]) => `${v}/${p}`)).toEqual([]);
  });

  it("setzt kein {klima} in einen Genitiv-Slot — es ist eine Nominativ-Gruppe", () => {
    const bad = ALLE.filter(([, , t]) => /(?:ενός|του|της|των)\s+\{klima\}/.test(t));
    expect(bad.map(([v, , t]) => `${v}: ${t.slice(0, 110)}`)).toEqual([]);
  });

  it("schreibt «κλίμα» nicht zweimal in derselben Periode", () => {
    const bad = ALLE.filter(([, , t]) => /κλίμα[τος]*\s+\{nomou\}[^.]{0,30}\{klima\}/.test(t));
    expect(bad.map(([v, , t]) => `${v}: ${t.slice(0, 110)}`)).toEqual([]);
  });

  it("stellt «γύρω» immer ein «από» nach, nie einen Genitiv", () => {
    const bad = ALLE.filter(([, , t]) => /γύρω\s+\{tisPoli\}/.test(t));
    expect(bad.map(([v, , t]) => `${v}: ${t.slice(0, 110)}`)).toEqual([]);
  });

  it("stellt keinem {OPoli} ein Possessiv nach, das mit ihm kongruieren muesste", () => {
    const bad = ALLE.filter(([, , t]) => /\{(?:OPoli|oPoli)\}[^.]{0,80}\b(?:της|του|τους)\b(?! νομού| παρελθόντος| έτους| ανέμου| κλίματος| κόλπου| ήλιου| σύννεφο)/.test(t));
    expect(bad.map(([v, , t]) => `${v}: ${t.slice(0, 130)}`)).toEqual([]);
  });

  it("faengt keine Vorlage mit einer klein ankommenden Fuge an", () => {
    const bad = ALLE.filter(([, , t]) => /^\{(?:oPoli|poli|sePoli|apoPoli|tisPoli|plaisio|klima|klimaEp|michanismos|thesi|nomou|anemos)\}/.test(t));
    expect(bad.map(([v, , t]) => `${v}: ${t.slice(0, 60)}`)).toEqual([]);
  });
});

describe("el-city-copy: der gerenderte Satz", () => {
  const RENDER = new Map<string, string>();
  for (const k of KLEIDIA) {
    for (const v of EL_CITY_VIEWS) {
      const t = elForma(v, k.slice(3), EL_POLEIS[k]!, `${k}|${v}`);
      if (t) RENDER.set(`${k}|${v}`, t);
    }
  }

  it("rendert jede Ansicht fuer jeden Ort", () => {
    expect(RENDER.size).toBe(KLEIDIA.length * EL_CITY_VIEWS.length);
  });

  it("laesst keine Fuge stehen und bleibt ein Absatz", () => {
    const bad = [...RENDER.entries()].filter(([, t]) => /\{\w+\}/.test(t) || t.includes("\n") || t.length < 120);
    expect(bad.slice(0, 5).map(([k, t]) => `${k}: ${t.slice(0, 100)}`)).toEqual([]);
  });

  it("schreibt griechische Typografie und kein ASCII-Anfuehrungszeichen", () => {
    const DQ = String.fromCharCode(34);
    // Das ASCII-Apostroph ist hier die HAUSFORM, nicht ein Fehler: «γι' αυτό» steht 68-mal in
    // den griechischen Strings dieses Verzeichnisses. Geprueft werden das Anfuehrungszeichen,
    // der doppelte Bindestrich und der Halbgeviertstrich — das Griechische setzt den langen.
    const bad = [...RENDER.entries()].filter(([, t]) => t.includes(DQ) || t.includes(" -- ") || /\s[-\u2013]\s/.test(t) || /[«»]/.test(t));
    expect(bad.slice(0, 5).map(([k, t]) => `${k}: ${t.slice(0, 120)}`)).toEqual([]);
  });

  it("schreibt nirgends «στην Θ…», «στη Π…» und die uebrigen Ny-Fehler", () => {
    // Derselbe Test wie oben, aber am FERTIGEN Satz: eine Vorlage könnte das «στη» selbst
    // getippt haben, statt es durch {sePoli} zu holen.
    const bad: string[] = [];
    for (const [k, t] of RENDER) {
      for (const m of t.matchAll(/\bστη(ν)? ([Α-ΩΆ-Ώ][α-ωά-ώ]*)/g)) {
        const hatNy = m[1] === "ν";
        if (hatNy !== sollNyBehalten(m[2]!)) bad.push(`${k}: «${m[0]}»`);
      }
    }
    expect(bad.slice(0, 10), `Auslaut-Ny im Satz:\n${bad.slice(0, 10).join("\n")}`).toEqual([]);
  });

  it("gibt keinen zwei Orten in derselben Ansicht denselben Satz", () => {
    for (const v of EL_CITY_VIEWS) {
      const saetze = new Map<string, string[]>();
      for (const k of KLEIDIA) {
        const t = RENDER.get(`${k}|${v}`)!;
        saetze.set(t, [...(saetze.get(t) ?? []), k]);
      }
      const doppelt = [...saetze.values()].filter((ks) => ks.length > 1);
      expect(doppelt, `${v}: ${JSON.stringify(doppelt.slice(0, 3))}`).toEqual([]);
    }
  });

  it("gibt demselben Ort auf zwei Ansichten nie denselben Satz", () => {
    const bad: string[] = [];
    for (const k of KLEIDIA) {
      const gesehen = new Map<string, string>();
      for (const v of EL_CITY_VIEWS) {
        const t = RENDER.get(`${k}|${v}`)!;
        if (gesehen.has(t)) bad.push(`${k}: ${v} == ${gesehen.get(t)}`);
        gesehen.set(t, v);
      }
    }
    expect(bad.slice(0, 5)).toEqual([]);
  });

  it("wechselt die Klimaproposition zwischen den Ansichten eines Orts", () => {
    // Mit nur einer Tabelle läse jemand, der vom Radar zur Pollenseite wechselt, dieselbe
    // 150-Zeichen-Periode zweimal.
    const bad: string[] = [];
    for (const k of KLEIDIA) {
      const f = EL_POLEIS[k]!;
      const eins = KLIMA_MICHANISMOS[f.klima];
      const zwei = KLIMA_MICHANISMOS_2[f.klima];
      const mitEins = EL_CITY_VIEWS.filter((v) => RENDER.get(`${k}|${v}`)!.includes(eins)).length;
      const mitZwei = EL_CITY_VIEWS.filter((v) => RENDER.get(`${k}|${v}`)!.includes(zwei)).length;
      if (mitEins === 0 || mitZwei === 0) bad.push(`${k}: ${mitEins}/${mitZwei}`);
    }
    expect(bad).toEqual([]);
  });

  it("nennt den NOMOS in jedem Absatz, weil das der Zweck der Schicht ist", () => {
    const bad = [...RENDER.entries()].filter(([k, t]) => !t.includes(EL_POLEIS[k.split("|")[0]!]!.nomos));
    expect(bad.slice(0, 5).map(([k]) => k)).toEqual([]);
  });

  it("nennt das plaisio in jedem Absatz — die strukturelle Zusage gegen Wiederholung", () => {
    const bad = [...RENDER.entries()].filter(([k, t]) => !t.includes(EL_POLEIS[k.split("|")[0]!]!.plaisio));
    expect(bad.slice(0, 5).map(([k]) => k)).toEqual([]);
  });

  it("nennt in jeder Nebenansicht das griechische Fachwort dieser Ansicht", () => {
    // Der eigentliche Gewinn der Kampagne: bisher trugen alle 18 Nebenansichten denselben
    // sonnengeometrischen Absatz, in dem keines dieser Wörter stand.
    const WORT: Partial<Record<string, RegExp>> = {
      nowcast: /ραντάρ|άμεση πρόγνωση|μπόρ/, pollen: /γύρη|γυρεόκοκκ|ελιά|κυπαρίσσ|αγρωστώδη/,
      air: /ποιότητα του αέρα|αιωρούμενα σωματίδια|όζον|αιθαλομίχλη|ρύπανση|σωματίδια/,
      uv: /υπεριώδ|έγκαυμα/, climate: /κλιματικά δεδομένα|μέσες|κλίμα/, history: /αρχείο|σειρά|ρεκόρ|παλιών|παρελθόντος/,
      longrange: /μακροπρόθεσμη|εβδομάδες|μηνιαίο/, besttime: /εποχή|μήνα|μήνας|ταξίδι/,
      heat: /καύσωνας|τροπική νύχτα|δυσφορίας|ζέστη/, fire: /πυρκαγιά|αντιπυρική|βλάστησ/,
      mountain: /υψόμετρο|χιον|βουνό|κοντινά υψώματα/, solar: /φωτοβολταϊκ|ηλιοφάνεια|πάνελ|νέφωση/,
      wind: /μποφόρ|ριπές|άνεμ|ανέμ/, farming: /παγετό|αγροτεμάχιο|χωράφι|γεωργικ/,
      soaring: /ανοδικά ρεύματα|ανεμοπορία|αναστροφή|πτήσης/, confidence: /αξιοπιστία|μοντέλ|πρόγνωση/,
      flood: /πλημμύρ|υδάτων|λεκάνες/, outdoor: /έξοδο|περπάτημα|τρέξιμο|ποδήλατο|έξω/,
      faq: /ερωτήσ|απαντ|περιμένει/, airhistory: /ΑΣ2,5|σωματιδίων|σωματίδια|Υγείας/,
      climaterisk: /κλιματικός κίνδυνος|καύσωνα|ξηρασίας|πλημμύρ|άκρα|εκτεθειμένος/,
    };
    const bad: string[] = [];
    for (const [v, re] of Object.entries(WORT)) {
      for (const k of KLEIDIA) {
        const t = RENDER.get(`${k}|${v}`)!;
        if (!re!.test(t)) bad.push(`${k}|${v}`);
      }
    }
    expect(bad.slice(0, 8)).toEqual([]);
  });
});

describe("el-city-copy: der Titel", () => {
  it("traegt «αύριο», nie «ωριαία», und den Horizont, den die Seite WIRKLICH holt", () => {
    // Die erste Fassung schrieb 14, weil die Messung sagt, dass der griechische Markt 14
    // schreibt. Das war falsch: forecast-server holt forecast_days=16, die Seite zeichnet
    // sechzehn Zeilen, und ihre eigene Abschnittszeile sagt «Πρόγνωση 16 ημερών» — in
    // DENSELBEN griechischen Worten, zwei Scrolls weiter unten. Ein Titel, der 14 verspricht,
    // ist dann keine Marktanpassung, sondern genau der Fehler, den
    // lib/seo/forecast-horizon.test.ts 2026 in 181 Strings gefunden hat. Der Messbefund bleibt
    // da, wo er traegt: «αύριο» ist der Nachfrageterm, die ZAHL ist keiner.
    const t = elCityTitle("Πάτρα", "el", topos("gr/patra"))!;
    expect(t).toContain("Καιρός");
    expect(t).toContain("αύριο");
    expect(t).toContain("16");
    expect(t).not.toContain("14");
    expect(t).not.toContain("ωριαία");
    // Die gemessene Suchform ist «καιρός <πόλη>», ohne Doppelpunkt dazwischen.
    expect(t.startsWith("Καιρός Πάτρα")).toBe(true);
  });

  it("bleibt auch beim laengsten Namen der Tabelle unter dem Deckel", () => {
    const laengste = [...KLEIDIA].map((k) => k.slice(3)).sort((a, b) => b.length - a.length)[0]!;
    const t = elCityTitle(laengste, "el", topos("gr/athens"))!;
    // Der Titel muss hinter «αύριο» eine Trennstelle haben, damit clampTitle den Horizont
    // abschneidet und nicht die nachfragestaerkste Zeitangabe.
    expect(t.indexOf("αύριο")).toBeLessThan(t.lastIndexOf("—") + 1 || t.length);
    expect(t.length).toBeLessThan(120);
  });
});

describe("el-city-copy: der Horizont ist EINE Zahl", () => {
  // Dieselbe Zusage wie in lib/seo/forecast-horizon.test.ts, hier auf die griechische Schicht
  // angewandt: was die Seite VERSPRICHT, muss das sein, was sie HOLT. Der forecast-server holt
  // forecast_days=16, und die Abschnittszeile der Seite sagt «Πρόγνωση 16 ημερών».
  //
  // Die erste Fassung dieser Schicht schrieb an DREI Stellen vierzehn — im Titel und in zwei
  // Vorlagen der Hauptansicht — weil die Marktmessung sagt, dass griechische Konkurrenten 14
  // schreiben. Der Titel faellt dem Waechter dort oben auf; die PROSA faellt niemandem auf, und
  // darum steht sie hier.
  const HORIZONT = 16;
  const ZAHLWORT = /δεκα(?:τέσσερ\w*|τεσσάρ\w*|πέντε|πενθήμερ\w*)/;

  it("nennt in keiner Vorlage und in keiner Antwort eine andere Tagzahl als die geholte", () => {
    const texte: string[] = [];
    for (const v of EL_CITY_VIEWS) {
      texte.push(...EL_CITY_FORMES[v].base, ...(EL_CITY_FORMES[v].anemos ?? []));
    }
    for (const k of KLEIDIA.slice(0, 40)) {
      texte.push(elCityTitle("Χ", "el", topos(k))!, ...elCityFaq("el", topos(k)).map((f) => `${f.q} ${f.a}`));
    }
    const falsch = texte.filter((t) => ZAHLWORT.test(t) || /\b1[0-5]\b\s*ημερ/.test(t));
    expect(falsch.map((t) => t.slice(0, 110)), "verspricht einen anderen Horizont").toEqual([]);
  });

  it("schreibt den Horizont im Titel als Ziffern, damit der Waechter ihn lesen kann", () => {
    expect(elCityTitle("Χ", "el", topos("gr/patra"))).toContain(`${HORIZONT} ημερών`);
  });
});

describe("el-city-copy: die Titel der Nebenansichten", () => {
  const p = topos("gr/patra");

  // Dasselbe Nebeneinander wie beim Pollentitel darunter: die Begriffsbehauptung steht an der
  // Vorlage, die Auslieferung am Ergebnis. Gemessen am 09.10.2026 ueber alle 253 Zeilen:
  //
  //     Ποιότητα αέρα {sePoli} — αιθαλομίχλη, σωματίδια και όζον
  //     Ποιότητα αέρα 100 % · αιθαλομίχλη 99 % · σωματίδια 31 % · όζον 0 %
  //
  // «αιθαλομίχλη» ist das Wort, um dessentwillen dieser Titel existiert, und es ueberlebt bei
  // 251 von 253 Zeilen. «όζον» steht an dritter Stelle und wird vom Deckel immer erreicht; es
  // bleibt in der Vorlage, weil sein Wegfallen MESSBAR nichts bringt — «σωματίδια» kommt mit
  // und ohne auf dieselben 31 Prozent, und das Ozon steht auf der Seite. Das ist der
  // Unterschied zur niederlaendischen Luftansicht, wo das Streichen eines 0-Prozent-Wortes
  // «ozon» von 0 auf 61 Prozent gehoben hat.
  it("ersetzt AQI, den englischen Dezimalpunkt und das Pollenwort", () => {
    expect(EL_OPSIS_TITLOI.air).toContain("αιθαλομίχλη");
    expect(EL_OPSIS_TITLOI.air.indexOf("αιθαλομίχλη"))
      .toBeLessThan(EL_OPSIS_TITLOI.air.indexOf("σωματίδια"));
    const t = elViewTitle("air", "Πάτρα", "el", p)!;
    expect(t).not.toContain("AQI");
    expect(t).not.toContain("PM2.5");
    expect(t).not.toContain("PM10");
    expect(t).not.toContain("γύρη");
    expect(t).toContain("αιθαλομίχλη");
    expect(t).toContain("Ποιότητα αέρα");
  });

  // ── VORLAGE UND AUSLIEFERUNG SIND HIER ZWEI DINGE, SEIT 09.10.2026 ──────────────────────
  //
  // Die Artenliste ist eine FAKTENBEHAUPTUNG — σημύδα und αμβροσία beherrschen kein
  // griechisches Pollenbulletin —, und die gehoert in die Vorlage geprueft. Was die Seite
  // davon AUSLIEFERT, ist eine zweite Frage, und bis zum 09.10. hat dieser Test sie
  // verwechselt: er las das Ergebnis und erwartete darin alle drei Arten. Das ging gut, solange
  // `elViewTitle` ungekappt zurueckgab; seit der Deckel drinsitzt, sind die drei Arten bei
  // «στην Πάτρα» 65 Einheiten gegen 49.
  //
  // Gemessen am 09.10.2026 ueber alle 253 Zeilen, Budget 49:
  //
  //     Γύρη {sePoli} σήμερα και αύριο — ελιά, κυπαρίσσι και αγρωστώδη
  //     Γύρη 100 % · σήμερα 100 % · αύριο 100 % · ελιά 99 % · κυπαρίσσι 18 % · αγρωστώδη 0 %
  //
  // Die Vorlage bleibt trotzdem, wie der Muttersprachler sie gemessen hat, und zwar aus einem
  // gemessenen Grund: das NACHFRAGESTAERKSTE Wort der griechischen Wettersuche ist «αύριο»,
  // und es steht im KOPF, wo der Deckel es nicht erreicht — zusammen mit «σήμερα» und dem
  // Seitenwort. Die Alternativen kosten mehr, als sie bringen (ebenfalls gemessen):
  //
  //     «Γύρη {sePoli} αύριο — …»            κυπαρίσσι 99 %, aber σήμερα 0 %
  //     «Γύρη {sePoli} σήμερα — …»           κυπαρίσσι 98 %, aber αύριο 0 %
  //     «… — ελιά και κυπαρίσσι»             κυπαρίσσι 0 % — zwei Glieder mit «και» sind
  //                                          alles-oder-nichts, der Deckel findet keine Liste
  //
  // Die dreigliedrige Liste mit Komma ist also nicht nur korrektes Griechisch, sie ist auch die
  // Fassung, die κυπαρίσσι ueberhaupt eine Chance laesst. Alle drei Arten stehen im KOERPER der
  // Seite, der kein 49er-Budget hat. Wer die Reihenfolge der Arten aendert, aendert damit, welche
  // ueberlebt — darum stehen die Prozente hier und nicht nur im Quelltext.
  it("nennt im Pollentitel die Arten, die in GRIECHENLAND wirklich fliegen", () => {
    // Die Faktenbehauptung: an der VORLAGE, wo sie getroffen wird.
    expect(EL_OPSIS_TITLOI.pollen).not.toContain("σημύδα");
    expect(EL_OPSIS_TITLOI.pollen).not.toContain("αμβροσία");
    expect(EL_OPSIS_TITLOI.pollen).toContain("ελιά");
    expect(EL_OPSIS_TITLOI.pollen).toContain("κυπαρίσσι");
    expect(EL_OPSIS_TITLOI.pollen).toContain("αγρωστώδη");

    // Und das, was die Seite wirklich ausliefert: der Horizont im Kopf, die erste Art dahinter.
    const t = elViewTitle("pollen", "Πάτρα", "el", p)!;
    expect(t).not.toContain("σημύδα");
    expect(t).not.toContain("αμβροσία");
    expect(t).toContain("αύριο");
    expect(t).toContain("σήμερα");
    expect(t).toContain("ελιά");
    // «ελιά» war die Art, die IN den Daten dieser Seite stand und NICHT in ihrem Titel — sie
    // muss vor den beiden anderen stehen, sonst ueberlebt sie den Deckel nicht.
    expect(EL_OPSIS_TITLOI.pollen.indexOf("ελιά")).toBeLessThan(EL_OPSIS_TITLOI.pollen.indexOf("κυπαρίσσι"));
  });

  it("deklinert den Ortsnamen im Titel, statt ihn nackt zu lassen", () => {
    expect(elViewTitle("air", "Πάτρα", "el", topos("gr/patra"))).toContain("στην Πάτρα");
    expect(elViewTitle("air", "Θεσσαλονίκη", "el", topos("gr/thessaloniki"))).toContain("στη Θεσσαλονίκη");
    expect(elViewTitle("air", "Πειραιάς", "el", topos("gr/piraeus"))).toContain("στον Πειραιά");
    expect(elViewTitle("air", "Χανιά", "el", topos("gr/chania"))).toContain("στα Χανιά");
    expect(elViewTitle("air", "Σέρρες", "el", topos("gr/serres"))).toContain("στις Σέρρες");
  });

  it("gibt ohne Fiche nichts zurueck, statt den Namen undekliniert zu setzen", () => {
    expect(elViewTitle("air", "Χ", "el", { name: "nirgendwo", slug: "nirgendwo", countryCode: "GR" })).toBeUndefined();
  });

  // ── DIESER WAECHTER PRUEFT DAS AUSGELIEFERTE ERGEBNIS GEGEN DEN ECHTEN DECKEL ────────────
  //
  // Die erste Fassung verglich die LAENGE mit 130 — eine Schwelle, die nichts prueft: das
  // Rumpfbudget ist 49 Einheiten, und 130 trifft keine der beiden Vorlagen. Bis zum 09.10.2026
  // ging dieser Zweig ausserdem durch GAR KEINEN Deckel: die Route schreibt
  // `elViewTitle(…) ?? ps(…)`, und nur `ps()` geht durch `maybeClampTitle`. Der Kommentar an
  // der Funktion behauptete das Gegenteil, deshalb fiel es nicht auf.
  //
  // DIE GRIECHISCHE FALLE IST `keep`, und sie ist die Zusage (b): der Titel enthaelt NICHT die
  // Nominativform, sondern die Akkusativform, die `seOnoma` einsetzt — «στον Πειραιά», nicht
  // «στον Πειραιάς». Ein `keep` mit dem `label` steht also gar nicht in der Zeichenkette,
  // `clampTitle` verwirft es (title-clamp.ts, `keepArg && s.includes(keepArg)`) und schneidet
  // OHNE Namensschutz. Gemessen am 09.10.2026 ueber alle 253 Zeilen, Etiketten aus dem
  // Ortsspeicher: bei 62 Orten fehlt der Nominativ im Titel, also bei 124 der 506 Titel beider
  // Ansichten. (NICHT 64, wie hier zuerst stand: so viele Karten FUEHREN ein `ait`, aber bei
  // `gr/malia` und `gr/spetses` ist es mit dem Nominativ identisch. Die Zahl der ait-Felder ist
  // nicht die Zahl der veraenderten Namen — nachgezaehlt statt uebernommen.)
  //
  // Vier Zusagen, alle vier Nullen, plus eine Ratsche auf den ganz wegfallenden Schwanz. Die
  // Zahlen sind die Messung vom 09.10.2026 und duerfen fallen, nie steigen.
  it("haelt bei JEDER der 253 Zeilen Budget, Ortsform und Kopfwort", () => {
    expect(Object.keys(EL_OPSIS_TITLOI)).toEqual(["air", "pollen"]);
    const KOPFWORT = { air: "Ποιότητα αέρα", pollen: "Γύρη" } as const;
    /**
     * Wie oft der Schwanz ganz wegfaellt. Darf sinken, nicht steigen.
     *
     * 09.10.2026 ZWEITE MESSUNG, nach dem Ortsprosdiorismos (air 2 -> 3, pollen 3 -> 4). Die
     * Zahlen stehen hoeher als vorher, und das ist genau der Punkt, an dem ein Hochsetzen von
     * einem Abschwaechen nicht zu unterscheiden waere — darum stehen hier die NAMEN und nicht
     * nur die Zahlen. Dazugekommen ist in BEIDEN Ansichten genau eine Zeile, dieselbe:
     *
     *     air      gr/agioi-anargyroi (37) · gr/agios-ioannis-rentis (36) · gr/thessaly/nea-ionia (37)
     *     pollen   die drei oben (45/44/45) · gr/limin-mesoyaias (43)
     *
     * `gr/thessaly/nea-ionia` traegt seit heute «Μαγνησίας» im Namen, weil sie sonst mit der
     * attischen Néa Ionía denselben <title> ausliefert (s. der Waechter der fuenften Null). Der
     * Zusatz macht den Kopf 37 bzw. 45 Einheiten breit, und der Schwanz passt dann nicht mehr
     * dahinter. BEZAHLT WIRD NICHTS: genau diese beiden Seiten stehen auf `noindex` — die
     * Luft- und Pollenansicht eines SKEPASMENOS Zwillings ist nach cityDataRobotsLang
     * ausgeschlossen, und der Schwanz einer nicht indexierbaren Seite ist kein Verlust. Was
     * bezahlt haette, waere die attische Zeile gewesen: die indexiert, und sie bleibt nackt.
     */
    const CHORIS_OURA = { air: 3, pollen: 4 } as const;
    /** Alle 253 Zeilen loesen ueber den Ortsspeicher nach Griechisch auf — s. onomaApoSpeicher. */
    const onomaApo = onomaApoSpeicher;

    const panoApoBudget: string[] = [];
    const chorisOnoma: string[] = [];
    const chorisKefali: string[] = [];
    const kakoKeep: string[] = [];
    let latinika = 0;
    for (const v of ["air", "pollen"] as const) {
      let chorisOura = 0;
      for (const k of KLEIDIA) {
        const onoma = onomaApo(k);
        if (v === "air" && !/[Ͱ-Ͽ]/.test(onoma)) latinika++;
        const t = elViewTitle(v, onoma, "el", topos(k))!;
        expect(t, `${v}/${k}: keine Vorlage`).toBeTruthy();
        // Die Form, die WIRKLICH im Titel steht — Akkusativ, wo die Karte eine fuehrt.
        const morfi = EL_POLEIS[k]!.ait ?? onoma;
        if (titleWidth(t) > TITLE_BODY_BUDGET) panoApoBudget.push(`${v}/${k}: ${titleWidth(t)} — ${t}`);
        if (!t.includes(morfi)) chorisOnoma.push(`${v}/${k}: ${morfi} fehlt in „${t}"`);
        if (!t.includes(KOPFWORT[v])) chorisKefali.push(`${v}/${k}: „${t}"`);
        // ZUSAGE (d): `elKeep` am AUSGELIEFERTEN Titel muss genau die Form liefern, die darin
        // steht — sonst verwirft `clampTitle` den Schutz (`keepArg && s.includes(keepArg)`) und
        // schneidet ohne ihn. Die Erwartung ist aus der TABELLE nachgerechnet, nicht von
        // `seOnoma` geholt: ein Waechter, der die zu pruefende Funktion zum Rechnen benutzt,
        // prueft nichts.
        const keep = elKeep(t, onoma, EL_POLEIS[k]!);
        if (keep !== morfi || !t.includes(keep)) kakoKeep.push(`${v}/${k}: elKeep gab „${keep}", erwartet „${morfi}" in „${t}"`);
        if (!t.includes(" — ")) chorisOura++;
      }
      expect(
        chorisOura,
        `${v}: der Schwanz fällt bei ${chorisOura} von ${KLEIDIA.length} Zeilen ganz weg (gemessen waren ${CHORIS_OURA[v]})`,
      ).toBeLessThanOrEqual(CHORIS_OURA[v]);
    }
    expect(KLEIDIA.length, "die Sonde sah keine Zeilen").toBeGreaterThan(200);
    // Eine Sonde, die lateinische Namen einsetzt, misst die falschen Breiten — griechische
    // Buchstaben sind einfachbreit, aber die Namen sind kuerzer als ihre Exonyme.
    expect(latinika, `${latinika} Namen loesen nicht nach Griechisch auf`).toBe(0);
    expect(panoApoBudget.slice(0, 8).join("\n"), `${panoApoBudget.length} Titel ueber dem Budget`).toBe("");
    expect(chorisOnoma.slice(0, 8).join("\n"), `${chorisOnoma.length} Titel ohne Ortsform`).toBe("");
    expect(chorisKefali.slice(0, 8).join("\n"), `${chorisKefali.length} Titel ohne Kopfwort`).toBe("");
    expect(kakoKeep.slice(0, 8).join("\n"), `${kakoKeep.length} Titel mit einem keep, das clampTitle verwerfen wuerde`).toBe("");
  });

  // ── DIE FLEKTIERTEN ORTE, NAMENTLICH ────────────────────────────────────────────────────────
  //
  // Der Test darueber zaehlt, und eine Zaehlung kann grün bleiben, waehrend der Fall selbst
  // verschwindet: nimmt jemand das `ait` aus allen Karten, ist «ohne Ortsform» weiter null —
  // der Titel traegt dann eben die undeklinierte Form, und das ist genau der Fehler, um
  // dessentwillen diese ganze Schicht existiert («στην πόλη Λάρισα»). Darum stehen hier die
  // Namen ausgeschrieben: vierzehn von 62, ueber alle sechs Geschlechter und alle drei
  // Veraenderungsarten, und die Gesamtzahl als Gleichheit.
  //
  // Die drei Arten, die der Akkusativ dem Namen antut (gemessen 09.10.2026):
  //   -ος/-ας -> -ο/-α   Πειραιάς->Πειραιά, Κορυδαλλός->Κορυδαλλό, Ρόδος->Ρόδο, Κως->Κω
  //   mehrgliedrig       Άγιος Δημήτριος->Άγιο Δημήτριο, Λιμήν Μεσογαίας->Λιμένα Μεσογαίας
  //   Plural             Άγιοι Ανάργυροι->Αγίους Αναργύρους, Δελφοί->Δελφούς
  it("nagelt die Orte fest, deren Name sich im Titel VERAENDERT", () => {
    /** Ort -> [Nominativ, die Form, die wirklich im Titel steht]. Ausgeschrieben, damit der Fall
     *  nicht wieder unsichtbar wird. */
    const FLEKTIERT: Record<string, [string, string]> = {
      "gr/piraeus": ["Πειραιάς", "Πειραιά"],
      "gr/agios-dimitrios": ["Άγιος Δημήτριος", "Άγιο Δημήτριο"],
      "gr/korydallos": ["Κορυδαλλός", "Κορυδαλλό"],
      "gr/agioi-anargyroi": ["Άγιοι Ανάργυροι", "Αγίους Αναργύρους"],
      "gr/delfoi": ["Δελφοί", "Δελφούς"],
      "gr/limin-mesoyaias": ["Λιμήν Μεσογαίας", "Λιμένα Μεσογαίας"],
      "gr/rodos": ["Ρόδος", "Ρόδο"],
      "gr/kos": ["Κως", "Κω"],
      "gr/volos": ["Βόλος", "Βόλο"],
      "gr/zakynthos": ["Ζάκυνθος", "Ζάκυνθο"],
      "gr/korinthos": ["Κόρινθος", "Κόρινθο"],
      "gr/mykonos": ["Μύκονος", "Μύκονο"],
      "gr/chios": ["Χίος", "Χίο"],
      "gr/agios-ioannis-rentis": ["Άγιος Ιωάννης Ρέντης", "Άγιο Ιωάννη Ρέντη"],
    };
    for (const [k, [nom, akk]] of Object.entries(FLEKTIERT)) {
      const f = EL_POLEIS[k];
      expect(f, `${k} steht nicht mehr in der Tabelle`).toBeDefined();
      expect(f!.ait, `${k}: die Karte fuehrt nicht mehr „${akk}"`).toBe(akk);
      for (const v of ["air", "pollen"] as const) {
        const t = elViewTitle(v, nom, "el", topos(k))!;
        // Der Nominativ steht NICHT im Titel — das ist der ganze Grund fuer `elKeep` ...
        expect(t, `${v}/${k}: der Nominativ „${nom}" steht doch im Titel „${t}"`).not.toContain(nom);
        // ... und die eingesetzte Form schon, samt Artikel und Praeposition.
        expect(t, `${v}/${k}: „${akk}" fehlt in „${t}"`).toContain(akk);
        expect(t).toContain(seOnoma(nom, f!));
        // Und genau sie ist es, die `elKeep` dem Deckel gibt — nicht das Etikett des Aufrufers.
        expect(elKeep(t, nom, f!), `${v}/${k}: elKeep gab das Etikett statt der Akkusativform`).toBe(akk);
      }
    }
    // Und die Gesamtzahl als GLEICHHEIT: 62 am 09.10.2026. Faellt sie, hat jemand einer Karte das
    // `ait` genommen und ihr Titel sagt jetzt «στην Ρόδος»; steigt sie, ist eine Karte dazu
    // gekommen und gehoert geprueft (die Liste oben ist eine Stichprobe, keine Obergrenze).
    const flektiert = KLEIDIA.filter((k) => {
      const onoma = onomaApoSpeicher(k);
      return !seOnoma(onoma, EL_POLEIS[k]!).includes(onoma);
    });
    expect(flektiert.length, `${flektiert.length} statt 62 veraenderte Ortsformen`).toBe(62);
    for (const k of Object.keys(FLEKTIERT)) {
      expect(flektiert, `${k} gilt nicht mehr als veraendert`).toContain(k);
    }
    // ZWEI KARTEN FUEHREN EIN `ait`, DAS NICHTS TUT: bei ihnen ist der Akkusativ mit dem
    // Nominativ identisch. Das ist nicht falsch, nur wirkungslos — und es ist der Grund, warum
    // «64 Karten mit ait» nicht «64 veraenderte Namen» heisst.
    const aitOhneWirkung = KLEIDIA.filter((k) => {
      const f = EL_POLEIS[k]!;
      return f.ait && f.ait === onomaApoSpeicher(k);
    });
    expect(aitOhneWirkung).toEqual(["gr/malia", "gr/spetses"]);
  });

  // ── UND EIN WAECHTER, DER DIE QUELLE LIEST, WEIL KEIN VERHALTEN DIESEN RUECKFALL ZEIGT ──────
  //
  // Gemessen am 09.10.2026: mit `elKeep` ist die Ausgabe ueber alle 506 Titel ZEICHENGLEICH mit
  // der Fassung davor — und zeichengleich auch mit der Fassung, die GAR KEIN `keep` uebergab.
  // Abgeschaltet war die VERSICHERUNG, nicht das Dach: beide Koepfe passen fuer die breiteste
  // Einsetzung der Tabelle («στους Αγίους Αναργύρους», 23 Einheiten → Kopf 37 bzw. 45 gegen 49),
  // also fiel die Kappung immer am ersten Trennzeichen und der Name blieb per Konstruktion drin.
  //
  // Daraus folgt beides: der Fix ist heute wirkungslos — und kein Verhaltenstest kann seine
  // Ruecknahme bemerken. Wer `elKeep` entfernt, bekommt 506 identische Titel und gruene Tests.
  // Gebraucht wird der Schutz an dem Tag, an dem ein Vorlagenkopf laenger wird oder eine Vorlage
  // das Leitwort VOR den Namen setzt — dann verlieren genau diese 62 Orte ihren Namen, lautlos
  // und alle gleichzeitig, und zwei Orte mit demselben Nomos teilen denselben <title>.
  //
  // Die Gegenprobe ist gefahren: `elKeep(titlos, label, f)` zurueck auf `f.ait ?? label` und
  // dann auf `label` gesetzt — alle Verhaltenstests dieser Datei bleiben gruen, nur dieser hier
  // wird rot.
  //
  // GELESEN WIRD DAS ARGUMENT, NICHT DIE ZEILE, und die Klammern werden GEZAEHLT. Die
  // franzoesische Schwesterarbeit hatte hier erst `/clampTitle\([^)]*,\s*label\)/` stehen, und
  // das lief auf dem FERTIGEN Code rot: `[^)]*` laeuft ueber die erste schliessende Klammer
  // hinaus und findet sein `, label)` im inneren `frKeep(titre, label)`.
  it("gibt in JEDEM clampTitle-Aufruf ein elKeep mit — Quelle gelesen, nicht Verhalten", () => {
    const src = readFileSync(join(process.cwd(), "src", "lib", "seo", "el-city-copy.ts"), "utf8");
    const start = src.indexOf("export function elViewTitle(");
    expect(start, "elViewTitle nicht mehr gefunden — umbenannt?").toBeGreaterThan(-1);
    const ende = src.indexOf("\n}", start);
    const rumpf = src.slice(start, ende === -1 ? undefined : ende + 2);
    // KOMMENTARE WEG, BEVOR GEPRUEFT WIRD. Im Rumpf steht «elKeep» auch in der Erklaerung, und
    // ein Waechter, der nur die Zeichenkette sucht, waere durch den KOMMENTAR gruen — dieselbe
    // Blindstelle, die dieses Projekt schon einmal bezahlt hat.
    const code = rumpf.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[ \t]*\/\/.*$/gm, "");
    expect(code, "der Rumpf erklaert elKeep nur noch im Kommentar").toContain("elKeep(");

    /** Jeder `fn(`-Aufruf mit balancierten Klammern — nicht `[^)]*`. */
    const aufrufe = (s: string, fn: string): string[] => {
      const out: string[] = [];
      const nadel = `${fn}(`;
      for (let i = s.indexOf(nadel); i !== -1; i = s.indexOf(nadel, i + 1)) {
        let tiefe = 0;
        let j = i + nadel.length - 1;
        for (; j < s.length; j++) {
          if (s[j] === "(") tiefe++;
          else if (s[j] === ")" && --tiefe === 0) break;
        }
        out.push(s.slice(i, j + 1));
      }
      return out;
    };
    const rufe = aufrufe(code, "clampTitle");
    expect(rufe.length, "elViewTitle ruft clampTitle nicht mehr auf").toBe(1);
    for (const r of rufe) {
      expect(r, `clampTitle ohne elKeep: ${r}`).toContain("elKeep(");
      // Und das Etikett des Aufrufers darf NICHT direkt das dritte Argument sein: genau das war
      // der Defekt. Es steht nur noch INNERHALB von elKeep(…).
      const ohneElKeep = r.split("elKeep(").map((t, i) => (i === 0 ? t : t.slice(t.indexOf(")") + 1))).join("");
      expect(ohneElKeep, `clampTitle bekommt „label" noch direkt als keep: ${r}`).not.toMatch(/,\s*label\s*\)/);
    }
    // Die Gegenprobe zur Klammerzaehlung selbst: ein nachgebauter Aufruf, der GENAU die
    // franzoesische Falle enthaelt, darf nicht als in Ordnung durchgehen.
    const falle = 'clampTitle(t, undefined, label)';
    expect(aufrufe(falle, "clampTitle")[0]).toBe(falle);
    expect(aufrufe(falle, "clampTitle")[0]).not.toContain("elKeep(");
  });

  // ── UND `elCityTitle`, GEPRUEFT STATT ANGENOMMEN ─────────────────────────────────────────────
  //
  // Dieselbe Frage am Haupttitel der Wetterseite, und dort ist die Antwort eine andere: er setzt
  // die ONOMASTIKE ein und kliniert gar nichts, also steht das Etikett immer wortwoertlich drin
  // und es gibt keine veraenderte Form, die verloren gehen koennte. Sein Deckel sitzt beim
  // Aufrufer (`clampTitle(… ?? elTitle ?? …)` in der Wetterroute, ZWEIMAL — kuratierter Zweig und
  // Geokodierer-Rueckfall), und zwar ohne `keep`.
  //
  // Gemessen am 09.10.2026 ueber alle 253 Zeilen: 237 Titel sind VOR der Kappung ueber dem
  // Budget, nach der Kappung sind es null — und null verlieren ihren Namen. Der Grund ist die
  // WORTSTELLUNG: der Name steht als zweites Wort («Καιρός <Πόλη> …»), die Tomé faellt am « — »
  // weit dahinter. Wer den Namen hinter die Gedankenstriche setzt, braucht hier ein `keep`.
  it("laesst elCityTitle das Etikett wortwoertlich tragen, und die Route kappt es", () => {
    let vorDerKappung = 0;
    const ohneNamen: string[] = [];
    const ueberNachKappung: string[] = [];
    for (const k of KLEIDIA) {
      const onoma = onomaApoSpeicher(k);
      const roh = elCityTitle(onoma, "el", topos(k))!;
      expect(roh, `${k}: kein Titel`).toBeTruthy();
      // Keine Flexion: das Etikett steht unveraendert drin, auch bei den 62 flektierten Orten.
      expect(roh, `${k}: „${onoma}" fehlt in „${roh}"`).toContain(onoma);
      if (titleWidth(roh) > TITLE_BODY_BUDGET) vorDerKappung++;
      const t = clampTitle(roh); // genau wie die Route: ohne keep
      if (!t.includes(onoma)) ohneNamen.push(`${k}: „${t}"`);
      if (titleWidth(t) > TITLE_BODY_BUDGET) ueberNachKappung.push(`${k}: ${titleWidth(t)} — „${t}"`);
    }
    expect(ohneNamen.slice(0, 6).join("\n"), `${ohneNamen.length} Titel verlieren ihren Namen`).toBe("");
    expect(ueberNachKappung.slice(0, 6).join("\n"), `${ueberNachKappung.length} Titel ueber Budget`).toBe("");
    // Die Ratsche auf die Messung: so viele brauchen die Kappung des Aufrufers wirklich. Steigt
    // die Zahl nicht auf 253, ist das kein Fehler — sinkt sie auf 0, kappt niemand mehr etwas,
    // und dann ist der Deckel der Route verschwunden.
    expect(vorDerKappung, `${vorDerKappung} statt 237 Titel brauchen den Deckel des Aufrufers`)
      .toBeGreaterThanOrEqual(200);
    // Und der Deckel des Aufrufers steht wirklich da — beide Male.
    const route = readFileSync(join(process.cwd(), "src", "app", "(intl)", "[lang]", "weather", "[...slug]", "page.tsx"), "utf8");
    const anweisungen = route.match(/const title = [\s\S]*?;\r?\n/g) ?? [];
    const mitEl = anweisungen.filter((a) => a.includes("elCityTitle(") || a.includes("elTitle") || a.includes("elFbTitle"));
    expect(mitEl.length, "kein Block «const title = …» mit dem griechischen Titel").toBe(2);
    for (const a of mitEl) expect(a, `griechischer Titel in einer Kette ohne clampTitle: ${a.slice(0, 90)}…`).toContain("clampTitle(");
  });

  // ── DIE FUENFTE NULL: KEIN <title> UND KEINE BESCHREIBUNG ZWEIMAL ───────────────────────────
  //
  // Die vier Nullen darueber pruefen jeden Titel GEGEN SICH SELBST — Budget, Ortsform, Kopfwort,
  // keep. Ein Titel kann alle vier halten und trotzdem wertlos sein, naemlich wenn ein ZWEITER
  // Ort denselben ausliefert: dann teilen sich zwei Seiten eine Anfrage, und Google waehlt eine
  // davon. Das ist eine Zusage, die nur die GANZE Tabelle zeigen kann, und keiner der
  // bestehenden Waechter sah sie.
  //
  // GEMESSEN AM 09.10.2026, vor dem Fix, mit den echten Funktionen ueber alle 253 Zeilen und den
  // Etiketten des Ortsspeichers (am SLUG ist die Omonymie unsichtbar — «irakleio» und
  // «irakleion» sind zwei Slugs, und erst `localizedCity` macht aus beiden «Ηράκλειο»):
  // 1.265 Zeichenketten, ZEHN Kollisionsgruppen — zwei Ortspaare auf allen drei Titelarten UND
  // in beiden Beschreibungen. Es sind genau zwei Paare, und sie sind nicht geraten, sondern die
  // Menge der doppelten ETIKETTEN:
  //
  //     «Ηράκλειο»    gr/irakleio  49.642 (Αττικής)  +  gr/irakleion 137.154 (Κρήτης)
  //     «Νέα Ιωνία»   gr/nea-ionia 67.134 (Αττικής)  +  gr/thessaly/nea-ionia 31.884 (Μαγνησίας)
  //
  // DIE SLUG-HERLEITUNG DER FRANZOESISCHEN SCHWESTERSCHICHT FINDET HIER NUR DIE HAELFTE, und das
  // ist der Grund, warum dieser Waechter die ausgelieferten Zeichenketten zaehlt und keine Liste
  // fuehrt: `nea-ionia` teilen sich zwei Schluessel, `irakleio`/`irakleion` NICHT — dort tragen
  // zwei verschiedene lateinische Slugs denselben griechischen Namen. Wer in FR_HOMONYMES-Manier
  // ueber die Slugs gegangen waere, haette das teurere der beiden Paare nie gesehen.
  //
  // KEIN QUELLEN-WAECHTER NOETIG, anders als beim `keep` der v1.40.53: dort war die Ausgabe
  // zeichengleich und nur die Quelle konnte den Rueckfall zeigen. Hier AENDERT sich die Ausgabe,
  // also sieht ihn das Verhalten — nimmt jemand den `prosdiorismos` aus einer der zwei Karten,
  // wird diese Zaehlung rot.
  it("gibt KEINEM Paar der Tabelle denselben Titel oder dieselbe Beschreibung", () => {
    /** Die fuenf Zeichenketten, die diese Schicht PRO ORT ausliefert. */
    const ARTEN = {
      city: (o: string, k: string) => elCityTitle(o, "el", topos(k)),
      air: (o: string, k: string) => elViewTitle("air", o, "el", topos(k)),
      pollen: (o: string, k: string) => elViewTitle("pollen", o, "el", topos(k)),
      dAir: (o: string, k: string) => elViewDesc("air", o, "el", topos(k)),
      dPollen: (o: string, k: string) => elViewDesc("pollen", o, "el", topos(k)),
    } as const;

    let gezaehlt = 0;
    const kollisionen: string[] = [];
    for (const [art, bau] of Object.entries(ARTEN)) {
      const proText = new Map<string, string[]>();
      for (const k of KLEIDIA) {
        const s = bau(onomaApoSpeicher(k), k);
        expect(s, `${art}/${k}: keine Zeichenkette`).toBeTruthy();
        gezaehlt++;
        const gesehen = proText.get(s!) ?? [];
        gesehen.push(k);
        proText.set(s!, gesehen);
      }
      for (const [s, ks] of proText) {
        if (ks.length > 1) kollisionen.push(`${art}: ${ks.join(" + ")} -> «${s}»`);
      }
      // Pro Art so viele verschiedene Zeichenketten wie Zeilen — die Gleichheit ist die Zusage.
      expect(proText.size, `${art}: ${proText.size} verschiedene auf ${KLEIDIA.length} Zeilen`).toBe(KLEIDIA.length);
    }
    expect(kollisionen.slice(0, 10).join("\n"), `${kollisionen.length} geteilte Zeichenketten`).toBe("");
    // Und die Sonde hat wirklich alles gesehen: 253 x 5.
    expect(gezaehlt, "die Sonde hat nicht alle fuenf Arten ueber alle Zeilen gefahren").toBe(KLEIDIA.length * 5);
  });

  // ── DIE ZWEI PAARE, NAMENTLICH ──────────────────────────────────────────────────────────────
  //
  // Die Zaehlung darueber bleibt gruen, wenn der Fall selbst verschwindet: nimmt jemand eine der
  // beiden Zeilen aus der Tabelle, gibt es kein Paar mehr und keine Kollision. Hier steht also
  // ausgeschrieben, WAS die beiden Seiten unterscheidet — und die Richtung, in die sich der
  // Zusatz lehnt, weil sie die SEO-Entscheidung ist und nicht Symmetrie.
  //
  // DAS GYMNO ONOMA BLEIBT BEI DER NACHFRAGE: «Ηράκλειο» sucht man fuer die Hauptstadt Kretas
  // (137.154, vierte Stadt des Landes; in der Wikipedia ist das Lemma «Ηράκλειο» die kretische
  // Stadt und der attische Vorort lebt unter «Ηράκλειο Αττικής»), «Νέα Ιωνία» fuer die attische
  // (das generated/ambiguous-slugs gibt ihr den blossen Slug, 67.134 gegen 31.884). Qualifiziert
  // wird die ANDERE Seite — und, gemessen, ist das dieselbe Seite, die auf den Nebenansichten
  // ohnehin auf noindex steht. Die beiden Antworten fallen zusammen, also kostet der Zusatz
  // nichts:
  //
  //     gr/irakleio             49.642   /weather INDEX   air+pollen noindex (< 50.000)
  //     gr/irakleion           137.154   /weather INDEX   air+pollen INDEX
  //     gr/nea-ionia            67.134   /weather INDEX   air+pollen INDEX
  //     gr/thessaly/nea-ionia   31.884   /weather INDEX   air+pollen noindex (verdeckt)
  //
  // Auf der HAUPTSEITE sind alle vier indexierbar — dort kostete das geteilte <title> wirklich
  // die halbe Nachfrage, und dort ist der Zusatz gratis, weil der Horizont-Schwanz schon vor ihm
  // wegfiel (53 bzw. 54 Einheiten gegen 49).
  it("nagelt die zwei Homonym-Paare fest: gleiches Etikett, verschiedene Titel", () => {
    /** [qualifizierter Schluessel, Zusatz, nackter Schluessel] — das Etikett ist bei beiden gleich. */
    const PAARE: Array<[string, string, string]> = [
      ["gr/irakleio", "Αττικής", "gr/irakleion"],
      ["gr/thessaly/nea-ionia", "Μαγνησίας", "gr/nea-ionia"],
    ];
    for (const [qual, zusatz, nackt] of PAARE) {
      const fq = EL_POLEIS[qual];
      const fn = EL_POLEIS[nackt];
      expect(fq, `${qual} steht nicht mehr in der Tabelle`).toBeDefined();
      expect(fn, `${nackt} steht nicht mehr in der Tabelle`).toBeDefined();
      // (a) DER FALL BESTEHT NOCH: beide Zeilen tragen dasselbe Etikett. Faellt das weg, ist der
      //     Zusatz unnoetig geworden und gehoert geprueft, nicht stehengelassen.
      const onoma = onomaApoSpeicher(qual);
      expect(onomaApoSpeicher(nackt), `${qual} und ${nackt} sind keine Homonyme mehr`).toBe(onoma);
      // (b) Der Zusatz steht in der KARTE der qualifizierten Zeile und NICHT in der nackten.
      expect(fq!.prosdiorismos, `${qual}: der Prosdiorismos ist nicht mehr «${zusatz}»`).toBe(zusatz);
      expect(fn!.prosdiorismos, `${nackt} traegt einen Zusatz — das gymno onoma gehoert ihr`).toBeUndefined();
      // (c) Auf JEDER der fuenf Zeichenketten: die qualifizierte traegt den Zusatz, die nackte
      //     traegt genau das Etikett ohne ihn, und die zwei sind verschieden.
      const arten: Array<[string, (o: string, k: string) => string | undefined]> = [
        ["city", (o, k) => elCityTitle(o, "el", topos(k))],
        ["air", (o, k) => elViewTitle("air", o, "el", topos(k))],
        ["pollen", (o, k) => elViewTitle("pollen", o, "el", topos(k))],
        ["dAir", (o, k) => elViewDesc("air", o, "el", topos(k))],
        ["dPollen", (o, k) => elViewDesc("pollen", o, "el", topos(k))],
      ];
      for (const [art, bau] of arten) {
        const tq = bau(onoma, qual)!;
        const tn = bau(onoma, nackt)!;
        expect(tq, `${art}/${qual}: «${onoma} ${zusatz}» fehlt`).toContain(`${onoma} ${zusatz}`);
        expect(tn, `${art}/${nackt}: traegt «${zusatz}», obwohl das gymno onoma ihr gehoert`).not.toContain(zusatz);
        expect(tq, `${art}: ${qual} und ${nackt} liefern noch denselben Text`).not.toBe(tn);
      }
      // (d) UND DER TITEL BLEIBT EIN TITEL: der Zusatz darf das Kopfwort der Ansicht nicht
      //     verdraengen und die Zeile nicht ueber das Budget schieben. Gemessen 09.10.2026:
      //     air 48 / pollen 49 fuer «Ηράκλειο Αττικής» (Schwanz lebt), 37 / 45 fuer
      //     «Νέα Ιωνία Μαγνησίας» (Schwanz weg, beide Seiten noindex).
      const KOPFWORT = { air: "Ποιότητα αέρα", pollen: "Γύρη" } as const;
      for (const v of ["air", "pollen"] as const) {
        const t = elViewTitle(v, onoma, "el", topos(qual))!;
        expect(titleWidth(t), `${v}/${qual}: ${titleWidth(t)} ueber Budget — „${t}"`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
        expect(t, `${v}/${qual}: Kopfwort weg — „${t}"`).toContain(KOPFWORT[v]);
        // Der Deckel darf den Zusatz nicht abschneiden: er ist der einzige Unterschied zum
        // Zwilling, und ein abgeschnittener Zusatz bringt das Duplikat lautlos zurueck.
        expect(t, `${v}/${qual}: der Deckel hat «${zusatz}» abgeschnitten — „${t}"`).toContain(zusatz);
        expect(elKeep(t, `${onoma} ${zusatz}`, EL_POLEIS[qual]!), `${v}/${qual}: elKeep gibt nicht die eingesetzte Form`)
          .toBe(`${onoma} ${zusatz}`);
      }
      // Und die Hauptseite nach dem Deckel der Route (ohne keep, genau wie dort).
      const cq = clampTitle(elCityTitle(onoma, "el", topos(qual))!);
      const cn = clampTitle(elCityTitle(onoma, "el", topos(nackt))!);
      expect(cq, `city/${qual}: der Deckel der Route frisst «${zusatz}» — „${cq}"`).toContain(zusatz);
      expect(cq, "die Hauptseiten der beiden sind nach dem Deckel wieder gleich").not.toBe(cn);
    }
    // Und es sind GENAU diese zwei Karten, die einen Zusatz fuehren. Kommt eine dritte dazu,
    // gehoert ihre Richtung begruendet und nicht mitgezaehlt.
    expect(KLEIDIA.filter((k) => EL_POLEIS[k]!.prosdiorismos).sort())
      .toEqual(["gr/irakleio", "gr/thessaly/nea-ionia"]);
  });

  // ── DER ZUSATZ MUSS DIE FLEXION MITNEHMEN, UND KEINE KARTE PRUEFT DAS HEUTE ─────────────────
  //
  // `seOnoma` holt die Akkusativform aus der KARTE (`f.ait ?? onoma`) und nicht aus dem Namen,
  // den man ihr gibt. Ein Prosdiorismos, der nur an das Etikett geklebt wuerde, verschwaende
  // also lautlos bei jeder Karte mit `ait`: «Ρόδος Δωδεκανήσου» + `ait: "Ρόδο"` gaebe «στη Ρόδο»,
  // und das geteilte <title> waere zurueck, ohne dass eine Vorlage sich geaendert haette.
  //
  // KEINE DER ZWEI HEUTIGEN KARTEN HAT EIN `ait` (Ηράκλειο Neutrum, Νέα Ιωνία Feminin auf -α:
  // Akkusativ gleich Nominativ), also kann kein Waechter ueber die TABELLE diesen Zweig sehen.
  // Darum wird hier `elOnoma` direkt an einer erfundenen Karte geprueft — erlaubt, weil die
  // Funktion rein ist und nichts aus dem Ortsbestand liest.
  it("haengt den Prosdiorismos AUCH an die Akkusativform, nicht nur an den Nominativ", () => {
    // Ohne Zusatz: unveraendert durch, Karte wie sie ist.
    const ohne = elOnoma("Ρόδος", { genos: "f", ait: "Ρόδο" });
    expect(ohne.onoma).toBe("Ρόδος");
    expect(seOnoma(ohne.onoma, ohne.klisi)).toBe("στη Ρόδο");
    // Mit Zusatz UND mit `ait`: beide Formen tragen ihn.
    const mit = elOnoma("Ρόδος", { genos: "f", ait: "Ρόδο", prosdiorismos: "Δωδεκανήσου" });
    expect(mit.onoma).toBe("Ρόδος Δωδεκανήσου");
    expect(mit.klisi.ait, "der Zusatz fehlt in der Akkusativform").toBe("Ρόδο Δωδεκανήσου");
    expect(seOnoma(mit.onoma, mit.klisi)).toBe("στη Ρόδο Δωδεκανήσου");
    // Mit Zusatz und OHNE `ait` — der Fall der zwei echten Karten.
    const kein = elOnoma("Ηράκλειο", { genos: "n", prosdiorismos: "Αττικής" });
    expect(kein.onoma).toBe("Ηράκλειο Αττικής");
    expect(seOnoma(kein.onoma, kein.klisi)).toBe("στο Ηράκλειο Αττικής");
    // DAS TELIKO NI BLEIBT RICHTIG: `krataeiTelikoN` liest das erste Zeichen der Wortgruppe, und
    // der Zusatz steht HINTEN — «στη Νέα Ιωνία» bleibt «στη Νέα Ιωνία Μαγνησίας» und wird nicht
    // zu «στην». Entschieden wird es vom «Νέα», nicht von der «Μαγνησίας».
    const ni = elOnoma("Νέα Ιωνία", { genos: "f", prosdiorismos: "Μαγνησίας" });
    expect(seOnoma(ni.onoma, ni.klisi)).toBe("στη Νέα Ιωνία Μαγνησίας");
    // Und die Gegenprobe des Ny-Regels an einem Zusatz, der mit einem Vokal anfaengt: er darf das
    // Artikel NICHT umstellen, weil er nicht die Wortgruppe eroeffnet.
    const ni2 = elOnoma("Νέα Ιωνία", { genos: "f", prosdiorismos: "Αττικής" });
    expect(seOnoma(ni2.onoma, ni2.klisi)).toBe("στη Νέα Ιωνία Αττικής");
  });

  // Die Gegenprobe: eine Vorlage ohne Trennzeichen gibt dem Deckel keinen Schnittpunkt und
  // kommt ungeschnitten zurueck. Und der KOPF muss fuer die breiteste Einsetzung der Tabelle
  // passen, sonst verliert eine Zeile nicht den Schwanz, sondern ihren eigenen Namen.
  it("traegt ein Trennzeichen, und der Kopf passt fuer die breiteste Ortsform", () => {
    // DIE BREITESTE FORM IST DIE EINGESETZTE, samt Prosdiorismos — und sie kommt aus dem
    // ORTSSPEICHER, nicht aus dem Slug. Diese Zeile rechnete vorher mit `f.ait ?? gymnoSlug(k)`:
    // fuer die flektierten Orte war das richtig, fuer alle anderen nahm sie den lateinischen Slug
    // («agioi-anargyroi») statt des griechischen Namens, und den Zusatz sah sie gar nicht. Seit
    // dem 09.10.2026 ist der Zusatz genau der Teil, der den Kopf verbreitert, also muss er hier
    // mitgemessen werden: gemessen sind «στους Αγίους Αναργύρους» und «στη Νέα Ιωνία Μαγνησίας»
    // gleich breit (je 23 Einheiten), und die Koepfe bleiben bei 37 bzw. 46 gegen Budget 49.
    const breiteste = KLEIDIA.map((k) => {
      const f = EL_POLEIS[k]!;
      const { onoma, klisi } = elOnoma(onomaApoSpeicher(k), f);
      return seOnoma(onoma, klisi);
    }).reduce((a, b) => (titleWidth(b) > titleWidth(a) ? b : a));
    for (const [v, gabarit] of Object.entries(EL_OPSIS_TITLOI)) {
      expect(gabarit, v).toContain(" — ");
      const kefali = gabarit.slice(0, gabarit.indexOf(" — ")).replace("{sePoli}", breiteste);
      expect(titleWidth(kefali), `${v}: Kopf ${titleWidth(kefali)} bei „${breiteste}"`)
        .toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    }
  });
});

describe("el-city-copy: die Meta-Description der Luft- und Pollenansicht", () => {
  // Der Titel wurde in v1.38.40 korrigiert, die BESCHREIBUNG nicht — und gemessen am 07.10.2026
  // ueberlebten genau die korrigierten Fehler im Snippet: «US AQI, PM2.5, PM10» fuer
  // Thessaloniki, Chania und Rhodos, und «σημύδα, αρτεμισία» fuer Thessaloniki und Rhodos. Der
  // Titel war saniert, die zweite Zeile des SERP-Eintrags nicht.
  const p = topos("gr/thessaloniki");

  it("nennt die griechischen Abkuerzungen und nicht die lateinischen", () => {
    const d = elViewDesc("air", "Θεσσαλονίκη", "el", p)!;
    expect(d).not.toContain("AQI");
    expect(d).not.toContain("PM2.5");
    expect(d).not.toContain("PM10");
    expect(d).toContain("ΑΣ2,5");
    expect(d).toContain("ΑΣ10");
    expect(d).toContain("αιθαλομίχλη");
  });

  it("nennt in der Pollenbeschreibung nur Arten, die in Griechenland fliegen", () => {
    const d = elViewDesc("pollen", "Θεσσαλονίκη", "el", p)!;
    for (const nordisch of ["σημύδα", "αμβροσία", "σκλήθρα", "αρτεμισία"]) {
      expect(d, `nordeuropaeische Art in der griechischen Beschreibung: ${nordisch}`).not.toContain(nordisch);
    }
    for (const griechisch of ["ελιά", "κυπαρίσσι", "αγρωστώδη", "παριετάρια"]) {
      expect(d).toContain(griechisch);
    }
  });

  it("deklinert den Ort und schreibt nie «στην πόλη»", () => {
    expect(elViewDesc("air", "Θεσσαλονίκη", "el", p)).toContain("στη Θεσσαλονίκη");
    expect(elViewDesc("pollen", "Πάτρα", "el", topos("gr/patra"))).toContain("στην Πάτρα");
    expect(elViewDesc("pollen", "Χανιά", "el", topos("gr/chania"))).toContain("στα Χανιά");
    for (const v of ["air", "pollen"] as const) {
      expect(EL_OPSIS_PERIGRAFES[v]).not.toContain("πόλη");
    }
  });

  it("gilt NUR fuer griechische Orte auf Griechisch", () => {
    for (const cc of ELLINOFONA) {
      expect(elViewDesc("air", "Χ", "el", { ...topos("gr/patra"), countryCode: cc }), cc).toBeUndefined();
    }
    for (const lang of ["en", "de", "tr", "bg"]) {
      expect(elViewDesc("pollen", "Χ", lang, topos("gr/patra")), lang).toBeUndefined();
    }
    expect(elViewDesc("air", "Χ", "el", { name: "nirgendwo", slug: "nirgendwo", countryCode: "GR" })).toBeUndefined();
  });

  it("stellt die tragenden Woerter in die ersten 72 Zeichen", () => {
    // DAS ist die eigentliche Zusage, und die erste Fassung dieses Tests hat am falschen Mass
    // geprueft. composeMetaDesc reserviert fuer die Ouvertuere nur MIN_TAIL = 72 Zeichen; was
    // dahinter steht, KANN weggeschnitten werden — es haengt daran, wie lang der Ortsabsatz
    // davor ist. Genau daran lag der gemessene Fehler: die gemeinsame griechische Ouvertuere
    // setzte «σημύδα» um Zeichen 130, weit genug hinten, um meistens zu verschwinden, und weit
    // genug vorn, um bei kurzem Ortsrahmen zu ueberleben. Eine reine Gesamtlaenge haette das nie
    // gefunden.
    //
    // ── UND DAS ETIKETT KOMMT AUS DEM ORTSSPEICHER, NICHT AUS DEM SCHLUESSEL ────────────────
    //
    // Hier stand `k.slice(3)`, also der Schluesselrest. Fuer einen regionsqualifizierten
    // Schluessel ist das «thessaly/nea-ionia» — 18 Zeichen, wo der Ort «Νέα Ιωνία» heisst und
    // neun braucht. Diese Zeile hat also neun Zeichen zu viel gemessen, und am 09.10.2026 wurde
    // sie dadurch rot, obwohl die ausgelieferte Beschreibung die Zusage haelt.
    //
    // Die Korrektur macht den Waechter in BEIDE Richtungen genauer, und das ist nachgezaehlt:
    // ueber die 253 Zeilen ist das Speicher-Etikett bei 34 KUERZER als der Schluesselrest (dort
    // mass die alte Fassung zu LOCKER — «piraeus» gegen «Πειραιάς»), bei 52 laenger und bei 167
    // gleich. Mit dem Speicher-Etikett liegen null von 253 hinter der Schranke, auf beiden
    // Ansichten, und der engste Fall ist `gr/agioi-anargyroi` mit «ΑΣ10» zu Ende bei Zeichen 68
    // von 72 — vier Zeichen Marge, also eine Zusage und kein Zufall.
    //
    // Dasselbe Muster wie im franzoesischen Artikelfall: ein am Slug zurueckgerechnetes Etikett
    // misst nie, was die Seite ausliefert.
    const MIN_TAIL = 72;
    const TRAGEND: Record<string, string[]> = { air: ["ΑΣ2,5", "ΑΣ10"], pollen: ["ελιά", "κυπαρίσσι"] };
    const spaet: string[] = [];
    for (const v of ["air", "pollen"] as const) {
      for (const k of KLEIDIA) {
        const d = elViewDesc(v, onomaApoSpeicher(k), "el", topos(k))!;
        for (const w of TRAGEND[v]!) {
          const i = d.indexOf(w);
          if (i < 0 || i + w.length > MIN_TAIL) spaet.push(`${v}/${k}: «${w}» bei ${i} — ${d.slice(0, 80)}`);
        }
      }
    }
    expect(spaet.slice(0, 6), `hinter Zeichen ${MIN_TAIL}, kann abgeschnitten werden`).toEqual([]);
  });
});

describe("el-city-copy: die FAQ", () => {
  it("stellt Wind-, Wasser-, See- und Hafenfrage nur dort, wo die Zeile sie traegt", () => {
    const bad: string[] = [];
    for (const k of KLEIDIA) {
      const f = EL_POLEIS[k]!;
      const qs = elCityFaq("el", topos(k)).map((x) => x.q).join(" | ");
      if (!!f.anemos !== qs.includes("άνεμο")) bad.push(`${k} Wind`);
      if ((f.nero === "thalassa") !== qs.includes("θάλασσα")) bad.push(`${k} Meer`);
      if ((f.nero === "limni") !== qs.includes("ομίχλες")) bad.push(`${k} See`);
      if (!!f.limani !== qs.includes("απαγορευτικό")) bad.push(`${k} Hafen`);
    }
    expect(bad.slice(0, 8)).toEqual([]);
  });

  it("schreibt jede Frage mit dem GRIECHISCHEN Fragezeichen und nie mit dem lateinischen", () => {
    const bad: string[] = [];
    for (const k of KLEIDIA) {
      for (const { q } of elCityFaq("el", topos(k))) {
        if (!q.endsWith(";") || q.includes("?")) bad.push(`${k}: ${q}`);
      }
    }
    expect(bad.slice(0, 5)).toEqual([]);
  });

  it("stimmt das Verb der Klimafrage im Numerus ab", () => {
    const frage = (k: string) => elCityFaq("el", topos(k))[0]!.q;
    expect(frage("gr/athens")).toContain("έχει");
    expect(frage("gr/chania")).toContain("έχουν");
    expect(frage("gr/serres")).toContain("έχουν");
    expect(frage("gr/ioannina")).toContain("έχουν");
  });

  it("schreibt vollstaendige Antworten und nennt die EMY als die Autoritaet fuer Warnungen", () => {
    for (const k of KLEIDIA.slice(0, 40)) {
      const [erste] = elCityFaq("el", topos(k));
      expect(erste!.a.length, k).toBeGreaterThan(180);
      expect(erste!.a, k).toContain("ΕΜΥ");
      expect(erste!.a.endsWith("."), k).toBe(true);
    }
  });

  it("nennt in der Windantwort die MPOFOR, weil Griechenland so den Wind misst", () => {
    const mitWind = KLEIDIA.filter((k) => EL_POLEIS[k]!.anemos);
    expect(mitWind.length).toBeGreaterThan(20);
    for (const k of mitWind) {
      const a = elCityFaq("el", topos(k)).find((x) => x.q.includes("άνεμο"))!.a;
      expect(a, k).toContain("μποφόρ");
      expect(a, k).toContain("ριπές");
    }
  });

  it("erklaert das APAGOREFTIKO nur in Faehrhaefen, und nennt es beim Namen", () => {
    const hafen = KLEIDIA.filter((k) => EL_POLEIS[k]!.limani);
    expect(hafen.length).toBeGreaterThan(15);
    for (const k of hafen) {
      const a = elCityFaq("el", topos(k)).find((x) => x.q.includes("απαγορευτικό"))!.a;
      expect(a, k).toContain("ΜΠΟΦΟΡ");
      expect(a, k).toContain("λιμενική αρχή");
    }
  });

  it("gibt keinen zwei Orten dieselbe Antwort, mit MASKIERTEM Ortsnamen", () => {
    const nach = new Map<string, string[]>();
    for (const k of KLEIDIA) {
      const f = EL_POLEIS[k]!;
      for (const { a } of elCityFaq("el", topos(k))) {
        const maske = a.split(f.plaisio).join("§").split(f.nomos).join("§");
        nach.set(maske, [...(nach.get(maske) ?? []), k]);
      }
    }
    const doppelt = [...nach.entries()].filter(([, ks]) => ks.length > 1).map(([, ks]) => ks);
    expect(doppelt.slice(0, 3)).toEqual([]);
  });
});

describe("el-city-copy: die Meta-Description der Nebenansichten", () => {
  const stadt = { name: "patra", slug: "patra", countryCode: "GR", lat: 38.25, lon: 21.73 } as never;

  it("fuehrt auf Griechisch mit dem griechischen Absatz", () => {
    // composeMetaDesc behaelt nur den FUEHRENDEN Satz, also kann der Nomos — der je nach Vorlage
    // im zweiten steht — im Snippet fehlen. Was hier zaehlt: die Beschreibung fuehrt mit DIESEM
    // Ort und nicht mit einer Vorlage, die jede Stadt desselben Breitengrads teilt. Dass der
    // Nomos im Absatz selbst immer steht, prueft «nennt den NOMOS in jedem Absatz» weiter oben.
    const d = cityVerticalDescription("air", "el" as never, stadt, "ΒΑΣΗ");
    expect(d).toContain(EL_POLEIS["gr/patra"]!.plaisio);
    expect(d).toContain("ΒΑΣΗ");
  });

  it("laesst jede andere Sprache und jedes andere Land unveraendert", () => {
    for (const lang of ["en", "de", "it", "tr", "bg"] as never[]) {
      expect(cityVerticalDescription("air", lang, stadt, "ΒΑΣΗ")).not.toContain("νομού");
    }
    const zypern = { ...(stadt as object), countryCode: "CY" } as never;
    expect(cityVerticalDescription("air", "el" as never, zypern, "ΒΑΣΗ")).not.toContain("νομού");
  });
});

describe("el-city-copy: erreicht die Tabelle echte Orte?", () => {
  const GR = OUTLOOK_CITIES.filter((c) => c.countryCode === "GR");
  const SLUGS = new Map(GR.map((c) => [`gr/${slugify(c.name)}`, c]));

  it("liest ueberhaupt eine Liste", () => {
    expect(GR.length).toBeGreaterThan(150);
    expect(KLEIDIA.length).toBeGreaterThan(150);
  });

  it("hat keinen Schluessel, den der Ortsspeicher nicht kennt", () => {
    // Ein regionsqualifizierter Schluessel traegt dasselbe Ortsslug wie sein Zwilling, also wird er
    // dafuer zurueckgefuehrt: der Speicherauszug fuehrt beide Néa Ionía unter `gr/nea-ionia`.
    //
    // DIESELBE TEILUNG WIE IM EXONYM-WAECHTER, und aus demselben Grund: `OUTLOOK_CITIES` ist der
    // 200er-Auszug fuer die Karte und nicht der Ortsspeicher, waehrend der INDEXIERBARE Bestand
    // darunter weitergeht — `primaryCityRobots` haelt die erste Seite eines Verwaltungssitzes bei
    // jedem Pflichtwert indexierbar. Wer in den 200 steht, muss dort stehen; wer darunter liegt,
    // steht hier benannt. Verifiziert ist die TATSACHE und nicht das Slug (403 auf die Live-Seite,
    // kein GeoNames-Auszug im Repo) — eine Zeile, die keinen Ort trifft, erscheint nirgends.
    const AUSSERHALB_DES_AUSZUGS = new Set([
      "gr/fira", "gr/paros", "gr/naxos", "gr/milos", "gr/ios", "gr/sifnos", "gr/tinos",
      "gr/andros", "gr/amorgos", "gr/folegandros", "gr/serifos", "gr/kea", "gr/kythnos",
      "gr/patmos", "gr/leros", "gr/symi", "gr/tilos", "gr/nisyros", "gr/astypalaia", "gr/lindos",
      // Charge 2
      "gr/chersonisos", "gr/malia", "gr/platanias", "gr/palaiochora",
      "gr/palaiokastritsa", "gr/sidari", "gr/lixouri", "gr/sami", "gr/nydri", "gr/vasiliki",
      "gr/laganas", "gr/monemvasia", "gr/gytheio", "gr/pylos", "gr/methoni", "gr/koroni",
      "gr/ermioni", "gr/porto-cheli", "gr/delfoi", "gr/galaxidi", "gr/itea",
      "gr/arachova", "gr/metsovo", "gr/karpenisi",
      // Charge 3
      "gr/skiathos", "gr/skopelos", "gr/alonnisos", "gr/thasos", "gr/agios-kirykos",
      "gr/aigina", "gr/poros", "gr/ydra", "gr/spetses",
    ]);
    const fremd = KLEIDIA.filter((k) => !SLUGS.has(`gr/${gymnoSlug(k)}`) && !AUSSERHALB_DES_AUSZUGS.has(k));
    expect(fremd, `nicht im Auszug und nicht benannt: ${JSON.stringify(fremd)}`).toEqual([]);
    const tot = [...AUSSERHALB_DES_AUSZUGS].filter((k) => !KLEIDIA.includes(k));
    expect(tot, `benannt, aber nicht in der Tabelle: ${JSON.stringify(tot)}`).toEqual([]);
  });

  it("findet jeden 200-VERIFIZIERTEN griechischen Slug des Repos", () => {
    // DIE EINZIGE QUELLE IM REPO, die echte Ortsslugs belegt: seo/compare-pairs fuehrt eine
    // kuratierte Liste, die ihr eigener Kommentar «Unambiguous, 200-verified; the resolve-guard
    // drops any miss» nennt — jeder Eintrag wurde gegen die ausgelieferte Seite geprueft. Der
    // Ortsspeicher selbst liegt in Postgres hinter einer Java-Schicht, die lokal nicht startet,
    // und die Live-Seite ist ueber den proxy mit 403 gesperrt; das hier ist der Ersatz.
    //
    // Gemessen am 07.10.2026 fielen VIER von 32 durch, und drei auf dieselbe Weise:
    //     patra  / patras     das tellurische -ς
    //     larisa / larissa    ein oder zwei Sigma
    //     veroia / veria      -οι- gegen -ι-
    //     thira  / FIRA       der Ort heisst anders als die Insel
    // Die ersten drei fangen jetzt die mechanischen Paralaggen in elKleidia, die vierte das
    // EL_SYNONYMA — und dieser Test haelt beide Wege fest.
    const VERIFIZIERT = [
      // compare-pairs, GR_CITIES (Festland und grosse Staedte)
      "athens", "thessaloniki", "patras", "piraeus", "larissa", "volos", "ioannina",
      "kavala", "chalkida", "serres", "katerini", "kalamata", "trikala", "lamia", "komotini",
      "alexandroupoli", "xanthi", "agrinio", "drama", "veria", "kozani", "karditsa",
      // compare-pairs, die Inseln (im Quelltext als DE_HOLIDAY/ISLANDS benannt). Kreta steht dort
      // seit 09.10.2026 als `irakleion`: `irakleio` war der Athener Vorort, siehe die
      // Homonym-Tabelle weiter oben und holiday-slug-identity.guard.test.ts.
      "rodos", "kos", "corfu", "mykonos", "naxos", "paros", "fira", "chania", "irakleion", "zakynthos",
    ];
    const ohne = VERIFIZIERT.filter((s) => !elPoliFakela({ name: s, slug: s, countryCode: "GR" }));
    expect(ohne, `verifizierter Slug ohne Fiche: ${JSON.stringify(ohne)}`).toEqual([]);
  });

  it("laesst die mechanischen Paralaggen kein FREMDES Ziel treffen", () => {
    // Die Paralaggen sind nur deshalb sicher, weil keine zwei Schluessel dieses Tisches durch sie
    // aufeinander fallen — sonst koennte eine Stadt die Fiche einer anderen erben, und das ist
    // genau die Klasse, gegen die die Schattenregel und der Mehrdeutigkeits-Waechter stehen.
    // Hier wird es BEWIESEN statt angenommen.
    const paralaggen = (slug: string): string[] => {
      const out = new Set<string>();
      if (slug.endsWith("s")) out.add(slug.slice(0, -1));
      else out.add(`${slug}s`);
      if (slug.includes("ss")) out.add(slug.replace("ss", "s"));
      else if (slug.includes("s")) out.add(slug.replace("s", "ss"));
      if (slug.includes("oi")) out.add(slug.replace("oi", "i"));
      else if (slug.includes("i")) out.add(slug.replace("i", "oi"));
      out.delete(slug);
      return [...out];
    };
    const blosse = new Set(KLEIDIA.map((k) => gymnoSlug(k)));
    const kollision: string[] = [];
    for (const s of blosse) {
      for (const p of paralaggen(s)) if (blosse.has(p)) kollision.push(`${s} <-> ${p}`);
    }
    expect(kollision, `zwei Schluessel sind Paralaggen voneinander: ${JSON.stringify(kollision)}`).toEqual([]);
  });

  it("setzt keinen Schluessel auf einen mehrdeutigen Slug, ohne die Region zu nennen", () => {
    // DIE SALAMANCA-KLASSE, aus v1.38.69 des main uebernommen: `/weather/spain/salamanca` bedient
    // den MADRIDER BEZIRK und nicht die Stadt am Tormes, und das dortige Portrait beschrieb jahre-
    // lang die falsche Stadt. 16 griechische Slugs tragen mehr als einen Ort (generated/
    // ambiguous-slugs), und auf acht davon sitzt eine Fiche von hier.
    //
    // Geprueft wird die SACHAUSSAGE, nicht die Form: der blosse Slug gehoert dem groesseren
    // Zwilling, also muss der Nomos der Fiche in DESSEN Perifereia liegen. Trifft eine neue Zeile
    // einen mehrdeutigen Slug, dessen Perifereia hier nicht abgebildet ist, wird dieser Test rot
    // und jemand sieht nach, welche der beiden Staedte die Seite wirklich zeigt.
    const NOMOS_PERIFEREIA: Record<string, string> = {
      "Αττικής": "attica",
      "Θεσσαλονίκης": "central-macedonia", "Ημαθίας": "central-macedonia", "Πέλλας": "central-macedonia",
      "Πιερίας": "central-macedonia", "Χαλκιδικής": "central-macedonia", "Κιλκίς": "central-macedonia", "Σερρών": "central-macedonia",
      "Αχαΐας": "west-greece", "Ηλείας": "west-greece", "Αιτωλοακαρνανίας": "west-greece",
      "Μαγνησίας": "thessaly", "Λάρισας": "thessaly", "Τρικάλων": "thessaly", "Καρδίτσας": "thessaly",
    };
    const schlimm: string[] = [];
    for (const k of KLEIDIA) {
      const slug = gymnoSlug(k);
      if (!AMBIGUOUS_SLUGS.has(`GR/${slug}`)) continue;
      const zwillinge = AMB_TWINS.get(`GR/${slug}`);
      const haelt = zwillinge?.find((r) => r[2])?.[0];
      const f = EL_POLEIS[k]!;
      const erwartet = NOMOS_PERIFEREIA[f.nomos];
      // Eine regionsqualifizierte Zeile nennt ihre Perifereia selbst — sie muss den blossen Slug
      // gerade NICHT halten, sondern der Zwilling dahinter sein.
      const meine = k.slice(3).includes("/") ? k.slice(3).split("/")[0] : haelt;
      if (!erwartet) { schlimm.push(`${k}: Nomos ${f.nomos} ist in der Perifereia-Tabelle nicht abgebildet`); continue; }
      if (meine !== erwartet) schlimm.push(`${k}: Fiche sagt ${f.nomos} (${erwartet}), die Seite zeigt ${meine}`);
    }
    expect(schlimm, `Fiche auf mehrdeutigem Slug mit fremder Perifereia: ${JSON.stringify(schlimm)}`).toEqual([]);
  });

  it("fuehrt JEDE griechische Stadt des Speichers — bis auf die benannte Ausnahme", () => {
    // DIE EINE AUSLASSUNG, und sie steht benannt statt still in der Lücke: gr/nea-ionia tragen
    // ZWEI echte griechische Städte in verschiedenen Nomoi — die Νέα Ιωνία Attikas (67.134) und
    // die Νέα Ιωνία bei Volos (31.884) — und sie teilen den Slug. Ein falscher Nomos ist eine
    // falsche AUSSAGE und kein Stilfehler; die Regel korrigiert, sie rät nicht. Dieselbe Klasse
    // wie pt/monsanto und us/peoria.
    // ES GIBT KEINE MEHR. Bis v1.38.76 stand hier `gr/nea-ionia` benannt in der Luecke, weil ich
    // nicht wusste, welche der zwei Néa Ionía der blosse Slug zeigt — und ein geratener Nomos ist
    // eine falsche Aussage. Beim Review am 07.10.2026 fand sich die Antwort eingecheckt in
    // generated/ambiguous-slugs: Attica haelt ihn. Damit bekam die attische ihre Zeile und die
    // thessalische ihre eigene, regionsqualifizierte. Die Auslassung war also nie eine
    // Unmoeglichkeit, nur fehlendes Wissen.
    const BEWUSST_OHNE = new Set<string>([]);
    const haben = new Set(KLEIDIA.map((k) => `gr/${gymnoSlug(k)}`));
    const fehlen = [...SLUGS.keys()].filter((s) => !haben.has(s) && !BEWUSST_OHNE.has(s));
    expect(fehlen, `ohne Fiche: ${JSON.stringify(fehlen)}`).toEqual([]);
  });

  it("deckt jede INDEXIERBARE griechische Stadt ab — das ist die Schwelle, die zaehlt", () => {
    // 20.000 ist nicht gerundet, sondern PRIMARY_CITY_MIN_POP aus lib/seo/place-format: darunter
    // geht eine Stadtseite auf noindex. Die Zahl ist damit die Antwort auf die Reichweitenfrage
    // und nicht eine Hausnummer — gemessen am 07.10.2026 fuehrt der Ortsspeicher 200 griechische
    // Staedte, 99 davon sind indexierbar, und 97 dieser 99 haben eine Fiche. Die fehlenden zwei
    // sind die ZWEI Néa Ionía auf demselben Slug, und das ist der benannte Grund darunter.
    //
    // Die restlichen 101 Zeilen der Tabelle liegen UNTER der Schwelle und sind trotzdem da: so
    // eine Seite wird weiter gecrawlt und gefolgt, und ihr Name erscheint in den
    // Nachbarstadt-Listen der indexierbaren.
    expect(PRIMARY_CITY_MIN_POP, "die Schwelle hat sich verschoben — dieser Test misst dann das Falsche").toBe(20000);
    const bloss = new Set(KLEIDIA.map((k) => `gr/${gymnoSlug(k)}`));
    const fehlen = GR.filter((c) => (c.pop ?? 0) >= PRIMARY_CITY_MIN_POP && !bloss.has(`gr/${slugify(c.name)}`))
      .map((c) => c.name);
    // ZWEIMAL dieselbe Zeile, und das ist genau der Befund: der Ortsspeicher fuehrt beide Néa
    // Ionía — die attische mit 67.134 und die bei Volos mit 31.884 — und beide ueber 20.000. Sie
    // teilen den Slug, also kann keine von ihnen eine Fiche bekommen, ohne der anderen einen
    // falschen Nomos zu geben.
    // LEER, seit v1.38.77. Vorher standen hier zweimal «Néa Ionía» — der Befund, dass der
    // Ortsspeicher beide fuehrt und beide ueber der Schwelle liegen. Jetzt hat die attische die
    // Zeile des blossen Slugs und die thessalische ihre regionsqualifizierte: 99 von 99.
    expect(fehlen, `gross/mittel ohne Fiche: ${JSON.stringify(fehlen)}`).toEqual([]);
  });

  it("haelt die Ratsche: die Abdeckung darf nur wachsen", () => {
    expect(KLEIDIA.length).toBeGreaterThanOrEqual(253);
  });
});
