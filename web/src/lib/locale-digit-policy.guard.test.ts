import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";
import { describe, it, expect } from "vitest";

/**
 * EINE Ziffernschrift je Seite, ein Kalender je Seite.
 *
 * Das Haus hat die Regel und den Helfer: `stableCalendarTag` (lib/intl-cache) pinnt fuer ar und
 * fa `numberingSystem: "latn"` und `calendar: "gregory"`, `fmtNum` (lib/units) geht durch
 * denselben Filter, `monthName` (lib/seo/month-name) kennt zusaetzlich die persische
 * Kalender- und die griechische Genitiv-Falle. `dtf` ist der zwischengespeicherte Zugang.
 *
 * Wer stattdessen `toLocaleDateString(tag, …)` oder `toLocaleString(tag)` mit einem VARIABLEN
 * Tag ruft, umgeht den Filter — und dann stehen beide Systeme auf derselben Seite. Gemessen am
 * 26.09.2026, vor der Korrektur:
 *
 *   /ar/long-range-forecast  24 Knoten arabisch-indisch neben 85 lateinischen
 *   /ar/weather-history       6 Knoten                    neben 80
 *   /ar/flood-risk            2 Knoten (im sr-only-Text)  neben 37
 *   /fa/flood-risk            "۷ تیر" — persischer KALENDER, nicht nur persische Ziffern
 *
 * Ein fester Tag ("en", "de-DE") ist erlaubt: dort ist die Ziffernschrift nicht in Frage.
 */
const SRC = join(dirname(fileURLToPath(import.meta.url)), "..");
const VERBOTEN = /\.toLocale(?:Date|Time)?String\(\s*(?!["'`)])/;

function dateien(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      dateien(p, out);
    } else if ((p.endsWith(".ts") || p.endsWith(".tsx")) && !p.includes(".test.")) {
      out.push(p);
    }
  }
  return out;
}

describe("Ziffernschrift und Kalender", () => {
  const alle = dateien(SRC);

  it("findet den Quelltext ueberhaupt, damit ein leerer Scan nicht still durchgeht", () => {
    expect(alle.length).toBeGreaterThan(300);
  });

  it("ruft toLocale*String nie mit einem variablen Tag — dafuer gibt es dtf/fmtNum/monthName", () => {
    const treffer: string[] = [];
    for (const p of alle) {
      readFileSync(p, "utf8").split("\n").forEach((line, i) => {
        const t = line.trim();
        if (t.startsWith("//") || t.startsWith("*")) return;
        if (VERBOTEN.test(line)) treffer.push(`${relative(SRC, p).replace(/\\/g, "/")}:${i + 1}  ${t.slice(0, 100)}`);
      });
    }
    expect(treffer).toEqual([]);
  });
});
