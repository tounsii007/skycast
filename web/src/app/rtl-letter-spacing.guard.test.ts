import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { describe, it, expect } from "vitest";

/**
 * Die arabische Schrift ist kursiv: ihre Buchstaben sind innerhalb eines Wortes verbunden.
 * Sperrung (`letter-spacing`) zieht diese Verbindungen auseinander, das Wort zerfaellt in
 * Einzelzeichen. Das ist kein Geschmack, sondern ein Schriftfehler.
 *
 * Gemessen am 27.09.2026 auf /ar: 22 arabische Textelemente mit 1 bis 1,6 px Sperrung,
 * darunter ALLE Gruppenkoepfe der Seitenleiste — also auf jeder Seite. Nach der Regel: 0,
 * auf /fa ebenfalls 0, und /de behaelt seine 46 (die lateinische Schrift vertraegt es).
 *
 * Die Regel muss UNGELAYERT stehen: `.eyebrow` ist eine `@utility` und `tracking-*` sind
 * Tailwind-Utilities, beide im `utilities`-Layer. Ungelayertes CSS schlaegt jede Layer-Regel
 * — steht die Regel selbst in einem Layer, gewinnt wieder die Sperrung.
 */
const CSS = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "globals.css"), "utf8");

/** Der Textbereich ausserhalb jedes `@layer { … }`-Blocks. */
function ungelayert(css: string): string {
  let out = "";
  let i = 0;
  while (i < css.length) {
    const at = css.indexOf("@layer", i);
    if (at < 0) {
      out += css.slice(i);
      break;
    }
    out += css.slice(i, at);
    const open = css.indexOf("{", at);
    if (open < 0) break;
    let depth = 0;
    let j = open;
    for (; j < css.length; j++) {
      if (css[j] === "{") depth++;
      else if (css[j] === "}" && --depth === 0) break;
    }
    i = j + 1;
  }
  return out;
}

describe("RTL ohne Sperrung", () => {
  it("setzt letter-spacing fuer rtl zurueck", () => {
    expect(CSS).toMatch(/html\[dir="rtl"\]\s*\*\s*\{[^}]*letter-spacing:\s*normal/);
  });

  it("tut es UNGELAYERT, sonst gewinnen .eyebrow und tracking-* wieder", () => {
    expect(ungelayert(CSS)).toMatch(/html\[dir="rtl"\]\s*\*\s*\{[^}]*letter-spacing:\s*normal/);
  });

  it("laesst die lateinische Sperrung in Ruhe — .eyebrow traegt sie weiter", () => {
    expect(CSS).toMatch(/@utility eyebrow\s*\{[^}]*letter-spacing:\s*0\.1em/);
  });
});

/**
 * Der Durchgang durch die bidi-Verdachtsfaelle (27.09.2026) fand KEINEN Fehler — und der Grund
 * steht in einer einzigen Zeile: `.tnum` traegt `unicode-bidi: isolate`. Damit ist jeder Messwert
 * ein eigener Lauf, und "13°", "92/100", "19 km" behalten ihre Reihenfolge neben arabischem Text.
 * Auf /ar/weather/germany/berlin haengen 181 Elemente daran.
 *
 * Faellt die Zeile weg, merkt es im Deutschen niemand: dort aendert sie nichts. Deshalb steht sie
 * hier als Zusage.
 */
describe("Zahlen als eigener bidi-Lauf", () => {
  it("haelt `unicode-bidi: isolate` in .tnum", () => {
    expect(CSS).toMatch(/@utility tnum\s*\{[\s\S]*?unicode-bidi:\s*isolate[\s\S]*?\n\}/);
  });
});
