// Jeder der zehn Zusammenfassungs-Chips muss eine Rendering-Stelle haben.
//
// WARUM. `nowcast.dryHoursNone` war in 34 Sprachen uebersetzt, lief durch `ps()`, war von
// ps-english-leak.guard bewacht — und wurde nirgends gerendert. Die Pille stand unter
// `{driestRun && …}`, und der Fall „es gibt keine zwei zusammenhaengenden trockenen Stunden"
// hatte keinen Zweig: die Pille fehlte dann einfach, statt die negative Antwort zu geben, die
// ein Planer genauso braucht. Die Schwesteransicht (ForecastConfidence, `reliableNone`) macht
// es richtig. Gefunden erst bei der Gegenlesung, weil ich fuer jeden Schluessel aufschreiben
// musste, WAS daneben steht — und fuer diesen stand nichts daneben, weil er nicht rendert.
//
// Ein Leck-Waechter kann das nicht sehen: fuer ihn ist eine uebersetzte Zeichenkette in
// Ordnung, egal ob sie je erscheint. Dieselbe Klasse wie
// gegateter-baustein-entzieht-sich-der-sonde, nur eine Stufe davor — hier fehlte das Tor ganz.
//
// Der Test liest die QUELLE der Ansichten, nicht einen gerenderten Baum: die Chips haengen an
// Datenlagen (ein Spitzentag, eine trockene Strecke, ein Hochwasserstand), die in einem
// Einheitentest nicht entstehen.
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { SUMMARY_CHIP_LOCALES } from "./summary-chip-locales";

const VIEWS = join(process.cwd(), "src", "components", "seo");

/** Alle Ansichtsquellen in einer Zeichenkette — die Chips stehen in je einer Datei, aber
 *  welche, ist nicht Teil der Aussage. */
const SRC = readdirSync(VIEWS)
  .filter((f) => f.endsWith(".tsx"))
  .map((f) => readFileSync(join(VIEWS, f), "utf8"))
  .join("\n");

/** Die Ansichten rufen ueber einen vorangestellten Bereich auf: `p("dryHours")` mit
 *  `p = (k) => ps(lang, "nowcast." + k)`. Gesucht wird deshalb der VOLLE Schluessel oder sein
 *  Namensteil als Argument eines Einzeichen-Aufrufs. */
const rendered = (key: string): boolean => {
  const suffix = key.slice(key.indexOf(".") + 1);
  return (
    SRC.includes(`"${key}"`) ||
    new RegExp(`\\b[a-z]\\(\\s*"${suffix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`).test(SRC) ||
    new RegExp(`\\b[a-z]\\(\`${suffix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\``).test(SRC)
  );
};

describe("Zusammenfassungs-Chips", () => {
  // Die Vereinigung aller Sprachen, nicht `de`: EN und DE liegen INLINE in i18n-seo-pages,
  // diese Tabelle traegt nur die 32 uebrigen — `SUMMARY_CHIP_LOCALES.de` ist leer.
  const keys = [...new Set(Object.values(SUMMARY_CHIP_LOCALES).flatMap((m) => Object.keys(m ?? {})))];

  it("die Sonde liest ueberhaupt Quellen", () => {
    expect(keys.length, "Chip-Schluessel").toBeGreaterThanOrEqual(10);
    expect(SRC.length, "Zeichen Ansichtsquelle").toBeGreaterThan(500_000);
  });

  it("das Kriterium selbst: ein erfundener Schluessel gilt als nicht gerendert", () => {
    expect(rendered("nowcast.diesenSchluesselGibtEsNicht")).toBe(false);
    // Und einer, der nachweislich rendert, wird gefunden.
    expect(rendered("nowcast.dryHours")).toBe(true);
  });

  it("jeder Chip hat eine Rendering-Stelle", () => {
    const tot = keys.filter((k) => !rendered(k));
    expect(tot, `uebersetzt, aber nie gerendert:\n  ${tot.join("\n  ")}`).toEqual([]);
  });
});
