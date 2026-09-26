import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { describe, it, expect } from "vitest";

/**
 * Die Nebenansichten zeichnen ihre Symbole mit `IconTile` / `Notice` / Lucide — nicht mit Emoji.
 *
 * Der Grund ist nicht Geschmack: ein Emoji kommt aus der Schrift des Betriebssystems. Es nimmt
 * weder die Theme-Farbe an noch die Strichstaerke der App, es sieht auf jedem Geraet anders aus,
 * und es waechst nicht mit der Typo-Skala — die Sonne im Eigenverbrauchs-Hinweis der Solarseite
 * stand deshalb auf `text-lg`, damit sie neben einem 12-px-Text ueberhaupt gleich gross wirkte.
 *
 * Die Durchsicht vom 22.09.2026 hat sie aus den Ansichten genommen; am 26.09.2026 standen wieder
 * vier da (SolarWeather 3x, FireWeather 1x, OfficialWarningsPanel 1x), darunter ein Satellit
 * OHNE Leerzeichen mitten in einer h2. Der Rueckfall ist billig und faellt niemandem auf, also
 * steht er hier als Zusage.
 *
 * NICHT betroffen ist `lib/warnings/*`: die amtlichen Warnungen tragen bewusst ein Emoji je
 * Gefahrenart, weil es als DATUM durch die Quellen (DWD, NWS, JMA, MeteoAlarm) laeuft.
 */
const HERE = dirname(fileURLToPath(import.meta.url));
// Alles ausserhalb von Kommentaren; der Variationsselektor U+FE0F zaehlt mit, weil er nur in
// Emoji-Folgen vorkommt.
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/u;

function codeLines(src: string): Array<{ n: number; line: string }> {
  const out: Array<{ n: number; line: string }> = [];
  let inBlock = false;
  src.split("\n").forEach((line, i) => {
    const t = line.trim();
    if (inBlock) {
      if (t.includes("*/")) inBlock = false;
      return;
    }
    if (t.startsWith("/*")) {
      if (!t.includes("*/")) inBlock = true;
      return;
    }
    if (t.startsWith("//") || t.startsWith("*")) return;
    out.push({ n: i + 1, line });
  });
  return out;
}

describe("Nebenansichten ohne Emoji", () => {
  it("zeichnet jedes Symbol mit einer Komponente, nicht mit einem Zeichen der Systemschrift", () => {
    const files = readdirSync(HERE).filter((f) => f.endsWith(".tsx") && !f.endsWith(".test.tsx"));
    expect(files.length).toBeGreaterThan(50);
    const hits: string[] = [];
    for (const f of files) {
      for (const { n, line } of codeLines(readFileSync(join(HERE, f), "utf8"))) {
        if (EMOJI.test(line)) hits.push(`${f}:${n}: ${line.trim().slice(0, 100)}`);
      }
    }
    expect(hits).toEqual([]);
  });
});
