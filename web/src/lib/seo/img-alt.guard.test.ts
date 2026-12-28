/**
 * WAECHTER: kein Bild im ausgelieferten HTML ohne Alternativtext — und kein LEERER.
 *
 * Warum "kein leerer" eine eigene Regel ist: Bing Webmasters zaehlt `alt=""` als FEHLENDES
 * Attribut und meldet die Seite unter "The <img> tag does not have an ALT attribute defined".
 * Fuer die Flaggen wurde das am 17.09.2026 abgestellt ([[flag-alt.guard.test.ts]]), fuer die
 * Kachelvorschau erst am 03.10.2026 — dazwischen lag die Stelle anderthalb Wochen unentdeckt,
 * weil sie nur bei Niederschlag im HTML steht: `WeatherRadarPreview` ist serverseitig gegated.
 * An einem trockenen Tag findet KEINE Live-Messung die Stelle, ein Scanner an einem nassen
 * Tag schon. Genau deshalb steht der Waechter hier und nicht in einer Sonde gegen Produktion.
 *
 * WARUM ZEILENWEISE UND OHNE KOMMENTARE ZU STRIPPEN: drei Dateien sprechen in ihren
 * Kommentaren ueber `alt=""` (Flag.tsx, WeatherHeroPhoto.tsx, WeatherRadarPreview.tsx) — ein
 * naiver Volltexttreffer waere also garantiert ein Fehlalarm. Ein Stripper waere die andere
 * Falle: ein `/*` im Fliesstext hat hier schon einmal 2.675 Zeichen mitgenommen und den
 * Waechter blind gemacht. Zeilen als Kommentar ERKENNEN kostet im Zweifel einen Fehlalarm
 * (die sichere Richtung), ein Stripper kostet im Zweifel den Befund.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Flaechen, die NICHT als HTML ausgeliefert werden: Satori rendert diesen Baum zu einem PNG,
 * ein `alt` hat dort keinen Empfaenger. Die Liste ist bewusst kurz und nennt Dateien, nicht
 * Verzeichnisse — wer eine neue OG-Flaeche baut, soll hier vorbeikommen muessen.
 */
const RENDERS_TO_IMAGE = new Set([
  "src/lib/seo/og-weather.tsx",
]);

/** Ein leeres alt in Attributposition: alt="", alt={""}, alt={''}, alt={``}. */
const EMPTY_ALT = /\balt\s*=\s*(""|''|\{\s*(""|''|``)\s*\})/;
/** Ein <img ...> Tag, damit der zweite Test das fehlende Attribut ueberhaupt sehen kann. */
const IMG_TAG = /<img\b/;

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) {
      sourceFiles(p, out);
      continue;
    }
    if (!/\.tsx?$/.test(entry)) continue;
    if (/\.(test|guard\.test|spec)\.tsx?$/.test(entry)) continue;
    out.push(p.replace(/\\/g, "/"));
  }
  return out;
}

/** Ist die Zeile Prosa statt Code? Kommentarzeile, JSDoc-Fortsetzung oder JSX-Kommentar. */
function isComment(line: string): boolean {
  const t = line.trim();
  return (
    t.startsWith("//") ||
    t.startsWith("*") ||
    t.startsWith("/*") ||
    t.startsWith("{/*") ||
    t.startsWith("}")
  );
}

const FILES = sourceFiles("src");

describe("img alt guard", () => {
  it("findet ueberhaupt Dateien und Bilder — sonst prueft der Waechter sich selbst", () => {
    // Eine runde Null ist ohne diesen Test ein Selbstbefund: ein vertippter Pfad oder ein
    // Filter, der alles wegnimmt, liest sich genauso wie "alles in Ordnung".
    expect(FILES.length).toBeGreaterThan(300);
    const withImg = FILES.filter((f) => IMG_TAG.test(readFileSync(f, "utf8")));
    expect(withImg.length).toBeGreaterThanOrEqual(3);
  });

  it("kein leeres alt in ausgeliefertem JSX", () => {
    const hits: string[] = [];
    for (const file of FILES) {
      if (RENDERS_TO_IMAGE.has(file)) continue;
      const lines = readFileSync(file, "utf8").split(/\r?\n/);
      lines.forEach((line, i) => {
        if (isComment(line)) return;
        if (EMPTY_ALT.test(line)) hits.push(`${file}:${i + 1}: ${line.trim()}`);
      });
    }
    expect(hits).toEqual([]);
  });

  it("die Kachelvorschau traegt ihren Text weiter", () => {
    // Die konkrete Ratsche fuer den Fund vom 03.10.2026: 9 Kacheln je Ortsseite mit
    // Niederschlag. `aria-hidden` an der Umschliessung bleibt — der Text spricht nur, wenn
    // eine Kachel nicht laedt, und ersetzt kein Label.
    const src = readFileSync("src/components/weather/WeatherRadarPreview.tsx", "utf8");
    expect(src).toMatch(/alt=\{mosaicAlt\}/);
    expect(src).toMatch(/const mosaicAlt = tileAlt \?\? `\$\{label\} — \$\{place\}`/);
    expect(src).toMatch(/aria-hidden/);
  });

  it("der Negativfall wird erkannt", () => {
    // Beweist, dass die Regex ueberhaupt zuschlagen KANN — ohne diesen Test waere ein
    // kaputtes Muster von "nichts gefunden" nicht zu unterscheiden.
    expect(EMPTY_ALT.test('<img src="a" alt="" />')).toBe(true);
    expect(EMPTY_ALT.test("<img src={a} alt={''} />")).toBe(true);
    expect(EMPTY_ALT.test('<img src="a" alt="Berlin" />')).toBe(false);
    expect(isComment('      // "<img> has no ALT attribute" rule counts alt="" as missing')).toBe(true);
    expect(isComment('                alt=""')).toBe(false);
  });
});
