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
import { deCityCopy, deCityProfile, deCityTitle, deVariantTitle, deVerticalLead, deViewTitle, DE_CITY_VIEWS, DE_VARIANTEN, DE_CITY_VORLAGEN, DE_TITEL_ANSICHTEN, type DeCityView, deViewH1, DE_H1_VIEWS } from "./de-city-copy";
import { clampTitle, titleWidth, TITLE_BUDGET, TITLE_BODY_BUDGET, TITLE_SUFFIX_WIDTH } from "./title-clamp";
import { DE_STADT_FAKTEN, DE_BUNDESLAENDER, deStadtFakten } from "./de-city-facts";
import { DE_ORTSLAGEN } from "./de-city-districts";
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
  tomorrow: ["Wetter morgen", "für morgen", "stündlich"],
  weekend: ["Wochenende", "Samstag", "Sonntag"],
  nowcast: ["Regenradar", "Niederschlagsradar"],
  pollen: ["Pollenflug", "Pollenbelastung", "Heuschnupfen"],
  air: ["Luftqualität", "Feinstaub", "Luftqualitätsindex"],
  uv: ["UV-Index", "UV-Strahlung", "Sonnenschutz"],
  climate: ["Klimatabelle", "Klimadiagramm", "Klimawerte", "Klimadaten"],
  history: ["Wetterrückblick", "Wetterarchiv", "Messwerte"],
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
    // DER BLINDE FLECK DIESER SONDE, und er ist beim Einhängen der Zeitfenster aufgefallen:
    // sie liest WÖRTLICHE Aufrufe. `deCityCopy(variant, lang, city)` in CityWeather übergibt
    // eine Variable, und die Sonde meldete „tomorrow, weekend" als nie aufgerufen, obwohl
    // genau sie dort bedient werden. Ein Regex kann nicht wissen, was in `variant` steht –
    // also prüft die zweite Hälfte unten die UMGEBENDE Bedingung, die es festlegt. Wer eine
    // dritte Variante über eine Variable anschließt, muss sie hier eintragen; das ist der
    // Preis dafür, dass die Sonde überhaupt an der Wirklichkeit misst statt an einer Liste.
    const dir = join(__dirname, "..", "..", "components", "seo");
    const aufgerufen = new Set<string>();
    for (const datei of readdirSync(dir).filter((f) => f.endsWith(".tsx"))) {
      const src = readFileSync(join(dir, datei), "utf8");
      for (const m of src.matchAll(/deCityCopy\(\s*"([a-z]+)"/g)) aufgerufen.add(m[1]);
      // Über eine Variable: NUR die Werte zählen, die in der Bedingung UNMITTELBAR VOR dem
      // Aufruf stehen. Die erste Fassung las alle `variant === "…"` der ganzen Datei und
      // sammelte damit „hourly" ein – eine Zeitvariante, die an ganz anderer Stelle geprüft
      // wird und keine Vorlage hat. Der Test meldete daraufhin „Aufruf ohne Vorlage", und
      // auch das war ein Befund über die Sonde, nicht über den Code.
      for (const m of src.matchAll(/deCityCopy\(\s*variant\s*,/g)) {
        const bedingung = src.slice(Math.max(0, m.index! - 220), m.index!);
        for (const v of bedingung.matchAll(/variant === "([a-z]+)"/g)) aufgerufen.add(v[1]);
      }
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
  // NUR die Staedte MIT Portraet. Ohne eines gibt composeMetaDesc die blosse Vorlage zurueck,
  // und der Test maesse dann deren Schnitt statt den eines Leads. Genau das ist beim Einbau
  // der 49 neuen Staedte passiert: zwei angebliche Haenger waren in Wahrheit das abgeschnittene
  // Ende von "... Luftfeuchtigkeit und Wind, dazu die stuendliche und die 16-Tage-Vorhersage".
  const MIT_PORTRAIT = SLUGS.filter((s) => CITY_DESC_OVERRIDE_KEYS.includes(`de/${s}`));

  /** Der Lead, so wie ihn die Route baut: Porträt + deutsche Vorlage, auf 160 Zeichen. */
  const leadVon = (slug: string, name = nameVonSlug(slug)): string => {
    const portrait = cityDescOverride({ countryCode: "DE", name, slug }, "de", name);
    return composeMetaDesc(portrait, seoDict("de").metaDesc(name, "Deutschland")).split(" — ")[0];
  };

  it("nennt den Ortsnamen in JEDEM deutschen Lead", () => {
    const ohne: string[] = [];
    for (const slug of MIT_PORTRAIT) {
      const lead = leadVon(slug);
      if (!lead.includes(nameVonSlug(slug))) ohne.push(`${slug}: ${lead}`);
    }
    expect(MIT_PORTRAIT.length, "kein Ort mit Portraet gefunden").toBeGreaterThan(100);
    expect(ohne.slice(0, 20).join("\n"), `${ohne.length} Leads ohne Ortsnamen`).toBe("");
  });

  it("endet in keinem Lead auf ein Funktionswort", () => {
    // „… liegt Dortmund dort" und „Geschützt im Rheintal gelegen, dort" waren die zwei
    // Bauarten. Trennbare Verbzusätze („steigt … auf", „nimmt … ein") stehen NICHT in der
    // Liste: sie schließen den Satz ab, statt ihn offen zu lassen.
    const HAENGT = /\s(dort|dann|dabei|und|aber|oder|die|der|das|dem|den|des|wo|als|zwischen|von|mit|bei|eine|einer|einem|eines)$/;
    const schlecht: string[] = [];
    for (const slug of MIT_PORTRAIT) {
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
    for (const slug of MIT_PORTRAIT) {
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

describe("Ortsporträt aus den Fakten (für Städte ohne handgeschriebenes)", () => {
  const OHNE_PORTRAIT = SLUGS.filter((s) => !CITY_DESC_OVERRIDE_KEYS.includes(`de/${s}`));

  it("betrifft genau die Städte, die kein handgeschriebenes Porträt haben", () => {
    expect(OHNE_PORTRAIT.length, "keine Stadt ohne Porträt – der Lückenfüller hätte nichts zu tun")
      .toBeGreaterThan(20);
  });

  it("gilt nur für Deutsch, nur für deutsche Orte, nie für einen Zwilling", () => {
    for (const lang of ["en", ...TRANSLATION_LANGS].filter((l) => l !== "de")) {
      expect(deCityProfile(lang, { countryCode: "DE", name: "Gütersloh", slug: "gutersloh" }), lang).toBeUndefined();
    }
    for (const cc of ["AT", "CH", "US", ""]) {
      expect(deCityProfile("de", { countryCode: cc, name: "X", slug: "gutersloh" }), cc).toBeUndefined();
    }
    expect(deCityProfile("de", { countryCode: "DE", name: "X", slug: "gutersloh", shadowed: true })).toBeUndefined();
    expect(deCityProfile("de", { countryCode: "DE", name: "X", slug: "gibtesnicht" })).toBeUndefined();
  });

  it("nennt den Ort, bleibt ein kurzer Absatz und endet als Satz", () => {
    const schlecht: string[] = [];
    for (const slug of SLUGS) {
      const name = nameVonSlug(slug);
      const s = deCityProfile("de", { countryCode: "DE", name, slug })!;
      if (!s.startsWith(`${name} liegt `)) schlecht.push(`${slug}: beginnt nicht mit dem Ortsnamen`);
      if (!s.endsWith(".")) schlecht.push(`${slug}: endet ohne Punkt`);
      if (s.includes('"') || s.includes("—")) schlecht.push(`${slug}: Typografie`);
      if (s.length < 180 || s.length > 560) schlecht.push(`${slug}: ${s.length} Zeichen`);
    }
    expect(schlecht.slice(0, 20).join("\n"), `${schlecht.length} Absätze außerhalb der Vorgaben`).toBe("");
  });

  it("macht aus der Beschreibung dieser Städte einen Satz statt eines Fragments", () => {
    // Das war der Befund: ohne Lead gab composeMetaDesc die blanke Vorlage zurück, auf 160
    // Zeichen gekappt – „… Luftfeuchtigkeit und Wind, dazu die stündliche und die". Geprüft
    // wird deshalb am ZUSAMMENGESETZTEN Ergebnis, nicht am Lead allein.
    const HAENGT = /\s(und|die|der|das|dem|den|des|dazu|sowie|mit|von|bei|eine|einer|einem)$/;
    const schlecht: string[] = [];
    for (const slug of OHNE_PORTRAIT) {
      const name = nameVonSlug(slug);
      const lead = deCityProfile("de", { countryCode: "DE", name, slug });
      const desc = composeMetaDesc(lead, seoDict("de").metaDesc(name, "Deutschland"));
      const kopf = desc.split(" — ")[0].replace(/…$/, "").trimEnd();
      if (!kopf.includes(name)) schlecht.push(`${slug}: Ortsname fehlt – „${kopf}"`);
      if (HAENGT.test(kopf)) schlecht.push(`${slug}: hängt – „…${kopf.slice(-40)}"`);
    }
    expect(OHNE_PORTRAIT.length).toBeGreaterThan(20);
    expect(schlecht.slice(0, 20).join("\n"), `${schlecht.length} Beschreibungen mit Fragment`).toBe("");
  });

  it("ist in Route und Seite hinter das handgeschriebene Porträt gehängt, nicht davor", () => {
    // Die Rangfolge ist der ganze Vertrag dieser Funktion, und sie steht an der Aufrufstelle,
    // nicht in ihr. Eine vertauschte Reihenfolge würde 124 muttersprachliche Absätze durch
    // zwei generierte Sätze ersetzen – und kein Test über die Funktion selbst sähe es.
    const stellen = [
      join(__dirname, "..", "..", "app", "(intl)", "[lang]", "weather", "[...slug]", "page.tsx"),
      join(__dirname, "..", "..", "components", "seo", "CityWeather.tsx"),
    ];
    for (const datei of stellen) {
      const src = readFileSync(datei, "utf8");
      expect(src, `${datei}: ruft deCityProfile nicht auf`).toContain("deCityProfile(");
      // NICHT MEHR AUF BENACHBARTHEIT, und das ist der Grund: dieser Waechter verlangte
      // `cityDescOverride(…) ?? deCityProfile(` unmittelbar hintereinander, und genau das war
      // ein Zufall der damaligen Kettenform, nicht der Vertrag. v1.41.11 schob am 11.10.2026
      // `usCityCopy("weather", …)` zwischen die beiden, v1.41.12/13 dann gb und au — und
      // machte diesen Waechter damit ROT. Nachgemessen statt vermutet: das Muster findet sich
      // in CityWeather.tsx bei `1631966a` (gruen) und nicht mehr bei `03aaabff` (rot). Die
      // drei Aenderungen sind ausgeliefert worden, ohne dass ein Volllauf sie gesehen hat.
      //
      // Geprueft wird darum jetzt die SACHE: das handgeschriebene Portraet steht in der Kette
      // VOR deCityProfile. Was dazwischen liegt, ist gleichgueltig — es sind Laendertore fuer
      // US, GB und AU, die auf einer deutschen Seite ohnehin `undefined` liefern.
      //
      // Zwei Formen sind zulaessig: direkt im Ausdruck (so in der (intl)-Route) oder als
      // vorberechnete Konstante `handProfile`, weil die Monats-FAQ weiter oben denselben Wert
      // braucht (siehe den Schalter `settingShown`).
      const vorberechnet = /const handProfile = cityDescOverride\(/.test(src);
      const portraet = vorberechnet
        ? src.indexOf("handProfile ??")
        : src.search(/cityDescOverride\([^)]*\)\s*\?\?/);
      expect(portraet, `${datei}: das handgeschriebene Portraet steht nicht in der Kette`)
        .toBeGreaterThan(-1);
      expect(portraet, `${datei}: Rangfolge vertauscht`).toBeLessThan(src.indexOf("deCityProfile("));
    }
  });
});

describe("Lead der Nebenansichts-Beschreibungen", () => {
  it("deckt jede Ansicht ab, für die es eine Vorlage gibt", () => {
    // Die Umsetzungstabelle ist die einzige Stelle, an der ein Name auseinanderlaufen kann –
    // „rain" dort, „nowcast" hier. Eine Vorlage, die sie nicht kennt, würde lautlos nie als
    // Lead erscheinen, und zwar ausgerechnet für die nachfragestärkste Ansicht.
    const ohne = DE_CITY_VIEWS.filter(
      (v) => !deVerticalLead(v === "nowcast" ? "rain" : v, "de", { countryCode: "DE", name: "X", slug: "berlin" }),
    );
    expect(ohne.join(", "), "Vorlage ohne Eintrag in der Umsetzungstabelle").toBe("");
  });

  it("liefert nichts für die kuratierten Einzelobjekte und die Zeitfenster", () => {
    // ski/beach/surf sind Skigebiete, Strände und Surfspots – keine Städte, und der Platzhalter
    // {city} trägt dort den Namen des Objekts. Die Zeitfenster tomorrow/weekend der Wetterseite
    // haben seit v1.37.6x eine eigene Vorlage und stehen deshalb NICHT mehr in dieser Liste.
    for (const fremd of ["ski", "beach", "surf", "faq"]) {
      expect(deVerticalLead(fremd, "de", { countryCode: "DE", name: "X", slug: "berlin" }), fremd).toBeUndefined();
    }
  });

  it("öffnet mit dem Produktwort oder dem Ortsnamen – nicht mit einem Breitengrad", () => {
    // Der Befund, den dieser Lead behebt: der sonnengeometrische Absatz beginnt mit
    // „<Ort> liegt bei 52,5°N" und genau dieser Satz überlebte den Schnitt.
    const schlecht: string[] = [];
    for (const slug of SLUGS) {
      const name = nameVonSlug(slug);
      for (const v of DE_CITY_VIEWS) {
        const lead = deVerticalLead(v === "nowcast" ? "rain" : v, "de", { countryCode: "DE", name, slug })!;
        const kopf = composeMetaDesc(lead, "BASIS").split(" — ")[0];
        if (/\d+,\d+\s*°/.test(kopf)) schlecht.push(`${v}/${slug}: Breitengrad im Lead`);
        if (!kopf.includes(name)) schlecht.push(`${v}/${slug}: Ortsname fehlt – „${kopf}"`);
      }
    }
    expect(schlecht.slice(0, 20).join("\n"), `${schlecht.length} schwache Leads`).toBe("");
  });

  it("ist am gemeinsamen Bauort eingehängt, vor dem sonnengeometrischen Absatz", () => {
    const src = readFileSync(join(__dirname, "city-vertical-meta.ts"), "utf8");
    expect(src, "deVerticalLead nicht aufgerufen").toContain("deVerticalLead(");

    // ── DIE ZUSICHERUNG IST DIE RANGFOLGE, ALSO WIRD DIE RANGFOLGE GEPRUEFT ────────────────
    //
    // Die Absicht: der deutsche Lead VOR dem sonnengeometrischen Absatz. Zwischen beiden duerfen
    // weitere LAENDERTORE stehen; sie schliessen einander per Konstruktion aus, weil jedes SEINE
    // Sprache UND sein Land verlangt.
    //
    // Dieser Test hat die Rangfolge zweimal ueber den ABSTAND geprueft, und beide Male ist der
    // Abstand gewachsen, ohne dass die Rangfolge verletzt war:
    //
    //     1. Fassung   die beiden Aufrufe unmittelbar nebeneinander
    //                  -> rot am franzoesischen Tor (05.10.2026)
    //     2. Fassung   ein Fenster von 200 Zeichen
    //                  -> rot bei fuenf Toren (nl, da, pl, ja dazu), gemessen 271 Zeichen
    //
    // Das Fenster auf 400 zu setzen waere der dritte Durchgang derselben Lockerung und beim
    // sechsten Markt wieder rot — und Hochsetzen ist von Abschwaechen nicht zu unterscheiden
    // ([[schwelle-aus-dem-zufall-statt-aus-der-hand]]). Ein Abstand in Zeichen ist auch gar nicht
    // die Eigenschaft, um die es geht: er misst, wie viele Tore dazwischenstehen, und das ist
    // erlaubt.
    //
    // Gemessen wird darum die Stellung der beiden in DERSELBEN `??`-KETTE. Das ist die Semantik
    // der Zusicherung: `??` faellt von links nach rechts durch, also entscheidet die Position in
    // der Kette, wer zuerst gefragt wird. Dass beide in einer Kette stehen, gehoert ausdruecklich
    // dazu — haette `cityVerticalContext` eine eigene Anweisung, waere die Rangfolge keine
    // Rangfolge mehr, und eine Pruefung, die nur die Reihenfolge im Datei-Text vergleicht, waere
    // schwaecher als das Fenster, das sie ersetzt.
    const chainOperanden = (quelle: string, nadel: string): string[] => {
      const i = quelle.indexOf(nadel);
      if (i === -1) return [];
      // Die INNERSTE Klammergruppe, die die Nadel umschliesst. Die Kette ist hier das erste
      // Argument von `composeMetaDesc(...)`, liegt also eine Klammerebene tief — ein Zaehler, der
      // bei der Anweisung beginnt, sieht ihre `??` nie auf Tiefe 0 und trennt dann gar nicht.
      let tiefe = 0, auf = -1;
      for (let k = i - 1; k >= 0; k--) {
        const c = quelle[k];
        if (c === ")" || c === "]") tiefe++;
        else if (c === "(" || c === "[") {
          if (tiefe === 0) { auf = k; break; }
          tiefe--;
        } else if (c === ";" || c === "}") break; // ueber die Anweisungsgrenze hinaus nicht suchen
      }
      if (auf === -1) return [];
      let zu = -1;
      tiefe = 0;
      for (let k = auf + 1; k < quelle.length; k++) {
        const c = quelle[k];
        if (c === "(" || c === "[") tiefe++;
        else if (c === ")" || c === "]") {
          if (tiefe === 0) { zu = k; break; }
          tiefe--;
        }
      }
      if (zu === -1 || zu < i) return [];
      const inhalt = quelle.slice(auf + 1, zu)
        // Kommentarzeilen raus: in der Kette steht ein niederlaendischer Kommentarblock, und ein
        // `??` in einem Kommentar waere ein Operand, den es nicht gibt.
        .split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
      // Auf `??` der obersten Ebene DIESER Gruppe trennen: ein Operand traegt Klammern mit
      // Argumenten, und ein `??` darin gehoerte einer inneren Kette.
      const teile: string[] = [];
      tiefe = 0;
      let start = 0;
      for (let k = 0; k < inhalt.length; k++) {
        const c = inhalt[k];
        if (c === "(" || c === "[") tiefe++;
        else if (c === ")" || c === "]") tiefe--;
        else if (tiefe === 0 && c === "?" && inhalt[k + 1] === "?") {
          teile.push(inhalt.slice(start, k));
          start = k + 2;
          k++;
        }
      }
      teile.push(inhalt.slice(start));
      return teile;
    };

    const kette = chainOperanden(src, "cityVerticalContext(");
    const iDe = kette.findIndex((t) => t.includes("deVerticalLead("));
    const iAllgemein = kette.findIndex((t) => t.includes("cityVerticalContext("));
    expect(iAllgemein, "cityVerticalContext steht in keiner ??-Kette mehr").toBeGreaterThanOrEqual(0);
    expect(
      iDe,
      "deVerticalLead steht nicht in derselben ??-Kette wie cityVerticalContext — die Rangfolge ist dann keine",
    ).toBeGreaterThanOrEqual(0);
    expect(
      iDe,
      `Rangfolge vertauscht: deVerticalLead ist Operand ${iDe}, cityVerticalContext Operand ${iAllgemein} derselben ??-Kette`,
    ).toBeLessThan(iAllgemein);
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
    const ueberbreit: string[] = [];
    for (const label of proben) {
      const roh = deCityTitle(label, "de", { countryCode: "DE", name: label, slug: "berlin" })!;
      const title = clampTitle(roh);
      if (!title.startsWith(`Wetter ${label}`)) schlecht.push(`${label}: Kopf verloren – „${title}"`);
      if (!/heute|morgen|16[\s-]Tage/.test(title)) schlecht.push(`${label}: kein Zeitfenster übrig – „${title}"`);
      // EINE GEMESSENE AUSNAHME, keine aufgeweichte Regel. clampTitle kürzt den Schwanz, aber
      // NIE den Ortsnamen – das ist Absicht und steht so in title-clamp.ts. Bleibt der Titel
      // trotzdem über dem Budget, liegt es an der Länge des Namens.
      //
      // Gemessen am 06.10.2026 über alle 369 deutschen Ortsnamen des Korpus: GENAU EINER
      // überschreitet, und zwar um zwei Einheiten – „Wetter Heppenheim an der Bergstraße heute
      // & morgen“ mit 64 gegen 62. Die alte Vorlage blieb dort mit 55 darunter, weil ihr Kopf
      // vor dem Trennzeichen kürzer war. Dafür behalten mit der neuen Vorlage 293 der 369
      // Titel das 16-Tage-Fenster statt bisher zwei. Zwei Einheiten bei EINEM Titel gegen den
      // nachfragestärksten Begriff bei 293 – der Tausch ist die Ausnahme wert, und die Zahl
      // steht unten als Ratsche, damit eine zweite Überschreitung auffällt.
      //
      // NACHGEMESSEN am 06.10.2026 bei 489 Namen: weiterhin GENAU EINER überbreit (derselbe,
      // mit 64), und 385 behalten das 16-Tage-Fenster. Die Ratsche hält also nicht, weil der
      // Korpus stehen geblieben wäre, sondern weil 120 neue Namen alle unter dem Deckel liegen.
      if (titleWidth(title) + TITLE_SUFFIX_WIDTH > TITLE_BUDGET) {
        ueberbreit.push(`${label}: ${titleWidth(title) + TITLE_SUFFIX_WIDTH} Einheiten`);
      }
    }
    expect(proben.length, "die Sonde sah keine Namen").toBeGreaterThan(100);
    expect(schlecht.slice(0, 20).join("\n"), `${schlecht.length} Titel außerhalb der Vorgaben`).toBe("");
    expect(ueberbreit.length, `${ueberbreit.length} überbreite Titel: ${ueberbreit.join(", ")}`).toBeLessThanOrEqual(1);
  });

  it("behält für die meisten deutschen Städte das 16-Tage-Fenster", () => {
    // Eine Ratsche, keine Null: ein langer Ortsname MUSS den Schwanz kürzen dürfen, und genau
    // dafür steht das Trennzeichen vor dem Horizontwort und nicht dahinter.
    //
    // GEPRÜFT WIRD MIT EINEM REGEX, nicht mit einer Zeichenkette. Die erste Fassung suchte
    // `.includes("16-Tage")`; als der Schwanz am 09.10.2026 auf „16 Tage“ (mit Leerzeichen)
    // verkürzt wurde, hätte sie NULL gefunden und wäre rot geworden — während die Zahl in
    // Wahrheit von 482 auf 566 STIEG. Ein Wächter, der auf dem Wortlaut sitzt, meldet die
    // Verbesserung als Ausfall.
    //
    // Messreihe:
    //   05.10.  124 Namen, Schwanz „– 16-Tage-Trend“     105 behalten ihn (vorher: ZWEI)
    //   06.10.  489 Namen, derselbe Schwanz              385
    //   09.10.  603 Namen, derselbe Schwanz              482  (121 verloren ihn)
    //   09.10.  603 Namen, Schwanz „– 16 Tage“           566  (+84, Kosten: keine)
    //
    // Die Zahl darf steigen, nie fallen — und weil der Korpus wächst, steht der ANTEIL daneben:
    // 566/603 sind 93,9 %.
    const titel = SLUGS.map((s) => clampTitle(deCityTitle(nameVonSlug(s), "de", { countryCode: "DE", name: "X", slug: s })!));
    const mit16 = titel.filter((t) => /16[\s-]Tage/.test(t)).length;
    expect(mit16, `nur ${mit16} von ${SLUGS.length} Titeln führen das Horizontwort`).toBeGreaterThanOrEqual(560);
    expect(mit16 / SLUGS.length, `Anteil ${(mit16 / SLUGS.length * 100).toFixed(1)} %`).toBeGreaterThanOrEqual(0.9);
    // Und „morgen“ darf dabei nicht verloren gehen — das war der Preis der verworfenen Variante
    // „heute – 16 Tage & morgen“ (601 Horizont, aber 37 Namen ohne „morgen“).
    expect(titel.filter((t) => t.includes("morgen")).length, "„morgen“ fehlt in Titeln").toBe(SLUGS.length);
  });
});

describe("Titel der deutschen Nebenansichten", () => {
  it("gilt nur für Deutsch, nur für deutsche Orte, und nur wo eine Vorlage hinterlegt ist", () => {
    for (const lang of ["en", ...TRANSLATION_LANGS].filter((l) => l !== "de")) {
      expect(deViewTitle("rain", "Berlin", lang, { countryCode: "DE" }), lang).toBeUndefined();
    }
    for (const cc of ["AT", "IT", ""]) {
      expect(deViewTitle("rain", "Rom", "de", { countryCode: cc }), cc).toBeUndefined();
    }
    // Ansichten ohne eigenen Titel bleiben bei der gemeinsamen Vorlage – das ist kein Mangel,
    // sondern die Regel: geändert wird nur, wo der Deckel messbar etwas abschneidet.
    for (const ohne of ["history", "besttime", "ski"]) {
      expect(deViewTitle(ohne, "Berlin", "de", { countryCode: "DE" }), ohne).toBeUndefined();
    }
    expect(deViewTitle("rain", "Berlin", "de", { countryCode: "de" })).toBeTruthy();
    expect(deViewTitle("uv", "Berlin", "de", { countryCode: "DE" })).toBeTruthy();
    // 06.10.2026 dazugekommen: `klimatabelle <stadt>` ist die gemessene Suchformel.
    expect(deViewTitle("climate", "Berlin", "de", { countryCode: "DE" })).toContain("Klimatabelle");
    // Und „heute" muss VOR dem Trennzeichen stehen, sonst frisst der Deckel es: es ist bei beiden
    // Ansichten die häufigste Fortsetzung der Anfrage.
    for (const view of ["pollen", "air"]) {
      const t = deViewTitle(view, "Berlin", "de", { countryCode: "DE" })!;
      expect(t, view).toContain("heute");
      expect(t.indexOf("heute"), `${view}: „heute" steht hinter dem Trennzeichen`).toBeLessThan(t.indexOf(" – "));
      expect(clampTitle(t), `${view}: „heute" überlebt den Deckel nicht`).toContain("heute");
    }
    // „AQI" und „PM2,5" gehören NICHT in den deutschen Titel: `aqi` führt im deutschen Markt auf
    // eine Hotelmarke. Gemessen am 06.10.2026, und hier festgehalten, damit es nicht zurückkommt.
    expect(deViewTitle("air", "Berlin", "de", { countryCode: "DE" })).not.toContain("AQI");

    // ── 08.10.2026: solar bekommt „Solarwetter", und ZWEI Begriffe bleiben draußen ──────────
    const solar = deViewTitle("solar", "Berlin", "de", { countryCode: "DE" })!;
    expect(solar).toContain("Solarwetter");
    expect(solar).toContain("PV-Ertrag");
    // „Sonnenstunden" ist nach Trends das stärkste der Solarwörter (Mittel 28,7 gegen 11,1 für
    // „pv ertrag") und gehört trotzdem NICHT hierher: die Trefferliste zu
    // `sonnenstunden <stadt>` besteht aus Klima-Seiten (klimatabelle.de, climate-data.org,
    // klima.org, wetter24 „Klima Dortmund"). Das ist klimatologische Absicht, nicht
    // Solarprognose. Wer es hier einsetzt, holt die falsche Absicht ab.
    expect(solar, "Sonnenstunden ist Klima-Absicht und gehoert an die Klimatabelle")
      .not.toContain("Sonnenstunden");

    // ── Und flood bleibt ABSICHTLICH ohne deutschen Titel ───────────────────────────────────
    // Gemessen hat diese Ansicht die stärkste Ortsnachfrage von allen verbliebenen:
    // `pegel köln` → aktuell · rhein · 14 tage · elwis · vorhersage · prognose,
    // `pegel koblenz` → 14 tage · prognose, `pegel passau` → donau · inn · prognose.
    // Das ist Vorhersage-Absicht, nicht Behörden-Absicht — und genau was diese Seite tut.
    //
    // Sie zeigt aber KEINEN Pegel. `flood.faqA2` sagt es selbst: „Diese Seite zeigt den
    // simulierten Flussabfluss aus dem GloFAS-Hydrologiemodell" und ersetzt keine amtlichen
    // Warnungen. Ein Titel mit „Pegel" wäre ein Versprechen in Zentimetern, das die Seite in
    // Kubikmetern pro Sekunde beantwortet. Das Wort kommt erst mit den Daten (PEGELONLINE),
    // nicht vorher. Und `hochwasser <stadt> heute` ist ohnehin eine Behörden-Trefferliste
    // (dortmund.de, hochwasserzentralen.de, DWD-Warnkarte, flussgebiete.nrw.de).
    expect(deViewTitle("flood", "Köln", "de", { countryCode: "DE" })).toBeUndefined();
    // `longrange` und `history` bleiben ABSICHTLICH ohne deutschen Titel: beide Familien stehen
    // in RETIRED_VIEWS, sind also noindex und aus der Sitemap. Die Nachfrage ist da - „30 Tage"
    // in 153 von 200 Staedten, „wetterrückblick <stadt>" mit Jahres- und Stadtteilzusaetzen -,
    // aber ein Titel auf einer nicht indexierten Seite kauft nichts. Das ist eine Tor-Frage.
    expect(deViewTitle("longrange", "Berlin", "de", { countryCode: "DE" })).toBeUndefined();
  });

  it("überlebt den Deckel – anders als die gemeinsame Vorlage", () => {
    // Die Zusage ist nicht „der Titel ist schöner", sondern „der Schwanz ist noch da". Geprüft
    // am GEKÜRZTEN Ergebnis über alle 173 Ortsnamen, und gegen die alte Vorlage gemessen.
    const alt: Record<string, string> = {
      rain: "Regenradar {c} – Regen in den nächsten 2 Stunden",
      uv: "UV-Index {c} – Sonnenschutz & 7-Tage-Vorhersage",
    };
    const schwanz: Record<string, RegExp> = { rain: /jetzt|heute|morgen/, uv: /7-Tage|heute/ };
    for (const view of ["rain", "uv"]) {
      let neuOk = 0;
      let altOk = 0;
      for (const slug of SLUGS) {
        const name = nameVonSlug(slug);
        const neu = clampTitle(deViewTitle(view, name, "de", { countryCode: "DE" })!);
        if (schwanz[view].test(neu)) neuOk++;
        if (schwanz[view].test(clampTitle(alt[view].replace("{c}", name)))) altOk++;
        expect(neu.startsWith(`${view === "rain" ? "Regenradar" : "UV-Index"} ${name}`), `${view}/${slug}: Kopf verloren`).toBe(true);
        expect(titleWidth(neu) + TITLE_SUFFIX_WIDTH, `${view}/${slug} zu breit`).toBeLessThanOrEqual(TITLE_BUDGET);
      }
      // Gemessen am 05.10.2026: die alte Vorlage behielt ihren Schwanz bei NULL der 173 Namen
      // (rain) bzw. nur bei den kürzesten (uv). Die neue muss deutlich darüber liegen.
      expect(neuOk, `${view}: nur ${neuOk} von ${SLUGS.length} behalten den Schwanz`).toBeGreaterThanOrEqual(150);
      expect(neuOk, `${view}: die neue Vorlage ist nicht besser als die alte (${neuOk} gegen ${altOk})`).toBeGreaterThan(altOk);
    }
  });

  // ── DER DECKEL SITZT JETZT IN deViewTitle — UND DAS WIRD HIER ÜBER DIE GANZE TABELLE GEPRÜFT ─
  //
  // Bis zum 09.10.2026 ging dieser Zweig durch GAR KEINEN Deckel: die Route schreibt
  // `deViewTitle(…) ?? ps(…)`, und nur `ps()` geht durch `maybeClampTitle`. Der Kommentar an
  // der Vorlagentabelle behauptete das Gegenteil („Der Aufrufer reicht das Ergebnis an
  // clampTitle weiter"), weshalb es niemandem aufgefallen ist.
  //
  // Der Test darüber prüft ZWEI der sechs Ansichten (rain und uv) und kappte selbst, statt die
  // Funktion kappen zu lassen — also prüfte er, was clampTitle tut, und nicht, was die Seite
  // ausliefert. Dieser hier nimmt das Ergebnis von `deViewTitle` so, wie die Route es in die
  // Next-Metadaten gibt, und fährt ALLE Vorlagen über ALLE Namen der Ortstabelle.
  //
  // Drei Zusagen, zwei davon Nullen:
  //   (a) kein Titel über dem Rumpfbudget von 49 Einheiten,
  //   (b) keiner ohne seinen Ortsnamen — sonst teilen sich zwei Städte einen Titel,
  //   (c) das Kopfwort — das gemessene Suchwort der Ansicht — bei JEDEM Ort.
  // Die vierte ist eine Ratsche: wie oft der Schwanz GANZ wegfällt. Die Zahlen sind die
  // Messung vom 09.10.2026 über 603 Namen, nicht gerundete Wunschwerte, und sie dürfen fallen,
  // nie steigen.
  it("hält bei JEDEM der 603 Ortsnamen Budget, Ortsnamen und Kopfwort — alle sechs Ansichten", () => {
    const KOPFWORT: Record<string, string> = {
      rain: "Regenradar", uv: "UV-Index", climate: "Klimatabelle",
      pollen: "Pollenflug", air: "Luftqualität", solar: "Solarwetter",
    };
    /** Wie oft der Schwanz am 09.10.2026 ganz wegfiel. Darf sinken, nicht steigen. */
    const OHNE_SCHWANZ: Record<string, number> = {
      rain: 4, uv: 68, climate: 11, pollen: 7, air: 33, solar: 25,
    };
    // Die abgeleitete Liste und die Messung müssen dieselben Ansichten kennen – sonst prüft
    // der Wächter vier Vorlagen, während sechs ausgeliefert werden.
    expect(DE_TITEL_ANSICHTEN.slice().sort()).toEqual(Object.keys(KOPFWORT).sort());

    const ueber: string[] = [];
    const ohneName: string[] = [];
    const ohneKopfwort: string[] = [];
    for (const view of DE_TITEL_ANSICHTEN) {
      let ohneSchwanz = 0;
      for (const slug of SLUGS) {
        const name = nameVonSlug(slug);
        const t = deViewTitle(view, name, "de", { countryCode: "DE" })!;
        expect(t, `${view}/${slug}: keine Vorlage`).toBeTruthy();
        if (titleWidth(t) > TITLE_BODY_BUDGET) ueber.push(`${view}/${slug}: ${titleWidth(t)} – „${t}"`);
        if (!t.includes(name)) ohneName.push(`${view}/${slug}: „${t}"`);
        if (!t.includes(KOPFWORT[view])) ohneKopfwort.push(`${view}/${slug}: „${t}"`);
        if (!t.includes(" – ")) ohneSchwanz++;
      }
      expect(
        ohneSchwanz,
        `${view}: der Schwanz fällt bei ${ohneSchwanz} von ${SLUGS.length} Namen ganz weg (gemessen waren ${OHNE_SCHWANZ[view]})`,
      ).toBeLessThanOrEqual(OHNE_SCHWANZ[view]);
    }
    expect(SLUGS.length, "die Sonde sah keine Namen").toBeGreaterThan(500);
    expect(ueber.slice(0, 8).join("\n"), `${ueber.length} Titel über dem Budget`).toBe("");
    expect(ohneName.slice(0, 8).join("\n"), `${ohneName.length} Titel ohne Ortsnamen`).toBe("");
    expect(ohneKopfwort.slice(0, 8).join("\n"), `${ohneKopfwort.length} Titel ohne Kopfwort`).toBe("");
  });

  it("ist in beiden Routen vor die gemeinsame Vorlage gehängt", () => {
    const stellen: [string, string][] = [
      [join(__dirname, "..", "..", "app", "(intl)", "[lang]", "rain-nowcast", "[...slug]", "page.tsx"), "nowcastTitle"],
      [join(__dirname, "..", "..", "app", "(intl)", "[lang]", "uv-index", "[...slug]", "page.tsx"), "ps("],
    ];
    for (const [datei, gemeinsam] of stellen) {
      const src = readFileSync(datei, "utf8");
      expect(src, `${datei}: deViewTitle nicht aufgerufen`).toContain("deViewTitle(");
      expect(src, `${datei}: gemeinsame Vorlage verschwunden`).toContain(gemeinsam);
      expect(src, `${datei}: Rangfolge vertauscht`).toMatch(/deTitle \?\?|deViewTitle\([^)]*\)\s*\?\?/);
    }
  });
  it("gibt den Zeitvarianten die Wortstellung der Suchformel – und einen kürzbaren Schwanz", () => {
    // ZWEI ZUSAGEN, und die zweite ist die wichtigere.
    //
    // 1. Der Titel beginnt mit „Wetter <ort>". Das ist die Formel aus JEDER der 200 geprüften
    //    Autovervollständigungen (`wetter <stadt> <fenster>`), und zwei der vier gemeinsamen
    //    Vorlagen drehten sie um: „Stündliche Wettervorhersage für {c}" und
    //    „{c} 14-Tage-Wettervorhersage".
    //
    // 2. Der Titel hat ein Trennzeichen, also etwas, das clampTitle abwerfen KANN. Ohne das läuft
    //    er bei langen Ortsnamen einfach über: gemessen über alle Namen des Korpus waren das 37
    //    überbreite Titel bei der stündlichen Vorlage und 4 bei der 14-Tage-Vorlage. Dieser Test
    //    rechnet die alte Zahl mit, damit die Behauptung nicht unbelegt dasteht.
    const ALT: Record<string, string> = {
      hourly: "Stündliche Wettervorhersage für {c}",
      "14-days": "{c} 14-Tage-Wettervorhersage",
      weekend: "Wetter {c} am Wochenende – Vorhersage",
      tomorrow: "Wetter {c} morgen – stündliche Vorhersage",
    };
    expect(DE_VARIANTEN.slice().sort()).toEqual(["14-days", "hourly", "tomorrow", "weekend"]);

    let altUeber = 0;
    for (const variant of DE_VARIANTEN) {
      let ueber = 0;
      for (const slug of SLUGS) {
        const name = nameVonSlug(slug);
        const roh = deVariantTitle(variant, name, "de", { countryCode: "DE" })!;
        expect(roh, `${variant}/${slug}: keine Vorlage`).toBeTruthy();
        expect(roh.startsWith(`Wetter ${name}`), `${variant}/${slug}: beginnt nicht mit „Wetter ${name}"`).toBe(true);
        expect(/ – /.test(roh), `${variant}/${slug}: kein Trennzeichen, also nichts zum Kürzen`).toBe(true);
        const kurz = clampTitle(roh);
        expect(kurz.startsWith(`Wetter ${name}`), `${variant}/${slug}: Kopf verloren – „${kurz}"`).toBe(true);
        if (titleWidth(kurz) + TITLE_SUFFIX_WIDTH > TITLE_BUDGET) ueber++;
        if (titleWidth(clampTitle(ALT[variant].replace("{c}", name))) + TITLE_SUFFIX_WIDTH > TITLE_BUDGET) altUeber++;
      }
      // Eine Überschreitung ist zugelassen, und es ist die gemessene Ausnahme: der längste
      // deutsche Ortsname des Korpus. Mehr als eine wäre ein neuer Fall.
      expect(ueber, `${variant}: ${ueber} überbreite Titel`).toBeLessThanOrEqual(1);
    }
    // Gemessen am 06.10.2026: 42 überbreite Titel über die vier alten Vorlagen zusammen (37 +
    // 4 + 1 + 0). Die Zahl steht hier, damit eine Verbesserung belegt ist und nicht behauptet.
    expect(altUeber, `die alten Vorlagen waren ${altUeber}-mal überbreit`).toBeGreaterThanOrEqual(30);
  });

  it("verweigert die Variantentitel außerhalb von de+DE", () => {
    for (const lang of ["en", ...TRANSLATION_LANGS].filter((l) => l !== "de")) {
      expect(deVariantTitle("hourly", "Berlin", lang, { countryCode: "DE" }), lang).toBeUndefined();
    }
    for (const cc of ["AT", "CH", "IT", ""]) {
      expect(deVariantTitle("hourly", "Zürich", "de", { countryCode: cc }), cc).toBeUndefined();
    }
    // Eine Variante ohne Vorlage gibt undefined zurück und nicht etwa den Ortsnamen allein.
    expect(deVariantTitle("3-days", "Berlin", "de", { countryCode: "DE" })).toBeUndefined();
  });

  it("hängt die deutschen Titel in BEIDEN Zweigen der Wetter-Route vor die gemeinsame Vorlage", () => {
    // Der Fallback-Zweig trug den Kommentar „Same treatment as the curated branch above" und
    // bekam die Gleichbehandlung beim TITEL nicht – ein geokodierter deutscher Ort behielt die
    // gemeinsame Vorlage. Dieser Test hält beide Zweige zusammen.
    const route = readFileSync(
      join(__dirname, "..", "..", "app", "(intl)", "[lang]", "weather", "[...slug]", "page.tsx"),
      "utf8",
    );
    expect((route.match(/deVariantTitle\(/g) ?? []).length,
      "deVariantTitle muss in beiden Zweigen stehen").toBeGreaterThanOrEqual(2);
    expect((route.match(/deCityTitle\(/g) ?? []).length,
      "deCityTitle muss in beiden Zweigen stehen").toBeGreaterThanOrEqual(2);
    for (const stelle of route.split("const title = clampTitle(").slice(1)) {
      expect(stelle.slice(0, 40), `eine Titelstelle ohne deutsche Schicht: ${stelle.slice(0, 40)}`)
        .toMatch(/de(Fb)?Title/);
    }
    const klima = readFileSync(join(__dirname, "..", "..", "components", "seo", "ClimateCityView.tsx"), "utf8");
    expect(klima, "ClimateCityView ruft deViewTitle nicht auf").toContain('deViewTitle("climate"');
  });

});

describe("deutsche Ortsfakten", () => {
  it("hat zu jedem deutschen Stadtporträt auch Fakten – aber darf darüber hinausgehen", () => {
    // EINE TEILMENGE, KEINE GLEICHHEIT, und die Richtung ist der ganze Punkt.
    //
    // Das Stadtporträt (city-desc-overrides) verlangt ALLE 34 Sprachen; ein neuer Schlüssel
    // dort kostet 34 übersetzte Absätze. Diese Fakten sind deutsch und sonst nichts, also
    // kostet ein neuer Schlüssel hier vier Felder. Die beiden Töpfe dürfen deshalb NICHT
    // gleich groß sein – stand 05.10.2026 sind es 124 Porträts und 173 Faktensätze, und die
    // 49 zusätzlichen sind genau die deutschen Städte ab 50.000 Einwohnern, die bisher auf
    // ihren Nebenansichten gar keinen ortsgenauen Text trugen.
    //
    // Die Richtung, die trotzdem gelten MUSS: kein Porträt ohne Fakten. Sonst hätte eine Stadt
    // auf /weather einen handgeschriebenen Absatz und auf ihren achtzehn Nebenansichten nichts
    // – also genau die Lücke, gegen die diese Datei gebaut wurde.
    const portraits = new Set(
      CITY_DESC_OVERRIDE_KEYS.filter((k) => k.startsWith("de/")).map((k) => k.slice(3)),
    );
    expect(portraits.size, "keine deutschen Porträts gefunden – die Sonde misst sich selbst").toBeGreaterThan(100);
    const nurPortrait = [...portraits].filter((s) => !DE_STADT_FAKTEN[s]);
    expect(nurPortrait.join(", "), "Porträt ohne Fakten").toBe("");
    expect(SLUGS.length, "die Faktentabelle ist kleiner als der Porträt-Korpus").toBeGreaterThanOrEqual(portraits.size);
  });

  it("hat keinen nahen Zwilling – keine zwei Städte teilen ein Drittel ihrer Wortfolgen", () => {
    // DER NAHE ZWILLING, den die Gleichheitsprüfung nicht sieht. Bei 173 Städten – 46 davon in
    // Nordrhein-Westfalen – liegt die Versuchung nah, denselben Satz mit einem anderen Fluss
    // noch einmal zu schreiben. Exakt gleich ist er dann nicht mehr, nahezu gleich schon:
    // Herford und Osnabrück teilten 14 von 23 Sechs-Wort-Folgen, Düsseldorf und Neuss 11 von 20.
    //
    // ZWEI ENTSCHEIDUNGEN, und die erste war beim ersten Versuch falsch:
    //
    // 1. Gemessen wird der ANTEIL je Städtepaar, nicht die Zahl der geteilten Folgen. Die erste
    //    Fassung verbot jede wiederholte Sechs-Wort-Folge und meldete 328 Treffer – darunter
    //    „die Winter bleiben mild und nass" und „sammelt sich an klaren Nächten Kaltluft". Das
    //    sind idiomatische deutsche Wetterwendungen; 173 Städten 173 verschiedene Umschreibungen
    //    dafür abzuverlangen, erzwingt gestelztes Deutsch. Ein geteiltes Idiom ist kein
    //    Zwilling, ein geteiltes Drittel schon.
    //
    // 2. Sechs-Wort-Folgen statt Jaccard über Einzelwörter. Jaccard misst auf deutschem
    //    Fließtext vor allem die Stoppwörter, und zwei völlig verschiedene Sätze kommen sich
    //    darin bereits nahe. Eine wörtliche Folge von sechs Wörtern entsteht nicht zufällig.
    //
    // Die Schwelle ist am entzwillingten Korpus gemessen (05.10.2026): höchstes Paar 27 %,
    // Median der 180 Paare mit Überlappung bei 6 %. 33 % lässt Luft und fängt trotzdem jeden
    // der fünfzehn Fälle, die dieser Lauf auseinanderschreiben musste.
    //
    // NACHGEMESSEN am 06.10.2026 bei 449 Einträgen: 445 Paare mit Überlappung, Median
    // unverändert 6 %, Spitze 28 %. Dazwischen war die Spitze auf 32 % geklettert – vier Paare
    // ein Sechs-Wort-Stück unter der Schwelle, weil benachbarte Orte denselben Gedanken mit
    // getauschten Synonymen tragen (emmerich ~ grevenbroich, frankenthal ~ ludwigshafen,
    // datteln ~ herten, burg-bei-magdeburg ~ kothen). EIN GRÜNER LAUF IST HIER ALSO KEIN
    // BEFUND: der Abstand zur Schwelle gehört mitgemessen, sonst wächst der Korpus still in
    // sie hinein. Die Messung steht als Sonde in scratchpad/sonde_zwillinge.py.
    const folgen = (s: string): Set<string> => {
      const w = s.toLowerCase().replace(/[.,;:–]/g, " ").split(/\s+/).filter(Boolean);
      const out = new Set<string>();
      for (let i = 0; i + 6 <= w.length; i++) out.add(w.slice(i, i + 6).join(" "));
      return out;
    };
    const proStadt = new Map<string, Set<string>>();
    for (const slug of SLUGS) {
      const f = DE_STADT_FAKTEN[slug];
      proStadt.set(slug, new Set([...folgen(f.praegung), ...folgen(f.zweitens)]));
    }
    const zwillinge: string[] = [];
    let verglichen = 0;
    for (let i = 0; i < SLUGS.length; i++) {
      for (let j = i + 1; j < SLUGS.length; j++) {
        const a = proStadt.get(SLUGS[i])!;
        const b = proStadt.get(SLUGS[j])!;
        verglichen++;
        if (!a.size || !b.size) continue;
        let gemeinsam = 0;
        for (const x of a) if (b.has(x)) gemeinsam++;
        const anteil = gemeinsam / Math.min(a.size, b.size);
        if (anteil >= 0.33) {
          zwillinge.push(`${SLUGS[i]} ~ ${SLUGS[j]}: ${Math.round(anteil * 100)} % (${gemeinsam} Folgen)`);
        }
      }
    }
    expect(verglichen, "die Sonde hat kein Paar verglichen").toBeGreaterThan(10000);
    expect(zwillinge.slice(0, 15).join("\n"), `${zwillinge.length} nahe Zwillinge`).toBe("");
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
      // Sie ist eine FORMPRÜFUNG und kein geschlossenes Vokabular: wer eine weitere
      // Präposition braucht („über der Spree“ fiel beim Einbau von Bautzen durch),
      // trägt sie hier nach. Verboten bleibt, was mit Artikel oder Verb beginnt und damit
      // hinter „{name} liegt …“ nicht mehr trägt.
      if (!/^(an|am|im|in|auf|über|unter|bei|zwischen|vor|dort|hoch|mitten|beiderseits|nahe|unmittelbar|rund|nördlich|südlich|östlich|westlich|nordöstlich|nordwestlich|südöstlich|südwestlich|oberhalb|unterhalb)\b/.test(f.lage)) {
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

describe("Lagesatz für deutsche Orte ohne Fakteneintrag", () => {
  const ORTE = Object.keys(DE_ORTSLAGEN);
  const name = (slug: string) =>
    slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  const satz = (slug: string) =>
    deCityProfile("de", { countryCode: "DE", slug, name: name(slug) })!;

  it("hat Einträge, und zwar eine dreistellige Zahl", () => {
    // Eine Sonde, die nichts liest, ist grün und wertlos. 132 bei der Einführung (08.10.2026),
    // 137 nach der Erweiterung der Reichweite auf 22 km (09.10.). Die Zahl darf steigen.
    expect(ORTE.length).toBeGreaterThanOrEqual(137);
  });

  it("wählt den Bezugsort nicht blind nach Nähe", () => {
    // Die Zusage ist konkret: die Stadtteile, deren Anker am 09.10.2026 auf einen Vorort zeigte,
    // zeigen jetzt auf ihre Stadt. Das ist die Liste, die den Mangel ausgelöst hat – sie steht
    // hier als Zusage, damit eine Neuerzeugung der Tabelle sie nicht still zurückdreht.
    const SOLL: Record<string, string> = {
      poppenbuttel: "Hamburg", sasel: "Hamburg", schnelsen: "Hamburg",
      zehlendorf: "Berlin", staaken: "Berlin", vegesack: "Bremen",
      ohligs: "Solingen", kalk: "Köln", "stuttgart-muhlhausen": "Stuttgart",
      lutgendortmund: "Dortmund",
      // Und die drei, die absichtlich bei ihrem Nachbarort bleiben – die Zahlen stehen im
      // Dateikopf von de-city-districts.ts. Sie sind mit aufgeführt, damit ein stilles
      // Verschieben der Decke auffällt.
      buer: "Gladbeck", langendreer: "Witten", wattenscheid: "Gelsenkirchen",
      // Und die vier, bei denen der NÄCHSTE schon der richtige war.
      neheim: "Arnsberg", opladen: "Leverkusen", gonsenheim: "Mainz", neubruck: "Grevenbroich",
    };
    const falsch: string[] = [];
    for (const [slug, ort] of Object.entries(SOLL)) {
      const l = DE_ORTSLAGEN[slug];
      if (!l) falsch.push(`${slug}: fehlt in der Tabelle`);
      else if (l.ort !== ort) falsch.push(`${slug}: ${l.ort} statt ${ort}`);
    }
    expect(falsch.join("\n"), `${falsch.length} Bezugsorte abweichend`).toBe("");
  });

  it("liefert nichts in einer anderen Sprache und nichts außerhalb Deutschlands", () => {
    for (const lang of ["en", ...TRANSLATION_LANGS].filter((l) => l !== "de")) {
      expect(deCityProfile(lang, { countryCode: "DE", slug: ORTE[0], name: "Altona" }), lang).toBeUndefined();
    }
    for (const cc of ["AT", "CH", "NL", ""]) {
      expect(deCityProfile("de", { countryCode: cc, slug: ORTE[0], name: "Altona" }), cc).toBeUndefined();
    }
  });

  it("überschneidet sich NICHT mit den Ortsfakten", () => {
    // Ein Slug in beiden Tabellen wäre ein toter Eintrag: deCityProfile nimmt die Fakten und
    // kommt an der Lage nie vorbei. Das fällt ohne Prüfung nicht auf.
    const doppelt = ORTE.filter((s) => deStadtFakten(s) !== undefined);
    expect(doppelt.join(", "), `${doppelt.length} Slugs stehen in beiden Tabellen`).toBe("");
  });

  it("nennt als Bezugsort nur Orte, die selbst einen Fakteneintrag haben", () => {
    // Der Satz schickt den Leser zu diesem Ort. Hat der kein Porträt, führt der Verweis auf
    // eine Seite, die selbst nur die Vorlage trägt.
    const NAMEN = new Map(
      OUTLOOK_CITIES.filter((c) => c.countryCode.toUpperCase() === "DE").map((c) => [c.name, slugify(c.name)]),
    );
    const ohne: string[] = [];
    for (const s of ORTE) {
      const ort = DE_ORTSLAGEN[s].ort;
      const ortSlug = NAMEN.get(ort);
      if (!ortSlug || !deStadtFakten(ortSlug)) ohne.push(`${s} -> ${ort}`);
    }
    expect(ohne.slice(0, 10).join("\n"), `${ohne.length} Bezugsorte ohne Fakteneintrag`).toBe("");
  });

  it("bleibt innerhalb der gemessenen Reichweite", () => {
    // Über 22 km ist der Ort kein brauchbarer Anker mehr, und darunter ist die Himmelsrichtung
    // bei weniger als 2 km Rauschen – darum fängt der Satz dort anders an. Die Reichweite war
    // bis zum 09.10.2026 15 km; das schloss fünf indexierbare Seiten aus, darunter `bergedorf`
    // mit der stärksten Nachfrage der Menge.
    for (const s of ORTE) {
      const l = DE_ORTSLAGEN[s];
      expect(l.km, `${s}: ${l.km} km`).toBeGreaterThan(0);
      expect(l.km, `${s}: ${l.km} km`).toBeLessThanOrEqual(22);
      if (l.km < 2) expect(satz(s), s).toContain("mitten in");
      // ASCII-blind war die erste Fassung: sie prüfte „ost" und „sued", die Richtung heißt
      // aber „östlich" und „südlich". Hier stehen die acht Adjektive ausgeschrieben.
      else expect(satz(s), s).toMatch(
        /liegt rund \d+ km (nördlich|nordöstlich|östlich|südöstlich|südlich|südwestlich|westlich|nordwestlich) von /,
      );
    }
  });

  it("behauptet Position und NICHT Zugehörigkeit", () => {
    // Langendreer liegt 2,8 km von Witten und gehört zu Bochum. Die Seiten weisen keinen Träger
    // aus, also darf der Satz keinen nennen. „liegt rund 3 km nordwestlich von Witten" stimmt in
    // beiden Fällen, „ist ein Stadtteil von Witten" nicht.
    const VERBOTEN = [/Stadtteil von/i, /Ortsteil von/i, /gehört zu/i, /Bezirk von/i, /Teil von/i];
    const schlecht: string[] = [];
    for (const s of ORTE) {
      for (const v of VERBOTEN) if (v.test(satz(s))) schlecht.push(`${s}: ${satz(s)}`);
    }
    expect(schlecht.slice(0, 5).join("\n"), `${schlecht.length} Sätze behaupten Zugehörigkeit`).toBe("");
  });

  it("nennt den Ort selbst und den Bezugsort, und endet mit einem Punkt", () => {
    for (const s of ORTE) {
      const t = satz(s);
      expect(t.endsWith("."), `${s}: „${t}"`).toBe(true);
      // Gegen den LOKALISIERTEN Namen: in der Tabelle steht „Munich", im Satz „München".
      expect(t, s).toContain(localizedCity(DE_ORTSLAGEN[s].ort, "de", "DE"));
      // Der eigene Name steht am ANFANG – das ist die Stelle, die das Snippet behält. Geprüft
      // wird der Satzbeginn und nicht die Position des Bezugsorts: bei „Bonn-Hardtberg … von
      // Bonn" steht der Bezugsort auch an Stelle 0, und die erste Fassung dieses Tests fiel
      // genau darüber.
      expect(t.startsWith(`${name(s)} liegt`), `${s}: beginnt nicht mit dem eigenen Namen – „${t}"`).toBe(true);
    }
  });

  it("taugt als Snippet-Lead: lang genug für composeMetaDesc, und 132 verschiedene Sätze", () => {
    const alle = new Set<string>();
    for (const s of ORTE) {
      const t = satz(s);
      expect(t.length, `${s}: Lead nur ${t.length} Zeichen`).toBeGreaterThanOrEqual(28);
      expect(t.length, `${s}: Lead ${t.length} Zeichen, das frisst die Vorlage`).toBeLessThanOrEqual(80);
      alle.add(t);
    }
    // Zehn Satzrümpfe sind doppelt belegt (zwei Stadtteile liegen wirklich gleich weit), die
    // VOLLEN Sätze müssen trotzdem alle verschieden sein – der eigene Name steht ja davor.
    expect(alle.size, "zwei Orte mit identischem Satz").toBe(ORTE.length);
  });

  it("nennt den Bezugsort deutsch und nicht englisch", () => {
    // Die Zuordnung stammt aus lib/outlook-cities, und dort stehen die englischen Exonyme. Ohne
    // localizedCity stand im deutschen Snippet „Bogenhausen liegt rund 3 km nordöstlich von
    // Munich." Gefunden hat das nicht der Test, sondern das LESEN der fertigen Snippets.
    const ENGLISCH = ["Munich", "Cologne", "Nuremberg", "Hanover", "Brunswick", "Bavaria", "Hesse"];
    const schlecht: string[] = [];
    for (const s of ORTE) {
      for (const e of ENGLISCH) if (satz(s).includes(e)) schlecht.push(`${s}: ${satz(s)}`);
    }
    expect(schlecht.slice(0, 6).join("\n"), `${schlecht.length} Sätze mit englischem Ortsnamen`).toBe("");
  });

  it("trägt die deutsche Typografie", () => {
    for (const s of ORTE) {
      const t = satz(s);
      expect(t, s).not.toMatch(/["']/);
      expect(t, s).not.toContain("—");
      expect(t, s).not.toMatch(/\s{2}/);
    }
  });
});

describe("deutsche H1 der Nebenansichten", () => {
  it("deckt genau die zwei Ansichten, deren Titel ein anderes Produktwort trug", () => {
    expect(DE_H1_VIEWS.slice().sort()).toEqual(["climate", "solar"]);
    // Die anderen vier trugen das richtige Wort schon – das war gemessen, nicht geraten, und
    // meine erste Behauptung („alle sechs H1 sind veraltet") war falsch.
    for (const schon of ["rain", "uv", "pollen", "air"]) {
      expect(deViewH1(schon, "Dortmund", "Deutschland", "de", { countryCode: "DE" }), schon).toBeUndefined();
    }
  });

  it("trägt dasselbe Produktwort wie der Titel derselben Ansicht", () => {
    // Das ist der ganze Zweck: Titel und Überschrift dürfen nicht auseinanderlaufen.
    const PAARE: [string, string][] = [["solar", "Solarwetter"], ["climate", "Klimatabelle"]];
    for (const [view, wort] of PAARE) {
      const titel = deViewTitle(view, "Dortmund", "de", { countryCode: "DE" })!;
      const h1 = deViewH1(view, "Dortmund", "Deutschland", "de", { countryCode: "DE" })!;
      expect(titel, `${view}: Titel ohne ${wort}`).toContain(wort);
      expect(h1, `${view}: H1 ohne ${wort}`).toContain(wort);
      // Und die alten Wörter dürfen nicht zurückkommen.
      expect(h1, `${view}: altes Wort in der H1`).not.toMatch(/Solar-Prognose|Klima von/);
      // Die H1 bleibt ein deutscher Satz und wird kein Suchschlitz.
      expect(h1, `${view}: H1 nennt den Ort nicht`).toContain("Dortmund");
      expect(h1, `${view}: H1 nennt das Land nicht`).toContain("Deutschland");
    }
  });

  it("liefert nichts außerhalb von de+DE", () => {
    for (const lang of ["en", ...TRANSLATION_LANGS].filter((l) => l !== "de")) {
      expect(deViewH1("solar", "Dortmund", "Deutschland", lang, { countryCode: "DE" }), lang).toBeUndefined();
    }
    for (const cc of ["AT", "CH", "IT", ""]) {
      expect(deViewH1("solar", "Zürich", "Schweiz", "de", { countryCode: cc }), cc).toBeUndefined();
    }
  });

  it("wird an JEDER H1-Stelle beider Komponenten benutzt, auch im JSON-LD", () => {
    // Eine sichtbare Überschrift und ein `webPageLd.name`, die auseinanderlaufen, sind schlimmer
    // als beide alt: dann behauptet der strukturierte Teil etwas anderes als die Seite. Geprüft
    // wird darum, dass die gemeinsame Vorlage an KEINER Stelle mehr direkt aufgerufen wird.
    const solar = readFileSync(join(__dirname, "..", "..", "components", "seo", "SolarWeather.tsx"), "utf8");
    expect(solar, "SolarWeather ruft deViewH1 nicht auf").toContain('deViewH1("solar"');
    expect((solar.match(/ps\(lang, "solar\.h1"/g) ?? []).length,
      "solar.h1 wird noch direkt aufgerufen – nur der Rückfall darf das").toBe(1);
    const klima = readFileSync(join(__dirname, "..", "..", "components", "seo", "ClimateCityView.tsx"), "utf8");
    expect(klima, "ClimateCityView ruft deViewH1 nicht auf").toContain('deViewH1("climate"');
    expect((klima.match(/p\("climate\.city\.h1"/g) ?? []).length,
      "climate.city.h1 wird noch direkt aufgerufen – nur der Rückfall darf das").toBe(1);
  });
});
