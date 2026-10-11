// Waechter fuer die „der Themenbegriff trifft gerade nicht zu"-Regel.
//
// WOGEGEN. Gemessen am 11.10.2026 gegen die Produktion: „Hitze in Hessen — Live-Temperaturen"
// stand ueber einer Tabelle, deren hoechster Wert 10 °C war, und „Sturm in Hessen — Wind &
// Regen live" ueber 7 km/h, also Windstaerke 2. Beide indexierbar, beide im Sitemap, beide
// mit einem Vorspann, der den Wert korrekt nennt — falsch war das Verhaeltnis zur
// Ueberschrift darueber. Systematisch, weil die 425 Bundesland-Themen ZWEI feste Begriffe
// (Sturm, Hitze) ueber alle Laender sind, waehrend die Daten live sind.
//
// Die vorhandenen Waechter (`newsIsCold`, NEWS_COLD_FLOOR) pruefen, WIE VIELE Themen
// ausgeliefert werden. Keiner verglich den gemessenen WERT mit dem behaupteten BEGRIFF.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { METRIC_CFG, type NewsMetric } from "./news-metrics";

/** Die Metriken, deren Themenbegriff eine ABSOLUTE Behauptung ist („Sturm", „Hitze", „Schnee"):
 *  sie brauchen eine Schwelle. Die Liste ist bewusst eine Aufzaehlung und keine Ableitung —
 *  eine neue Metrik soll hier auftauchen muessen, damit jemand die Frage beantwortet. */
const ABSOLUT: NewsMetric[] = [
  "heat", "cold", "wind", "dust", "rain", "snow", "warmNight", "feels", "mugginess",
  "fire", "drought", "windChill", "frost",
];

/** Und die, die KEINE haben duerfen, mit dem Grund je Gruppe. */
const OHNE: Record<string, NewsMetric[]> = {
  // Sie zeichnen ihr Band schon mit lokalisiertem Namen; ein zweiter Satz sagt dasselbe zweimal.
  "tragen ein lokalisiertes Band": ["uv", "aqi", "pollen"],
  // Superlative ueber den Bestand: „das waermste Badewasser", „die sonnigste Stadt", „die
  // geringste Sicht" bleiben wahr, egal wie hoch der Wert ausfaellt.
  "sind vergleichend, nicht absolut": ["sea", "sun", "fog"],
};

describe("news: der Themenbegriff und der gemessene Wert", () => {
  it("jede Metrik mit absolutem Begriff hat eine Schwelle", () => {
    const fehlend = ABSOLUT.filter((m) => !METRIC_CFG[m].quiet);
    expect(fehlend.join(", "), "Metriken ohne `quiet`").toBe("");
  });

  it("die Bandmetriken und die vergleichenden haben KEINE", () => {
    const falsch: string[] = [];
    for (const [grund, ms] of Object.entries(OHNE)) {
      for (const m of ms) if (METRIC_CFG[m].quiet) falsch.push(`${m} (${grund})`);
    }
    expect(falsch.join(", ")).toBe("");
  });

  it("deckt jede Metrik ab — eine neue faellt hier auf, statt still durchzurutschen", () => {
    const bekannt = new Set<string>([...ABSOLUT, ...Object.values(OHNE).flat()]);
    const unbekannt = (Object.keys(METRIC_CFG) as NewsMetric[]).filter((m) => !bekannt.has(m));
    expect(unbekannt.join(", "), "Metrik weder als absolut noch als ausgenommen eingeordnet").toBe("");
  });

  it("die Schwelle liegt UNTER dem Alarm, sonst widersprechen sich die beiden", () => {
    // `alarm` sagt „das ist aussergewoehnlich", `quiet` sagt „das ist gar nichts". Ein Wert,
    // der beides zugleich waere, ist ein Widerspruch in der Tabelle.
    const bad: string[] = [];
    for (const m of ABSOLUT) {
      const c = METRIC_CFG[m];
      for (let v = -40; v <= 120; v += 0.5) {
        if (c.quiet!(v) && c.alarm(v)) bad.push(`${m}: ${v} ist gleichzeitig quiet und alarm`);
      }
    }
    expect(bad.slice(0, 5).join("\n")).toBe("");
  });

  it("trifft die gemessenen Faelle vom 11.10.2026", () => {
    // Die zwei Seiten, die diesen Waechter ausgeloest haben — und die Gegenprobe, dass ein
    // echter Sturm bzw. eine echte Hitze NICHT als ruhig gemeldet wird.
    expect(METRIC_CFG.wind.quiet!(7), "Sturm in Hessen stand ueber 7 km/h").toBe(true);
    expect(METRIC_CFG.heat.quiet!(10), "Hitze in Hessen stand ueber 10 °C").toBe(true);
    expect(METRIC_CFG.wind.quiet!(55), "55 km/h ist ein Sturm").toBe(false);
    expect(METRIC_CFG.heat.quiet!(34), "34 °C ist Hitze").toBe(false);
    expect(METRIC_CFG.frost.quiet!(3), "ueber null gibt es keinen Frost").toBe(true);
    expect(METRIC_CFG.frost.quiet!(-4), "minus vier ist Frost").toBe(false);
  });

  it("ist im Kopf der Seite verdrahtet und wird gezeichnet", () => {
    // Eine Schwelle, die niemand rendert, ist Totgewicht, das jede andere Pruefung hier besteht.
    const src = readFileSync(
      join(process.cwd(), "src", "app", "(en)", "weather-news", "[slug]", "NewsHeader.tsx"),
      "utf8",
    );
    expect(src, "quiet wird nicht abgefragt").toMatch(/cfg\?\.quiet/);
    // Zweimal: die Berechnung und die Ausgabe. Nur eines von beiden hiesse, der Satz entsteht
    // und erreicht die Seite nicht — genau der Fehler, den die gb-Verdrahtung schon einmal hatte.
    expect((src.match(/\bquietNote\b/g) ?? []).length, "quietNote entsteht, wird aber nicht gezeichnet")
      .toBeGreaterThan(1);
  });

  it("schreibt keinen englischen Satz auf eine fremdsprachige Seite", () => {
    // Der Auftrag verbietet es ausdruecklich, und die 31 uebrigen Sprachen tragen ihre
    // News-Texte handgeschrieben. Der Satz erscheint nur, wo seine Fassung geprueft ist.
    const src = readFileSync(
      join(process.cwd(), "src", "app", "(en)", "weather-news", "[slug]", "NewsHeader.tsx"),
      "utf8",
    );
    const block = src.slice(src.indexOf("const quietNote"), src.indexOf("return (", src.indexOf("const quietNote")));
    const sprachen = [...block.matchAll(/code === "([a-z]{2})"/g)].map((m) => m[1]).sort();
    expect(sprachen).toEqual(["de", "en"]);
    // Und der Zweig fuer alles andere gibt nichts zurueck.
    expect(block).toMatch(/return null;\s*\}\)\(\);?\s*$/);
  });
});

describe("news: die Strukturdaten sagen, was die Seite IST", () => {
  const src = () =>
    readFileSync(join(process.cwd(), "src", "components", "seo", "WeatherNewsView.tsx"), "utf8");

  it("erklaert eine Live-Rangliste nicht zur Nachricht", () => {
    // Bis zum 12.10.2026 stand hier `NewsArticle`. Zwei Gruende, beide gemessen:
    //   * `datePublished` war CONTENT_EPOCH — EINE Konstante fuer den ganzen Bestand. An vier
    //     Themen auf der Produktion nachgezaehlt (storm-bayern, heatwave-nrw, heatwave-europe,
    //     uv-index-europe): alle `2026-09-27T00:00:00.000Z`. 400 „Artikel" im selben Augenblick.
    //   * Die Seite hat keinen Autor, keinen Bericht und kein Ereignis — sie hat eine Rangliste.
    const s = src();
    const block = s.slice(s.indexOf("const ld = jsonLdScript("), s.indexOf("// Explainer prose"));
    expect(block, "NewsArticle ist zurueck").not.toMatch(/"@type":\s*"NewsArticle"/);
    // Auf die CODE-Form geprueft (`datePublished:` mit Doppelpunkt), nicht auf das Wort: der
    // Kommentar darueber nennt es, und ein Waechter, der an der eigenen Begruendung
    // anschlaegt, zwingt nur dazu, die Begruendung zu loeschen.
    expect(block, "datePublished ist zurueck").not.toMatch(/\bdatePublished\s*:/);
    expect(block, "CollectionPage fehlt").toMatch(/"@type":\s*"CollectionPage"/);
  });

  it("zeichnet die Rangliste als Liste aus, und zwar die wirklich gezeigte", () => {
    // Der Tausch nimmt eine unbelegte Gattungsangabe weg und setzt dreissig belegte Zeilen
    // hin. Faellt die ItemList weg, ist der Tausch ein Verlust statt eines Gewinns.
    const s = src();
    const block = s.slice(s.indexOf("const ld = jsonLdScript("), s.indexOf("// Explainer prose"));
    expect(block).toMatch(/"@type":\s*"ItemList"/);
    expect(block, "die Liste zaehlt nicht die gezeigten Zeilen").toMatch(/numberOfItems:\s*ranked\.length/);
    expect(block, "die Liste wird nicht aus `ranked` gebaut").toMatch(/itemListElement:\s*ranked\.map/);
    // Und die Sortierrichtung kommt aus derselben Tabelle, die auch sortiert — nicht aus einer
    // zweiten Annahme daneben.
    expect(block).toMatch(/METRIC_CFG\[metric\]\.dir === "asc"/);
  });

  it("behaelt die Produktionszeit der Rangliste als dateModified", () => {
    const s = src();
    const block = s.slice(s.indexOf("const ld = jsonLdScript("), s.indexOf("// Explainer prose"));
    expect(block).toMatch(/dateModified:\s*nowIso/);
  });
});
