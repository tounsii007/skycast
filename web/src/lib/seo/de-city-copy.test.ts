// WÄCHTER für den deutschen Zusatzabsatz deutscher Orte.
//
// Die teuerste Fehlerklasse hier ist nicht ein holpriger Satz, sondern ein undichtes TOR: ein
// Absatz auf Deutsch über einer französischen Seite, oder ein deutscher Satz über Rom. Beides
// wäre im Betrieb kaum sichtbar – die Seite rendert, der Text sieht plausibel aus – und beides
// widerspricht dem Auftrag, an dem diese Dateien hängen: NUR Deutsch, NUR deutsche Orte.
// Darum stehen die Tor-Prüfungen zuerst und prüfen jede Bedingung einzeln.
//
// Die zweite Klasse ist stiller: eine Vorlage, deren Platzhalter nicht ersetzt wird, oder zwei
// Ansichten, die am Ende denselben Absatz liefern. Beides macht aus einer Maßnahme gegen
// Near-Duplicate-Inhalte ihr Gegenteil.
import { describe, it, expect } from "vitest";
import { deCityCopy, deCityTitle, DE_CITY_VIEWS, DE_CITY_VORLAGEN, type DeCityView } from "./de-city-copy";
import { clampTitle, titleWidth, TITLE_BUDGET, TITLE_SUFFIX_WIDTH } from "./title-clamp";
import { DE_STADT_FAKTEN, DE_BUNDESLAENDER, deStadtFakten } from "./de-city-facts";
import { CITY_DESC_OVERRIDE_KEYS, cityDescOverride } from "./city-desc-overrides";
import { composeMetaDesc } from "./meta-description";
import { seoDict } from "./i18n-seo";
import { TRANSLATION_LANGS } from "./i18n-seo";
import { OUTLOOK_CITIES } from "@/lib/outlook-cities";
import { slugify } from "@/lib/slug";
import { localizedCity } from "@/lib/place-i18n";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const SLUGS = Object.keys(DE_STADT_FAKTEN);

/** Ein Ort, wie ihn der Aufrufer übergibt. Der Anzeigename ist bewusst NICHT der Slug: so
 *  fällt auf, wenn eine Vorlage den Namen gar nicht einsetzt. */
const ortVon = (slug: string) => ({ countryCode: "DE", name: "Musterstadt", slug });

/** Das Produktwort, das eine Ansicht im deutschen Markt tragen MUSS – genau deshalb gibt es
 *  diesen Absatz. Mindestens eine der drei Vorlagen je Ansicht führt eines davon.
 *  Quelle: Google-Autovervollständigung und „Wird auch oft gesucht“ für deutsche Städte,
 *  gemessen am 05.10.2026. */
const PRODUKTWORT: Record<DeCityView, string[]> = {
  nowcast: ["Regenradar", "Niederschlagsradar"],
  pollen: ["Pollenflug", "Pollenbelastung", "Allergiker"],
  air: ["Luftqualität", "Feinstaub", "Luftqualitätsindex"],
  uv: ["UV-Index", "UV-Strahlung", "Sonnenschutz"],
  climate: ["Klimatabelle", "Klimawerte", "Klimadaten", "Monatsmittel"],
  history: ["Wetterrückblick", "Archivwerte", "Messwerte"],
  longrange: ["Langfristtrend", "30-Tage-Trend", "Monatstrend"],
  besttime: ["beste Reisezeit", "Reiseplanung", "am besten reist"],
  heat: ["Hitzebelastung", "gefühlte Temperatur", "Hitze", "Tropennächte"],
  fire: ["Waldbrandgefahr", "Brandgefahr"],
  mountain: ["Bergwetter", "Höhenwetter", "Nullgradgrenze"],
  solar: ["Solarertrag", "Photovoltaik", "Globalstrahlung", "Solaranlage"],
  wind: ["Windenergie", "Windgeschwindigkeit", "Nabenhöhe"],
  farming: ["Bodenfeuchte", "Landwirtschaft", "Spritzfenster"],
  soaring: ["Thermik", "Segelflug"],
  confidence: ["Vorhersagesicherheit", "Modelle", "Übereinstimmung"],
  flood: ["Hochwasser", "Pegel", "Abfluss"],
  outdoor: ["Wandern", "wandern", "Radfahren", "Rad fahren", "im Freien"],
};

/** Der ECHTE deutsche Anzeigename je Slug – und das ist der Punkt, an dem die erste Fassung
 *  dieser Sonde sich selbst betrogen hat: sie setzte überall das kurze „STADT" ein und meldete
 *  124 von 124 in Ordnung. Mit „Musterstadt", sechs Zeichen länger, fielen neun durch. Der
 *  Schnitt hängt an der Namenslänge, also muss die Sonde die Namen nehmen, die wirklich
 *  ausgeliefert werden: „Ludwigshafen am Rhein" ist 21 Zeichen lang, „Ulm" drei.
 *
 *  Quelle wie im Schwestertest (city-desc-overrides.test.ts): lib/outlook-cities, eingecheckt
 *  und aus demselben GeoNames-Abzug erzeugt wie die Ortstabelle – damit läuft das hier ohne
 *  Datenbank. Was die Teilmenge nicht führt, bekommt den aus dem Slug gebildeten Namen; der
 *  ist etwa gleich lang und damit für diese Messung gleichwertig. */
const DE_NAMEN = new Map(
  OUTLOOK_CITIES.filter((c) => c.countryCode.toUpperCase() === "DE").map((c) => [slugify(c.name), c.name]),
);
const nameVonSlug = (slug: string): string =>
  localizedCity(
    DE_NAMEN.get(slug) ?? slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
    "de",
    "DE",
  );


describe("deutscher Zusatzabsatz – das Tor", () => {
  it("liefert nichts in einer anderen Sprache als Deutsch", () => {
    const fremd: string[] = [];
    for (const lang of ["en", ...TRANSLATION_LANGS].filter((l) => l !== "de")) {
      for (const slug of SLUGS) {
        if (deCityCopy("nowcast", lang, ortVon(slug)) !== undefined) fremd.push(`${lang}/${slug}`);
      }
    }
    expect(fremd.slice(0, 20).join("\n"), `${fremd.length} Absätze in fremder Sprache`).toBe("");
  });

  it("liefert nichts für einen Ort außerhalb Deutschlands", () => {
    // Derselbe Slug, anderes Land: „munich“ gibt es auch anderswo, und der Fakteneintrag
    // würde ohne Länderprüfung greifen.
    for (const cc of ["AT", "CH", "US", "FR", "IT", "de ", ""]) {
      for (const slug of SLUGS.slice(0, 20)) {
        expect(deCityCopy("nowcast", "de", { countryCode: cc, name: "X", slug }), `${cc}/${slug}`).toBeUndefined();
      }
    }
  });

  it("liefert nichts für einen gleichnamigen Zwilling und nichts ohne Fakteneintrag", () => {
    expect(deCityCopy("nowcast", "de", { ...ortVon("berlin"), shadowed: true })).toBeUndefined();
    expect(deCityCopy("nowcast", "de", { countryCode: "DE", name: "X", slug: "gibtesnicht" })).toBeUndefined();
    expect(deCityCopy("nowcast", "de", { countryCode: "DE", name: "X" })).toBeUndefined();
  });

  it("liefert für JEDEN deutschen Ort auf JEDER Ansicht einen Absatz", () => {
    // Die Gegenprobe zu den drei Tests oben: ein Tor, das alles abweist, bestünde sie alle.
    let gesehen = 0;
    const leer: string[] = [];
    for (const slug of SLUGS) {
      for (const view of DE_CITY_VIEWS) {
        const s = deCityCopy(view, "de", ortVon(slug));
        gesehen++;
        if (!s) leer.push(`${view}/${slug}`);
      }
    }
    expect(gesehen).toBe(SLUGS.length * DE_CITY_VIEWS.length);
    expect(leer.slice(0, 20).join("\n"), `${leer.length} leere Absätze`).toBe("");
  });
});

describe("deutscher Zusatzabsatz – der Text", () => {
  it("setzt jeden Platzhalter ein und bleibt ein kurzer Absatz", () => {
    const schlecht: string[] = [];
    let gesehen = 0;
    for (const slug of SLUGS) {
      for (const view of DE_CITY_VIEWS) {
        const s = deCityCopy(view, "de", ortVon(slug))!;
        gesehen++;
        if (!s.includes("Musterstadt")) schlecht.push(`${view}/${slug}: Name nicht eingesetzt`);
        if (/\{[a-z]+\}/.test(s)) schlecht.push(`${view}/${slug}: Platzhalter übrig`);
        if (s.includes('"')) schlecht.push(`${view}/${slug}: gerades Anführungszeichen`);
        if (s.includes("—")) schlecht.push(`${view}/${slug}: Geviertstrich statt Halbgeviertstrich`);
        // Band am fertigen Korpus gemessen (05.10.2026: 2.356 Absätze, 260 bis 529 Zeichen,
        // Median 375) und mit Luft nach beiden Seiten gesetzt. Es ist eine Formvorgabe, kein
        // Geschmacksurteil: unter 200 Zeichen trägt der Absatz keinen Ortsfaktor mehr, über
        // 580 sprengt er die Prosakarte, die ihn neben zwei andere Absätze setzt.
        if (s.length < 200) schlecht.push(`${view}/${slug}: nur ${s.length} Zeichen`);
        if (s.length > 580) schlecht.push(`${view}/${slug}: ${s.length} Zeichen`);
        if (!/[.!?]$/.test(s)) schlecht.push(`${view}/${slug}: endet ohne Satzzeichen`);
      }
    }
    expect(gesehen, "die Schleife sah nichts – die Sonde ist kaputt, nicht der Korpus").toBeGreaterThan(1000);
    expect(schlecht.slice(0, 30).join("\n"), `${schlecht.length} Absätze außerhalb der Vorgaben`).toBe("");
  });

  it("schreibt den Ortsnamen deutsch, nicht in der kanonischen Slug-Schreibweise", () => {
    // Der Speicher führt „Munich“, „Cologne“, „Nuremberg“ als kanonische Namen. Stünden sie
    // roh im Absatz, läse der deutsche Besucher „Wer die Wettervorhersage für Munich aufruft“.
    const proben: [string, string, string][] = [
      ["munich", "Munich", "München"],
      ["koln", "Cologne", "Köln"],
      ["nuremberg", "Nuremberg", "Nürnberg"],
    ];
    for (const [slug, roh, deutsch] of proben) {
      const s = deCityCopy("nowcast", "de", { countryCode: "DE", name: roh, slug })!;
      expect(s, `${slug}: deutscher Name fehlt`).toContain(deutsch);
      expect(s.includes(roh), `${slug}: „${roh}“ steht noch im deutschen Satz`).toBe(false);
    }
  });

  it("gibt zwei Orten auf derselben Ansicht nie denselben Absatz", () => {
    const doppelt: string[] = [];
    for (const view of DE_CITY_VIEWS) {
      const gesehen = new Map<string, string>();
      for (const slug of SLUGS) {
        // Ohne den Namen, denn der allein macht jeden Absatz trivial einzigartig.
        const s = deCityCopy(view, "de", ortVon(slug))!.split("Musterstadt").join("§");
        const vorher = gesehen.get(s);
        if (vorher !== undefined) doppelt.push(`${view}: ${slug} wiederholt ${vorher}`);
        else gesehen.set(s, slug);
      }
    }
    expect(doppelt.slice(0, 20).join("\n"), `${doppelt.length} doppelte Absätze`).toBe("");
  });

  it("gibt einer Stadt auf zwei Ansichten nie denselben Absatz", () => {
    const doppelt: string[] = [];
    for (const slug of SLUGS) {
      const gesehen = new Map<string, string>();
      for (const view of DE_CITY_VIEWS) {
        const s = deCityCopy(view, "de", ortVon(slug))!;
        const vorher = gesehen.get(s);
        if (vorher !== undefined) doppelt.push(`${slug}: ${view} wiederholt ${vorher}`);
        else gesehen.set(s, view);
      }
    }
    expect(doppelt.slice(0, 20).join("\n"), `${doppelt.length} Wiederholungen innerhalb einer Stadt`).toBe("");
  });

  it("spricht auf jeder Ansicht das deutsche Produktwort, das sie trägt", () => {
    // Der Grund, warum es diesen Absatz gibt: der geteilte sonnengeometrische Absatz nennt
    // keines dieser Wörter, und ohne sie ist die Seite für die deutsche Suchanfrage stumm.
    const stumm: string[] = [];
    for (const view of DE_CITY_VIEWS) {
      const woerter = PRODUKTWORT[view];
      expect(woerter?.length, `${view}: keine Produktwörter hinterlegt`).toBeGreaterThan(0);
      for (const [i, vorlage] of DE_CITY_VORLAGEN[view].entries()) {
        if (!woerter.some((w) => vorlage.includes(w))) stumm.push(`${view}[${i}]`);
      }
    }
    expect(stumm.join(", "), `${stumm.length} Vorlagen ohne Produktwort`).toBe("");
  });

  it("nennt das Bundesland auf jeder Ansicht mindestens einmal", () => {
    // Die Entität, über die der deutsche Markt Orte sortiert. Sie muss nicht in jeder Vorlage
    // stehen – das wäre ein Tick –, aber in jeder Ansicht erreichbar sein.
    const ohne = DE_CITY_VIEWS.filter((v) => !DE_CITY_VORLAGEN[v].some((t) => t.includes("{land}")));
    expect(ohne.join(", "), `${ohne.length} Ansichten nennen nie das Bundesland`).toBe("");
  });

  // DIE DREI BAURGELN, jede aus einem Fehler der ersten Fassung. Sie prüfen die VORLAGEN und
  // nicht den fertigen Absatz, weil sie Eigenschaften der Vorlage sind – über 124 Orte hinweg
  // wären dieselben Fehler 124-mal derselbe Befund.
  it("setzt einen Ortssatz nie hinter eine unterordnende Konjunktion", () => {
    // „Für Allergiker ist das relevant, weil {zweitens}“ ergab „weil in der Flussniederung
    // hält sich der Nebel“. Die Felder sind fertige Hauptsätze mit dem Verb an zweiter
    // Stelle; nach „weil“, „dass“ oder „obwohl“ müsste es ans Ende.
    const KONJUNKTION = /\b(weil|dass|obwohl|damit|sodass|wenn|falls|während|bevor|nachdem)[, ]*$/i;
    const schlecht: string[] = [];
    for (const view of DE_CITY_VIEWS) {
      for (const [i, t] of DE_CITY_VORLAGEN[view].entries()) {
        for (const treffer of t.matchAll(/\{(Praegung|praegung|Zweitens|zweitens)\}/g)) {
          const davor = t.slice(0, treffer.index);
          if (KONJUNKTION.test(davor)) schlecht.push(`${view}[${i}]: „${davor.slice(-30)}“ vor ${treffer[0]}`);
        }
      }
    }
    expect(schlecht.join("\n"), `${schlecht.length} Verbstellungsfallen`).toBe("");
  });

  it("schreibt einen Ortssatz groß, wenn er einen Satz eröffnet", () => {
    // Hinter einem Punkt und hinter einem Doppelpunkt verlangt das Deutsche die
    // Großschreibung, sobald ein vollständiger Satz folgt – und das sind diese Felder immer.
    const schlecht: string[] = [];
    for (const view of DE_CITY_VIEWS) {
      for (const [i, t] of DE_CITY_VORLAGEN[view].entries()) {
        for (const treffer of t.matchAll(/([.:;]\s+|^)\{(praegung|zweitens)\}/g)) {
          schlecht.push(`${view}[${i}]: {${treffer[2]}} eröffnet einen Satz, braucht die große Form`);
        }
      }
    }
    expect(schlecht.join("\n"), `${schlecht.length} kleingeschriebene Satzanfänge`).toBe("");
  });

  it("verweist nach einem Ortssatz nicht auf dessen Inhalt zurück", () => {
    // „{zweitens} – und genau das entscheidet, ob sich Schadstoffe verdünnen“ stand über
    // Hamburg hinter einem Satz über Sturmfluten. Keine Vorlage kann über 124 Orte wissen,
    // wovon der Ortssatz handelt; ein Rückverweis behauptet also einen Zusammenhang aufs
    // Geratewohl. Geprüft wird, was unmittelbar FOLGT.
    const RUECKVERWEIS = /^\s*[–-]?\s*(und genau das|genau das|das ist der grund|deshalb|darum|dadurch|daher|das entscheidet|das heißt)\b/i;
    const schlecht: string[] = [];
    for (const view of DE_CITY_VIEWS) {
      for (const [i, t] of DE_CITY_VORLAGEN[view].entries()) {
        for (const treffer of t.matchAll(/\{(Praegung|praegung|Zweitens|zweitens)\}/g)) {
          const danach = t.slice(treffer.index! + treffer[0].length).replace(/^[.,;:]/, "");
          if (RUECKVERWEIS.test(danach)) schlecht.push(`${view}[${i}]: „${danach.slice(0, 40)}“`);
        }
      }
    }
    expect(schlecht.join("\n"), `${schlecht.length} Rückverweise`).toBe("");
  });

  it("setzt Ort und Bundesland nie gleich – wegen der drei Stadtstaaten", () => {
    // „{name} liegt in {land}“ ergibt für Berlin, Hamburg und Bremen „Hamburg liegt in
    // Hamburg“. Das Bundesland darf nur als Umstandsangabe vorkommen.
    const schlecht: string[] = [];
    for (const view of DE_CITY_VIEWS) {
      for (const [i, t] of DE_CITY_VORLAGEN[view].entries()) {
        if (/\{name\}[^.!?]{0,20}\b(liegt|befindet sich|steht)\b[^.!?]{0,20}\bin \{land\}/.test(t)) {
          schlecht.push(`${view}[${i}]: setzt Ort und Bundesland gleich`);
        }
      }
    }
    expect(schlecht.join("\n"), `${schlecht.length} Gleichsetzungen`).toBe("");
    // Gegenprobe an den drei Stadtstaaten: ihr fertiger Absatz darf den Namen nie doppelt
    // unmittelbar hintereinander führen.
    for (const slug of ["berlin", "hamburg", "bremen"]) {
      for (const view of DE_CITY_VIEWS) {
        const s = deCityCopy(view, "de", { countryCode: "DE", name: "Hansestadt", slug })!;
        expect(/Hansestadt\s+(in\s+)?Hansestadt/.test(s), `${view}/${slug}: Name doppelt`).toBe(false);
      }
    }
  });

  it("hat zu jeder Ansicht eine Komponente, die sie auch aufruft", () => {
    // Die Lehre aus den Chargen 07 und 08 des Stadtporträts: eine Vorlage, die niemand
    // aufruft, ist unsichtbarer Ballast – jeder Wächter darüber bleibt grün, und die Seite,
    // für die sie geschrieben wurde, zeigt nichts. Also hier an der WIRKLICHKEIT gemessen:
    // welche Ansichtsschlüssel stehen in einem deCityCopy()-Aufruf im Komponentenbaum?
    //
    // Nicht in dieser Tabelle steht „weather“, und zwar absichtlich: die Wetterseite trägt
    // bereits das handgeschriebene Stadtporträt (city-desc-overrides), und jeder deutsche Ort
    // mit Fakten hat auch eines – der Test „deckt sich Schlüssel für Schlüssel“ oben sichert
    // genau das zu. Ein zweiter Ortsabsatz wäre dort eine Dopplung, keine Ergänzung.
    const dir = join(__dirname, "..", "..", "components", "seo");
    const aufgerufen = new Set<string>();
    for (const datei of readdirSync(dir).filter((f) => f.endsWith(".tsx"))) {
      const src = readFileSync(join(dir, datei), "utf8");
      for (const m of src.matchAll(/deCityCopy\(\s*"([a-z]+)"/g)) aufgerufen.add(m[1]);
    }
    expect(aufgerufen.size, "kein einziger Aufruf gefunden – die Sonde misst sich selbst").toBeGreaterThan(10);
    const nieAufgerufen = DE_CITY_VIEWS.filter((v) => !aufgerufen.has(v));
    expect(nieAufgerufen.join(", "), "Vorlage ohne Aufrufer").toBe("");
    const ohneVorlage = [...aufgerufen].filter((v) => !DE_CITY_VIEWS.includes(v as DeCityView));
    expect(ohneVorlage.join(", "), "Aufruf ohne Vorlage").toBe("");
  });

  it("hat je Ansicht drei Vorlagen, und jede führt den Ortsnamen", () => {
    for (const view of DE_CITY_VIEWS) {
      const pool = DE_CITY_VORLAGEN[view];
      expect(pool.length, view).toBe(3);
      for (const [i, t] of pool.entries()) {
        expect(t, `${view}[${i}]`).toContain("{name}");
        // Ohne einen Ortsfaktor wäre die Vorlage auf allen 124 Seiten derselbe Satz.
        expect(/\{(lage|praegung|zweitens)\}/.test(t), `${view}[${i}]: kein Ortsfaktor`).toBe(true);
      }
    }
  });
});

// DER SNIPPET-LEAD DEUTSCHER STADTSEITEN.
//
// `composeMetaDesc` stellt das handgeschriebene Stadtporträt VOR die Vorlage und schneidet es
// an der ersten Satzgrenze ab, die ins Budget passt. Was dabei übrig bleibt, ist die Zeile, die
// in der Google-Suche steht – und im deutschen Markt ist der Ortsname darin das eine Wort, nach
// dem gesucht wurde.
//
// Gemessen am 05.10.2026 über alle 124 deutschen Porträts: in 43 Leads kam der Ortsname GAR
// NICHT vor, weil das Deutsche gern eine Ortsangabe voranstellt und den Namen hinter das Verb
// schiebt – „Am Fuß des Odenwalds, wo er zur Oberrheinebene abfällt" war der ganze Lead von
// Darmstadt. Acht weitere endeten auf ein hängendes „dort". Beides sah auf der Seite selbst
// tadellos aus; sichtbar wird es erst im Schnitt.
//
// Warum NUR Deutsch: der Auftrag, an dem diese Dateien hängen, endet an der Sprachgrenze. Dass
// dieselbe Messung für die übrigen 33 Sprachen und für die Nicht-DE-Orte noch aussteht, ist ein
// offener Befund und keine Zusicherung dieses Tests.
describe("Snippet-Lead der deutschen Stadtseiten", () => {
  /** Der Lead, so wie ihn die Route baut: Porträt + deutsche Vorlage, auf 160 Zeichen. */
  const leadVon = (slug: string, name = nameVonSlug(slug)): string => {
    const portrait = cityDescOverride({ countryCode: "DE", name, slug }, "de", name);
    return composeMetaDesc(portrait, seoDict("de").metaDesc(name, "Deutschland")).split(" — ")[0];
  };

  it("nennt den Ortsnamen in JEDEM deutschen Lead", () => {
    const ohne: string[] = [];
    for (const slug of SLUGS) {
      const lead = leadVon(slug);
      if (!lead.includes(nameVonSlug(slug))) ohne.push(`${slug}: ${lead}`);
    }
    expect(ohne.length, "die Sonde sah keine Leads").toBeLessThan(SLUGS.length);
    expect(ohne.slice(0, 20).join("\n"), `${ohne.length} Leads ohne Ortsnamen`).toBe("");
  });

  it("endet in keinem Lead auf ein Funktionswort", () => {
    // „… liegt Dortmund dort" und „Geschützt im Rheintal gelegen, dort" waren die zwei
    // Bauarten. Trennbare Verbzusätze („steigt … auf", „nimmt … ein") stehen NICHT in der
    // Liste: sie schließen den Satz ab, statt ihn offen zu lassen.
    const HAENGT = /\s(dort|dann|dabei|und|aber|oder|die|der|das|dem|den|des|wo|als|zwischen|von|mit|bei|eine|einer|einem|eines)$/;
    const schlecht: string[] = [];
    for (const slug of SLUGS) {
      const lead = leadVon(slug).replace(/…$/, "").trimEnd();
      if (HAENGT.test(lead)) schlecht.push(`${slug}: „…${lead.slice(-45)}"`);
    }
    expect(schlecht.join("\n"), `${schlecht.length} hängende Leads`).toBe("");
  });

  it("nennt im Lead keine ANDERE Stadt vor der eigenen", () => {
    // „Östlich von Köln, wo sich das Land zum Bergischen Land aufzufalten beginnt" war der
    // ganze Lead von Bergisch Gladbach: das erste Ortsnomen im Snippet gehörte der
    // Nachbarstadt. Geprüft wird gegen die großen Namen, die als Bezugspunkt taugen.
    const GROSS = ["Köln", "Düsseldorf", "Frankfurt", "München", "Hamburg", "Berlin", "Stuttgart", "Duisburg", "Mannheim", "Wiesbaden", "Nürnberg", "Leipzig", "Dresden"];
    const schlecht: string[] = [];
    for (const slug of SLUGS) {
      const lead = leadVon(slug);
      const eigen = lead.indexOf(nameVonSlug(slug));
      for (const g of GROSS) {
        // Mit Wortgrenze, und die ist hier nicht kosmetisch: „Am Rhein in der Kölner Bucht hat
        // Köln …" ist der richtige Lead von Köln, und „Kölner" ist der Name der LANDSCHAFT,
        // nicht der einer fremden Stadt. Ohne die Grenze meldet der Test die eigene Stadt als
        // Fremdnennung – genau die Klasse Fehlalarm, die einen Wächter unglaubwürdig macht.
        const i = lead.search(new RegExp(`(?<![A-Za-zÄÖÜäöüß])${g}(?![A-Za-zÄÖÜäöüß])`));
        if (i >= 0 && eigen >= 0 && i < eigen) schlecht.push(`${slug}: „${g}" steht vor dem eigenen Namen`);
      }
    }
    expect(schlecht.join("\n"), `${schlecht.length} fremde Orte vor dem eigenen`).toBe("");
  });
});

describe("Titel der deutschen Stadtseiten", () => {
  it("gilt nur für Deutsch und nur für deutsche Orte", () => {
    for (const lang of ["en", ...TRANSLATION_LANGS].filter((l) => l !== "de")) {
      expect(deCityTitle("Berlin", lang, { countryCode: "DE", name: "Berlin", slug: "berlin" }), lang).toBeUndefined();
    }
    for (const cc of ["AT", "CH", "IT", "FR", ""]) {
      expect(deCityTitle("Rom", "de", { countryCode: cc, name: "Rom", slug: "rome" }), cc).toBeUndefined();
    }
    expect(deCityTitle("Berlin", "de", { countryCode: "de", name: "Berlin", slug: "berlin" })).toBeTruthy();
  });

  it("überlebt den Längendeckel mit mindestens einem Tagesfenster", () => {
    // Der ganze Grund für diesen Titel: der alte verlor „16-Tage-Vorhersage“ an den Deckel.
    // Geprüft wird deshalb am GEKÜRZTEN Ergebnis und nicht an der Vorlage – die war nie das
    // Problem. Der längste deutsche Ortsname im Korpus steht mit in der Probe; bei ihm darf
    // der Schwanz auf „heute“ zusammenschrumpfen, aber nicht verschwinden.
    const proben = [
      ...SLUGS.map((s) => nameVonSlug(s)),
      "Neustadt an der Weinstraße",
      "Ludwigshafen am Rhein",
      "Friedberg (Bayern)",
    ];
    const schlecht: string[] = [];
    for (const label of proben) {
      const roh = deCityTitle(label, "de", { countryCode: "DE", name: label, slug: "berlin" })!;
      const title = clampTitle(roh);
      if (!title.startsWith(`Wetter ${label}`)) schlecht.push(`${label}: Kopf verloren – „${title}"`);
      if (!/heute|morgen|16-Tage/.test(title)) schlecht.push(`${label}: kein Zeitfenster übrig – „${title}"`);
      if (titleWidth(title) + TITLE_SUFFIX_WIDTH > TITLE_BUDGET) {
        schlecht.push(`${label}: ${titleWidth(title) + TITLE_SUFFIX_WIDTH} Einheiten über ${TITLE_BUDGET}`);
      }
    }
    expect(proben.length, "die Sonde sah keine Namen").toBeGreaterThan(100);
    expect(schlecht.slice(0, 20).join("\n"), `${schlecht.length} Titel außerhalb der Vorgaben`).toBe("");
  });

  it("behält für die meisten deutschen Städte das 16-Tage-Fenster", () => {
    // Eine Ratsche, keine Null: ein langer Ortsname MUSS den Schwanz kürzen dürfen, und genau
    // dafür steht das Trennzeichen vor dem 16-Tage-Trend und nicht dahinter. Gemessen am
    // 05.10.2026 über die 124 Namen des Korpus: 105 behalten ihn, 19 sind zu lang dafür
    // (Bergisch Gladbach, Frankfurt am Main, Ludwigshafen am Rhein, Schwäbisch Gmünd …).
    // Vorher waren es ZWEI – Hof und Ulm, die beiden kürzesten Namen im Korpus. Bei den
    // anderen 122 fiel der Begriff mit der höchsten gemessenen Nachfrage aus dem Titel.
    // Die Zahl darf steigen, nie fallen.
    const mit16 = SLUGS.map((s) => clampTitle(deCityTitle(nameVonSlug(s), "de", { countryCode: "DE", name: "X", slug: s })!))
      .filter((t) => t.includes("16-Tage")).length;
    expect(mit16, `nur ${mit16} von ${SLUGS.length} Titeln führen das 16-Tage-Fenster`).toBeGreaterThanOrEqual(105);
  });
});

describe("deutsche Ortsfakten", () => {
  it("deckt sich Schlüssel für Schlüssel mit dem deutschen Stadtporträt-Korpus", () => {
    // Beide Tabellen sind über denselben kanonischen Slug adressiert. Driften sie
    // auseinander, zeigt eine Seite das Porträt und keinen Zusatzabsatz oder umgekehrt –
    // und zwar lautlos, weil beide Seiten einzeln sauber aussehen.
    const portraits = new Set(
      CITY_DESC_OVERRIDE_KEYS.filter((k) => k.startsWith("de/")).map((k) => k.slice(3)),
    );
    expect(portraits.size, "keine deutschen Porträts gefunden – die Sonde misst sich selbst").toBeGreaterThan(100);
    const nurFakten = SLUGS.filter((s) => !portraits.has(s));
    const nurPortrait = [...portraits].filter((s) => !DE_STADT_FAKTEN[s]);
    expect(nurFakten.join(", "), "Fakten ohne Porträt").toBe("");
    expect(nurPortrait.join(", "), "Porträt ohne Fakten").toBe("");
  });

  it("trägt ein echtes Bundesland, und zwar eines der sechzehn", () => {
    const falsch = SLUGS.filter((s) => !DE_BUNDESLAENDER.includes(DE_STADT_FAKTEN[s].land));
    expect(falsch.join(", "), "unbekanntes Bundesland").toBe("");
    expect(DE_BUNDESLAENDER.length).toBe(16);
    // Jedes der sechzehn kommt vor: ein Land, das in keiner Stadt auftaucht, wäre entweder
    // eine Lücke im Korpus oder ein Tippfehler in der Liste.
    const belegt = new Set(SLUGS.map((s) => DE_STADT_FAKTEN[s].land));
    expect(DE_BUNDESLAENDER.filter((l) => !belegt.has(l)).join(", "), "Bundesland ohne Stadt").toBe("");
  });

  // DIE GROSSSCHREIBUNG IST HIER KEIN FEHLER, und die erste Fassung dieses Tests hat genau das
  // behauptet. Sie verlangte „beginnt klein“ für alle drei Felder und meldete vier Treffer:
  // „Sturmfluten bei auflandigem Nordwest …“, „Schauer verstärken sich …“, „Sturmtiefs vom
  // Atlantik …“, „Hitze und geringe Niederschlagsmengen …“. Alle vier sind richtig – im
  // Deutschen wird jedes Substantiv großgeschrieben, auch mitten im Satz. Die Regel, die der
  // Test MEINTE, betrifft nur Wörter, deren Großschreibung ausschließlich vom Satzanfang
  // käme: Artikel, Pronomen, Konjunktionen, Präpositionen. Die stehen unten.
  const SATZANFANG_NUR = new Set(
    ("der die das den dem des ein eine einer einem einen eines und oder aber denn weil wenn " +
      "als ob dass es er sie man hier dort dann darum deshalb im in an am auf bei zwischen " +
      "von vom zu zur zum über unter vor nach seit durch für mit ohne um wer was wie wo").split(" "),
  );

  it("hält die Formregeln ein, auf die die Vorlagen bauen", () => {
    const schlecht: string[] = [];
    for (const slug of SLUGS) {
      const f = DE_STADT_FAKTEN[slug];
      for (const [feld, wert] of [["lage", f.lage], ["praegung", f.praegung], ["zweitens", f.zweitens]] as const) {
        const ersterWert = wert.split(/[\s,]/)[0];
        if (ersterWert[0] !== ersterWert[0].toLowerCase() && SATZANFANG_NUR.has(ersterWert.toLowerCase())) {
          schlecht.push(`${slug}.${feld}: „${ersterWert}“ ist nur am Satzanfang groß`);
        }
        // Ohne Schlusspunkt: den setzt die Vorlage.
        if (/[.!?]$/.test(wert)) schlecht.push(`${slug}.${feld}: endet mit Satzzeichen`);
        if (wert.includes("—")) schlecht.push(`${slug}.${feld}: Geviertstrich`);
        if (wert.includes('"')) schlecht.push(`${slug}.${feld}: gerades Anführungszeichen`);
        if (wert.length < 25) schlecht.push(`${slug}.${feld}: zu kurz (${wert.length})`);
      }
      // `lage` ist eine Präpositionalphrase – sie muss hinter „liegt“ ebenso tragen wie hinter
      // „die Lage“. Die Liste enthält auch die Adverbien, mit denen eine Ortsangabe im
      // Deutschen gleichwertig anfangen kann („mitten im Ruhrgebiet“, „beiderseits der Elbe“).
      if (!/^(an|am|im|in|auf|bei|zwischen|dort|hoch|mitten|beiderseits|nahe|unmittelbar|rund)\b/.test(f.lage)) {
        schlecht.push(`${slug}.lage: beginnt weder mit Präposition noch mit Ortsadverb`);
      }
    }
    expect(schlecht.slice(0, 30).join("\n"), `${schlecht.length} Formfehler`).toBe("");
  });

  it("wiederholt keinen Ortssatz wörtlich bei einer anderen Stadt", () => {
    // `lage` darf sich theoretisch gleichen (zwei Ruhrgebietsstädte liegen ähnlich), `praegung`
    // und `zweitens` nicht: sie sind der Teil, der die Seite unterscheidbar macht.
    const doppelt: string[] = [];
    for (const feld of ["praegung", "zweitens"] as const) {
      const gesehen = new Map<string, string>();
      for (const slug of SLUGS) {
        const wert = DE_STADT_FAKTEN[slug][feld];
        const vorher = gesehen.get(wert);
        if (vorher !== undefined) doppelt.push(`${feld}: ${slug} = ${vorher}`);
        else gesehen.set(wert, slug);
      }
    }
    expect(doppelt.slice(0, 20).join("\n"), `${doppelt.length} wörtliche Wiederholungen`).toBe("");
  });

  // EINE TEILZEICHENKETTE IST HIER DER FALSCHE MASSSTAB, und die erste Fassung hat es bewiesen:
  // sie meldete 14 „Selbstnennungen“, und alle 14 waren Eigennamen von Landschaften, die nach
  // der Stadt heißen – Leipziger Tieflandsbucht, Magdeburger Börde, Flensburger Förde,
  // Schweriner See, Zwickauer Mulde, Rhein-Herne-Kanal. Das sind genau die Begriffe, die den
  // Absatz ortskundig machen; sie zu verbieten hieße, den Zweck der Datei zu verbieten.
  //
  // Was wirklich schadet, ist der BLANKE Name in der Nennform: „in Leipzig fällt …“ würde im
  // fertigen Absatz zum zweiten Mal dastehen, und bei einem Exonym-Slug („munich“) in der
  // falschen Schreibweise. Die Grenzen unten trennen beides: ein Buchstabe davor oder ein
  // Buchstabe bzw. Bindestrich dahinter macht aus dem Namen ein abgeleitetes Wort.
  it("nennt den blanken Ortsnamen in keinem Feld – den setzt der Aufrufer", () => {
    const schlecht: string[] = [];
    for (const slug of SLUGS) {
      const f = DE_STADT_FAKTEN[slug];
      const text = `${f.lage} ${f.praegung} ${f.zweitens}`.toLowerCase();
      // Nur der erste Namensbestandteil, und erst ab fünf Zeichen: „hof“ und „ulm“ stecken als
      // Silbe in gewöhnlichen Wörtern, „bergisch-gladbach“ nicht.
      const kern = slug.split("-")[0];
      if (kern.length < 5) continue;
      if (new RegExp(`(?<![a-zäöüß])${kern}(?![a-zäöüß-])`).test(text)) {
        schlecht.push(`${slug}: nennt sich selbst in der Nennform`);
      }
    }
    expect(schlecht.join(", "), `${schlecht.length} Selbstnennungen`).toBe("");
  });

  it("findet die Fakten unabhängig von der Schreibung des Slugs", () => {
    expect(deStadtFakten("BERLIN")?.land).toBe("Berlin");
    expect(deStadtFakten("berlin")?.land).toBe("Berlin");
    expect(deStadtFakten(undefined)).toBeUndefined();
    expect(deStadtFakten("")).toBeUndefined();
  });
});
