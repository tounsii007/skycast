// Die Einleitungszeile der Flughafen-Laenderseite darf keine Groesse zusagen, die der
// Seitenaufbau nicht liefert — und keine MENGE, die er nicht abdeckt.
//
// ── Woher die Luecke kam ───────────────────────────────────────────────────────────────────
//
// hub-promise.guard.test.ts prueft seit dem 11.10.2026 genau diese Regel fuer die Hubs. Diese
// Seite war ihm trotzdem unsichtbar, und zwar aus einem Grund, der nichts mit dem Muster zu tun
// hat: seine GRUNDGESAMTHEIT sind die `page.tsx` unter `app/(en)` mit `descKey="…"`,
// `ps("en","….hubTagline")` oder `view="…"`. Die Laenderseite traegt keines davon — ihre
// sichtbare Zeile unter der H1 kommt aus der SPRACHTABELLE (airportHubStr →
// AirportCountryView → ViewTitle `summary`), und ihre `page.tsx` enthaelt nur den Aufruf der
// Ansicht. Ein Waechter mit der falschen Grundgesamtheit ist kein gruener Waechter, sondern ein
// blinder; das ist in dieser Ablage mehrfach passiert. Dieser hier hat deshalb eine andere
// Grundgesamtheit: die SPRACHTABELLE selbst, aufgeloest ueber `airportHubStr`, fuer jede
// Sprache, die `SEO_LANGS` fuehrt.
//
// ── Was am 11.10.2026 falsch war ──────────────────────────────────────────────────────────
//
// Seit v1.41.5 zeigt die Seite die vier zugesagten Groessen wirklich (Kachelreihe), aber
// gedeckelt auf sechs. Der Satz sagte weiter „an ALLEN Flughaefen … fuer jeden einzelnen" zu —
// in allen 34 Sprachen. Gemessen (airports.json): die 139 indexierbaren Laender halten im
// Median 20 nutzbare Flughaefen, p90 95, Maximum 1.779. Bei Deckel sechs waren also 119 der
// 139 Laenderseiten mit ihrem eigenen Einleitungssatz im Widerspruch. Ein hoeherer Deckel
// loest das nicht (die Rechnung steht an `countryTileAirports`): der Satz wurde gekuerzt.
//
// ── Warum dieser Waechter nicht an einer Sprache vorbeisehen kann ─────────────────────────
//
//   1. Die SPRACHLISTE kommt aus `SEO_LANGS`. Eine 35. Sprache ohne Quantor-Muster macht
//      diesen Waechter rot, nicht blind (`jede Sprache hat ein Muster`).
//   2. Der Text kommt aus der LAUFZEIT (`airportHubStr`), nicht aus einem Parser — und wird
//      in beiden Fassungen geprueft: rohe Vorlage UND mit eingesetztem Landesnamen, weil in
//      sieben Sprachen (fi, lv, et, hu, fa, zh, ko) der Quantor um `{country}` herum steht.
//   3. Der Detektor ist GEGENGEPRUEFT an der abgeloesten Fassung: er muss auf JEDER der 33
//      alten Zeilen rot werden. Ein Muster, das fuer eine Sprache blind ist, faellt hier auf —
//      das ist dieselbe Falle wie der fallunterscheidende grep, der auf jeder Seite NULL
//      hreflang-Alternates zaehlte, weil Next `hrefLang` in camelCase druckt.
//   4. Die ORTSANGABE ist die zweite ehrliche Form (nennen und sagen, wo es steht) und traegt
//      eine ABGESCHLOSSENE Liste: genau `ja` benutzt sie heute. Eine Sprache, die sie neu
//      aufnimmt, muss ihre Wendung hier eintragen — der Waechter irrt also in Richtung STRENG
//      und nicht in Richtung blind.
//   5. Der BAUSTEIN wird am JSX geprueft, nie am Import: ein importiertes, aber nicht
//      gezeichnetes Bauteil rendert nichts. Mit Gegenprobe an synthetischer Quelle.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { AIRPORT_HUB_EN, airportHubStr } from "./airport-hub-locales";
import { apStr } from "./airport-locales";
import { SEO_LANGS } from "./i18n-seo";
import {
  AIRPORT_COUNTRY_TILE_CAP,
  countryTileAirports,
  indexableAirportCountryCodes,
  isIndexableAirportCountry,
} from "./airports";

const SRC = resolve(__dirname, "../..");
const ALL_LANGS = ["en", ...SEO_LANGS] as const;
/** Ein langer, echter Landesname — das ist, was ausgeliefert wird. */
const COUNTRY = "United Arab Emirates";

/* ─────────────────────── 1. Der Quantor, je Sprache ─────────────────────── */

/**
 * Der ALLQUANTOR ueber die Flughaefen eines Landes, in der Sprache, in der er geschrieben
 * stehen kann. Mehrere Wendungen je Sprache, nicht eine: eine Umformulierung („saemtliche",
 * „jeder einzelne") darf den Waechter nicht blind machen.
 *
 * KEIN `\b`: die Wortgrenze in JavaScript ist ASCII-basiert, `/\bвсех\b/` trifft deshalb nicht,
 * was es zu treffen vorgibt. Geprueft wird mit Leerzeichen bzw. — in den Schriften ohne
 * Wortabstand (ja, zh, ko) — als Teilzeichenkette. Dass das reicht, zeigt die Gegenprobe
 * unten an den 33 abgeloesten Zeilen; dass es nicht zu weit greift, die Probe an den heutigen.
 */
const QUANTIFIER: Record<string, RegExp> = {
  en: /every airport|all airports|each (?:one|airport)|all of (?:its|the) airports/i,
  de: /alle[nmr]? Flughäfen|sämtliche[nr]? Flughäfen|jede[nmrs]? Flughafen/i,
  es: /todos los aeropuertos|cada aeropuerto/i,
  fr: /tous les aéroports|chaque aéroport/i,
  it: /tutti gli aeroporti|ogni aeroporto/i,
  pt: /todos os aeroportos|cada aeroporto/i,
  nl: /alle luchthavens|elke luchthaven|iedere luchthaven/i,
  pl: /wszystki\w* lotnisk\w*|każd\w* lotnisk\w*/i,
  ru: /всех аэропортах|всех аэропортов|каждом аэропорту/i,
  uk: /усіх аеропортах|всіх аеропортах|кожному аеропорту/i,
  ro: /toate aeroporturile|fiecare aeroport/i,
  el: /όλα τα αεροδρόμια|όλων των αεροδρομίων|κάθε αεροδρόμιο/i,
  cs: /všech letištích|všechna letiště|každém letišti/i,
  sk: /všetkých letiskách|všetky letiská|každom letisku/i,
  hu: /összes repülőter\w*|minden repülőtér\w*/i,
  sv: /alla flygplatser|varje flygplats/i,
  da: /alle lufthavne|hver lufthavn/i,
  fi: /kaikilla .{0,40}lentoasemilla|kaikki lentoasemat|joka lentoasema/i,
  nb: /alle flyplasser|hver flyplass/i,
  is: /öllum flugvöllum|allir flugvellir|hverjum flugvelli/i,
  bg: /всички летища|всяко летище/i,
  hr: /svim (?:zračnim )?lukama|sve zračne luke|svakoj zračnoj luci/i,
  sl: /vseh letališčih|vsa letališča|vsakem letališču/i,
  lt: /visuose oro uostuose|visi oro uostai|kiekvienam oro uoste/i,
  lv: /visās .{0,40}lidostās|visas lidostas|katrā lidostā/i,
  et: /kõigis .{0,40}lennujaamades|kõik lennujaamad|igas lennujaamas/i,
  ca: /tots els aeroports|cada aeroport/i,
  tr: /tüm havaliman\w*|bütün havaliman\w*|her havaliman\w*/i,
  ar: /جميع مطارات|كل مطارات|كل مطار/,
  fa: /همه فرودگاه|تمام فرودگاه|هر فرودگاه/,
  ja: /すべての空港|全ての空港|全空港|各空港/,
  zh: /所有机场|全部机场|每个机场/,
  ko: /모든 공항|전 공항|각 공항/,
  vi: /mọi sân bay|tất cả (?:các )?sân bay|từng sân bay/i,
};

/**
 * Die ORTSANGABE — „die Werte stehen auf der Seite des jeweiligen Flughafens".
 *
 * Die Regel ist nicht „kein Allquantor", sondern die, die hub-promise.guard.test.ts schon
 * zieht: NENNEN UND ZEIGEN — ODER NENNEN UND SAGEN, WO ES STEHT. `ja` nimmt die zweite Form
 * („{country} のすべての空港を … 一覧にしています。各空港のページでは …"): der Allquantor
 * gilt dort dem VERZEICHNIS, das die Seite vollstaendig zeigt, und die Messwerte sind
 * ausdruecklich der Flughafenseite zugeschrieben. Beide Teile rendern.
 */
const POINTER: Record<string, RegExp> = {
  en: /on (?:each|every) airport(?:'s)? page|on its own page/i,
  de: /auf der Seite (?:des jeweiligen|jedes) Flughafens/i,
  ja: /各空港のページ/,
};

const hasQuantifier = (lang: string, text: string) => QUANTIFIER[lang]?.test(text) ?? false;
const hasPointer = (lang: string, text: string) => POINTER[lang]?.test(text) ?? false;

/** Die beiden Fassungen, in denen die Zeile tatsaechlich gelesen wird. */
function renderedForms(lang: string): string[] {
  return [airportHubStr(lang, "countryMetaDesc"), airportHubStr(lang, "countryMetaDesc", { country: COUNTRY })];
}

/* ─────── 2. Die abgeloeste Fassung — das Gegenstueck zur Gegenprobe ─────── */

/**
 * `countryMetaDesc` wie es bis zum 11.10.2026 ausgeliefert wurde, Wort fuer Wort aus
 * `git show`. Diese Tabelle ist ARCHIV und wird nie wieder angefasst: sie beweist, dass der
 * Detektor oben in JEDER der 34 Sprachen greift. Ohne sie waere jedes Muster nur behauptet.
 */
const ARCHIV_2026_10_11: Record<string, string> = {
  en: "Live weather at every airport in {country}: flight category (VFR/MVFR/IFR/LIFR), cloud ceiling, visibility and wind for each one.",
  de: "Aktuelles Wetter an allen Flughäfen in {country}: Flugkategorie (VFR/MVFR/IFR/LIFR), Wolkenuntergrenze, Sicht und Wind.",
  es: "Tiempo en directo en todos los aeropuertos de {country}: categoría de vuelo (VFR/MVFR/IFR/LIFR), techo, visibilidad y viento.",
  fr: "Météo en direct dans tous les aéroports de {country} : catégorie de vol (VFR/MVFR/IFR/LIFR), plafond, visibilité et vent.",
  it: "{country}: meteo in tempo reale in tutti gli aeroporti — categoria di volo (VFR/MVFR/IFR/LIFR), base delle nubi, visibilità e vento.",
  pt: "{country}: tempo em direto em todos os aeroportos — categoria de voo (VFR/MVFR/IFR/LIFR), teto, visibilidade e vento.",
  nl: "Actueel weer op alle luchthavens in {country}: vluchtcategorie (VFR/MVFR/IFR/LIFR), wolkenbasis, zicht en wind.",
  pl: "Pogoda na żywo na wszystkich lotniskach w kraju {country}: kategoria lotu (VFR/MVFR/IFR/LIFR), podstawa chmur, widzialność i wiatr.",
  ru: "Погода во всех аэропортах страны {country}: категория полёта (VFR/MVFR/IFR/LIFR), нижняя граница облаков, видимость и ветер.",
  uk: "Погода в усіх аеропортах країни {country}: категорія польоту (VFR/MVFR/IFR/LIFR), нижня межа хмар, видимість і вітер.",
  ro: "Vremea în timp real pe toate aeroporturile din {country}: categoria de zbor (VFR/MVFR/IFR/LIFR), plafonul de nori, vizibilitate și vânt.",
  el: "Ζωντανός καιρός σε όλα τα αεροδρόμια: {country}. Κατηγορία πτήσης (VFR/MVFR/IFR/LIFR), βάση νεφών, ορατότητα και άνεμος.",
  cs: "Aktuální počasí na všech letištích v zemi {country}: kategorie letu (VFR/MVFR/IFR/LIFR), základna oblačnosti, dohlednost a vítr.",
  sk: "Aktuálne počasie na všetkých letiskách v krajine {country}: kategória letu (VFR/MVFR/IFR/LIFR), základňa oblačnosti, dohľadnosť a vietor.",
  hu: "Élő időjárás {country} összes repülőterén: repülési kategória (VFR/MVFR/IFR/LIFR), felhőalap, látótávolság és szél.",
  sv: "Aktuellt väder på alla flygplatser i {country}: flygkategori (VFR/MVFR/IFR/LIFR), molnbas, sikt och vind.",
  da: "Aktuelt vejr i alle lufthavne i {country}: flyvekategori (VFR/MVFR/IFR/LIFR), skybase, sigtbarhed og vind.",
  fi: "Reaaliaikainen sää kaikilla maan {country} lentoasemilla: lentoluokka (VFR/MVFR/IFR/LIFR), pilvikorkeus, näkyvyys ja tuuli.",
  nb: "Sanntidsvær på alle flyplasser i {country}: flykategori (VFR/MVFR/IFR/LIFR), skybase, sikt og vind.",
  is: "Rauntímaveður á öllum flugvöllum í landinu {country}: flugflokkur (VFR/MVFR/IFR/LIFR), skýjahæð, skyggni og vindur.",
  bg: "Времето на всички летища в държавата {country}: категория на полета (VFR/MVFR/IFR/LIFR), долна граница на облаците, видимост и вятър.",
  hr: "Vrijeme uživo u svim zračnim lukama u zemlji {country}: kategorija leta (VFR/MVFR/IFR/LIFR), baza oblaka, vidljivost i vjetar.",
  sl: "Vreme v živo na vseh letališčih v državi {country}: kategorija leta (VFR/MVFR/IFR/LIFR), baza oblakov, vidljivost in veter.",
  lt: "Realaus laiko orai visuose oro uostuose šalyje {country}: skrydžio kategorija (VFR/MVFR/IFR/LIFR), debesų pagrindas, matomumas ir vėjas.",
  lv: "Laikapstākļi visās valsts {country} lidostās: lidojuma kategorija (VFR/MVFR/IFR/LIFR), mākoņu robeža, redzamība un vējš.",
  et: "Reaalajas ilm kõigis riigi {country} lennujaamades: lennukategooria (VFR/MVFR/IFR/LIFR), pilvede alumine piir, nähtavus ja tuul.",
  ca: "Temps en directe a tots els aeroports de {country}: categoria de vol (VFR/MVFR/IFR/LIFR), sostre, visibilitat i vent.",
  tr: "{country} genelindeki tüm havalimanlarında canlı hava durumu: uçuş kategorisi (VFR/MVFR/IFR/LIFR), bulut tavanı, görüş ve rüzgâr.",
  ar: "طقس مباشر في جميع مطارات {country}: فئة الطيران (VFR/MVFR/IFR/LIFR)، وارتفاع قاعدة السحب، ومدى الرؤية، والرياح.",
  fa: "آب‌وهوای زنده در همه فرودگاه‌های {country}: رده پرواز (VFR/MVFR/IFR/LIFR)، سقف ابر، دید افقی، باد.",
  ja: "{country}のすべての空港をIATAコード付きで一覧にしています。各空港のページでは、飛行カテゴリー（VFR/MVFR/IFR/LIFR）、雲底高度、視程、風をリアルタイムで確認でき、日の出・日の入りの時刻も表示します。",
  zh: "{country}所有机场的实时天气：飞行类别（VFR/MVFR/IFR/LIFR）、云底高度、能见度、风力。",
  ko: "{country}의 모든 공항 실시간 날씨: 비행 등급(VFR/MVFR/IFR/LIFR), 운고, 시정, 바람을 확인하세요.",
  vi: "Thời tiết trực tiếp tại mọi sân bay ở {country}: hạng bay (VFR/MVFR/IFR/LIFR), trần mây, tầm nhìn, gió.",
};

/* ─────────────── 3. Der Baustein: wird er GEZEICHNET? ─────────────── */

const fileCache = new Map<string, string>();
function read(f: string): string {
  let s = fileCache.get(f);
  if (s === undefined) {
    s = readFileSync(f, "utf8");
    fileCache.set(f, s);
  }
  return s;
}

const HUB_VIEW = join(SRC, "components", "seo", "AirportHubView.tsx");
const TILES = join(SRC, "lib", "seo", "airport-tiles.ts");

/** Der Rumpf einer exportierten Funktion — ab ihrer Signatur bis zum naechsten `export`. */
function bodyOf(src: string, fn: string): string {
  const at = src.search(new RegExp(`export (?:async )?function ${fn}\\b`));
  if (at < 0) return "";
  const next = src.indexOf("\nexport ", at + 1);
  return src.slice(at, next < 0 ? src.length : next);
}

/** Jeder JSX-Elementname mit grossem Anfangsbuchstaben — NUR JSX, nie der Import. */
const drawnIn = (body: string) => new Set([...body.matchAll(/<([A-Z][A-Za-z0-9_]*)[\s/>]/g)].map((m) => m[1]));

/** Die Bausteine, von denen EINER die vier Groessen einloest. */
const TILE_RENDERERS = ["AirportTileGrid", "AirportTileRow", "AirportHubBoard"];
const deliversConditions = (body: string) => TILE_RENDERERS.some((c) => drawnIn(body).has(c));

/* ──────────────────────────────── Die Tests ──────────────────────────────── */

describe("Grundgesamtheit", () => {
  it("loest die Zeile in jeder Sprache ueber die LAUFZEIT auf", () => {
    expect(ALL_LANGS.length).toBe(34);
    for (const lang of ALL_LANGS) {
      for (const form of renderedForms(lang)) {
        expect(form.length, `${lang} leer`).toBeGreaterThan(40);
        expect(form, `${lang} verlor VFR`).toContain("VFR");
      }
      // Die Vorlage MUSS den Platzhalter fuehren, die ausgelieferte Fassung darf ihn nicht
      // mehr haben — sonst prueft der Detektor etwas, das so nie auf der Seite steht.
      expect(airportHubStr(lang, "countryMetaDesc"), `${lang} Vorlage`).toContain("{country}");
      expect(airportHubStr(lang, "countryMetaDesc", { country: COUNTRY }), `${lang} eingesetzt`).toContain(COUNTRY);
    }
  });

  it("jede Sprache hat ein Quantor-Muster — eine 35. Sprache macht rot, nicht blind", () => {
    expect(Object.keys(QUANTIFIER).sort()).toEqual([...ALL_LANGS].sort());
    // Und das Archiv deckt dieselbe Menge ab, sonst ist die Gegenprobe unvollstaendig.
    expect(Object.keys(ARCHIV_2026_10_11).sort()).toEqual([...ALL_LANGS].sort());
  });
});

describe("der Detektor selbst — gegengeprueft an der abgeloesten Fassung", () => {
  it("wird auf JEDER der 34 alten Zeilen rot (sonst ist er fuer eine Sprache blind)", () => {
    const blind: string[] = [];
    for (const [lang, alt] of Object.entries(ARCHIV_2026_10_11)) {
      const eingesetzt = alt.split("{country}").join(COUNTRY);
      if (!hasQuantifier(lang, alt) || !hasQuantifier(lang, eingesetzt)) blind.push(lang);
    }
    expect(blind, "diese Muster haetten die alte Zeile durchgelassen").toEqual([]);
  });

  it("die Ortsangabe wird erkannt, und zwar genau dort, wo sie steht", () => {
    // `ja` traegt sie — damals wie heute. Faellt dieses Muster aus, wuerde `ja` unten als
    // Verstoss gemeldet, obwohl seine Zusage ehrlich ist.
    expect(hasPointer("ja", ARCHIV_2026_10_11.ja)).toBe(true);
    expect(hasPointer("en", "Flight category for every airport in Spain — on each airport's page.")).toBe(true);
    // Und sie entschuldigt nicht einfach alles: die alte englische Zeile hatte keine.
    expect(hasPointer("en", ARCHIV_2026_10_11.en)).toBe(false);
    expect(hasPointer("de", ARCHIV_2026_10_11.de)).toBe(false);
  });

  it("greift nicht auf eine Zeile, die gar keine Menge nennt", () => {
    expect(hasQuantifier("en", "Airport weather in Spain — flight category and wind.")).toBe(false);
    expect(hasQuantifier("de", "Aktuelles Wetter an den wichtigsten Flughäfen in Spanien.")).toBe(false);
    expect(hasQuantifier("zh", "西班牙主要机场的实时天气。")).toBe(false);
  });
});

describe("die heutige Zusage", () => {
  it("keine Sprache sagt ALLE Flughaefen zu, ohne zu sagen wo die Werte stehen", () => {
    const bad: string[] = [];
    for (const lang of ALL_LANGS) {
      for (const form of renderedForms(lang)) {
        if (!hasQuantifier(lang, form)) continue;
        if (hasPointer(lang, form)) continue;
        bad.push(`${lang}: „${form}"`);
      }
    }
    expect(bad, "diese Zeilen versprechen Messwerte fuer JEDEN Flughafen, die Seite zeigt sechs").toEqual([]);
  });

  it("die Ortsangabe traegt genau eine Sprache — eine zweite muss begruendet werden", () => {
    const pointed = ALL_LANGS.filter((l) => renderedForms(l).some((f) => hasPointer(l, f)));
    expect([...pointed]).toEqual(["ja"]);
  });

  it("die Hub-Zeile darueber nennt ohnehin keine Laendermenge", () => {
    // /airport-weather zeigt dieselbe Kachelreihe, sagt aber „airports worldwide … browse by
    // country" — eine Ortsangabe in der Sache. Geprueft, damit eine spaetere Verschaerfung des
    // Musters nicht die Hub-Zeile mitnimmt.
    for (const lang of ALL_LANGS) expect(hasQuantifier(lang, airportHubStr(lang, "hubMetaDesc")), lang).toBe(false);
  });
});

describe("der Baustein hinter der Zusage", () => {
  it("AirportCountryView ZEICHNET die Kachelreihe (nicht nur importiert)", () => {
    const body = bodyOf(read(HUB_VIEW), "AirportCountryView");
    expect(body.length, "AirportCountryView nicht gefunden — Umbau?").toBeGreaterThan(500);
    expect(deliversConditions(body)).toBe(true);
  });

  it("… und der Pruefer wird an einer Seite ohne Reihe rot", () => {
    // Gegenprobe: derselbe Import, kein gezeichnetes Bauteil. Ein Waechter, der nicht rot
    // werden KANN, prueft nichts.
    const ohne = `import { AirportTileGrid } from "@/components/seo/AirportTileGrid";
      export function Fake() { return <div><ViewTitle title={t} summary={d} /><SuggestRow /></div>; }`;
    expect(deliversConditions(bodyOf(ohne, "Fake"))).toBe(false);
    const mit = ohne.replace("<SuggestRow />", "<AirportTileGrid tiles={tiles} /><SuggestRow />");
    expect(deliversConditions(bodyOf(mit, "Fake"))).toBe(true);
  });

  it("die Kachel traegt GENAU die vier zugesagten Groessen", () => {
    // Der Satz nennt Flugkategorie, Wolkenuntergrenze, Sicht und Wind. Der Parser liefert die
    // Kandidaten (`label: s("…")`), die Laufzeit entscheidet: jeder Schluessel muss in jeder
    // Sprache eine echte Zeichenkette sein. Ein fuenfter Messwert ohne Zusage — oder eine
    // Zusage ohne Messwert — faellt hier auf.
    const labels = [...read(TILES).matchAll(/label: s\("(\w+)"\)/g)].map((m) => m[1]);
    expect([...new Set(labels)].sort()).toEqual(["factCeiling", "factCloud", "factVisibility", "factWind"]);
    // Die Flugkategorie selbst ist kein `label`, sondern das Feld `cat` — gerechnet, nicht
    // uebersetzt. Ohne sie waere „flight category (VFR/MVFR/IFR/LIFR)" unbelegt.
    expect(read(TILES)).toContain("flightCategory(");
    for (const lang of ALL_LANGS) {
      for (const k of ["factCeiling", "factCloud", "factVisibility", "factWind"]) {
        expect(apStr(lang, k).length, `${lang}.${k}`).toBeGreaterThan(0);
      }
    }
  });
});

describe("der Deckel macht den Allquantor unerreichbar — gemessen, nicht behauptet", () => {
  const CCS = indexableAirportCountryCodes();

  it("keine Laenderseite zeigt mehr Kacheln als der Deckel", () => {
    expect(AIRPORT_COUNTRY_TILE_CAP).toBe(6);
    for (const cc of CCS) expect(countryTileAirports(cc).length, cc).toBeLessThanOrEqual(AIRPORT_COUNTRY_TILE_CAP);
  });

  it("119 der 139 Laender halten MEHR nutzbare Flughaefen als der Deckel", () => {
    // Das ist die Zahl, auf der die Textkuerzung beruht: fuer 119 Laender konnte „alle
    // Flughaefen" nie stimmen. Steigt der Deckel, muss diese Zahl hier neu gemessen und die
    // Formulierung neu entschieden werden — nicht stillschweigend eines von beidem.
    const unvollstaendig = CCS.filter((cc) => countryTileAirports(cc, Infinity).length > AIRPORT_COUNTRY_TILE_CAP);
    expect(CCS.length).toBe(139);
    expect(unvollstaendig.length).toBe(119);
    // Und das Extrem: die Vereinigten Staaten halten 1.779 nutzbare Plaetze.
    expect(countryTileAirports("US", Infinity).length).toBe(1779);
  });

  it("die Kachelreihe haengt NICHT am Indexboden — die 99 duennen Seiten bleiben draussen", () => {
    // Beides muss gelten: die Reihe steht auch auf einer nicht indexierbaren Seite (sonst
    // traege genau die weiter eine Zusage ohne Messwert), und der Indexboden bleibt bei 139.
    const duenn = ["AQ", "AW"].filter((cc) => !isIndexableAirportCountry(cc));
    expect(duenn).toEqual(["AQ", "AW"]);
    for (const cc of duenn) expect(countryTileAirports(cc).length, cc).toBeGreaterThan(0);
    expect(indexableAirportCountryCodes().length).toBe(139);
  });
});

describe("die Zusage und die Tabelle bleiben in Deckung", () => {
  it("der englische Satz nennt die vier Groessen, die die Kachel zeigt", () => {
    const en = AIRPORT_HUB_EN.countryMetaDesc;
    for (const w of ["flight category", "cloud ceiling", "visibility", "wind"]) {
      expect(en.toLowerCase(), `„${w}" fehlt`).toContain(w);
    }
    // Und er nennt die Menge, die er zeigt — die groessten, nicht alle.
    expect(hasQuantifier("en", en)).toBe(false);
  });
});
