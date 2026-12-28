// Wächter für die spanische Ortsschicht (es-city-facts + es-city-copy).
//
// Die Datei ist Wächter UND Messgerät: sie rendert alle Schlüssel über alle Ansichten und prüft
// am fertigen Satz, nicht an der Vorlage. Jede Regel hier stammt aus einem Fehler, den eine der
// drei Schwesterschichten schon bezahlt hat — und zwei stammen aus einem, den nur das Spanische
// hat:
//
//   1. DIE TAUTOLOGIE IST IM SPANISCHEN DER NORMALFALL. In Deutschland waren es drei Stadtstaaten
//      („Hamburg liegt in Hamburg"), hier heißen über dreißig Provinzhauptstädte wie ihre
//      Provinz. Und Ceuta und Melilla heißen zusätzlich wie ihre Autonome Gemeinschaft, also
//      hilft das Ausweichen auf die Gemeinschaft dort gerade nicht.
//   2. SPANISCH IST IN 21 LÄNDERN AMTSSPRACHE, und die Namen wiederholen sich mit großen Städten:
//      Barcelona und Valencia liegen auch in Venezuela, Córdoba in Argentinien, León und
//      Guadalajara in Mexiko, Cartagena in Kolumbien, Santiago in Chile. Geprüft werden deshalb
//      die NEGATIVfälle, nicht die positiven — ein Satz über „la provincia de Barcelona" auf der
//      venezolanischen Seite wäre kein Stilfehler, sondern falsch.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { slugify } from "@/lib/slug";
import { OUTLOOK_CITIES } from "@/lib/outlook-cities";
import { RETIRED_VIEWS } from "@/lib/seo/retired-views";
import { RETIRED_CLIMATE_SUBPAGES } from "@/lib/seo/search-surface";
import {
  ES_CCAA_EN,
  ES_FICHAS,
  ES_PROV_EN,
  ambitoEn,
  ccaaEn,
  esMunicipioFichas,
  esPaginaEsEs,
  provSinTautologia,
  type EsMunicipioFichas,
} from "./es-city-facts";
import {
  ES_CITY_PLANTILLAS,
  ES_CITY_VIEWS,
  ES_VISTA_TITULOS,
  esCityCopy,
  esPlantilla,
  esViewTitle,
  type EsCityView,
} from "./es-city-copy";
import { clampTitle, titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";
import { TRANSLATION_LANGS, seoDict } from "./i18n-seo";
import { FORECAST_VARIANTS, variantStrings } from "./forecast-variant";

/** Alle 34 ausgelieferten Sprachen. `i18n-seo` führt die 33 übersetzten; Englisch ist die
 *  Grundsprache und steht nicht in der Liste. */
const ALLE_SPRACHEN: readonly string[] = ["en", ...TRANSLATION_LANGS];

/** Der Ortsname, mit dem gemessen wird: der Slug selbst. Das ist bewusst und nicht faul —
 *  `ambitoEn` vergleicht über `slugify`, also trifft der Slug genau denselben Tautologie-Pfad wie
 *  der ausgelieferte Anzeigename („a-coruna" und „A Coruña" ergeben beide „a-coruna"). */
function ortAus(schluessel: string) {
  const [cc, slug] = schluessel.split("/");
  return { name: slug, slug, countryCode: cc.toUpperCase() };
}

/** Slug → der Name, den der Ortsspeicher SCHREIBT. Fuer die Titelwaechter: nur die Breite des
 *  ausgelieferten Namens entscheidet, wo der Deckel schneidet, und der Speicher fuehrt Exonyme
 *  und Schraegstrichformen („Donostia / San Sebastián"), die ein title-gecaster Slug nicht hat. */
const ES_SPEICHER: Record<string, string> = Object.fromEntries(
  OUTLOOK_CITIES.filter((c) => c.countryCode === "ES").map((c) => [slugify(c.name), c.name]),
);

/** Rueckfall fuer die Slugs, die `outlook-cities` (Top 200 je Land) nicht fuehrt. */
const titelAus = (slug: string) =>
  slug.split("-").map((t) => t.charAt(0).toUpperCase() + t.slice(1)).join(" ");

const SCHLUESSEL = Object.keys(ES_FICHAS);

/** Die spanischsprachigen Nachbarländer mit ihren kollidierenden Namen. Jede Zeile ist eine Stadt,
 *  die es in Spanien UND dort gibt — das ist der Grund, warum das Tor das Land prüft. */
const KOLLISIONEN: ReadonlyArray<readonly [string, string, string]> = [
  ["VE", "Barcelona", "barcelona"],
  ["VE", "Valencia", "valencia"],
  ["AR", "Córdoba", "cordoba"],
  ["MX", "León", "leon"],
  ["MX", "Guadalajara", "guadalajara"],
  ["MX", "Mérida", "merida"],
  ["CO", "Cartagena", "cartagena"],
  ["CL", "Santiago", "santiago-de-compostela"],
  ["PE", "Toledo", "toledo"],
  ["CU", "Palma", "palma"],
];

/**
 * Die vier Klima-Unterseiten: Wegsegment → Ansichtsschlüssel dieser Schicht.
 *
 * UND DIE LAGE, DIE MAN KENNEN MUSS, BEVOR MAN DIE ZAHLEN DIESER DATEI LIEST: diese vier Seiten
 * sind seit dem 19.09.2026 noindex UND aus der Sitemap, und zwar AUSNAHMSLOS — nicht erst unter
 * einem Einwohnerboden. `climateChangeMetadata` legt `retireMetadata()` über jede Antwort, und
 * `search-surface.ts` führt die vier Segmente in RETIRED_CLIMATE_SUBPAGES. Die 50.000er-Schranke
 * aus `citySecondaryIndexableLang` entscheidet auf diesen Seiten nur noch, ob die Hülle ihre
 * crawlbaren Geschwisterlinks ausgibt.
 *
 * Darum zählen sie unten beim gemeldeten Eigenanteil zum RUHESTAND und nicht zu „indexierbar".
 * Eine Zahl von hier trägt sonst eine Behauptung über Indexierbarkeit, die sie nicht messen kann —
 * derselbe Fehler, den die Trennung der beiden Meldungen schon einmal geheilt hat. Geprüft wird
 * das nicht gegen eine Liste in diesem Test, sondern gegen RETIRED_CLIMATE_SUBPAGES selbst.
 */
const KLIMA_UNTERSEITEN: ReadonlyArray<readonly [string, EsCityView]> = [
  ["future", "climatefuture"],
  ["temperature-change", "climatetemp"],
  ["heat-risk", "climateheat"],
  ["rainfall-change", "climaterain"],
];

/**
 * Ansichtsschlüssel dieser Schicht, deren Ruhestand in RETIRED_VIEWS steht — aber UNTER EINEM
 * ANDEREN NAMEN. `airhistory` ist der Fall: die Liste schreibt `air-history` mit Bindestrich,
 * und `RETIRED_VIEWS.has("airhistory")` ist damit `false`. Die Ansicht waere als „indexierbar"
 * gemeldet worden, obwohl sie seit dem 16.09.2026 noindex ist — dieselbe Klasse wie bei den vier
 * Klima-Unterseiten, nur dass die Namen hier um ein Zeichen auseinandergehen statt um ein
 * Wegsegment. `faq` heisst in beiden Listen gleich und braucht keine Zeile.
 */
const ANDERS_BENANNT: Readonly<Record<string, string>> = { airhistory: "air-history" };

describe("es-city-facts: das Tor", () => {
  it("öffnet für Spanisch + Spanien und für nichts anderes", () => {
    expect(esPaginaEsEs("es", "ES")).toBe(true);
    expect(esPaginaEsEs("es", "es")).toBe(true); // Kleinschreibung des Codes ist erlaubt
    expect(esPaginaEsEs("es", undefined)).toBe(false);
    expect(esPaginaEsEs("es", "")).toBe(false);
    for (const lang of ALLE_SPRACHEN) {
      if (lang === "es") continue;
      expect(esPaginaEsEs(lang, "ES")).toBe(false);
    }
  });

  it("gibt für spanischsprachige NACHBARLÄNDER mit gleichem Ortsnamen nichts aus", () => {
    for (const [cc, name, slug] of KOLLISIONEN) {
      const ort = { name, slug, countryCode: cc };
      expect(esMunicipioFichas(ort, "es"), `${name}/${cc} Fichas`).toBeUndefined();
      expect(esCityCopy("air", "es", ort), `${name}/${cc} Absatz`).toBeUndefined();
      expect(esViewTitle("air", name, "es", ort), `${name}/${cc} Ansichtstitel`).toBeUndefined();
    }
  });

  it("gibt für einen spanischen Ort in einer FREMDEN Sprache nichts aus", () => {
    const ort = ortAus("es/madrid");
    for (const lang of ALLE_SPRACHEN) {
      if (lang === "es") continue;
      expect(esCityCopy("air", lang, ort), `madrid/${lang}`).toBeUndefined();
    }
    expect(esCityCopy("air", "es", ort)).toBeTruthy();
  });

  it("schweigt beim verschatteten Zwilling", () => {
    expect(esMunicipioFichas({ ...ortAus("es/madrid"), shadowed: true }, "es")).toBeUndefined();
    expect(esCityCopy("air", "es", { ...ortAus("es/madrid"), shadowed: true })).toBeUndefined();
    expect(esMunicipioFichas(ortAus("es/madrid"), "es")).toBeTruthy();
  });
});

describe("es-city-facts: die Tabelle", () => {
  it("führt jeden Schlüssel als es/<slug>, und der Slug ist ein Fixpunkt von slugify", () => {
    const schlecht: string[] = [];
    for (const k of SCHLUESSEL) {
      const [cc, slug] = k.split("/");
      if (cc !== "es") schlecht.push(`${k}: Präfix ist nicht "es"`);
      if (!slug) schlecht.push(`${k}: kein Slug`);
      // Trifft der Nachschlag den Schlüssel nicht, ist die Zeile für die Laufzeit unsichtbar —
      // genau der Fall, den die französische Schicht mit einem geschützten Leerzeichen hatte.
      else if (slugify(slug) !== slug) schlecht.push(`${k}: slugify ergibt "${slugify(slug)}"`);
    }
    expect(schlecht).toEqual([]);
  });

  it("die LAUFZEIT kennt genau so viele Schlüssel, wie der QUELLTEXT schreibt", () => {
    // Der Waechter, den der franzoesische Fall erzwungen hat: ein geschütztes Leerzeichen vor dem
    // Doppelpunkt eines Schlüssels lässt `tsc` durchlaufen und macht die Zeile nur für die
    // WERKZEUGE unsichtbar. Gezählt wird darum beides und verglichen.
    const quelle = readFileSync(join(__dirname, "es-city-facts.ts"), "utf8");
    const imQuelltext = (quelle.match(/^ {2}"es\/[a-z0-9-]+":\s*\{$/gm) ?? []).length;
    expect(imQuelltext).toBe(SCHLUESSEL.length);
    // Und kein Schlüssel trägt ein geschütztes Leerzeichen irgendwo in der Syntax.
    expect(quelle.includes(" ")).toBe(false);
  });

  it("kein spanischer Schlüssel sitzt UNGEPRÜFT auf einem mehrdeutigen Slug", () => {
    // DER FALL, DER DAS ERZWUNGEN HAT. `ES/salamanca` tragen ZWEI Orte, und den blossen Slug
    // besitzt der groessere: der MADRIDER BEZIRK (147.707) und nicht die Stadt am Tormes
    // (144.825). Die ausgelieferte Seite bestaetigte es am 07.10.2026 — H1 „El tiempo en
    // Salamanca (Comunidad de Madrid)", Koordinaten 40,43 N / 3,68 O. Das Portrait in
    // city-desc-overrides beschrieb aber die Stadt in Kastilien, in 34 Sprachen, und erreichte
    // sie nie: `cityDescOverride` gibt einem verschatteten Zwilling nichts.
    //
    // Mechanisch pruefbar ist nur die VERDACHTSLAGE, nicht die Absicht — darum eine Ratsche mit
    // benannter Ausnahmeliste, wie bei den Verwaltungssitzen. Faellt ein NEUER Schluessel auf
    // einen mehrdeutigen Slug, wird dieser Test rot, und dann gehoert nachgesehen, WELCHER der
    // Zwillinge den blossen Slug haelt.
    //
    // Die Klasse ist weltweit 125 Portraits breit (US 59, CN 25, CA 8, DE 7, JP 5 …); dieser
    // Waechter deckt nur die spanischen, weil nur sie dieser Auftrag sind.
    const GEPRUEFT = new Map([
      // Slug  →  wer den blossen Slug haelt, und ob unsere Zeile DEN beschreibt
      ["ibiza", "Balearic Islands — und Eivissa IST balearisch, der Zwilling liegt in Madrid"],
      // Den blossen Slug haelt die Gemeinde in Albacete, der Madrider Zwilling ist shadowed. Die
      // ausgelieferte Seite bestaetigt es am 07.10.2026 im Titel: „El tiempo en Hellin
      // (Castilla-La Mancha)". Die erste Abfrage lief in ein 504 — die dynamische Schicht war an
      // diesem Tag wacklig; eine Fehlantwort ist KEIN Befund und der Versuch wurde wiederholt.
      ["hellin", "Castille-La Mancha — die Gemeinde in Albacete, der Zwilling liegt in Madrid"],
      ["san-fernando", "Andalusia — die Insel in der Bucht von Cádiz, der Zwilling ist kanarisch"],
      // Mehrdeutig INNERHALB des Baskenlands (SAME_REGION_SLUGS). Den blossen Slug haelt die
      // Gipuzkoer Gemeinde: die ausgelieferte Seite nennt am 07.10.2026 Donostia und Irun als
      // Nachbarorte, also nicht den gleichnamigen bizkainischen Weiler.
      ["errenteria", "Basque Country — die Gemeinde zwischen Donostia und Irun"],
      // Den blossen Slug haelt die Gemeinde am Ebrodelta: AMBIGUOUS_TWINS markiert "catalonia"
      // mit `true`, der Madrider Zwilling (ein PPLX mit 9.126) ist shadowed. Die ausgelieferte
      // Seite bestaetigt es am 08.10.2026 zweifach — H1 „El tiempo en Amposta (Cataluña)" und
      // JSON-LD 40,710 N / 0,579 E, also der Deltascheitel und nicht Madrid.
      ["amposta", "Catalonia — die Gemeinde am Scheitel des Ebrodeltas, der Zwilling liegt in Madrid"],
      // Den blossen Slug haelt die Gemeinde im Golf von Vera: AMBIGUOUS_TWINS markiert
      // "andalusia" mit `true`, der valencianische Zwilling nicht. Die Seite sagt es am
      // 08.10.2026 im H1 — „El tiempo en Vera (Andalucía)".
      ["vera", "Andalusia — die Gemeinde im Golf von Vera, der Zwilling ist valencianisch"],
    ]);
    const gen = readFileSync(join(__dirname, "..", "..", "generated", "ambiguous-slugs.ts"), "utf8");
    const bis = gen.indexOf("export const SAME_REGION_SLUGS");
    const mehrdeutig = new Set(
      [...gen.slice(0, bis).matchAll(/"ES\/([a-z0-9-]+)"/g)].map((m) => m[1]),
    );
    // ZWEI Korpora, EINE Liste: die Faktentabelle hier und die Portraits in city-desc-overrides.
    // Gepruefte Ausnahmen muessen nicht in BEIDEN stehen — `errenteria` hat eine Tabellenzeile und
    // kein Portrait. Darum je Korpus eine TEILMENGEN-Pruefung statt einer Gleichheit, sonst
    // scheitert der Waechter an seiner eigenen Buchhaltung statt an einem Befund.
    const ordner = join(__dirname, "city-desc-overrides");
    const portraits = new Set<string>();
    for (const f of readdirSync(ordner).filter((f) => f.endsWith(".ts")))
      for (const m of readFileSync(join(ordner, f), "utf8").matchAll(/^ {2}"es\/([a-z0-9-]+)":/gm))
        portraits.add(m[1]);

    const korpora: ReadonlyArray<readonly [string, readonly string[]]> = [
      ["es-city-facts", SCHLUESSEL.map((k) => k.slice(3))],
      ["city-desc-overrides", [...portraits]],
    ];
    const ungeprueft: string[] = [];
    const irgendwo = new Set<string>();
    for (const [name, slugs] of korpora)
      for (const s of slugs.filter((s) => mehrdeutig.has(s)).sort()) {
        irgendwo.add(s);
        if (!GEPRUEFT.has(s)) ungeprueft.push(`${name}: ${s}`);
      }
    expect(ungeprueft).toEqual([]);
    // Und kein toter Eintrag in der Liste: eine Ausnahme ohne Zeile ist eine Behauptung ohne Gegenstand.
    expect([...GEPRUEFT.keys()].filter((s) => !irgendwo.has(s)).sort()).toEqual([]);
  });

  it("kennt jede Provinz und jede Gemeinschaft, die sie nennt", () => {
    const schlecht: string[] = [];
    for (const [k, f] of Object.entries(ES_FICHAS)) {
      if (!(f.ccaa in ES_CCAA_EN)) schlecht.push(`${k}: ccaa "${f.ccaa}" fehlt in CCAA_EN`);
      if (!(f.prov in ES_PROV_EN)) schlecht.push(`${k}: prov "${f.prov}" fehlt in PROV_EN`);
      if (ccaaEn(f.ccaa) === undefined) schlecht.push(`${k}: ccaaEn("${f.ccaa}") ist undefined`);
    }
    expect(schlecht).toEqual([]);
  });

  it("das entorno ist eine Ortsangabe mit Bezugspunkt, kein Satz und kein Selbstverweis", () => {
    const schlecht: string[] = [];
    for (const [k, f] of Object.entries(ES_FICHAS)) {
      const slug = k.slice(3);
      // 25 Zeichen ist das Maß aus der deutschen Kampagne: „im Lausitzer Seenland" beantwortet
      // nicht, WO der Ort liegt, und im fertigen Absatz steht die Angabe direkt hinter dem Namen.
      if (f.entorno.length < 25) schlecht.push(`${k}: entorno nur ${f.entorno.length} Zeichen`);
      if (/^[A-ZÁÉÍÓÚÑÜ]/.test(f.entorno)) schlecht.push(`${k}: entorno beginnt groß`);
      if (/[.;:!?]$/.test(f.entorno)) schlecht.push(`${k}: entorno endet auf Satzzeichen`);
      // Ein Präpositionalausdruck, nie eine Aussage: er wird in Sätze eingesetzt, deren Subjekt
      // woanders steht.
      if (!/^(en|entre|sobre|al|a |bajo|junto|frente|desde|dentro|repartida|inmediatamente)\b/.test(f.entorno))
        schlecht.push(`${k}: entorno beginnt nicht mit einer Präposition: "${f.entorno.slice(0, 30)}"`);
      // Der Selbstnennungs-Fall — und die erste Fassung dieser Regel war zu scharf, was selbst
      // ein Befund ist. Sie prüfte JEDES Wort des Slugs einzeln und meldete 18 Treffer, von denen
      // 14 richtig waren: spanische Ortsnamen tragen ihr Geländemerkmal im Namen, und es zu
      // nennen ist genau das Richtige. „Alcalá de Henares, en la vega del Henares" benennt den
      // Fluss, „L'Hospitalet de Llobregat, en el delta del Llobregat" ebenso, „Sant Cugat del
      // Vallès, en el llano del Vallès" die Comarca, „Santa Cruz de Tenerife … de Tenerife" die
      // Insel. Ein Teilwort zu verbieten hieße, dem Leser den Bezugspunkt zu nehmen, den das
      // entorno liefern soll.
      //
      // Falsch ist nur der Fall, in dem der GANZE Name im entorno wiederkehrt — dann steht er
      // zweimal im selben Satz („Valencia, en la llanura del Turia, junto al golfo de Valencia").
      // Geprüft wird darum der vollständige Name, akzentfrei verglichen; vier Einträge fielen
      // darunter und wurden umgeschrieben. Dieselbe Begründung wie beim `maintal`-Wächter, nur
      // eine Stufe enger gefasst.
      const roh = f.entorno.normalize("NFD").replace(/\p{Mn}/gu, "").toLowerCase();
      const ganz = slug.replace(/-/g, " ");
      if (roh.includes(ganz)) schlecht.push(`${k}: entorno nennt den ganzen Ortsnamen ("${ganz}")`);
    }
    expect(schlecht).toEqual([]);
  });

  it("beide eigenen Sätze sind Hauptsätze, klein geschrieben, einmalig und ohne Selbstnennung", () => {
    const schlecht: string[] = [];
    // EIN Topf für beide Felder: ein `matiz`, der wörtlich gleich einem `rasgo` irgendwo anders
    // ist, wäre genau die Dublette, die die zwei Felder beheben sollen.
    const gesehen = new Map<string, string>();
    for (const [k, f] of Object.entries(ES_FICHAS)) {
      const slug = k.slice(3);
      for (const [feld, wert] of [["rasgo", f.rasgo], ["matiz", f.matiz]] as const) {
        if (wert.length < 40) schlecht.push(`${k}: ${feld} nur ${wert.length} Zeichen`);
        if (/^[A-ZÁÉÍÓÚÑÜ]/.test(wert)) schlecht.push(`${k}: ${feld} beginnt groß`);
        if (/[.;:!?]$/.test(wert)) schlecht.push(`${k}: ${feld} endet auf Satzzeichen`);
        // Ein konjugiertes Verb muss drin sein, sonst ist es kein Satz, sondern eine Wortgruppe.
        if (!/\b\w+(a|e|an|en|ía|ían|ó|aron)\b/.test(wert)) schlecht.push(`${k}: ${feld} ohne Verb?`);
        const roh = wert.normalize("NFD").replace(/\p{Mn}/gu, "").toLowerCase();
        if (roh.includes(slug.replace(/-/g, " "))) schlecht.push(`${k}: ${feld} nennt den Ort selbst`);
        const vorher = gesehen.get(wert);
        if (vorher) schlecht.push(`${k}.${feld} wörtlich wie ${vorher}`);
        gesehen.set(wert, `${k}.${feld}`);
      }
      // Und die zwei Felder desselben Orts sagen nicht dasselbe.
      if (f.rasgo === f.matiz) schlecht.push(`${k}: rasgo und matiz sind gleich`);
    }
    expect(schlecht).toEqual([]);
    expect(gesehen.size).toBe(Object.keys(ES_FICHAS).length * 2);
  });

  it("kein eigener Satz ist die UMFORMULIERUNG eines anderen", () => {
    // Wörtliche Gleichheit allein zu prüfen reichte nicht, und das zeigte erst die seitenweise
    // Messung: `/solar` von Málaga und von Badajoz kamen auf 78 Prozent geteilte Wortfolge, und
    // ein Teil davon waren MEINE zwei matiz-Werte —
    //   „el invierno concentra la lluvia y el verano no da prácticamente nada, con agosto como …"
    //   „el invierno concentra la lluvia y el verano no da prácticamente nada, con julio y …"
    // Zwei verschiedene Zeichenketten, ein Satz. Beim Schreiben von 296 Sätzen greift man zum
    // selben Satzgerüst, und genau das muss gemessen werden, nicht die Identität.
    const vier = (t: string) => {
      const w = t.toLowerCase().normalize("NFD").replace(/\p{Mn}/gu, "")
        .replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
      const out = new Set<string>();
      for (let i = 0; i + 4 <= w.length; i++) out.add(w.slice(i, i + 4).join(" "));
      return out;
    };
    const alle = Object.entries(ES_FICHAS).flatMap(([k, f]) => [
      { id: `${k}.rasgo`, m: vier(f.rasgo) },
      { id: `${k}.matiz`, m: vier(f.matiz) },
    ]);
    const SCHWELLE = 0.5;
    const paare: Array<{ paar: string; anteil: number }> = [];
    for (let i = 0; i < alle.length; i++)
      for (let j = i + 1; j < alle.length; j++) {
        const a = alle[i].m, b = alle[j].m;
        if (!a.size || !b.size) continue;
        let g = 0;
        for (const s of a) if (b.has(s)) g++;
        const anteil = g / Math.min(a.size, b.size);
        if (anteil > 0) paare.push({ paar: `${alle[i].id} ~ ${alle[j].id}`, anteil });
      }
    paare.sort((x, y) => y.anteil - x.anteil);
    console.log(
      `[es eigene Sätze] ${alle.length} Sätze | Spitze ${(paare[0].anteil * 100).toFixed(0)} % (${paare[0].paar}) | ` +
        `über ${SCHWELLE * 100} %: ${paare.filter((p) => p.anteil >= SCHWELLE).length}`,
    );
    expect(paare.filter((p) => p.anteil >= SCHWELLE).map((p) => `${p.paar} ${(p.anteil * 100).toFixed(0)} %`))
      .toEqual([]);
  });

  it("beide eigenen Sätze erscheinen wirklich, über die siebenundzwanzig Ansichten verteilt", () => {
    // Die Alternanz hängt am RANG der Ansicht. Wäre sie kaputt, käme nur eines der beiden Felder
    // je vor — und dann hätte das zweite Feld keinen Zweck, ohne dass ein Test rot würde.
    const schlecht: string[] = [];
    for (const k of SCHLUESSEL) {
      const f = ES_FICHAS[k];
      const nombre = k.slice(3);
      // Nur über die Ansichten, die für DIESEN Ort überhaupt etwas liefern: `surf` schweigt bei
      // einem Ort ohne Meer, und das ist gewollt.
      const saetze = ES_CITY_VIEWS.map((v) => esPlantilla(v, nombre, f, `${nombre}|${v}`)).filter(Boolean) as string[];
      const mitRasgo = saetze.filter((s) => s.includes(f.rasgo)).length;
      const mitMatiz = saetze.filter((s) => s.includes(f.matiz)).length;
      if (mitRasgo + mitMatiz !== saetze.length)
        schlecht.push(`${k}: ${mitRasgo}+${mitMatiz} von ${saetze.length}`);
      if (mitRasgo < 6 || mitMatiz < 6) schlecht.push(`${k}: ungleich verteilt ${mitRasgo}/${mitMatiz}`);
    }
    expect(schlecht).toEqual([]);
  });

  it("der Windname trägt seinen Artikel und niemals ein Verb", () => {
    const schlecht: string[] = [];
    for (const [k, f] of Object.entries(ES_FICHAS)) {
      if (!f.viento) continue;
      if (!/^(el|la|los|las) /.test(f.viento)) schlecht.push(`${k}: viento ohne Artikel: "${f.viento}"`);
      if (/[.,;]/.test(f.viento)) schlecht.push(`${k}: viento mit Satzzeichen: "${f.viento}"`);
    }
    expect(schlecht).toEqual([]);
  });

  it("die Tautologie ist strukturell ausgeschlossen, auch für Ceuta und Melilla", () => {
    const schlecht: string[] = [];
    for (const k of SCHLUESSEL) {
      const f = ES_FICHAS[k];
      const nombre = k.slice(3);
      const a = ambitoEn(f, nombre);
      const p = provSinTautologia(f, nombre);
      // Verboten ist die GLEICHSETZUNG, nicht das Enthalten. Die erste Fassung prüfte
      // `endsWith` und meldete Madrid, Murcia und León — alle drei falsch: „Madrid, en la
      // Comunidad de Madrid", „Murcia, en la Región de Murcia" und „León, en Castilla y León"
      // sind genau die Formulierungen, die spanische Seiten benutzen, und sie nennen ein
      // GRÖSSERES Gebiet, in dem der Ort wirklich liegt. Tautologisch ist nur „Ceuta, en Ceuta".
      if (a === `en ${nombre}`) schlecht.push(`${k}: ambito ist "en <Ortsname>"`);
      if (p && slugify(p) === slugify(nombre)) schlecht.push(`${k}: prov "${p}" ist der Ortsname`);
      // Und wenn Ort, Provinz und Gemeinschaft dasselbe Wort sind, MUSS beides undefined sein.
      if (slugify(nombre) === slugify(f.prov) && slugify(nombre) === slugify(f.ccaa)) {
        if (a !== undefined) schlecht.push(`${k}: ambito "${a}" trotz dreifacher Gleichheit`);
        if (p !== undefined) schlecht.push(`${k}: prov "${p}" trotz dreifacher Gleichheit`);
      }
    }
    expect(schlecht).toEqual([]);
    // Und die beiden Fälle ausdrücklich, damit die Regel nicht still wegoptimiert wird.
    for (const k of ["es/ceuta", "es/melilla"]) {
      const nombre = k.slice(3);
      expect(ambitoEn(ES_FICHAS[k], nombre), `${k} ambito`).toBeUndefined();
      expect(provSinTautologia(ES_FICHAS[k], nombre), `${k} prov`).toBeUndefined();
    }
    // Gegenprobe: eine Nicht-Hauptstadt bekommt sehr wohl ihre Provinz.
    expect(ambitoEn(ES_FICHAS["es/mostoles"], "mostoles")).toBe("en la Comunidad de Madrid");
    expect(ambitoEn(ES_FICHAS["es/mataro"], "mataro")).toBe("en la provincia de Barcelona");
    // Und eine Hauptstadt weicht auf die Gemeinschaft aus, statt sich selbst zu nennen.
    expect(ambitoEn(ES_FICHAS["es/zaragoza"], "zaragoza")).toBe("en Aragón");
    expect(ambitoEn(ES_FICHAS["es/a-coruna"], "A Coruña")).toBe("en Galicia");
  });
});

describe("es-city-copy: die Vorlagen", () => {
  const alleVorlagen = (v: EsCityView) => {
    const p = ES_CITY_PLANTILLAS[v];
    return [...p.base, ...(p.viento ?? []), ...(p.mar ?? []), ...(p.calima ?? [])];
  };

  it("deckt die neunundzwanzig Ansichten ab, und die neuen stehen am ENDE", () => {
    expect(ES_CITY_VIEWS.length).toBe(29);
    expect(new Set(ES_CITY_VIEWS).size).toBe(29);
    // Die REIHENFOLGE ist nicht Kosmetik: `ES_CITY_VIEWS.indexOf(view)` steuert die Alternanz der
    // Klimamechanik und der zwei eigenen Sätze. Neue Ansichten gehören ans Ende, sonst verschieben
    // sich die Indizes aller bisherigen und jeder Ort bekommt auf jeder Seite einen anderen Satz
    // als vorher — eine stille Umwälzung des ganzen Korpus.
    //
    // Deshalb stehen die vier vom 08.10.2026 HINTER `surf` und `climaterisk` und nicht neben
    // `climate`, wo sie thematisch hingehörten: der Platz in dieser Liste ist eine
    // Datenstruktur-Entscheidung und keine Gliederung.
    //
    // Und die zwei vom 09.10.2026 stehen hinter `airhistory`, aus demselben Grund. Die acht
    // davor sind MIT aufgefuehrt und nicht abgeschnitten: so behauptet dieser Test weiter, dass
    // die alten Indizes sich nicht verschoben haben, und nicht nur, dass die neuen hinten sind.
    expect(ES_CITY_VIEWS.slice(-10)).toEqual([
      "surf", "climaterisk", "climatefuture", "climatetemp", "climateheat", "climaterain",
      "faq", "airhistory",
      "tomorrow", "weekend",
    ]);
  });

  it("die vier Klima-Unterseiten sind in render.tsx auch WIRKLICH eingehängt", () => {
    // DER FALL, DER DAS ERZWUNGEN HAT, liegt in dieser Kampagne: eine Schicht landete im dritten
    // ARGUMENT des Nachbaraufrufs statt in der `??`-Kette (`city ?? xCityCopy(…)`). Der Ausdruck
    // verengt auf `City`, `tsc` schweigt, und herauskommt ein Absatz, den nie jemand sieht. Kein
    // Test dieser Datei hätte das gefunden: sie prüft die Vorlagen und den gerenderten Satz,
    // nicht die Verdrahtung. Ein gegateter Baustein, der nicht aufgerufen wird, entzieht sich
    // jeder Sonde.
    const q = readFileSync(join(__dirname, "..", "..", "components", "seo", "climate", "render.tsx"), "utf8");
    expect(q).toContain('import { esCityCopy, type EsCityView } from "@/lib/seo/es-city-copy";');
    // Die Kette, wörtlich: der `??` steht ZWISCHEN zwei vollständigen Aufrufen.
    expect(q).toContain("esCityCopy(ES_VIEW[seg], lang, city) ?? nlCityCopy(NL_VIEW[seg], lang, city)");
    // Und alle vier Wegsegmente sind der spanischen Zuordnung zugewiesen, nicht nur eines.
    const tabelle = /const ES_VIEW: Readonly<Record<SubSeg, EsCityView>> = \{([\s\S]*?)\};/.exec(q);
    expect(tabelle, "ES_VIEW-Tabelle fehlt in render.tsx").not.toBeNull();
    for (const [seg, view] of KLIMA_UNTERSEITEN)
      expect(tabelle![1]).toMatch(new RegExp(`"?${seg}"?:\\s*"${view}"`));
  });

  it("faq und airhistory sind an ALLEN vier Stellen eingehängt, Körper UND Meta", () => {
    // Zwei Ansichten, vier Anschlussstellen — und eine Schicht, die nur die Haelfte davon trifft,
    // sieht aus wie fertige Arbeit. `faq` braucht BEIDES: die Vorlage im Koerper der Seite und die
    // Zeile in VISTA_ES, ueber die `faqCityMetadata` die Meta-Beschreibung baut. Fehlt die zweite,
    // steht der spanische Absatz auf der Seite und die Suchergebniszeile bleibt die gemeinsame.
    const lies = (...teile: string[]) => readFileSync(join(__dirname, ...teile), "utf8");

    const faqView = lies("..", "..", "components", "seo", "FaqCityView.tsx");
    expect(faqView).toContain('import { esCityCopy } from "@/lib/seo/es-city-copy";');
    expect(faqView).toContain('esCityCopy("faq", lang, city) ?? elContext');
    // Und der Absatz wird auch AUSGEGEBEN — die Kette allein ist eine Zuweisung, kein Absatz.
    expect(faqView).toMatch(/\{esContext \? <p[^>]*>\{esContext\}<\/p> : null\}/);

    const meta = lies("city-vertical-meta.ts");
    const vistaEs = /const VISTA_ES: Partial<Record<ContextView, EsCityView>> = \{([\s\S]*?)\};/.exec(meta);
    expect(vistaEs, "VISTA_ES fehlt in city-vertical-meta.ts").not.toBeNull();
    expect(vistaEs![1]).toMatch(/faq: "faq"/);

    const airView = lies("..", "..", "components", "seo", "AirQualityHistory.tsx");
    expect(airView).toContain('import { esCityCopy } from "@/lib/seo/es-city-copy";');
    // Hier KEINE ??-Kette, sondern ViewProse mit einer Liste — das Bauteil verwirft undefined
    // selbst, und damit kann die Kette gar nicht falsch geklammert werden.
    // 09.10.2026: die russische Schicht (lib/seo/ru-city-copy) haengt sich hinter `elContext` in
    // dieselbe Liste. Die woertliche Zusage wird deshalb nachgezogen und nicht gelockert — sie ist
    // das einzige, was ein Auslassen der spanischen Schicht in dieser Datei ueberhaupt bemerkt.
    // Die Liste WAECHST, und die Nadel darf daran nicht zerbrechen: am 09.10.2026 kam die
    // tuerkische Schicht als weiteres Glied dazu. Geprueft wird deshalb, dass der spanische
    // Aufruf das ERSTE Glied einer ViewProse-Liste ist — das ist die Eigenschaft, die dieser
    // Test meint; die Laenge der Liste ist es nicht.
    expect(airView).toMatch(/<ViewProse paragraphs=\{\[esCityCopy\("airhistory", lang, city\)[,\]]/);
    // Die Nadel prueft die GLIEDER und nicht die ganze Zeile: am 09.10.2026 hat die daenische
    // Schicht ein viertes Glied angehaengt, und eine woertliche Zeile haette die spanische
    // Verdrahtung fuer kaputt erklaert, obwohl sie unveraendert dasteht. Dritter Fall desselben
    // Musters an einem Tag ([[aufrufkette-in-der-route-ist-festgenagelt]]).
    const liste = /<ViewProse paragraphs=\{\[([^\]]*)\]\} \/>/.exec(airView);
    expect(liste, "ViewProse fehlt in AirQualityHistory.tsx").not.toBeNull();
    expect(liste![1]).toContain('esCityCopy("airhistory", lang, city)');
    expect(liste![1]).toContain("elContext");
    // Og den russiske, som main tilføjede samme dag. Gliederweise og ikke ordret: tre
    // sprogladninger (fi, sv, ru) plus denne landede på ÉN dag, og en ordret linje gjorde
    // hver af dem til en flettekonflikt på samme sted. Det, zusagen skal fange — at den
    // spanske schicht falder ud af listen — fanger den stadig.
    expect(liste![1]).toContain("ruContext");

    const airPage = lies("..", "..", "app", "(intl)", "[lang]", "air-quality-history", "[...slug]", "page.tsx");
    expect(airPage).toContain('import { esCityCopy } from "@/lib/seo/es-city-copy";');
    expect(airPage).toContain(
      'esCityCopy("airhistory", lang as PageLang, city) ?? elCityCopy("airhistory", lang as PageLang, city)',
    );
  });

  it("jede Vorlage nennt den Ort UND setzt das entorno", () => {
    // {entorno} ist Pflicht, und das ist eine strukturelle Zusicherung, keine Statistik: in
    // Frankreich rendete die erste Fassung 841 wörtlich gleiche Absätze von 3.003, weil 33
    // Gemeinden Departement, Region und Klimatyp teilten. Hier sind 21 Einträge aus der
    // Comunidad de Madrid mit demselben Klima und 23 aus der Provinz Barcelona.
    const schlecht: string[] = [];
    for (const v of ES_CITY_VIEWS)
      for (const t of alleVorlagen(v)) {
        if (!t.includes("{nombre}")) schlecht.push(`${v}: Vorlage ohne {nombre}`);
        if (!t.includes("{entorno}")) schlecht.push(`${v}: Vorlage ohne {entorno}`);
        // {propio} ist aus derselben Messung Pflicht geworden: ohne einen eigenen Satz lag die
        // Spitzenüberlappung zweier Orte bei 76,6 Prozent, mit einem noch bei 67,4.
        if (!t.includes("{propio}")) schlecht.push(`${v}: Vorlage ohne {propio}`);
      }
    expect(schlecht).toEqual([]);
  });

  it("der rasgo steht immer hinter Doppelpunkt oder „que\", nie am Satzanfang", () => {
    // Er ist ein Hauptsatz in Kleinschreibung. Hinter einem Punkt stünde er klein am
    // Satzanfang — genau der erste deutsche Fehler („… vor den Alpen. die Winter sind kalt").
    const schlecht: string[] = [];
    for (const v of ES_CITY_VIEWS)
      for (const t of alleVorlagen(v)) {
        const i = t.indexOf("{propio}");
        if (i < 2) { schlecht.push(`${v}: {propio} zu früh`); continue; }
        const davor = t.slice(Math.max(0, i - 6), i);
        if (!/(: |que )$/.test(davor)) schlecht.push(`${v}: vor {propio} steht "${davor}"`);
      }
    expect(schlecht).toEqual([]);
  });

  it("kein Absatz klebt eine ZAHL an das, was diese Seite zeigt", () => {
    // ETIKETT SECHZEHN, VERSPRECHEN VIERZEHN — und ein Absatz ist ein Etikett, kein Versprechen.
    //
    // Die Rejilla unter dem H2 `forecast16` bekommt `days={forecastDays}` OHNE SCHNITT: sechzehn
    // Zeilen, alle im DOM. Zwei Vorlagen sagten „la previsión a 14 días" und „la tendencia a 14
    // días" — der bestimmte Artikel benennt damit ein ELEMENT dieser Seite und rebaja es, und der
    // Leser kann es nachzählen. „los próximos 14 días" ist dagegen ein Plazo: trägt denselben
    // gemessenen Begriff, behauptet aber nichts über die Länge der Tabelle.
    //
    // Gefunden hat das die japanische Parallelsitzung an ihren eigenen Vorlagen
    // (「2週間先まで日ごとに見渡せる表」 über einer Tabelle mit sechzehn Zeilen) und mir
    // zurückgegeben — nachdem ich ihr vorher die falsche Prämisse geliefert hatte, dass die
    // Rejilla vierzehn Zeilen rendert. Der Austausch hat auf beiden Seiten einen Fehler gefunden.
    //
    // Titel und Meta-Beschreibung sind NICHT gemeint: dort ist weniger zu versprechen als zu
    // liefern harmlos, und das prüft der Test über den Titel.
    const VERBOTEN = /\b(la|el)\s+(previsión|tendencia|pronóstico)\s+(a|de)\s+\d+\s+días/i;
    const schlecht: string[] = [];
    for (const v of ES_CITY_VIEWS)
      for (const t of alleVorlagen(v)) {
        const m = VERBOTEN.exec(t);
        if (m) schlecht.push(`${v}: "${m[0]}" benennt die Tabelle und gibt ihr eine Länge`);
      }
    expect(schlecht).toEqual([]);

    // ── UND AUF DEN VIER KLIMA-UNTERSEITEN GAR KEINE ZIFFER ───────────────────────────────────
    //
    // Dort ist die Regel strenger, weil die Seite anders gebaut ist: sie besteht fast nur aus
    // Zahlen, und jede davon steht in einer Kachel mit ihrer Einheit, ihrem Zeitraum und ihrer
    // Modellspanne daneben. Eine Ziffer im Absatz stünde über genau diesen Kacheln und würde von
    // ihnen entweder bestätigt oder widerlegt — und widerlegt wird sie je Ort, weil die Vorlage
    // 415 Orte bedient und keinen davon kennt. Die Metrik gehört der Seite, der Absatz sagt, wo
    // der Ort liegt. Wo eine Größe nötig ist, steht sie in Worten („unos diez kilómetros") und
    // deckt sich mit dem, was der Methodenblock derselben Seite druckt.
    const mitZiffer: string[] = [];
    // Und keine der zwölf verspricht eine VORHERSAGE: die Seiten zeigen Projektionen auf die
    // Jahrhundertmitte. Das Wort steht in `climate-change-locales/es.ts` an den Stellen, wo es
    // hingehört („no un pronóstico para un año concreto"), und hat im Zusatzabsatz nichts zu tun.
    const mitVersprechen: string[] = [];
    for (const [, view] of KLIMA_UNTERSEITEN)
      for (const t of alleVorlagen(view)) {
        if (/\d/.test(t)) mitZiffer.push(`${view}: "${/\d[\d.,]*/.exec(t)?.[0]}" in einer Vorlage`);
        const w = /\b(previsión|pronóstico|previsiones|pronósticos)\b/i.exec(t);
        if (w) mitVersprechen.push(`${view}: "${w[0]}" verspricht eine Vorhersage`);
      }
    expect(mitZiffer).toEqual([]);
    expect(mitVersprechen).toEqual([]);
  });

  it("keine VORLAGE nennt die Halbinsel — Ceuta, Melilla und die Kanaren liegen nicht auf ihr", () => {
    // GEFUNDEN AM 08.10.2026 BEIM LESEN DER ERSTEN FASSUNG, nicht von einem Test: zwei der vier
    // neuen Klimavorlagen sagten „en toda la península" und setzten den Ort dann hinein — über
    //
    //     „… ceuta la recibe en un istmo al pie del monte Hacho, frente al Estrecho."
    //     „… santa-cruz-de-tenerife, al pie del macizo de Anaga …"
    //
    // Ceuta liegt in Afrika, Santa Cruz auf einer atlantischen Insel. Das ist dieselbe Klasse wie
    // „la provincia de Barcelona" auf der venezolanischen Seite: kein Stilfehler, ein Sachfehler.
    // Die Tabelle führt 43 Orte, die nicht auf der Halbinsel liegen — 28 kanarische, 13
    // balearische, Ceuta und Melilla —, und eine Vorlage bedient alle 415.
    //
    // In den ortseigenen Feldern der Ficha ist das Wort dagegen ERLAUBT und richtig: dort steht es
    // kuratiert bei einem Ort, der wirklich dort liegt („uno de los puntos más secos de la
    // península"), und in einem Fall sogar in der anderen Bedeutung („una península del golfo
    // Ártabro"). Verboten ist es nur, wo eine Zeile für alle gilt.
    const schlecht: string[] = [];
    for (const v of ES_CITY_VIEWS)
      for (const t of alleVorlagen(v)) {
        const m = /\b(península|peninsulares?|peninsular)\b/i.exec(t);
        if (m) schlecht.push(`${v}: "${m[0]}" gilt für alle 415 Orte und für 43 von ihnen nicht`);
      }
    expect(schlecht).toEqual([]);
    // Und die Zahl ist GEZÄHLT, nicht behauptet: eine Zahl, die nur im Kommentar steht, veraltet
    // mit der nächsten Charge, und dann liest der Nächste eine Begründung, die nicht mehr stimmt.
    //
    // MINDESTENS, nicht GENAU — und das ist kein Weichmacher, sondern die Richtung der Ratsche.
    // An `es-city-facts.ts` arbeitet eine Parallelsitzung, die Gemeinden nachträgt. Landet eine
    // kanarische oder balearische Zeile, STEIGT diese Zahl, und die Regel gilt dann für noch mehr
    // Orte — es gibt keinen Befund dahinter. Eine Gleichheitszusage wäre an genau dieser Stelle
    // rot geworden, ohne dass etwas kaputt wäre, und ein roter Test ohne Befund wartet nur darauf,
    // dass ihn jemand hochzählt. Fällt die Zahl dagegen unter 43, ist eine Zeile verschwunden,
    // und DAS gehört angesehen.
    const NICHT_HALBINSEL = new Set(["Canarias", "Illes Balears", "Ceuta", "Melilla"]);
    const ausserhalb = SCHLUESSEL.filter((k) => NICHT_HALBINSEL.has(ES_FICHAS[k].ccaa));
    console.log(`[es-city-copy Halbinsel] ${ausserhalb.length} von ${SCHLUESSEL.length} Orten liegen nicht auf ihr`);
    expect(ausserhalb.length).toBeGreaterThanOrEqual(43);
  });

  it("setzt {entorno} nie an den Satzanfang", () => {
    // Die erste deutsche Regel: ein Platzhalter in Kleinschreibung am Satzanfang ergab
    // „… vor den Alpen. die Winter sind kalt".
    const schlecht: string[] = [];
    for (const v of ES_CITY_VIEWS)
      for (const t of alleVorlagen(v)) {
        if (t.startsWith("{entorno}")) schlecht.push(`${v}: Vorlage beginnt mit {entorno}`);
        if (/[.:!?]\s+\{entorno\}/.test(t)) schlecht.push(`${v}: {entorno} steht nach Satzende`);
      }
    expect(schlecht).toEqual([]);
  });

  it("{viento} steht nur in Apposition zwischen Gedankenstrichen", () => {
    // Löst zwei Fallen auf einmal: keine Präposition davor („hablar de el cierzo") und kein Verb
    // danach, das zwischen „los alisios" im Plural und „la galerna" im Singular kongruieren
    // müsste. Dieselbe Lösung wie in der französischen Schicht.
    const schlecht: string[] = [];
    for (const v of ES_CITY_VIEWS)
      for (const t of alleVorlagen(v)) {
        if (!t.includes("{viento}")) continue;
        if (!t.includes("— {viento} —")) schlecht.push(`${v}: {viento} nicht in „— … —": ${t.slice(0, 70)}`);
      }
    expect(schlecht).toEqual([]);
  });

  it("jede Ansicht hat mindestens eine Vorlage ohne {prov} und ohne {ambito}", () => {
    // Sonst gingen Ceuta und Melilla leer aus, denn dort sind beide Werte tautologisch und
    // deshalb undefined.
    const ohne = ES_CITY_VIEWS.filter(
      (v) => !ES_CITY_PLANTILLAS[v].base.some((t) => !t.includes("{prov}") && !t.includes("{ambito}")),
    );
    expect(ohne).toEqual([]);
  });
});

describe("es-city-copy: der gerenderte Satz", () => {
  // Der ganze Korpus, einmal gebaut: 415 Orte x 27 Ansichten.
  const KORPUS = SCHLUESSEL.flatMap((k) =>
    ES_CITY_VIEWS.map((v) => {
      const nombre = k.slice(3);
      return { k, v, nombre, f: ES_FICHAS[k] as EsMunicipioFichas, s: esPlantilla(v, nombre, ES_FICHAS[k], `${nombre}|${v}`) };
    }),
  );

  it("liefert für jedes Paar einen Absatz — außer surf ohne Meer, und dort gar keinen", () => {
    // `surf` ist die erste Ansicht dieser Schicht, die für manche Orte ABSICHTLICH schweigt: ein
    // Absatz über Gezeiten in Albacete wäre absurd, und die Seite wird dort auch nicht
    // veröffentlicht (lib/seo/surf-coverage-data). Geprüft wird darum nicht „alles belegt",
    // sondern dass die Lücke GENAU dort liegt, wo die Ficha kein `mar` trägt.
    const leer = KORPUS.filter((z) => !z.s);
    const unerwartet = leer.filter((z) => !(z.v === "surf" && !z.f.mar)).map((z) => `${z.k}/${z.v}`);
    expect(unerwartet).toEqual([]);
    const ohneMeerAberMitSurf = KORPUS
      .filter((z) => z.v === "surf" && !z.f.mar && z.s)
      .map((z) => z.k);
    expect(ohneMeerAberMitSurf).toEqual([]);
    const mitMeer = SCHLUESSEL.filter((k) => ES_FICHAS[k].mar).length;
    expect(KORPUS.filter((z) => z.v === "surf" && z.s).length).toBe(mitMeer);
    expect(KORPUS.length).toBe(SCHLUESSEL.length * ES_CITY_VIEWS.length);
  });

  /** Der Korpus ohne die absichtlichen Lücken — alles darunter prüft fertige Sätze. */
  const GEFUELLT = KORPUS.filter((z) => z.s) as Array<typeof KORPUS[number] & { s: string }>;

  it("lässt keine Klammer unausgefüllt und setzt Name und entorno wirklich ein", () => {
    const schlecht: string[] = [];
    for (const z of GEFUELLT) {
      const s = z.s;
      if (/\{\w+\}/.test(s)) schlecht.push(`${z.k}/${z.v}: offener Platzhalter ${/\{\w+\}/.exec(s)?.[0]}`);
      if (!s.includes(z.nombre)) schlecht.push(`${z.k}/${z.v}: Ortsname fehlt im Satz`);
      if (!s.includes(z.f.entorno)) schlecht.push(`${z.k}/${z.v}: entorno fehlt im Satz`);
    }
    expect(schlecht).toEqual([]);
  });

  it("schreibt nirgends den Ort mit sich selbst gleich", () => {
    const schlecht: string[] = [];
    for (const z of GEFUELLT) {
      const n = z.nombre;
      if (new RegExp(`${n},? \\(${n}\\)`, "i").test(z.s)) schlecht.push(`${z.k}/${z.v}: "${n} (${n})"`);
      if (new RegExp(`\\b${n}, en (la (provincia|Comunidad|Región) de )?${n}\\b`, "i").test(z.s))
        schlecht.push(`${z.k}/${z.v}: Ort mit seinem Gebiet gleichgesetzt`);
    }
    expect(schlecht).toEqual([]);
  });

  it("kein Absatz ist wörtlich gleich einem anderen", () => {
    const zaehler = new Map<string, string[]>();
    for (const z of GEFUELLT) {
      const liste = zaehler.get(z.s) ?? [];
      liste.push(`${z.k}/${z.v}`);
      zaehler.set(z.s, liste);
    }
    const doppelt = [...zaehler.values()].filter((l) => l.length > 1);
    expect(doppelt.map((l) => l.join(" = "))).toEqual([]);
  });

  // ── DAS ZWILLINGSMASS, UND WARUM ES DIE SEITE VERGLEICHT UND NICHT DIE STADT ──────────────
  //
  // Die erste Fassung verglich die VEREINIGUNG aller neunzehn Absätze eines Orts mit der des
  // anderen. Sie meldete eine Spitze von 76,6 Prozent, und nach zwei ortseigenen Sätzen immer
  // noch 64,8 — also fast keine Wirkung, obwohl jeder Absatz jetzt rund 160 von 250 Zeichen
  // eigenen Inhalt trug. Das war ein Befund über die SONDE, nicht über den Korpus: Sechs-Wort-
  // Folgen werden als MENGE gezählt, und ein eigener Satz, der auf zehn Seiten steht, zählt in
  // dieser Menge genau einmal. Sein Gewicht im Maß war winzig, sein Gewicht für den Leser groß.
  //
  // Verglichen wird darum, was Google vergleicht: ZWEI SEITEN. Die Dublettengefahr besteht
  // zwischen `/es/uv-index/spain/burgos` und `/es/uv-index/spain/zamora`, nicht zwischen „allem,
  // was über Burgos steht" und „allem, was über Zamora steht" — das sind neunzehn verschiedene
  // URLs mit verschiedener Absicht und verschiedenem Umfeld.
  //
  // Die alte Zahl wird weiter AUSGEGEBEN, weil sie etwas anderes Richtiges misst (ob zwei Orte
  // aus demselben kleinen Vorlagentopf schöpfen), nur ist sie nicht die Schwelle.
  const schindeln = (text: string) => {
    const w = text.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
    const out = new Set<string>();
    for (let i = 0; i + 6 <= w.length; i++) out.add(w.slice(i, i + 6).join(" "));
    return out;
  };
  const anteil = (a: Set<string>, b: Set<string>) => {
    if (!a.size || !b.size) return 0;
    // Über die KLEINERE Menge laufen und in der größeren nachschlagen. Der Schnitt ist
    // symmetrisch, der Zähler also identisch — nur die Zahl der Nachschläge sinkt. Bei zwei
    // Millionen Paaren ist das kein Mikrotuning, sondern der Unterschied zwischen einem Test,
    // der durchläuft, und einem, der in die Zeitgrenze fällt.
    const [klein, gross] = a.size <= b.size ? [a, b] : [b, a];
    let gemein = 0;
    for (const s of klein) if (gross.has(s)) gemein++;
    return gemein / klein.size;
  };

  it("jeder Absatz trägt genug ORTSEIGENEN Text — die Schranke gegen die Dublette", () => {
    // ── WO DIE SCHWELLE SITZT, UND WARUM SIE NICHT AM GERENDERTEN ABSATZ SITZT ──────────────
    //
    // Erst stand sie dort: „kein Ortspaar über 33 Prozent geteilte Sechs-Wort-Folge", gemessen am
    // fertigen Absatz. Die Zahl ging von 77,9 über 69,0 auf 64,8 Prozent und wollte nicht fallen,
    // und der Blick auf das schlechteste Paar zeigte, warum — hier sind die beiden Absätze, die
    // 78 Prozent teilten:
    //
    //   „La radiación solar que recibe Málaga, EN LA HOYA DEL GUADALHORCE…, depende de la altura
    //    del sol y de la nubosidad, y por eso un clima mediterráneo en el que …"
    //   „La radiación solar que recibe Badajoz, EN LA VEGA DEL GUADIANA…, depende de la altura
    //    del sol y de la nubosidad, y por eso un clima mediterráneo en el que …"
    //
    // Was sie teilen, ist der VORLAGENRAHMEN. Den teilt jede Vorlagenschicht mit sich selbst, und
    // die drei Schwesterschichten tun es genauso — eine Schwelle dort hätte keine von ihnen
    // bestanden. Sie misst nicht die Dublette, sie misst, dass es Vorlagen gibt.
    //
    // Nachgelesen, wie die deutsche Kampagne es gemacht hat: ihre 33 Prozent lagen auf den
    // KURATIERTEN Sätzen, nicht auf den gerenderten Absätzen. Ihre Beispiele verraten es —
    // „die Winter bleiben mild und nass", „sammelt sich an klaren Nächten Kaltluft" sind Werte aus
    // der Faktentabelle, keine Rahmen. Und ihre Zahl „193 Paare hatten Überlappung" von 181.503
    // möglichen ist mit gerenderten Absätzen gar nicht erreichbar.
    //
    // Die Schwelle steht darum an zwei richtigen Stellen statt an einer falschen:
    //   • auf den kuratierten eigenen Sätzen (Test „kein eigener Satz ist die UMFORMULIERUNG…")
    //   • und hier, strukturell: der ortseigene Text muss einen Mindestanteil JEDES Absatzes
    //     tragen. Das ist die Eigenschaft, die eine Dublette überhaupt verhindert, und sie ist
    //     nicht statistisch — sie gilt für jeden einzelnen Absatz oder für keinen.
    // Die gerenderte Zahl wird weiter gemessen und AUSGEGEBEN, nur trägt sie keine Behauptung.
    const BODEN = 0.3;
    const anteile = GEFUELLT.map((z) => {
      // Der Satz, der WIRKLICH in diesem Absatz steht — nicht der längere der beiden. Die erste
      // Fassung nahm `Math.max(rasgo, matiz)` und schätzte damit zu hoch, wo der kürzere
      // eingesetzt war: eine Sonde, die den Korpus besser aussehen lässt, als er ist.
      const propio = z.s.includes(z.f.rasgo) ? z.f.rasgo : z.f.matiz;
      const eigen = z.f.entorno.length + propio.length;
      return { id: `${z.k}/${z.v}`, anteil: eigen / z.s.length };
    });
    anteile.sort((a, b) => a.anteil - b.anteil);
    // ── ZWEI ZAHLEN, WEIL ES ZWEI GEGENSTAENDE SIND ───────────────────────────────────────────
    //
    // Der gemeldete Boden stand in den Chargen 4, 5 und 6 dreimal auf einer Ansicht aus
    // RETIRED_VIEWS (`soaring`, `confidence`). Diese Seiten sind noindex und aus der Sitemap: ihr
    // Absatz kann keine Dublette im Index erzeugen, und eine Zahl von dort trug eine Behauptung
    // ueber Indexierbarkeit, die sie nicht messen konnte.
    //
    // Sie fliegen trotzdem NICHT aus der Pruefung. Ruhestand heisst hier nicht abgeschaltet: die
    // Seiten bleiben erreichbar und werden vollstaendig ausgeliefert, wer sie oeffnet liest sie.
    // Eine Schranke zu lockern, weil die duennste Stelle hinter einem noindex liegt, waere dieselbe
    // Verwechslung in der anderen Richtung. Die Behauptung gilt also weiter fuer ALLE Ansichten —
    // nur gemeldet wird getrennt, damit die Zahl, die in einem Commit zitiert wird, auch die ist,
    // von der dort die Rede ist.
    //
    // ZWEI QUELLEN, EINE FRAGE. `RETIRED_VIEWS` kennt die neun eigenen Wegsegmente; die vier
    // Klima-Unterseiten stehen dort NICHT und können es nicht, weil sie kein eigenes erstes
    // Segment haben (sie hängen unter /climate, und `isRetiredPath` sieht nur das erste). Ihr
    // Ruhestand steht in RETIRED_CLIMATE_SUBPAGES. Würde hier nur die erste Liste gefragt, wären
    // die vier als „indexierbar" gemeldet — eine Zahl am falschen Gegenstand, und ausgerechnet
    // die, die in einem Commit zitiert wird.
    const RUHESTAND_ANSICHTEN = new Set([
      ...RETIRED_VIEWS,
      ...KLIMA_UNTERSEITEN.filter(([seg]) => RETIRED_CLIMATE_SUBPAGES.has(seg)).map(([, view]) => view),
      // Und die, die in RETIRED_VIEWS unter anderem Namen stehen (siehe ANDERS_BENANNT oben).
      ...Object.entries(ANDERS_BENANNT).filter(([, seg]) => RETIRED_VIEWS.has(seg)).map(([view]) => view),
    ]);
    const istRuhestand = (id: string) => RUHESTAND_ANSICHTEN.has(id.slice(id.lastIndexOf("/") + 1));
    const melde = (etikett: string, w: typeof anteile) => {
      if (!w.length) return;
      console.log(
        `[es-city-copy eigener Anteil, ${etikett}] Minimum ${(w[0].anteil * 100).toFixed(1)} % ` +
          `(${w[0].id}) | Median ${(w[Math.floor(w.length / 2)].anteil * 100).toFixed(1)} % | ` +
          `Boden ${BODEN * 100} % | Abstand ${((w[0].anteil - BODEN) * 100).toFixed(1)} Punkte`,
      );
    };
    melde("indexierbar", anteile.filter((a) => !istRuhestand(a.id)));
    melde("Ruhestand", anteile.filter((a) => istRuhestand(a.id)));
    // Wo der Anteil klein ist, ist die VORLAGE zu fett — darum nach Ansicht gruppiert melden,
    // nicht nach Ort: der Ort ist nicht das Problem, die Vorlage ist es.
    const jeAnsicht = ES_CITY_VIEWS.map((v) => {
      const w = anteile.filter((a) => a.id.endsWith(`/${v}`)).map((a) => a.anteil);
      return { v, min: Math.min(...w), mittel: w.reduce((x, y) => x + y, 0) / w.length };
    }).sort((a, b) => a.mittel - b.mittel);
    console.log(
      "   fetteste Vorlagen: " +
        jeAnsicht.slice(0, 8).map((a) => `${a.v} ${(a.mittel * 100).toFixed(0)}%`).join(" · "),
    );
    expect(anteile.filter((a) => a.anteil < BODEN).map((a) => `${a.id} ${(a.anteil * 100).toFixed(0)} %`))
      .toEqual([]);
  });

  it("meldet die seitenweise Überlappung — eine Zahl ohne Behauptung, aber nicht ohne Augen", () => {
    // Keine Schwelle (Begründung im Test darüber), aber sie darf nicht unbeobachtet wandern: der
    // Median gehört bei 0 zu bleiben, und das Maximum ist der Griff, an dem man zieht, wenn eine
    // neue Charge Orte denselben Klimatyp verdoppelt.
    const SCHWELLE = 0.33;
    // ── WARUM HIER KEIN ARRAY VON PAAR-OBJEKTEN MEHR STEHT ──────────────────────────────────
    //
    // Die erste Fassung legte für JEDES Paar ein Objekt mit einer fertig zusammengesetzten
    // Beschriftung an. Bei 415 Schlüsseln waren das 2,1 Millionen Objekte und ebenso viele
    // Zeichenketten; mit der Charge auf 446 Schlüssel lief der Test in die 20-Sekunden-Grenze
    // von vitest und wurde ROT — nicht, weil eine Zahl gewandert war, sondern weil die Zahl der
    // Paare quadratisch mit dem Korpus wächst und die Beschriftung von 2,4 Millionen Paaren
    // bezahlt wurde, um am Ende EINE davon auszugeben.
    //
    // Gemessen wird genau dasselbe: dieselbe Schindelmenge, dieselbe Paarmenge, dieselbe
    // Quote. Nur werden der Reihe nach das Maximum, die Zähler und die rohen Werte für den
    // Median mitgeführt, statt alles zu materialisieren und zu sortieren. Die Beschriftung
    // entsteht für die Spitze und für die (leere) Liste über 90 Prozent, also dort, wo sie
    // gelesen wird. Keine Schwelle ist angefasst, keine Zusicherung abgeschwächt.
    const werteSeitenweise: number[] = [];
    let spitze = { paar: "", anteil: -1 };
    let ueberSchwelle = 0;
    const fastGleich: string[] = [];
    for (const v of ES_CITY_VIEWS) {
      const mengen = GEFUELLT.filter((z) => z.v === v).map((z) => ({ k: z.k, m: schindeln(z.s) }));
      for (let i = 0; i < mengen.length; i++)
        for (let j = i + 1; j < mengen.length; j++) {
          const a = anteil(mengen[i].m, mengen[j].m);
          werteSeitenweise.push(a);
          if (a > spitze.anteil) spitze = { paar: `${v}: ${mengen[i].k} ~ ${mengen[j].k}`, anteil: a };
          if (a >= SCHWELLE) ueberSchwelle++;
          if (a > 0.9) fastGleich.push(`${v}: ${mengen[i].k} ~ ${mengen[j].k}`);
        }
    }
    werteSeitenweise.sort((x, y) => x - y);
    const median = werteSeitenweise[Math.floor(werteSeitenweise.length / 2)];
    console.log(
      `[es-city-copy seitenweise] Paare ${werteSeitenweise.length} | Spitze ${(spitze.anteil * 100).toFixed(1)} % (${spitze.paar}) | ` +
        `Median ${(median * 100).toFixed(1)} % | Schwelle ${SCHWELLE * 100} % | ` +
        `Abstand ${((SCHWELLE - spitze.anteil) * 100).toFixed(1)} Punkte`,
    );
    console.log(`[es-city-copy seitenweise] über ${SCHWELLE * 100} %: ${ueberSchwelle} von ${werteSeitenweise.length}`);
    // Der Median MUSS bei null bleiben: ein Paar, das gar nichts teilt, ist der Normalfall, und
    // wenn er es nicht mehr ist, schöpfen zu viele Orte aus demselben Vorlagentopf.
    expect(median).toBeLessThan(0.05);
    // Und zwei Absätze dürfen nie fast gleich sein, auch wenn der Rahmen geteilt ist.
    expect(fastGleich).toEqual([]);
    // ZEITGRENZE, UND SIE IST EIN MESSWERT, KEINE BEQUEMLICHKEIT: die Zahl der Paare wächst
    // QUADRATISCH mit dem Korpus. Bei 415 Schlüsseln waren es 2,1 Millionen und der Test lief in
    // 32 s in die vitest-Vorgabe von 20 s; bei 446 sind es 2,39 Millionen. Gemessen wird
    // unverändert jedes Paar — die Grenze steht hier, damit das Rot etwas über den KORPUS sagt
    // und nicht über die Uhr. Wenn sie wieder reißt, ist der Hebel nicht die Grenze, sondern die
    // Darstellung der Schindelmengen (Ganzzahlen statt Zeichenketten), und die ändert Zahlen.
  }, 180_000);

  it("meldet zusätzlich, wie stark zwei Orte denselben Vorlagentopf teilen", () => {
    // Keine Schwelle, nur eine Zahl — aber eine, die nicht verschwinden darf: steigt sie, ist der
    // Vorlagentopf zu klein geworden, und das sieht die seitenweise Messung erst später.
    const proOrt = new Map<string, Set<string>>();
    for (const k of SCHLUESSEL)
      proOrt.set(k, schindeln(GEFUELLT.filter((z) => z.k === k).map((z) => z.s).join(" . ")));
    let spitze = { paar: "", anteil: 0 };
    const werte: number[] = [];
    for (let i = 0; i < SCHLUESSEL.length; i++)
      for (let j = i + 1; j < SCHLUESSEL.length; j++) {
        const a = anteil(proOrt.get(SCHLUESSEL[i])!, proOrt.get(SCHLUESSEL[j])!);
        werte.push(a);
        if (a > spitze.anteil) spitze = { paar: `${SCHLUESSEL[i]} ~ ${SCHLUESSEL[j]}`, anteil: a };
      }
    werte.sort((x, y) => x - y);
    console.log(
      `[es-city-copy ortsweise] Spitze ${(spitze.anteil * 100).toFixed(1)} % (${spitze.paar}) | ` +
        `Median ${(werte[Math.floor(werte.length / 2)] * 100).toFixed(1)} %`,
    );
    expect(werte.length).toBe((SCHLUESSEL.length * (SCHLUESSEL.length - 1)) / 2);
    // Dieselbe quadratische Rechnung wie im Test darüber, nur auf dem GESAMTTEXT je Ort: die
    // Schindelmengen sind hier fünfundzwanzigmal größer, und darum reicht die Vorgabe schon bei
    // weniger Paaren nicht. Siehe die Begründung oben.
  }, 180_000);
});

describe("es-city-copy: die Titel", () => {
  // Die längsten echten Anzeigenamen der Tabelle, aus dem eingecheckten Ortsbestand
  // (lib/outlook-cities, ES-Zeilen) am 06.10.2026 gelesen. Sie entscheiden, ob die Vorlage den
  // Clamp überlebt — die kurzen tun das immer.
  const LANGE_NAMEN = [
    "Las Palmas de Gran Canaria",
    "San Bartolomé de Tirajana",
    "San Sebastián de los Reyes",
    "La Línea de la Concepción",
    "Santa Coloma de Gramenet",
    "Santiago de Compostela",
    "L'Hospitalet de Llobregat",
    "El Puerto de Santa María",
    "Sanlúcar de Barrameda",
    "Donostia / San Sebastián",
    "Chiclana de la Frontera",
    "Jerez de la Frontera",
    "Vilanova i la Geltrú",
    "Santa Cruz de Tenerife",
    "Castelló de la Plana",
    "Alcalá de Guadaira",
    "Madrid",
    "Vigo",
  ];

  it("die gemeinsame spanische Vorlage trägt das gemessene Fenster und ist kürzbar", () => {
    // HIER, UND NICHT IN EINER GEGATETEN FUNKTION. Bis zum 07.10.2026 stand der Titel spanischer
    // ORTE in `esCityTitle` (es+ES) und die gemeinsame Vorlage blieb unangetastet — womit die
    // spanische Seite eines AUSLÄNDISCHEN Orts weiter den Fehler trug. Und der war doppelt:
    //
    //   DAS FENSTER  „a 16 días" über einer Seite, die 14 Tage zeigt (der Kommentar in
    //                CityWeather.tsx sagt es selbst), und `tiempo 14 dias` wiegt auf Google
    //                Trends ES 59,8 gegen 0,1 für `tiempo 16 dias`.
    //   DIE FORM     41 feste Zeichen bei 49 Budget und außer dem Doppelpunkt kein Trennzeichen.
    //                Ausgeliefert stand am 07.10. wörtlich: „El tiempo en Santander: hoy, por
    //                horas y — Weathervio". Ein hängendes „y", auf jeder Stadt über acht Zeichen.
    //
    // Beides ist in der gemeinsamen Vorlage behoben, und damit war die gegatete Funktion
    // überflüssig: sie hätte dasselbe zurückgegeben.
    const vorlage = seoDict("es").metaTitle("{c}");
    expect(vorlage).toContain("14 días");
    expect(vorlage).not.toContain("16 días");
    // „El tiempo en" bleibt zusammenhängend am Anfang — die mit Abstand häufigste Ortsanfrage
    // (`el tiempo madrid` 100 gegen 17 der nächsten).
    expect(vorlage.startsWith("El tiempo en {c}")).toBe(true);
    // Und sie trägt ein Trennzeichen, sonst ist sie nicht kürzbar.
    expect(vorlage).toMatch(/ — /);
  });

  it("bleibt für JEDEN Namen im Budget, behält den Ortsnamen und endet nie hängend", () => {
    // Zugesichert wird nur, was eine Zusicherung sein kann: Budget, Ortsname, kein hängender
    // Anschluss. WIE VIELE das Zeitfenster behalten, wird gemessen und ausgegeben — bei einem
    // Namen von 26 Zeichen ist dafür einfach kein Platz, und das ist Arithmetik, kein Mangel.
    //
    // Und die Zahl, die dieser Test ausgibt, ist SCHIEF, weil LANGE_NAMEN absichtlich die
    // längsten sind. Über alle 145 Orte der Tabelle mit bekanntem Anzeigenamen gemessen
    // (07.10.2026): 110 behalten den vollen Titel samt „14 días" (75 %), 26 behalten
    // „hoy y mañana" (17 %), 9 nur „: hoy" (6 %) — und keiner fällt darunter. Die längsten, die
    // das Fenster noch halten, liegen genau auf 49: „El tiempo en Dos Hermanas: hoy y mañana —
    // 14 días".
    const bericht: string[] = [];
    let mitFenster = 0;
    for (const name of LANGE_NAMEN) {
      const geklemmt = clampTitle(seoDict("es").metaTitle(name), TITLE_BODY_BUDGET, name);
      expect(titleWidth(geklemmt), `${name}: ${geklemmt}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
      expect(geklemmt, `${name} verliert den Ortsnamen`).toContain(name);
      expect(geklemmt, `${name} endet hängend`).not.toMatch(/\s(y|a|de|en|por|previsión)$/);
      if (geklemmt.includes("14 días")) mitFenster++;
      bericht.push(`${titleWidth(geklemmt).toString().padStart(2)} ${geklemmt}`);
    }
    console.log(`[es-city-title] ${mitFenster} von ${LANGE_NAMEN.length} behalten „14 días"\n` + bericht.join("\n"));
    // Die kurzen Namen MÜSSEN es behalten — sonst wäre die ganze Messung umsonst gewesen.
    for (const name of ["Madrid", "Vigo", "Bilbao", "Murcia", "Sevilla"]) {
      const t = clampTitle(seoDict("es").metaTitle(name), TITLE_BODY_BUDGET, name);
      expect(t, `${name} verliert das Zeitfenster`).toContain("14 días");
    }
  });

  it("die Ansichtstitel nennen das gemessene spanische Produktwort", () => {
    // DIE WORTWAHL WIRD AN DER VORLAGE GEPRUEFT, NICHT AM AUSGELIEFERTEN TITEL — und das ist
    // seit dem 09.10.2026 ein Unterschied, weil `esViewTitle` seitdem selbst kappt. Vorher
    // stand hier `expect(esViewTitle("air", "Madrid", …)).toContain("calima")`, und das war
    // doppelt irreführend: die Zusicherung sah wie eine Aussage über die Seite aus, war aber
    // eine über die Tabelle — und für Madrid ist sie als Aussage über die Seite FALSCH. Der
    // Titel „Calidad del aire en Madrid: ICA, partículas y calima" ist 52 Einheiten breit, der
    // Deckel schneidet ihn auf 43, und `calima` ist auf 1 % der 514 Orte überhaupt dabei
    // (gemessen, siehe die Vorlage selbst). Der Test war grün, weil nichts kappte.
    for (const [wort, view] of [["ICA", "air"], ["calima", "air"], ["gramíneas", "pollen"],
      ["olivo", "pollen"], ["arizónicas", "pollen"], ["Radar de lluvia", "nowcast"],
      ["en directo", "nowcast"]] as const) {
      expect(ES_VISTA_TITULOS[view], `${view} nennt „${wort}" nicht`).toContain(wort);
    }
    expect(ES_VISTA_TITULOS.air).not.toContain("AQI");
    // Was AUSGELIEFERT wird, prüft der Wächter weiter unten über die ganze Tabelle. Hier nur
    // der kurze Name, bei dem genug Platz ist: er muss das Kopfwort und den Ort tragen.
    const madrid = ortAus("es/madrid");
    expect(esViewTitle("air", "Madrid", "es", madrid)).toContain("Calidad del aire en Madrid");
    expect(esViewTitle("air", "Madrid", "es", madrid)).toContain("ICA");
    expect(esViewTitle("air", "Madrid", "es", madrid)).not.toContain("AQI");
    expect(esViewTitle("pollen", "Madrid", "es", madrid)).toContain("gramíneas");
    expect(esViewTitle("pollen", "Madrid", "es", madrid)).toContain("olivo");
    expect(esViewTitle("nowcast", "Madrid", "es", madrid)).toContain("Radar de lluvia");
    // Jede Vorlage trägt genau einen {city}-Platzhalter, und keine andere Klammer.
    for (const [v, t] of Object.entries(ES_VISTA_TITULOS)) {
      expect(t, v).toContain("{city}");
      expect((t.match(/\{\w+\}/g) ?? []).length, v).toBe(1);
    }
  });

  it("das ETIKETT sagt sechzehn, das suchseitige VERSPRECHEN vierzehn", () => {
    // DIESER TEST STAND EINMAL ANDERS, UND DAS WAR MEIN FEHLER (07.10.2026). Er verbot „16 días"
    // in jeder Zeile des spanischen Blocks, begründet mit einem Kommentar in CityWeather.tsx —
    // „The 14-day view actually shows 14 days". Dieser Kommentar gehört aber zum
    // Tag-für-Tag-Block eines ANDEREN Abschnitts. Das Hauptraster rendert
    // `days={forecastDays}` UNGESCHNITTEN: sechzehn Zeilen, alle im DOM und crawlbar.
    //
    // Also gilt die Unterscheidung und nicht das Verbot:
    //
    //   DAS ETIKETT       `forecast16` ist die H2 ÜBER dem Raster. Sie benennt, was darunter
    //                     steht, und eine kleinere Zahl unterbietet es. SECHZEHN.
    //   DAS VERSPRECHEN   Der Titel und die Beschreibungen werben um eine Suchanfrage.
    //                     `tiempo 14 dias` wiegt 59,8 gegen 0,1 für `tiempo 16 dias`, und
    //                     vierzehn ist auf einer Sechzehn-Tage-Seite ebenfalls wahr — die Seite
    //                     liefert mehr, als sie verspricht, nicht weniger. VIERZEHN.
    //
    // Beides zugleich ist kein Widerspruch, sondern der Unterschied zwischen einer Beschriftung
    // und einer Werbung. Was NICHT geht, ist das Umgekehrte: ein Etikett, das unterbietet, oder
    // ein Versprechen, das überbietet.
    const es = seoDict("es");
    expect(es.forecast16).toContain("16 días");
    expect(es.metaTitle("{c}")).toContain("14 días");
    expect(es.metaTitle("{c}")).not.toContain("16 días");
    // Und die FAQ, die auf „la vista … de abajo" zeigt, meint dasselbe Raster.
    const faq = es.faqTomorrowA("{c}", "lluvia", 10, 20, 40);
    expect(faq).toMatch(/vista a 16 días de abajo/);
  });

  it("die vier Varianten-Titel sind kürzbar und behalten den Ortsnamen", () => {
    // `metaTitle.hourly` hiess „Pronóstico del tiempo por horas en {c}" — der Ortsname GANZ
    // hinten und KEIN Trennzeichen, also fuer lange Namen nicht kuerzbar (die Lektion aus
    // titel-ohne-trennzeichen-ist-nicht-kuerzbar: 37 ueberbreite Titel, 0 kuerzbar). Jetzt
    // „El tiempo en {c} por horas — hoy y mañana": der Name vorn, das Trennzeichen vor dem
    // wegwerfbaren Schwanz.
    //
    // Ein EIGENER esVariantTitle ist dafuer ausdruecklich nicht gebaut worden. Die gemeinsamen
    // spanischen Vorlagen tragen nach dieser Korrektur die gemessene Leitformel schon selbst —
    // `tiempo mañana` 62,7 gegen `tiempo 14 dias` 3,1, `tiempo por horas` 2,2 und
    // `tiempo fin de semana` 0,9 —, und eine eigene Schicht ohne gemessenen Mangel waere Arbeit
    // ohne Grund. Deutsch und Portugiesisch brauchten ihre, weil ihre Vorlagen falsch WAREN.
    const vs = variantStrings("es");
    const bericht: string[] = [];
    for (const v of FORECAST_VARIANTS)
      for (const name of LANGE_NAMEN) {
        const roh = vs.metaTitle[v](name);
        const geklemmt = clampTitle(roh, TITLE_BODY_BUDGET, name);
        expect(titleWidth(geklemmt), `${v}/${name}: ${geklemmt}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
        expect(geklemmt, `${v}/${name} verliert den Ortsnamen`).toContain(name);
        expect(geklemmt, `${v}/${name} endet hängend`).not.toMatch(/\s(y|a|de|en|por|este)$/);
        if (name === "Las Palmas de Gran Canaria") bericht.push(`${titleWidth(geklemmt).toString().padStart(2)} ${geklemmt}`);
      }
    console.log("[es-variant-titles] längster Name:\n" + bericht.join("\n"));
  });

  it("die drei eigenen Snippet-Ketten führen Spanisch mit", () => {
    // /pollen, /climate und /weather-history bauen ihre Beschreibung NICHT ueber
    // cityVerticalDescription, sondern mit eigenem composeMetaDesc — drei Stellen, die eine neue
    // Sprachschicht leicht uebersieht. Vorher stand der spanische Absatz im Seitenkoerper und
    // NICHT im Fragment: der Leser sah den Olivo, Google die auf 160 Zeichen gekappte Vorlage.
    //
    // Grep und kein Aufruf, aus demselben Grund wie in finished-title-length: die Kette steht
    // hier woertlich, damit wer eine Schicht ergaenzt hier vorbeikommt.
    const FAELLE: Array<[string, RegExp]> = [
      ["../../app/(intl)/[lang]/pollen/[...slug]/page.tsx", /esCityCopy\("pollen", lang, city\)/],
      ["../../components/seo/ClimateCityView.tsx", /esCityCopy\("climate", lang, r\.city\)/],
      ["../../components/seo/HistoryCityView.tsx", /esCityCopy\("history", lang, city\)/],
    ];
    const fehlt = FAELLE.filter(([f, re]) => !re.test(readFileSync(join(__dirname, f), "utf8")))
      .map(([f]) => f);
    expect(fehlt).toEqual([]);
  });

  // ── DER WAECHTER DER ANSICHTSTITEL, UEBER DIE GANZE TABELLE ──────────────────────────────
  //
  // Die erste Fassung las eine HANDVOLL langer Namen und kappte SELBST
  // (`clampTitle(esViewTitle(…))`). Beides war zu wenig: eine Stichprobe ist keine Tabelle, und
  // wer selbst kappt, prüft was `clampTitle` tut und nicht was die Seite ausliefert. Bis zum
  // 09.10.2026 ging dieser Zweig naemlich durch GAR KEINEN Deckel — die Routen schreiben
  // `esViewTitle(…) ?? … ?? ps(…)`, und nur `ps()` geht durch `maybeClampTitle`. Gemessen waren
  // 919 der 1.542 Titel ueber dem Budget, in der Ansicht `air` 509 von 514.
  //
  // Drei Zusagen, alle drei Nullen:
  //   (a) kein Titel ueber dem Rumpfbudget von 49 Einheiten,
  //   (b) keiner ohne seinen Ortsnamen — sonst teilen sich zwei Orte einen Titel,
  //   (c) keiner ohne das Kopfwort, also das gemessene Produktwort der Ansicht.
  // Dazu eine Ratsche auf den ganz wegfallenden Schwanz mit den Zahlen vom 09.10.2026, und die
  // Zusage, dass kein Titel auf einem Funktionswort endet — das war der sichtbarste Schaden der
  // alten `nowcast`-Vorlage (69 Titel endeten auf ein nacktes „en").
  it("haelt bei JEDEM der 514 Ortsnamen Budget, Ortsnamen und Kopfwort", () => {
    const KOPFWORT: Record<keyof typeof ES_VISTA_TITULOS, string> = {
      air: "Calidad del aire", pollen: "Polen", nowcast: "Radar de lluvia",
    };
    /** Wie oft der Schwanz am 09.10.2026 ganz wegfiel. Darf sinken, nicht steigen. */
    const OHNE_SCHWANZ: Record<keyof typeof ES_VISTA_TITULOS, number> = {
      air: 8, pollen: 0, nowcast: 77,
    };
    const ueber: string[] = [];
    const ohneName: string[] = [];
    const ohneKopfwort: string[] = [];
    const haengend: string[] = [];
    for (const v of Object.keys(ES_VISTA_TITULOS) as (keyof typeof ES_VISTA_TITULOS)[]) {
      let ohneSchwanz = 0;
      for (const schluessel of SCHLUESSEL) {
        const slug = schluessel.replace(/^es\//, "");
        // Der Name, den der Ortsspeicher schreibt — nicht der Slug. Nur die Breite des
        // AUSGELIEFERTEN Namens entscheidet, wo der Deckel schneidet.
        const name = ES_SPEICHER[slug] ?? titelAus(slug);
        const t = esViewTitle(v, name, "es", { name, slug, countryCode: "ES" });
        expect(t, `${v}/${slug}: keine Vorlage`).toBeTruthy();
        const wo = `${v}/${slug}`;
        if (titleWidth(t!) > TITLE_BODY_BUDGET) ueber.push(`${wo}: ${titleWidth(t!)} – «${t}»`);
        if (!t!.includes(name)) ohneName.push(`${wo}: «${t}»`);
        if (!t!.includes(KOPFWORT[v])) ohneKopfwort.push(`${wo}: «${t}»`);
        if (/\s(en|de|y|a|la|el|los|del)$/.test(t!)) haengend.push(`${wo}: «${t}»`);
        if (!t!.includes(": ")) ohneSchwanz++;
      }
      expect(
        ohneSchwanz,
        `${v}: der Schwanz faellt bei ${ohneSchwanz} von ${SCHLUESSEL.length} Namen ganz weg (gemessen waren ${OHNE_SCHWANZ[v]})`,
      ).toBeLessThanOrEqual(OHNE_SCHWANZ[v]);
    }
    expect(SCHLUESSEL.length, "die Sonde sah zu wenige Namen").toBeGreaterThan(500);
    expect(ueber.slice(0, 8).join(" | "), `${ueber.length} Titel ueber dem Budget`).toBe("");
    expect(ohneName.slice(0, 8).join(" | "), `${ohneName.length} Titel ohne Ortsnamen`).toBe("");
    expect(ohneKopfwort.slice(0, 8).join(" | "), `${ohneKopfwort.length} Titel ohne Kopfwort`).toBe("");
    expect(haengend.slice(0, 8).join(" | "), `${haengend.length} Titel enden auf ein Funktionswort`).toBe("");
  });

  // Der KOPF muss fuer den breitesten Namen der Tabelle passen, sonst verliert ein Ort nicht den
  // Schwanz, sondern seinen eigenen Namen. Genau das war die alte `nowcast`-Vorlage: ihr
  // „en directo" stand VOR dem Doppelpunkt, der Kopf wurde 56 Einheiten breit, und der Deckel
  // musste von hinten schneiden statt eine Liste zu kuerzen.
  it("traegt ein Trennzeichen, und der Kopf passt fuer den breitesten Namen", () => {
    const breitester = SCHLUESSEL.map((k) => {
      const slug = k.replace(/^es\//, "");
      return ES_SPEICHER[slug] ?? titelAus(slug);
    }).reduce((a, b) => (titleWidth(b) > titleWidth(a) ? b : a));
    for (const [v, vorlage] of Object.entries(ES_VISTA_TITULOS)) {
      expect(vorlage, v).toContain(": ");
      const kopf = vorlage.slice(0, vorlage.indexOf(": ")).split("{city}").join(breitester);
      expect(titleWidth(kopf), `${v}: Kopf ${titleWidth(kopf)} bei «${breitester}»`)
        .toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    }
  });

  // EIN TITEL, DEN KEINE ROUTE AUFRUFT, IST TOTER TEXT — und von aussen ist das nicht zu sehen.
  // Darum liest dieser Test die ROUTEN und nicht die Tabelle.
  it("wird fuer jede Ansicht der Tabelle auch wirklich von einer Route aufgerufen", () => {
    const ORT: Record<string, string> = {
      air: "app/(intl)/[lang]/air-quality/[...slug]/page.tsx",
      pollen: "app/(intl)/[lang]/pollen/[...slug]/page.tsx",
      nowcast: "app/(intl)/[lang]/rain-nowcast/[...slug]/page.tsx",
    };
    for (const v of Object.keys(ES_VISTA_TITULOS)) {
      const wo = ORT[v];
      expect(wo, `${v}: kein Ort in dieser Liste`).toBeTruthy();
      const src = readFileSync(join(process.cwd(), "src", wo), "utf8");
      expect(src.includes(`esViewTitle("${v}"`), `${wo} ruft esViewTitle("${v}") nicht auf`).toBe(true);
    }
  });

  // ── UND DER TEST, DER UEBER DIE TABELLE HINAUSREICHT ─────────────────────────────────────
  //
  // Nachgeprueft, indem `clampTitle` in `esViewTitle` einmal entfernt wurde: der Waechter oben
  // wird dann rot. Dieser hier fuegt die Breite hinzu, die in der Tabelle noch nicht vorkommt.
  //
  // DIE BREITE IST BEWUSST GEWAEHLT UND NICHT MAXIMAL: 27 Einheiten, eine mehr als der
  // breiteste echte Name der Tabelle („San Sebastián de los Reyes", 26) und damit jenseits von
  // ihr, aber noch im Bereich, den der Deckel retten KANN. Ein noch breiterer Name beweist
  // nichts — `clampTitle` gibt auf, sobald das Kopfwort plus der Ortsname allein das Budget
  // sprengt (`trimTailKeeping`: „cannot win; leave it to Google"), und liefert die Zeichenkette
  // absichtlich ungeschnitten zurueck. Mit 36 Einheiten misst der Test also die
  // Kapitulationsregel statt der Verdrahtung; das war die erste Fassung und sie meldete rot,
  // obwohl der Deckel korrekt arbeitete.
  it("kappt auch einen Namen, der breiter ist als jeder in der Tabelle", () => {
    const name = "Sanlúcar de Barrameda Norte";
    const breitesterEchte = SCHLUESSEL.map((k) => {
      const slug = k.replace(/^es\//, "");
      return ES_SPEICHER[slug] ?? titelAus(slug);
    }).reduce((a, b) => (titleWidth(b) > titleWidth(a) ? b : a));
    expect(titleWidth(name), "der Probename ist nicht breiter als die Tabelle")
      .toBeGreaterThan(titleWidth(breitesterEchte));
    for (const v of Object.keys(ES_VISTA_TITULOS) as (keyof typeof ES_VISTA_TITULOS)[]) {
      const t = esViewTitle(v, name, "es", { name, slug: "madrid", countryCode: "ES" });
      expect(t, `${v}: keine Vorlage`).toBeTruthy();
      expect(titleWidth(t!), `${v} ungekappt: «${t}» (${titleWidth(t!)})`)
        .toBeLessThanOrEqual(TITLE_BODY_BUDGET);
      expect(t!, `${v} verliert den Ortsnamen: «${t}»`).toContain(name);
    }
  });
});
