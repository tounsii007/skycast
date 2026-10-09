import { readFileSync, readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { DE_CITY_TITEL, deCityTitle } from "./de-city-copy";
import { FR_CITY_TITRE } from "./fr-city-copy";

/**
 * The forecast horizon the site PROMISES must be the one it FETCHES.
 *
 * It was not, from v1.9.17 until 30.08.2026. Both fetchers asked Open-Meteo for
 * `forecast_days=15` while 181 strings across 34 languages — every city-page `<title>`, every
 * meta description, the section heading, the FAQ answers — said "16-day forecast". The pages
 * rendered 15 rows under a 16-day heading, and the wrong number sat in the indexed title of
 * roughly a million URLs. Nothing failed, because nothing compared the two.
 *
 * Five properties are pinned here:
 *
 *   1. The SSR/SEO fetcher and the client proxy ask for the SAME horizon. They are separate
 *      files, and a change to one is easy to forget — that would show a visitor a different
 *      number of days than the crawler saw.
 *   2. The English copy that NAMES RENDERED ROWS states that horizon exactly, and the English
 *      copy that fills a KEYWORD SLOT (<title>, meta description, lead) carries the measured
 *      English search term — fourteen days since 09.10.2026 — and never more than is fetched.
 *      See the long note at the two tables for why that is one property and not two.
 *   3. NO LOCALIZED value still carries the old number. This one exists because the English
 *      check alone is not enough, and that is not hypothetical: the sweep that raised 15 to 16
 *      matched on day-WORDS, and its list was missing "daagse", "dnevna", "zile", "dies",
 *      "dygns", "vrk", "daga" and Chinese 天, while its Persian entry was a Cyrillic look-alike
 *      ("роз" instead of "روز"). Ten locales kept shipping 15; English passed, so nothing failed.
 *      Digits are language-independent — so this reads the NUMBER, not the word.
 *   4. The horizon is inside Open-Meteo's documented range (`forecast_days`, integer 0–16).
 *      Asking for 17 does not fail at build time; it fails at request time, on every forecast
 *      page at once.
 *   5. The section that the `forecast16` heading names renders THE FETCHED DAYS, unsliced. The
 *      heading's number is only right or wrong relative to the rows beneath it, and that was
 *      read off the wrong place once — a `slice(0, 14)` belonging to other sections — which
 *      put the Spanish heading, title, description and FAQ on 14 above a sixteen-row grid.
 *
 * Short windows elsewhere (a 3-day brief, a 5-day beach outlook, a 7-day hub) are deliberate and
 * are not read here — only the keys that name the MAIN forecast.
 */

const root = (p: string) => resolve(process.cwd(), p);
const read = (p: string) => readFileSync(root(p), "utf8");

/** The widest `forecast_days=N` in a file — the full forecast, not its short-window siblings. */
function horizonOf(path: string): number {
  const hits = [...read(path).matchAll(/forecast_days=(\d+)/g)].map((m) => Number(m[1]));
  expect(hits.length, `${path} has no forecast_days at all`).toBeGreaterThan(0);
  return Math.max(...hits);
}

const SSR = "src/lib/forecast-server.ts";
const CLIENT = "src/app/api/forecast/route.ts";

/** The keys whose VALUE states the main forecast horizon, in every language. */
const HORIZON_KEYS = ["home.metaTitle", "home.metaDesc", "home.intro", "sourceNote", "sec.fifteenDay", "okt.gridNote"];
const LOCALE_FILES = [
  "src/lib/seo/home-locales.ts",
  "src/lib/seo/i18n-seo-pages.ts",
  "src/lib/seo/best-time-locales.ts",
  "src/lib/seo/best-time-i18n.ts",
  "src/lib/i18n-strings.ts",
  "src/lib/i18n-extra.ts",
  "src/lib/i18n-locales/ja.ts",
  "src/lib/i18n-locales/ko.ts",
  "src/lib/i18n-locales/vi.ts",
  "src/lib/i18n-locales/zh.ts",
];

/** `15` as a number of its own — never the tail of 2015 or the head of 150. */
const STALE_15 = /(?<!\d)15(?!\d)/;

describe("the forecast horizon is one number, everywhere", () => {
  const ssr = horizonOf(SSR);
  const client = horizonOf(CLIENT);

  it("the SSR fetcher and the client proxy request the same number of days", () => {
    expect(client, `${SSR} asks for ${ssr}, ${CLIENT} for ${client}`).toBe(ssr);
  });

  it("stays inside Open-Meteo's documented range for forecast_days", () => {
    // https://open-meteo.com/en/docs — "forecast_days | Integer (0-16)".
    expect(ssr).toBeGreaterThanOrEqual(1);
    expect(ssr).toBeLessThanOrEqual(16);
  });

  it("the section the forecast16 heading names renders the FETCHED days, unsliced", () => {
    // The fifth property, and it exists because the absence of it cost a live string.
    //
    // `forecast16` labels one section, and the only question that makes its number right or
    // wrong is how many rows that section renders. On 07.10.2026 that was read off a comment
    // on `days14 = forecastDays.slice(0, 14)` instead — a slice that feeds OTHER sections
    // (the charts, "warmest/coolest day", `hist.dailyBreakdown`), each under its own heading.
    // The conclusion "the page shows 14 days" followed, and the Spanish heading, title,
    // description and FAQ answer went to 14 above a sixteen-row grid (v1.38.61).
    //
    // So this pins the grid to the fetch at the only place where it is decided: the array
    // handed to the component inside that section. A future slice there has to come past this
    // line, and a heading number can be checked against something machine-read.
    const src = read("src/components/seo/CityWeather.tsx");
    const start = src.indexOf('aria-labelledby="city-weather-forecast16"');
    expect(start, "the forecast16 section lost its aria-labelledby — was it restructured?").toBeGreaterThan(-1);
    const section = src.slice(start, src.indexOf("</section>", start));

    const call = section.match(/<CityForecastDays\s+days=\{([A-Za-z0-9_]+)\}/);
    expect(call, `no CityForecastDays in the forecast16 section:\n${section.slice(0, 200)}`).not.toBeNull();
    // `forecastDays` is the full mapped daily payload; anything else is a narrower window and
    // would make the heading's number a claim about rows that are not there.
    expect(call![1], `the forecast16 grid renders ${call![1]}, so the heading no longer describes ${SSR}'s ${ssr} days`).toBe("forecastDays");

    // And the payload itself reaches the component whole — no slice between map and render.
    const mapped = src.match(/const forecastDays: DayDetail\[\] = ([A-Za-z0-9_.]+)\.map\(/);
    expect(mapped, "forecastDays is no longer built by mapping the daily payload").not.toBeNull();
    expect(mapped![1], "forecastDays is built from a sliced source").not.toMatch(/slice|slice\(/);
  });

  // ── TWO KINDS OF NUMBER, AND THEY ARE NOT THE SAME CHECK ──────────────────────────────────
  //
  // Until 09.10.2026 this file held ONE table and asked every English number to EQUAL the
  // fetched horizon. That was right for the original defect (15 fetched, 16 promised) but it
  // conflated two different jobs a number does in the copy:
  //
  //   A RENDERED LABEL names rows that are on the page. "16-day forecast" as the heading above
  //     the grid is true or false relative to the sixteen rows beneath it, and nothing else.
  //     Equality is the only correct check — this is the property the 2026 bug violated, and
  //     the one the Spanish layer violated again in v1.38.61 (heading on 14, grid on 16).
  //
  //   A KEYWORD SLOT is a <title> or a meta description. Its number is not a description of the
  //     page, it is the phrase the market types into the search box, and that is a measured
  //     quantity, not a derived one. Three independent autocomplete runs (`<place> weather `
  //     with a trailing space, one call per place) say the English number is FOURTEEN:
  //
  //       Australia,      162 places, 08.10.2026:  `16 day` 0/162; theirs are 14 (99/162) and 7.
  //       World capitals, 221 places, 06.10.2026:  `16 day` 0/221; international is 14 (82/221).
  //       United States,              05.10.2026: `16 day` in NO related block; theirs are 10,
  //                                               14, 15 and 30.
  //
  //     Sixteen is the GERMAN horizon word ("wetter 16 tage"); it stays in the German layer.
  //
  // So the keyword slots are pinned to the MEASURED number and additionally held to a CEILING.
  // The ceiling is what survives of the original guard: understating the window is a keyword
  // choice, overstating it is the defect. A sweep that puts 16 back into the English SERP line
  // now fails here, and so does one that advertises 17.
  const EN_KEYWORD_HORIZON = 14;

  /** The number names rows that are rendered. Must equal what is fetched. */
  const RENDERED_LABELS: Array<[string, RegExp, string]> = [
    ["src/lib/i18n-strings.ts", /"sec\.fifteenDay":\s*"(\d+)-day forecast"/, "the dashboard section heading"],
    ["src/lib/seo/i18n-seo.ts", /forecast16:\s*"(\d+)-Day Forecast"/, "the city-page section label"],
  ];

  /** The number is the market's search term. Pinned to the measurement, capped by the fetch. */
  const KEYWORD_SLOTS: Array<[string, RegExp, string]> = [
    ["src/lib/seo/i18n-seo.ts", /metaTitle:\s*\(c\) =>[^\n]*?(\d+)-Day Forecast/, "the city-page <title>"],
    ["src/lib/seo/i18n-seo.ts", /the hourly and (\d+)-day forecast, air quality, pollen and UV/, "the city-page meta description"],
    ["src/lib/seo/i18n-seo-pages.ts", /"home\.metaTitle":\s*"[^"]*?(\d+)-Day Forecast/, "the homepage <title>"],
    ["src/lib/seo/i18n-seo-pages.ts", /"home\.metaDesc":\s*"[^"]*?hourly and (\d+)-day forecast/, "the homepage description"],
    ["src/lib/seo/i18n-seo-pages.ts", /"home\.intro":\s*"[^"]*?hourly and (\d+)-day forecast/, "the homepage lead"],
    ["src/app/(en)/page.tsx", /HOME_TITLE = "[^"]*?(\d+)-Day Forecast/, "the English homepage title literal"],
    ["src/lib/seo/countries-hub-i18n.ts", /"Browse the live weather and (\d+)-day forecast by country/, "the countries-hub description"],
    ["src/lib/seo/variant-locales.ts", /"metaDesc\.tomorrow":\s*"[^"]*?hourly and (\d+)-day forecast/, "the tomorrow-variant description"],
  ];

  /** The one number a reader is shown twice must be read off the same source both times. */
  const claimed = (path: string, re: RegExp, what: string): number => {
    const m = read(path).match(re);
    expect(m, `${what}: pattern ${re} matched nothing in ${path} — was the string reworded?`).not.toBeNull();
    return Number(m![1]);
  };

  it.each(RENDERED_LABELS)("%s: %s states the fetched horizon", (path, re, what) => {
    expect(claimed(path, re, what), `${what} names rows that are not there, or misses rows that are`).toBe(ssr);
  });

  // ── WO SECHZEHN BLEIBT, UND WARUM DAS KEIN RESTPOSTEN IST ─────────────────────────────────
  //
  // Nach v1.40.10 findet `grep -rn "16-day" src` immer noch Treffer, und das ist beabsichtigt.
  // Es ist aber nicht selbsterklaerend: eine Nachbarsitzung hat am 09.10.2026 genau diese
  // Treffer gezaehlt, fuenf davon waren der Kommentar, der die Umstellung begruendet, und der
  // Schluss war «die Aufgabe steht noch offen». Damit der naechste grep auf eine ANTWORT
  // trifft und nicht auf dieselbe Debatte, steht die Entscheidung hier — und sie ist
  // ausfuehrbar, nicht nur aufgeschrieben.
  //
  // Die Regel ist die aus [[horizontwort-ist-zweierlei-zahl]]: nur ein KEYWORD-SLOT folgt der
  // Messung. Wo die Zahl etwas BENENNT oder BEHAUPTET, bleibt sie bei dem, was die Seite
  // wirklich tut, und ein «Nachziehen auf 14» waere dort ein Defekt, kein Fix.
  //
  // FESTGENAGELT, weil ein falsches Nachziehen dort etwas KAPUTT machen wuerde:
  //
  //   longrange metaDesc  «a detailed 16-day forecast plus the typical conditions expected for
  //                       weeks 3–6» — die beiden Abschnitte stossen aneinander. Mit 14 faellt
  //                       zwischen Tag 15 und dem Beginn von Woche 3 eine Luecke, die der Satz
  //                       dann niemandem zuordnet. Die Zahl ist hier Bauteil, nicht Werbung.
  //   longrange forecastHigh  Achsenetikett ueber den gezeichneten Tagen. Dasselbe wie
  //                       `forecast16` oben, nur auf der Langfrist-Seite.
  //   llms.txt            «Forecast horizon: N days» ist ein Datenblatt fuer Maschinen. Dort
  //                       zaehlt Genauigkeit, nicht Suchvolumen; eine untertriebene Zahl ist
  //                       da schlicht eine falsche Angabe.
  //
  // NICHT festgenagelt, aber ebenso absichtlich sechzehn: die FAQ-Antworten (country.faqA1/A2,
  // region.faqA1, best.faqA3, faqTomorrowA, der Laender-Hub), die Ueber-uns-Texte
  // (about.power1b, about.updates), die UI-Hinweise (ev.climateNote, okt.gridNote) und der
  // Werteblock der Startseite im JSON-LD. Das ist Prosa und kein Vertrag — eine Nadel je Satz
  // waere eine Nadel je Satz, die blind werden kann ([[waechter-zwei-regexe-zwei-schluessel]]).
  // Der Werteblock hat einen eigenen Grund: dieselbe englische Zeichenkette geht an ALLE 34
  // Sprachen, auch an die deutschen Seiten — dort ist 14 keine gemessene Zahl, 16 wenigstens
  // eine wahre.
  const FACTUAL_SIXTEEN: Array<[string, RegExp, string]> = [
    ["src/lib/seo/longrange-locales.ts", /metaDesc: "[^"]*?a detailed (\d+)-day forecast plus the typical conditions expected for weeks 3–6/, "the long-range description's first segment"],
    ["src/lib/seo/longrange-locales.ts", /forecastHigh: "(\d+)-day forecast — daily high"/, "the long-range chart axis label"],
    ["src/app/llms.txt/route.ts", /Forecast horizon: (\d+) days\./, "the llms.txt machine-readable spec"],
  ];

  it.each(FACTUAL_SIXTEEN)("%s: %s keeps the fetched horizon, by design", (path, re, what) => {
    expect(claimed(path, re, what), `${what} is NOT a keyword slot — it names or asserts what the page does, so it follows ${SSR}, not the market`).toBe(ssr);
  });

  it.each(KEYWORD_SLOTS)("%s: %s carries the measured English horizon", (path, re, what) => {
    const n = claimed(path, re, what);
    expect(n, `${what} says ${n}; the measured English keyword is ${EN_KEYWORD_HORIZON}`).toBe(EN_KEYWORD_HORIZON);
    expect(n, `${what} promises ${n} days, but ${SSR} only fetches ${ssr}`).toBeLessThanOrEqual(ssr);
  });

  // ── DIE PRO-SPRACHE-TITELSCHICHTEN ────────────────────────────────────────────────────────
  //
  // Seit 05.-07.10.2026 steht vor der gemeinsamen Vorlage eine Kette eigener Titel pro Markt
  // (de-/fr-/us-/pt-/el-city-copy, je auf Sprache UND Land gegated). Jede davon schreibt ihre
  // EIGENE Tagzahl, und KEINE davon wurde hier gelesen — die Pruefungen oben kennen nur
  // i18n-seo und die Locale-Dateien. Das ist dieselbe Luecke wie 2026 eine Ebene hoeher: der
  // englische Check allein genuegte nicht, und zehn Locales lieferten weiter die alte Zahl aus,
  // weil nichts sie verglich.
  //
  // Die griechische Schicht ist genau da hineingelaufen: sie schrieb «πρόγνωση 14 ημερών», weil
  // die Messung sagt, dass der griechische Markt 14 schreibt — auf einer Seite, die 16 holt, 16
  // Zeilen zeichnet und darueber «Πρόγνωση 16 ημερών» stehen hat. Behoben in v1.38.42, und ab
  // hier festgenagelt.
  //
  // RATSCHE, nicht Reinraum: fr und pt tragen denselben Defekt (15 bzw. 14 bei 16 geholten
  // Tagen) und stehen hier BENANNT statt still geduldet. Sie gehoeren ihren eigenen Kampagnen —
  // diese Zeile dokumentiert sie, damit die naechste Schicht nicht als dritte hineinlaeuft, und
  // die Liste darf nur KUERZER werden.
  //
  // STAND 07.10.2026, beim Rebase auf main gemessen: diese Liste ist NICHT die ganze Wahrheit
  // mehr. Seit dieser Zweig entstand, sind vier weitere Schichten gelandet — nl («14 dagen»),
  // it («15 giorni»), es («14 días») und ja («2週間») — und jede weicht bewusst von den 16
  // geholten Tagen ab, mit der Messung als Begruendung im jeweiligen Commit. Am 09.10.2026 kam
  // die fuenfte dazu: lusofonia-city-copy («14 dias» fuer AO, MZ, CV, GW, ST und TL, gemessen
  // an den SERP von Angola und Mosambik — derselbe Horizont wie pt, aber ein eigenes Tor).
  // Am 09.10.2026 kam die sechste dazu: fi-city-copy («10 vrk»). Gemessen ueber alle 200
  // finnischen Orte traegt `10 vrk` 109 der 199 Autovervollstaendigungslisten und `15 vrk` 97,
  // waehrend «16» in NULL vorkommt; Foreca titelt «Sää Tampere 10 vrk». Sie UNTERschreitet die
  // geholten sechzehn Tage, verspricht also weniger, als die Seite liefert — dieselbe Richtung
  // wie fr und pt, und damit kein Fall, in dem ein Titel mehr zusagt als der Abruf hergibt.
  // Sie stehen
  // ABSICHTLICH nicht in SCHICHT_TITEL: sie hier aufzunehmen hiesse, die Ratsche gegen ihren
  // eigenen Zweck zu lockern, und sie stillschweigend zu dulden hiesse, diesen Waechter luegen
  // zu lassen. Also steht es hier: er prueft die Schichten, die er NENNT, und nicht mehr.
  // Ob «der geholte Horizont» oder «die Formel des Marktes» gewinnt, ist inzwischen eine offene
  // Frage des Hauses und keine, die ein Test allein entscheiden sollte.
  //
  // 09.10.2026: dass «nicht mehr» ELF von FUENFZEHN Schichten hiess, stand nirgends — die
  // Zahl musste gemessen werden, und darum steht unter diesen Pruefungen jetzt die STRUKTURELLE
  // Sonde (`alleCityTitles`). Sie nennt keine Sprache und kann deshalb keine uebersehen.
  const BEKANNTE_ABWEICHLER: Record<string, number> = { fr: 15, pt: 14 };
  const SCHICHT_TITEL: Array<[lang: string, file: string, re: RegExp]> = [
    // main hat diesen Titel am 06.10.2026 gekuerzt (4616498: er passte nicht in den Deckel) —
    // aus «— Previsão a 14 dias» wurde «— 14 dias», und damit zeigte diese Nadel ins Leere.
    // Genau der Fall, den der Kommentar oben beschreibt: die Nadel ist am Quelltext abgelesen,
    // nicht aus dem Gedaechtnis getippt.
    ["pt", "src/lib/seo/pt-city-copy.ts", /hoje e amanhã — (\d+) dias`/],
    ["el", "src/lib/seo/el-city-copy.ts", /πρόγνωση (\d+) ημερών`/],
  ];

  // ── FRANZOESISCH LIEST DEN EXPORT, NICHT DEN QUELLTEXT ────────────────────────────────────
  //
  // Die fr-Zeile stand bis 09.10.2026 mit der Nadel /Prévisions à (\d+) jours`/ in der Tabelle
  // oben, und sie war BLIND: 4e12cb47 (v1.39.98) hat den franzoesischen Titel umformuliert —
  // er heisst jetzt « Météo {city} ({cp}) — demain, 15 jours » — und niemand hat die Nadel
  // nachgezogen. Der Test schlug danach auf main fehl, mit genau der Meldung, die er dafuer
  // vorgesehen hat («matched nothing — was the title reworded?»), und das ist der Zustand, in
  // dem dieser Zweig ihn angetroffen hat.
  //
  // fr-city-copy.ts exportiert FR_CITY_TITRE ausdruecklich «pour le garde-fou». Diese Pruefung
  // liest also den Export statt des Quelltextes: eine umformulierte Vorlage kann sie nicht mehr
  // blind machen, nur noch widerlegen. Und sie liest BEIDE Gabarits — es gibt zwei (mit und
  // ohne Postleitzahl), eine Nadel auf eines davon haette das zweite nie gesehen.
  it.each([["avecCp", FR_CITY_TITRE.avecCp!], ["sansCp", FR_CITY_TITRE.sansCp]] as const)(
    "the fr city-title layer promises its measured horizon in %s",
    (_welches, gabarit) => {
      const m = gabarit.match(/(?<!\d)(\d+) jours/);
      expect(m, `${gabarit}: kein Horizont im Gabarit`).not.toBeNull();
      const versprochen = Number(m![1]);
      expect(versprochen, `fr promises ${versprochen} days`).toBe(BEKANNTE_ABWEICHLER.fr);
      expect(versprochen, `fr promises ${versprochen} days, ${SSR} fetches ${ssr}`).toBeLessThanOrEqual(ssr);
    },
  );

  // ── DEUTSCH LIEST JETZT AUCH DEN EXPORT — UND BEIDE SEITEN ───────────────────────────────
  //
  // Die de-Zeile stand bis zum 09.10.2026 mit der Nadel
  // /return `Wetter \$\{label\} heute & morgen – (\d+)-Tage-Trend`/ in der Tabelle oben, und sie
  // war BLIND: 5ea2f153 (v1.40.45) hat den Schwanz gemessen von «– 16-Tage-Trend» auf
  // «– 16 Tage» gekuerzt (16 Einheiten auf 10, und 84 von 603 Titeln behalten dadurch ihr
  // Horizontwort). Die Zahl war die ganze Zeit richtig; nur die Nadel zeigte ins Leere. Das ist
  // der dritte Ausfall derselben Art in dieser Datei nach fr und pt, und die Loesung, die sie
  // fuer fr schon nennt, gilt hier genauso.
  //
  // de-city-copy.ts exportiert dafuer `DE_CITY_TITEL`. Und weil ein Export selbst von der
  // Funktion abdriften kann, die er beschreibt — eine Vorlage «fuer den Waechter», die niemand
  // mehr benutzt, ist eine Attrappe —, prueft diese Zeile BEIDE Seiten: die Zahl in der Vorlage
  // UND den Titel, den `deCityTitle` daraus wirklich baut.
  it("the de city-title layer promises the fetched horizon", () => {
    const m = DE_CITY_TITEL.match(/(?<!\d)(\d+) Tage/);
    expect(m, `${DE_CITY_TITEL}: kein Horizont in der Vorlage`).not.toBeNull();
    const versprochen = Number(m![1]);
    expect(versprochen, `de promises ${versprochen} days, ${SSR} fetches ${ssr}`).toBe(ssr);
    // Die Gegenprobe: die Vorlage ist die, aus der der Titel entsteht.
    const gebaut = deCityTitle("Berlin", "de", { name: "Berlin", countryCode: "DE" });
    expect(gebaut, "deCityTitle baut nicht mehr aus DE_CITY_TITEL — der Export ist eine Attrappe")
      .toBe(DE_CITY_TITEL.replace("{ort}", "Berlin"));
  });

  it.each(SCHICHT_TITEL)("the %s city-title layer promises the fetched horizon", (lang, file, re) => {
    const m = read(file).match(re);
    expect(m, `${file}: pattern ${re} matched nothing — was the title reworded?`).not.toBeNull();
    const versprochen = Number(m![1]);
    const erlaubt = BEKANNTE_ABWEICHLER[lang] ?? ssr;
    expect(versprochen, `${lang} promises ${versprochen} days, ${SSR} fetches ${ssr}`).toBe(erlaubt);
  });

  it("keeps the list of known offenders from growing", () => {
    // Waechst sie, ist eine NEUE Schicht mit einer falschen Zahl dazugekommen — und genau das
    // soll dieser Test verhindern, nicht verwalten.
    expect(Object.keys(BEKANNTE_ABWEICHLER).sort()).toEqual(["fr", "pt"]);
  });

  // ── DIE STRUKTURELLE SONDE: KEINE SCHICHT VERSPRICHT MEHR, ALS GEHOLT WIRD ────────────────
  //
  // Alles oben nennt Sprachen. Gemessen am 09.10.2026: es gab FUENFZEHN `*CityTitle`-Schichten,
  // vier davon werden oben geprueft (de, fr, pt, el), und die elf anderen — gb, us, au, capital,
  // it, nl, br, luso, maghreb, ja, alpine — hatte nie etwas gelesen. Dieselbe Luecke eine Ebene
  // hoeher ist der Grund, warum diese Datei ueberhaupt existiert.
  //
  // Binnen eines Tages kamen SECHS dazu — fi («10 vrk»), ru («10»), sv («14»), da, pl («16») und
  // tr («15») —, und die Sonde hat alle sechs ohne eine Zeile Aenderung mitgenommen; nur die
  // fi-Sitzung trug den Kommentar oben nach. Das ist der Unterschied zwischen Suchen und
  // Auflisten, an einem einzigen Tag sechsmal belegt: eine Liste waere an allen sechs still
  // vorbeigelaufen, und eine Liste von vier Sprachen haette am Ende des Tages ein Fuenftel der
  // Schichten gekannt.
  //
  // Die Messung hat dabei den Kommentar oben KORRIGIERT: er nennt `es` unter den Schichten, die
  // «gelandet» seien, aber eine `esCityTitle` gibt es NICHT — es-city-copy.ts exportiert
  // `esCityCopy`, `esPlantilla` und `esViewTitle`, und seine «14 días» stehen in der Prosa und
  // in den Nebenansichts-Titeln, nicht im Haupttitel eines Ortes. Derselbe Fall wie
  // `gbViewTitle` im Deckel-Waechter: eine Schicht, die auf der Liste steht und nicht existiert.
  // Genau darum sucht diese Sonde das Verzeichnis ab, statt Namen zu glauben.
  //
  // Vorbild ist view-title-clamp.guard.test.ts: STRUKTURELL suchen statt auflisten. Die Sonde
  // liest jede exportierte `*CityTitle`-Funktion des Verzeichnisses und holt die Zahlen aus den
  // Titelvorlagen, die ihr Rumpf erreicht — direkt oder ueber EINE Stufe Modul-Konstante. Ohne
  // diese eine Stufe waere sie bei alpine-city-copy still blind geblieben: dessen Vorlagen
  // stehen in `TITEL_LEITER`, und der Rumpf traegt keine einzige Zahl.
  //
  // Sie liest ZIFFERN, keine Tageswoerter — aus demselben Grund wie Eigenschaft 3 oben, wo eine
  // Wortliste «daagse», «dnevna», «zile» und das chinesische 天 verfehlte und zehn Locales
  // weiter die alte Zahl auslieferten.
  //
  // WAS SIE PRUEFT, ist die eine Eigenschaft, die fuer ALLE Maerkte gilt und keine Messung
  // vorwegnimmt: keine Schicht darf MEHR versprechen, als der Abruf holt. Welche Zahl darunter
  // die richtige ist, entscheidet die Marktmessung und nicht dieser Test — genau die offene
  // Frage, die der Kommentar oben benennt. Darum prueft sie nur die OBERGRENZE und nennt keinen
  // Sollwert: ein Sollwert waere die Antwort auf eine Frage, die das Haus nicht gestellt hat.
  // Gemessen am 10.10.2026 halten alle zwanzig Schichten ihn ein — 10 (us, fi, ru), 14 (gb,
  // capital, au neben 7, nl, pt, luso, sv), 15 (it, br, maghreb, tr, fr, alpine-fr), 16 (de, el,
  // pl, alpine-de) und ja mit «2週間», also zwei Wochen —, also entlarvt diese Erweiterung keinen
  // neuen Abweichler und `BEKANNTE_ABWEICHLER` bleibt bei zwei. Bemerkenswert ist tr: der
  // tuerkische Markt sucht nach «30 günlük», und genau dort waere die Sonde das Netz — ein Titel
  // mit dreissig Tagen ueber einem Abruf von sechzehn ist der Fall, den sie fangen soll.
  //
  // IHRE GRENZE, benannt statt verschwiegen: Ziffern sind sprachunabhaengig, EINHEITEN sind es
  // nicht. ja-city-copy schreibt «2週間» — zwei WOCHEN —, und die Sonde liest daraus die 2.
  // Vierzehn Tage unter sechzehn geholten, also richtig, aber nicht aus dem Grund, den die Sonde
  // nachvollziehen kann. Ein «3週間» (21 Tage) wuerde sie durchlassen. Dafuer gibt es in
  // ja-city-copy.test.ts die eigene Messung; hier steht die Grenze, damit niemand diese Sonde
  // fuer mehr nimmt, als sie ist.
  const SEO_DIR = join(process.cwd(), "src", "lib", "seo");

  /** Ein Block von `start` bis zur ausgerueckten schliessenden Klammer. */
  const bisKlammer = (src: string, start: number): string => {
    const ende = src.indexOf("\n}", start);
    return ende === -1 ? src.slice(start) : src.slice(start, ende + 2);
  };

  /** Zeilen, die KEIN Kommentar sind — ein zitierter alter Titel ist Geschichte, kein Versprechen. */
  const ohneKommentar = (b: string): string =>
    b.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");

  /** Jede Zeichenketten-Literal eines Codeblocks. */
  const literale = (code: string): string[] =>
    [...code.matchAll(/`[^`]*`|"[^"]*"|'[^']*'/g)].map((m) => m[0]);

  /**
   * Der Vorfilter, und warum er die Sonde nicht schwaecht.
   *
   * Sie las zuerst ALLE 405 Dateien des Verzeichnisses als UTF-8-Zeichenkette ein, darunter die
   * Datentabellen (`beach-desc-overrides.ts` 7 MB, `bundesland-news-extra-locales.ts` 10 MB).
   * Gemessen am 09.10.2026: 12.145 ms pro Durchlauf, und zwei Tests riefen sie je einmal. Unter
   * der Last der uebrigen Pruefungen derselben Datei riss das den 20-Sekunden-Deckel von vitest —
   * der Test fiel aus, ohne dass an den Titeln etwas falsch war. Ein Waechter, der am Deckel
   * stirbt, prueft nichts mehr.
   *
   * Der Filter ist die NADEL SELBST: eine Datei, die keine Bytefolge «CityTitle» enthaelt, kann
   * keine Funktion dieses Namens exportieren. Es ist also keine Namensliste und kein Verzeichnis
   * von Sprachen — genau das, was diese Sonde vermeiden soll —, sondern dieselbe strukturelle
   * Suche, nur ohne das UTF-8-Dekodieren der Dateien, in denen nichts zu finden ist. Gemessen:
   * 19 von 405 Dateien bleiben uebrig, 289 ms statt 12.145, und die Fundmenge ist unveraendert
   * (16 Schichten, seit fi-city-copy die sechzehnte ist).
   *
   * NACHTRAG 09.10.2026, aus einem parallelen Zweig: der Vorfilter nimmt das DEKODIEREN weg,
   * nicht die Pro-Datei-Latenz von Windows — und auf kaltem Cache ist die das Teuerste. Dieselbe
   * Messung, 405 Dateien als rohe Buffer:
   *
   *     seriell, kalt      6.089 ms
   *     seriell, warm        582 ms
   *     parallel             157 ms
   *
   * Die 289 ms oben sind ein warmer Cache. Unter der Vollprobe ist er es nicht, und genau dort
   * ist der Deckel gerissen. Darum liest die Sonde zusaetzlich PARALLEL (`Promise.all`): Faktor
   * 40 kalt, und die Grundgesamtheit bleibt unberuehrt — es wird nur nicht mehr auf jede Datei
   * einzeln gewartet. Gemessen danach: der erste Test 750 bis 890 ms statt 6,6 bis 9,9 s.
   */
  const NADEL = Buffer.from("CityTitle");

  /** Einmal lesen, nicht je Test: zwei Durchlaeufe waren die Haelfte der Laufzeit. */
  let gemerkt: Array<{ datei: string; name: string; zahlen: number[] }> | null = null;

  async function alleCityTitles(): Promise<Array<{ datei: string; name: string; zahlen: number[] }>> {
    if (gemerkt) return gemerkt;
    const dateien = readdirSync(SEO_DIR).filter((d) => d.endsWith(".ts") && !d.includes(".test."));
    const rohe = await Promise.all(
      dateien.map(async (datei) => [datei, await readFile(join(SEO_DIR, datei))] as const),
    );
    const out: Array<{ datei: string; name: string; zahlen: number[] }> = [];
    for (const [datei, roh] of rohe) {
      if (roh.indexOf(NADEL) === -1) continue;
      const src = roh.toString("utf8");
      for (const m of src.matchAll(/export function (\w*CityTitle)\s*\(/g)) {
        const rumpf = ohneKommentar(bisKlammer(src, src.indexOf(`export function ${m[1]}(`)));
        const quellen = [rumpf];
        // EINE Stufe Indirektion: die Modul-Konstanten, die der Rumpf namentlich nennt.
        for (const id of new Set([...rumpf.matchAll(/\b[A-Z_][A-Z0-9_]{2,}\b/g)].map((x) => x[0]))) {
          const s = src.indexOf(`const ${id}`);
          if (s !== -1) quellen.push(ohneKommentar(bisKlammer(src, s)));
        }
        const zahlen = quellen
          .flatMap(literale)
          .flatMap((l) => [...l.matchAll(/\d+/g)].map((z) => Number(z[0])));
        out.push({ datei, name: m[1], zahlen: [...new Set(zahlen)].sort((a, b) => a - b) });
      }
    }
    gemerkt = out;
    return out;
  }

  // `frCityTitle` baut seinen Titel in `cityBrut`, einer nicht exportierten Hilfsfunktion, und
  // erreicht `CITY_TITRE` damit erst ueber eine ZWEITE Stufe. Die Sonde findet dort keine Zahl —
  // und das ist kein Loch, sondern der Grund, warum fr weiter oben ueber `FR_CITY_TITRE` geprueft
  // wird. Diese Liste ist das Scharnier zwischen beiden: eine Schicht ohne Zahl muss hier stehen,
  // sonst faellt der Test. Eine NEUE stillschweigend hinzuzufuegen hiesse, sie ungeprueft zu
  // lassen — sie gehoert dann zuerst hinter einen Export wie `FR_CITY_TITRE`.
  const UEBER_DEN_EXPORT = ["fr-city-copy.ts: frCityTitle"];

  it("finds every city-title layer, and none of them hides its horizon", async () => {
    const gefunden = await alleCityTitles();
    // Ratsche nach unten wie im Deckel-Waechter: eine Schicht darf dazukommen, keine darf
    // lautlos verschwinden — und wenn das Muster eines Tages nicht mehr greift, faellt es hier
    // auf und nicht mit einer gruenen Null.
    //
    // Der Boden ist die letzte MESSUNG, kein Zensus: 15 am Morgen des 09.10.2026, 16 mit fi,
    // 18 mit ru und sv am Abend, 20 mit da, pl und tr in der Nacht. Eine NEUE Schicht braucht
    // hier keine Zeile — 21 >= 20 ist gruen, und die Sonde hat alle SECHS ohne Zutun
    // mitgenommen. Rot wird er, wenn eine Schicht VERSCHWINDET, und genau dafuer ist er da.
    // Hochsetzen darf man ihn nach einer Messung — darum steht er jetzt auf 20, denn bei 18
    // koennten zwei lautlos fehlen. Ihn zu SENKEN, damit ein Rot weggeht, ist das Ende dieser
    // Ratsche.
    expect(gefunden.length, "zu wenige CityTitle-Funktionen gefunden — las der Test das Verzeichnis?")
      .toBeGreaterThanOrEqual(20);
    const stumm = gefunden.filter((s) => s.zahlen.length === 0).map((s) => `${s.datei}: ${s.name}`);
    expect(
      stumm.join(" | "),
      `${stumm.length} CityTitle-Schichten tragen keine Zahl, die diese Sonde sieht — umformuliert, oder hinter eine zweite Stufe gewandert?`,
    ).toBe(UEBER_DEN_EXPORT.join(" | "));
  });

  it("no city-title layer promises more days than the fetcher asks for", async () => {
    const zuviel = (await alleCityTitles())
      .flatMap(({ datei, name, zahlen }) =>
        zahlen.filter((z) => z > ssr).map((z) => `${datei}: ${name} says ${z}`),
      );
    expect(zuviel.join(" | "), `${SSR} fetches ${ssr}`).toBe("");
  });

  it("no localized value still carries the old horizon number", () => {
    const offenders: string[] = [];
    for (const file of LOCALE_FILES) {
      read(file)
        .split("\n")
        .forEach((line, i) => {
          const m = line.match(/^\s*"?([A-Za-z.]+)"?:\s*"(.*)",?\s*$/);
          if (!m || !HORIZON_KEYS.includes(m[1])) return;
          if (STALE_15.test(m[2])) offenders.push(`${file}:${i + 1} [${m[1]}] ${m[2].slice(0, 64)}`);
        });
    }
    expect(offenders, `${offenders.length} localized values still say 15`).toEqual([]);
  });

  it("every locale's homepage title states the horizon", () => {
    // The counterpart of the check above: not just "no 15 left" but "the right number is there",
    // so a value that loses its horizon entirely is caught too.
    const src = read("src/lib/seo/home-locales.ts");
    const langs = [...src.matchAll(/^ {2}([a-z]{2}): \{$/gm)].map((m) => m[1]);
    expect(langs.length, "no locale blocks found — did home-locales.ts change shape?").toBeGreaterThan(30);

    const missing: string[] = [];
    for (const lang of langs) {
      const start = src.indexOf(`\n  ${lang}: {`);
      const block = src.slice(start, src.indexOf("\n  },", start));
      const title = block.match(/"home\.metaTitle": "([^"]*)"/)?.[1] ?? "";
      if (!new RegExp(`(?<!\\d)${ssr}(?!\\d)`).test(title)) missing.push(`${lang}: "${title}"`);
    }
    expect(missing, `${missing.length} homepage titles do not state ${ssr} days`).toEqual([]);
  });

  it("no shipped English string still advertises the old 15-day horizon", () => {
    // Comments may quote the old title as history; values may not.
    const offenders: string[] = [];
    for (const file of ["src/lib/seo/i18n-seo.ts", ...LOCALE_FILES]) {
      read(file)
        .split("\n")
        .forEach((line, i) => {
          const isComment = /^\s*(\/\/|\*|\/\*)/.test(line);
          if (!isComment && /15[- ]day forecast/i.test(line)) offenders.push(`${file}:${i + 1}`);
        });
    }
    expect(offenders).toEqual([]);
  });
});
