// Ein Hub darf nichts ankuendigen, was kein Baustein der Seite rendert.
//
// Das ist der Vorwurf, mit dem Google AdSense weathervio.com am 02.10.2026 abgelehnt hat
// („minderwertige Inhalte"). Der Pruefcrawl vom 01.10. folgte der NAVIGATION, nicht dem
// Suchindex: 189 Seiten, Startseite + Menue + Fusszeile + die ersten Verweise jedes Hubs.
// `noindex` hilft dagegen gar nicht — die Seiten muessen inhaltlich halten, was ihre
// Einleitung verspricht. Gemessen am 11.10.2026 hielten vier Hubs es nicht:
//
//   /severe-weather   „the official warnings in force"  → im HTML stand „Checking official
//                                                          warnings…", als ENDZUSTAND
//   /weather-copilot  „Just ask in plain language"      → im HTML stand „Loading copilot…"
//   /weather-copilot  „practical recommendations"       → CopilotRecommendations wurde am
//                                                          11.09.2026 aus dieser Ansicht
//                                                          entfernt; die Zusage blieb in
//                                                          34 Sprachen stehen
//   /climate          die ganze Klimatologie            → im HTML stand „Loading climate data…"
//
// ────────────────────────────────────────────────────────────────────────────────────────
// WARUM DIESER WAECHTER NICHT AUF ZEICHENKETTEN PRUEFT
//
// In dieser Ablage sind mehrfach Waechter gruen geblieben, weil sie die falsche
// Grundgesamtheit hatten (eine handgepflegte Liste, die hinterherlief) oder nur EINE Seite
// einer Wendung kannten (ein fallunterscheidender grep zaehlte NULL auf jeder Seite, weil
// Next `hrefLang` in camelCase druckt). Beides ist hier ausgeschlossen:
//
//   1. GRUNDGESAMTHEIT aus dem DATEISYSTEM. Jede `page.tsx` unter `app/(en)` wird gelesen,
//      nicht eine Liste im Testkopf. `findet die Grundgesamtheit ueberhaupt` faellt, wenn
//      der Glob bricht — ein Waechter ohne Seiten ist kein gruener Waechter, sondern ein
//      blinder.
//   2. ZUSAGEN ueber die LAUFZEIT, nicht ueber einen Parser. Der Parser liefert nur
//      KANDIDATEN (`descKey="…"`, `ps("en","…")`, `view="…"`); den Text holt `tstr`/`ps`/
//      `viewIntro` — dieselben Funktionen, die die Seite benutzt. Ein Parser als blosser
//      Kandidatenlieferant kann nicht luegen; ein Parser als Autoritaet hat es hier schon
//      getan.
//   3. FAEHIGKEITEN, nicht Woerter. Jede Zusage ist ein BEGRIFF mit mehreren Wendungen
//      (englisch und deutsch, Synonyme, Beugungen), und jeder Begriff nennt die Bausteine,
//      die ihn einloesen koennen. Eine Umformulierung der Zusage macht den Waechter deshalb
//      nicht blind.
//   4. JEDE Faehigkeit wird in BEIDE Richtungen geprueft: sie muss auf mindestens einem Hub
//      greifen (sonst ist ihr Muster kaputt), und die ausdruecklich GEKUERZTEN Zusagen
//      muessen auf KEINEM Hub mehr greifen (sonst ist die Kuerzung zurueckgenommen worden).
//   5. Der PRUEFER SELBST wird geprueft: an einer erfundenen Seite ohne Bausteine muss er rot
//      werden, an derselben Zusage mit dem Baustein gruen. Ein Waechter, der nie rot werden
//      kann, prueft nichts.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { tstr } from "../i18n-server";
import { ps } from "./i18n-seo-pages";
import { viewIntro } from "./view-seo";

const SRC = resolve(__dirname, "../..");
const EN_ROOT = join(SRC, "app", "(en)");

/* ───────────────────────────── 1. Grundgesamtheit ───────────────────────────── */

function pageFiles(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) pageFiles(p, out);
    else if (e.name === "page.tsx") out.push(p);
  }
  return out;
}

/** `app/(en)/severe-weather/page.tsx` → `/severe-weather`. */
function routeOf(file: string): string {
  const rel = file.slice(EN_ROOT.length).replace(/\\/g, "/").replace(/\/page\.tsx$/, "");
  return rel === "" ? "/" : rel;
}

const PAGES = pageFiles(EN_ROOT);

/* ─────────────────────── 2. Zusagen: Kandidaten → Laufzeit ─────────────────── */

const fileCache = new Map<string, string>();
function read(f: string): string {
  let s = fileCache.get(f);
  if (s === undefined) {
    s = readFileSync(f, "utf8");
    fileCache.set(f, s);
  }
  return s;
}

/**
 * Die H1-ZEILE einer Route, in Englisch — also genau die Fassung, die im ausgelieferten HTML
 * steht (die App-Ansichten sind client-lokalisiert, das SSR ist EN).
 *
 * Zwei Quellen, beide ueber die Funktionen der Laufzeit aufgeloest:
 *   `descKey="page.xDesc"`      → tstr("en", key)   — die Zeile unter der H1 (PageHeading)
 *   `ps("en", "x.hubTagline")`  → ps("en", key)     — dieselbe Zeile auf den ViewHero-Hubs
 *
 * Das ist der STRENGE Mass-Stab: dieser Satz steht direkt unter der Ueberschrift und ist die
 * Selbstauskunft DIESER Seite. Was er nennt, muss die Seite zeigen.
 *
 * AUSDRUECKLICH NICHT dabei: `x.hubMetaDesc`. Das ist das `<meta>`-Feld, eine andere Flaeche
 * mit einer eigenen Laengengrenze (~160 Zeichen) — sie gehoert geprueft, aber nicht mit
 * demselben Mass und nicht mit demselben Satzbau. Das Muster nimmt deshalb nur `Tagline`,
 * nicht jedes `…Desc`.
 */
function promiseOf(file: string): string {
  const src = read(file);
  const parts: string[] = [];
  for (const m of src.matchAll(/descKey="([\w.]+)"/g)) parts.push(tstr("en", m[1]));
  for (const m of src.matchAll(/ps\("en",\s*"([\w.]+\.hubTagline)"\)/g)) parts.push(ps("en", m[1]));
  return parts.join(" · ");
}

/**
 * Der crawlbare Einleitungsabsatz (`ViewIntro`) — die ZWEITE Quelle, mit einem anderen
 * Mass-Stab.
 *
 * `VIEW_SEO` beschreibt laut seinem eigenen Docblock die ANSICHT, nicht die Hub-Seite: der Hub
 * ist die Landeseite einer Vertikalen, deren Messwerte auf den Ortsseiten darunter stehen. Ein
 * Absatz, der die Ansicht erklaert und auf ihre Ortsseiten verweist, ist deshalb keine falsche
 * Zusage — sonst waeren /weather-map, /professional-weather und /travel-weather alle rot, und
 * zwar genau dafuer, dass sie erklaeren, was sie verlinken.
 *
 * Geprueft wird hier nur das, was unter JEDEM Mass-Stab falsch ist: eine Zusage, deren Baustein
 * es GAR NICHT MEHR GIBT (`retired`).
 */
function introPromiseOf(file: string): string {
  const parts: string[] = [];
  for (const m of read(file).matchAll(/view="([\w-]+)"/g)) {
    const intro = viewIntro(m[1], "en");
    if (!intro) continue;
    parts.push(intro.lead, ...intro.groups.flatMap((g) => [g.label, g.text]));
  }
  return parts.join(" · ");
}

/**
 * Derselbe Text ohne seine HAFTUNGSSAETZE.
 *
 * Ohne das wird der Waechter an einer Entwarnung rot: /flood-risk endet mit „model guidance,
 * NOT an official warning", und /river-weather ebenso — ein Muster auf „official warning"
 * greift dort, obwohl die Seite das Gegenteil von einer Zusage macht. Eine Verneinung ist keine
 * Ankuendigung. Zerlegt wird an Satz- UND Teilsatzgrenzen (Punkt, Semikolon, Doppelpunkt,
 * Gedankenstrich), und jedes Stueck mit einem Verneinungs- oder Vorrang-Merkmal fliegt heraus.
 */
const DISCLAIMER = /\b(?:not|never|no|rather than|instead of|without)\b|substitute|take[s]? precedence|paramount|kept clearly separate/i;
function withoutDisclaimers(text: string): string {
  return text
    .split(/[.;:—–]|·/)
    .filter((seg) => !DISCLAIMER.test(seg))
    .join(" . ");
}

/* ─────────────────────── 3. Bausteine: was die Route rendert ────────────────── */

/**
 * Jeder `@/...`- oder relative Import, der auf eine eigene Datei zeigt — MIT den Namen, unter
 * denen die Datei hereingeholt wird. Die Namen entscheiden spaeter, ob dem Import ueberhaupt
 * gefolgt wird: ein importiertes, aber nicht gezeichnetes Bauteil rendert nichts.
 */
function localImports(file: string): { path: string; names: string[] }[] {
  const src = read(file);
  const out: { path: string; names: string[] }[] = [];
  for (const m of src.matchAll(/import\s+([^;"']*?)\s*from\s+"((?:@\/|\.\.?\/)[^"]+)"/g)) {
    const clause = m[1];
    const spec = m[2];
    const names = [...clause.matchAll(/\b([A-Za-z_$][\w$]*)\b/g)]
      .map((x) => x[1])
      .filter((n) => n !== "type" && n !== "as" && n !== "default");
    const base = spec.startsWith("@/") ? join(SRC, spec.slice(2)) : resolve(dirname(file), spec);
    for (const cand of [`${base}.tsx`, `${base}.ts`, join(base, "index.tsx"), join(base, "index.ts")]) {
      if (existsSync(cand) && statSync(cand).isFile()) {
        out.push({ path: cand, names });
        break;
      }
    }
  }
  return out;
}

/** Jeder JSX-Elementname mit grossem Anfangsbuchstaben. */
function jsxNames(file: string): string[] {
  return [...read(file).matchAll(/<([A-Z][A-Za-z0-9_]*)[\s/>]/g)].map((m) => m[1]);
}

/**
 * Die Bausteine, die eine Route zeichnet — zwei Ebenen tief.
 *
 * Zwei Ebenen, weil die Zusage einer Ortsseite oft von einem ENKEL eingeloest wird
 * (`page.tsx` → `CityWeather` → `WeatherAlerts`), aber nicht tiefer: ein transitiver
 * Vollabstieg zieht ueber Schale, Menue und Fusszeile praktisch jedes Bauteil der App herein
 * und machte den Waechter gruen, egal was die Seite rendert. Genau das ist der Fehler, den
 * ein „gruen heisst geprueft"-Waechter macht.
 */
function renderedOf(file: string): Set<string> {
  // NUR JSX, NIE DER IMPORT.
  //
  // Die erste Fassung zaehlte auch den Dateinamen jedes Imports mit. Die Gegenprobe hat das
  // sofort entlarvt: `<SevereView />` aus /severe-weather herausgenommen, und der Waechter
  // blieb gruen — weil die `import`-Zeile darueber noch stand. Ein Bauteil, das importiert
  // aber nicht gezeichnet wird, rendert nichts, und genau diese Luecke waere die naechste,
  // durch die eine Zusage ohne Baustein durchkaeme.
  const own = new Set<string>(jsxNames(file));
  const names = new Set<string>(own);
  for (const dep of localImports(file)) {
    // Dem Import NUR folgen, wenn eines seiner Bauteile auf dieser Seite auch GEZEICHNET
    // wird. Ohne diese Bedingung reichte die stehengelassene `import`-Zeile: in der
    // Gegenprobe wurden `<SevereView />` UND `<SevereCountryBoard />` aus
    // /severe-weather entfernt, und der Waechter blieb gruen, weil er ueber die
    // Import-Zeile von SevereView weiter in dessen JSX hinabstieg und dort
    // `<WarningStatusLive />` fand.
    if (!dep.names.some((n) => own.has(n))) continue;
    for (const n of jsxNames(dep.path)) names.add(n);
  }
  return names;
}

/* ──────────────────────────── 4. Die Faehigkeiten ──────────────────────────── */

interface Capability {
  id: string;
  /** Mehrere Wendungen, nie eine: eine Umformulierung darf den Waechter nicht blind machen. */
  says: RegExp;
  /** Bausteine, von denen EINER die Zusage einloest. */
  delivered: string[];
  /** Ausdruecklich gekuerzte Zusage: sie darf auf KEINEM Hub mehr stehen. */
  retired?: true;
}

const CAPABILITIES: Capability[] = [
  {
    id: "official-warnings",
    says: /official (?:weather )?(?:warning|alert)s?|warnings? in force|active (?:alert|warning)s|amtliche[nr]? Warnung/i,
    delivered: ["SevereView", "SevereCountryBoard", "CountryWarningsView", "WeatherAlerts", "AlertsCard", "WarningStatus", "WarningStatusLive", "OfficialWarningsPanel"],
  },
  {
    id: "ask-plain-language",
    says: /(?:just )?ask (?:it |me )?(?:anything|about [^.]*?)?in plain language|plain-language question|natural-language question|in normaler Sprache (?:nach|fragen)/i,
    delivered: ["CopilotClient", "CopilotChat"],
  },
  {
    id: "recommendation-panel",
    // Die Fassung, die am 11.10.2026 gekuerzt wurde: ein STEHENDER Empfehlungsblock neben
    // den Antworten. Der Chat beantwortet solche Fragen weiterhin — aber „alongside answers
    // it surfaces" behauptet eine eigene Flaeche, und die gibt es seit dem 11.09.2026 nicht
    // mehr. Steht der Satz wieder da, ohne dass CopilotRecommendations gerendert wird, muss
    // dieser Waechter rot werden.
    says: /alongside (?:direct )?answers it surfaces|neben antworten zeigt er|surfaces practical recommendations/i,
    delivered: ["CopilotRecommendations"],
    retired: true,
  },
  {
    id: "rain-figures",
    // Eine ZAHL, nicht das Wort. „the altitude at which falling precipitation turns to snow"
    // (Bergwetter) definiert die Schneefallgrenze und kuendigt keinen Niederschlagswert an —
    // ein Muster auf das blosse Wort machte /mountain-weather rot, ohne dass dort etwas fehlt.
    says: /rain (?:probability|chance|nowcast|radar)|precipitation (?:probability|radar|nowcast|totals?|amounts?|overlay|layer)|minute-by-minute|(?:live|animated) (?:precipitation|rain)|Regenwahrscheinlichkeit/i,
    delivered: [
      "ViewExampleForecast", "RainNowcast", "PrecipNowcast", "HourlyTable", "HourlyStrip", "HourlyBarStrip",
      "WeatherMapLoader", "MapLayerView", "MapLayerPreview", "OutlookView", "ViewHubBoard", "ViewHubLive",
      "SevereView", "CityForecastDays", "CityWeather", "RiverFlood", "flood-charts", "BeachView", "SurfWeather",
      "FarmingWeather", "MonthClimateChart", "ClimateView", "HistoryView", "LongrangeView", "CompareView",
    ],
  },
  {
    id: "table-export",
    says: /\bCSV\b|exportable|export(?:s|ed)? as|Export als/i,
    delivered: ["HourlyTable", "HourlyExportMenu", "DashboardGate"],
  },
  {
    id: "pollen-levels",
    says: /pollen|Pollen|allerg/i,
    delivered: ["HubAirCities", "AirCityList", "Pollen", "PollenAmpel", "PollenSeasonCalendar", "HubPlaceNow", "CopilotChat", "AirQuality"],
  },
  {
    id: "ensemble-confidence",
    says: /ensemble|confidence cone|model agreement|Ensemble/i,
    delivered: ["LongrangeView", "ForecastConfidence", "VariantCharts", "RiverFlood", "flood-charts", "ClimateRiskProfile"],
  },
  {
    id: "interactive-map",
    says: /interactive (?:,\s*worldwide\s*)?(?:base)?map|pan and zoom|radar with playback|interaktive[nr]? Karte/i,
    delivered: ["WeatherMapLoader", "OutlookView", "MapLayerView", "MapLayerPreview", "CityRadarMap", "CityRadarMapCanvas"],
  },
  {
    id: "city-comparison",
    says: /compare (?:the weather of )?(?:any )?two cities|side by side|compare candidates|vergleich/i,
    delivered: ["CompareView", "CompareHubView", "CompareDetailView", "CompareHubFeatured", "TravelExplorer", "HolidayCompareStrip"],
  },
];

/**
 * Die ORTSANGABE: „die Zahlen stehen auf der Seite des jeweiligen Ortes".
 *
 * Die Regel, die dieser Waechter zieht, lautet NICHT „ein Hub darf keine Groesse nennen, die
 * er nicht selbst zeigt" — die Hubs einer Vertikalen SIND die Verteiler ihrer Ortsseiten, und
 * eine Groesse zu nennen und sie zu verlinken ist legitim. Die Regel lautet:
 *
 *     NENNEN UND ZEIGEN — ODER NENNEN UND SAGEN, WO ES STEHT.
 *
 * Unehrlich ist nur die dritte Moeglichkeit: eine Liste von Messwerten direkt unter der H1,
 * die sich liest wie der Inhalt DIESER Seite, waehrend die Seite keinen davon traegt. So
 * stand es am 11.10.2026 auf /flood-risk („current discharge, deviation from normal, trend,
 * the GloFAS ensemble spread"), /river-weather und /forecast-confidence — alle drei zeigen
 * nur eine Reihe mit der heutigen Lufttemperatur.
 *
 * Geprueft wird die ENGLISCHE Fassung, weil das SSR-HTML englisch ist (die App-Ansichten sind
 * client-lokalisiert). Die uebrigen 33 Sprachen traegt dasselbe Satzpaar; dass sie nicht
 * zurueckbleiben, sichern die Abdeckungstore der Sprachtabellen, nicht dieser Waechter.
 */
const POINTER = /on (?:each|every) (?:city|place)(?:'s)? page|on its own page|auf der Seite des jeweiligen Ortes/i;

/** Alle Verstoesse einer Route — leer heisst: jede erkannte Zusage hat ihren Baustein. */
function violations(promise: string, rendered: Set<string>): string[] {
  const out: string[] = [];
  const pointed = POINTER.test(promise);
  for (const cap of CAPABILITIES) {
    if (cap.retired) continue; // getrennt geprueft, siehe unten
    if (!cap.says.test(promise)) continue;
    if (cap.delivered.some((c) => rendered.has(c))) continue;
    // Kein Baustein — dann muss die Zeile sagen, wo die Groesse steht. Eine Ortsangabe
    // entschuldigt NIE eine `retired`-Zusage: dort gibt es die Groesse nirgends.
    if (!pointed) out.push(cap.id);
  }
  return out;
}

const ROUTES = PAGES.map((f) => ({
  route: routeOf(f),
  file: f,
  promise: withoutDisclaimers(promiseOf(f)),
  intro: withoutDisclaimers(introPromiseOf(f)),
  raw: promiseOf(f),
})).filter((r) => r.raw.length > 0);

/* ───────────────────────────────── Die Tests ───────────────────────────────── */

describe("Hub-Zusagen", () => {
  it("findet die Grundgesamtheit ueberhaupt", () => {
    // 107 Routen am 11.10.2026; die Schranke liegt deutlich darunter, damit ein echter
    // Umbau sie nicht grundlos reisst — aber ein gebrochener Glob liefert 0 und faellt.
    expect(PAGES.length, `nur ${PAGES.length} page.tsx unter app/(en) gefunden`).toBeGreaterThanOrEqual(80);
    // Und die Zusagen muessen AUFLOESBAR sein: 26 Routen tragen am 11.10.2026 einen
    // descKey oder eine hubTagline, dazu die Routen mit `view="…"`. Faellt der Parser
    // oder der Aufloeser aus, ist diese Zahl 0 und der Waechter gaebe fuer alles gruen.
    expect(ROUTES.length, `nur ${ROUTES.length} Routen mit aufloesbarer Zusage`).toBeGreaterThanOrEqual(26);
    // Keine Zusage darf der rohe Schluessel sein (tstr/ps geben den Schluessel zurueck,
    // wenn er fehlt) — sonst pruefte der Waechter gegen „page.pollenDesc".
    const raw = ROUTES.filter((r) => /(?:^|· )page\.\w+(?:$| ·)/.test(r.raw));
    expect(raw.map((r) => r.route)).toEqual([]);
  });

  it("die Ortsangabe wird ueberhaupt erkannt (sonst entschuldigt sie alles oder nichts)", () => {
    // Vier Hubs tragen sie am 11.10.2026: /flood-risk, /river-weather, /forecast-confidence
    // und /pollen (dessen Vier-Tage-Ausblick ebenfalls auf den Ortsseiten steht). Faellt das
    // Muster aus, waeren diese vier rot; wird es zu weit, entschuldigt es jeden Hub. Beides
    // faellt hier auf — die Liste ist ABGESCHLOSSEN, ein fuenfter Hub muss begruendet werden.
    const pointed = ROUTES.filter((r) => POINTER.test(r.promise)).map((r) => r.route).sort();
    expect(pointed).toEqual(["/flood-risk", "/forecast-confidence", "/pollen", "/river-weather"]);
  });

  it("jede Faehigkeit greift auf mindestens einem Hub (sonst ist ihr Muster kaputt)", () => {
    const dead = CAPABILITIES.filter((c) => !c.retired).filter(
      (c) => !ROUTES.some((r) => c.says.test(r.promise) || c.says.test(r.intro)),
    );
    expect(dead.map((c) => c.id)).toEqual([]);
  });

  it("die gekuerzten Zusagen stehen in KEINER der beiden Quellen mehr", () => {
    const back: string[] = [];
    for (const cap of CAPABILITIES.filter((c) => c.retired)) {
      for (const r of ROUTES) {
        if (!cap.says.test(r.promise) && !cap.says.test(r.intro)) continue;
        if (!cap.delivered.some((c) => renderedOf(r.file).has(c))) back.push(`${r.route}: ${cap.id}`);
      }
    }
    expect(back).toEqual([]);
  });

  it("kein Hub kuendigt in seiner H1-Zeile eine Faehigkeit an, die kein Baustein rendert", () => {
    const bad: string[] = [];
    for (const r of ROUTES) {
      const v = violations(r.promise, renderedOf(r.file));
      if (v.length) bad.push(`${r.route} verspricht ${v.join(", ")} — kein Baustein liefert es`);
    }
    expect(bad).toEqual([]);
  });
});

describe("der Pruefer selbst", () => {
  // Ein Waechter, der nicht rot werden KANN, prueft nichts. Diese Faelle pinnen jede
  // Richtung an einer erfundenen Seite, damit ein spaeterer Umbau der Muster auffaellt.
  const promise = "A live storm desk — the official warnings in force.";

  it("wird rot, wenn die Zusage ohne Baustein und ohne Ortsangabe steht", () => {
    expect(violations(promise, new Set(["ViewIntro", "ViewFaq"]))).toEqual(["official-warnings"]);
  });

  it("bleibt gruen, wenn der Baustein da ist", () => {
    expect(violations(promise, new Set(["ViewIntro", "SevereView"]))).toEqual([]);
  });

  it("bleibt gruen, wenn die Zeile sagt, wo die Groesse steht", () => {
    expect(violations(`${promise} The figures are on each city's page.`, new Set(["ViewIntro"]))).toEqual([]);
  });

  it("bleibt gruen bei einer Zusage, die keine Faehigkeit nennt", () => {
    expect(violations("Information pursuant to the provider identification obligations.", new Set())).toEqual([]);
  });

  it("laesst die Hubs in Ruhe, die er NICHT anfassen darf", () => {
    // Negativkontrolle an ECHTEN Routen. Diese Seiten beschreiben eine Ansicht, deren Board
    // erst im Browser erscheint (die Karte, das Profi-Board, die Reiseliste) oder tragen gar
    // keine Messwert-Zusage (Impressum, Datenschutz). Sie waren am 11.10.2026 in Ordnung und
    // muessen es bleiben: wenn eine Musterverschaerfung sie rot macht, ist das Muster zu
    // scharf und nicht die Seite falsch.
    const mustStayGreen = ["/weather-map", "/professional-weather", "/travel-weather", "/imprint", "/privacy", "/about", "/contact", "/weather-maps/[layer]", "/air-quality", "/uv-index", "/heat-stress"];
    const red: string[] = [];
    for (const name of mustStayGreen) {
      const r = ROUTES.find((x) => x.route === name);
      if (!r) continue; // Route umbenannt — das faengt die Grundgesamtheits-Pruefung
      const v = violations(r.promise, renderedOf(r.file));
      if (v.length) red.push(`${name}: ${v.join(", ")}`);
    }
    expect(red).toEqual([]);
  });

  it("laesst sich von einer Verneinung nicht taeuschen", () => {
    // „model guidance, not an official warning" ist eine Entwarnung, keine Ankuendigung.
    const disclaimer = withoutDisclaimers("River flood risk: discharge and trend — model guidance, not an official warning.");
    expect(violations(disclaimer, new Set(["ViewIntro"]))).not.toContain("official-warnings");
  });

  it("die Ortsangabe entschuldigt keine Zusage, deren Baustein geloescht wurde", () => {
    // `retired`-Faehigkeiten laufen nicht ueber violations(); hier wird gepinnt, dass sie
    // auch nicht versehentlich hineinrutschen, wenn jemand die Schleife umbaut.
    const retired = CAPABILITIES.filter((c) => c.retired);
    expect(retired.length).toBeGreaterThanOrEqual(1);
    for (const cap of retired) {
      expect(violations(`Alongside answers it surfaces practical recommendations. The figures are on each city's page.`, new Set())).not.toContain(cap.id);
      expect(cap.says.test("Alongside answers it surfaces practical recommendations.")).toBe(true);
    }
  });
});

/* ───────── Ladetexte: ein Ladesatz darf nie der ENDZUSTAND im HTML sein ───────── */

describe("Ladetexte", () => {
  // Der Anfangszustand eines Client-Bauteils wird MIT-serverseitig gerendert. Ein Ladesatz
  // in diesem Zustand steht damit als letzter Stand im ausgelieferten HTML — fuer jeden
  // Leser ohne JavaScript, fuer jeden Crawler und fuer den AdSense-Pruefcrawl. Er gehoert
  // deshalb hinter `useHydrated()`: vor der Hydration laeuft gar kein Abruf, den man
  // ankuendigen koennte.
  //
  // Die Grundgesamtheit kommt aus der ABLAGE, nicht aus einer Liste: jede Datei unter
  // `src/components` und `src/lib`, die einen der Lade-Schluessel rendert.
  const LOADING_KEYS = ["clim.loading", "page.copilotLoading", "loadingWarnings"];

  function walk(dir: string, out: string[] = []): string[] {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p, out);
      else if (/\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name)) out.push(p);
    }
    return out;
  }

  const FILES = [join(SRC, "components"), join(SRC, "lib")].flatMap((d) => walk(d));

  /**
   * Nur BROWSER-Bauteile tragen die Pflicht.
   *
   * Zwei Arten von Dateien nennen diese Schluessel, ohne den Satz je als Endzustand zu
   * drucken, und beide sind an einem harten Merkmal erkennbar statt an einer Namensliste:
   *
   *   • die SPRACHTABELLEN (`lib/i18n-*`, `lib/status-copy.ts`) definieren den Satz. Eine
   *     Tabelle rendert nichts.
   *   • SERVER-Bauteile ohne `"use client"` (WarningStatus, CountryWarningsView) bekommen
   *     einen FERTIGEN Zustand hereingereicht und kennen „loading" nicht. WarningStatus ist
   *     ausserdem absichtlich kein Client-Bauteil — es zeichnet auf der Laenderseite
   *     serverseitig; ein Haken darin wuerde das brechen. Das Tor sitzt deshalb eine Ebene
   *     hoeher, in WarningStatusLive.
   */
  const isDictionary = (f: string) => /[\\/](?:i18n-[\w-]+|status-copy)\.ts$/.test(f) || /[\\/]i18n-locales[\\/]/.test(f);
  const isClient = (f: string) => /^(?:"use client"|'use client')/m.test(read(f));

  // Zwei Spuren, weil der Satz auf zwei Wegen in ein Bauteil kommt: ueber den SCHLUESSEL
  // (`t("clim.loading")`) oder als fertige ZEICHENKETTE in einem Feld — so bekommt
  // CityWeatherFallback ihn von der Ortsseite gereicht (`labels.loading`), und dort war er
  // genauso der Endzustand im ausgelieferten HTML, nur im `aria-label` und im `sr-only`-Text.
  //
  // Die zweite Spur prueft ausdruecklich NUR die Stellen, an denen ein Ladewort als TEXT
  // ankommt: `aria-label`/`title` und ein `sr-only`-Kind. Ein Muster auf jedes `{…loading…}`
  // war zu grob und traf zwei Stellen, an denen gar kein Satz steht: `loading={loading}` ist
  // in OutlookView ein BOOLESCHES Merkmal, und `{ai.loading ? …}` in LongrangeView sitzt in
  // einer Karte, die es erst gibt, wenn die Daten schon da sind.
  const RENDERED_FIELD = /(?:aria-label|title)=\{[^}]*\bloading\b[^}]*\}|sr-only[^>]*>\s*\{[^}]*\bloading\b[^}]*\}/i;
  const renderers = FILES.filter((f) => !isDictionary(f))
    .filter((f) => {
      const s = read(f);
      return LOADING_KEYS.some((k) => s.includes(k)) || /statusSentence\(/.test(s) || RENDERED_FIELD.test(s);
    })
    .filter(isClient);

  it("findet die Renderer ueberhaupt", () => {
    expect(renderers.length, "kein Client-Bauteil rendert einen Ladesatz — Suche kaputt?").toBeGreaterThanOrEqual(2);
  });

  it("jeder Ladesatz steht hinter einem Hydrations-Tor", () => {
    const ungated = renderers.filter((f) => {
      const s = read(f);
      // Entweder das Tor selbst, oder das Bauteil reicht den Zustand nur weiter an eines,
      // das es traegt (WarningStatusLive). Geprueft wird die CODE-FORM — der Aufruf bzw. das
      // Element —, nicht das blosse Wort: in der Gegenprobe wurde das Tor aus ClimateView
      // entfernt, und der Waechter blieb gruen, weil ein KOMMENTAR darueber den Namen
      // „WarningStatusLive" nannte.
      return !/useHydrated\s*\(|<WarningStatusLive\b/.test(s);
    });
    expect(
      ungated.map((f) => f.slice(SRC.length + 1).replace(/\\/g, "/")),
      "diese Bauteile drucken einen Ladesatz ins ausgelieferte HTML",
    ).toEqual([]);
  });
});
