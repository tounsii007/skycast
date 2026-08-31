// Wächter für den Glas-Weichzeichner.
//
// Am 31.08.2026 gemessen: JEDE Glasfläche der App — Karten, Kopfzeile, die untere
// Navigationsleiste — rendert ohne `backdrop-filter`. In der ausgelieferten CSS-Datei stand
// nur noch `-webkit-backdrop-filter`, und diesen Alias hat Chrome entfernt
// (`CSS.supports('-webkit-backdrop-filter','blur(2px)')` → false).
//
// Ursache ist NICHT der Browser, sondern die Kombination aus zwei Zeilen in globals.css:
// stehen `backdrop-filter` UND `-webkit-backdrop-filter` von Hand nebeneinander, fasst
// Lightning CSS (der Compiler hinter Tailwind v4) sie zu EINER Eigenschaft zusammen und gibt
// nur die `-webkit-`-Form aus — bei jeder Zielbrowser-Angabe, auch bei „nur Chrome 120“.
// Schreibt man allein die Standard-Eigenschaft, ergänzt Lightning CSS die Präfixform selbst
// UND behält die Standardform.
//
// Dieser Test hält beide Hälften fest:
//   1. globals.css enthält keine handgeschriebene `-webkit-backdrop-filter`-Deklaration.
//   2. Durch den echten Compiler geschickt, überlebt jede `backdrop-filter`-Deklaration
//      als Standard-Eigenschaft. Punkt 2 ist der eigentliche Wächter: er hält auch dann,
//      wenn Lightning CSS sein Verhalten ändert.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const CSS_PATH = fileURLToPath(new URL("../app/globals.css", import.meta.url));
const CSS = readFileSync(CSS_PATH, "utf8");

/** Kommentare entfernen — die Begründung in globals.css nennt `-webkit-backdrop-filter`
 *  ausdrücklich, und genau das darf der Test nicht als Verstoß lesen. */
const CODE = CSS.replace(/\/\*[\s\S]*?\*\//g, "");

describe("Glas-Weichzeichner", () => {
  it("schreibt keine -webkit-backdrop-filter-Zeile von Hand", () => {
    const offenders = CODE.split("\n")
      .map((l, i) => ({ l: l.trim(), n: i + 1 }))
      .filter((x) => /^-webkit-backdrop-filter\s*:/.test(x.l));
    expect(offenders, "handgeschriebene -webkit-Zeile lässt Lightning CSS die Standard-Eigenschaft verwerfen").toEqual([]);
  });

  it("deklariert den Weichzeichner überhaupt", () => {
    expect(CODE).toMatch(/backdrop-filter\s*:/);
  });

  it("überlebt den echten Compiler als Standard-Eigenschaft", () => {
    // Jede Regel, die einen Weichzeichner setzt, einzeln durch Lightning CSS schicken.
    const decls = [...CODE.matchAll(/(?<!-)\bbackdrop-filter\s*:\s*([^;}]+)/g)].map((m) => m[1].trim());
    expect(decls.length, "keine backdrop-filter-Deklaration gefunden").toBeGreaterThan(0);

    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const lightningcss = require("lightningcss") as {
      transform: (o: { filename: string; code: Buffer; targets?: Record<string, number> }) => { code: Buffer };
    };
    // Tailwind v4s Standardziele: Chrome 111, Safari 16.4, Firefox 128.
    const targets = { chrome: 111 << 16, safari: (16 << 16) | (4 << 8), firefox: 128 << 16 };

    for (const value of decls) {
      const out = lightningcss
        .transform({ filename: "glass.css", code: Buffer.from(`.probe{backdrop-filter:${value}}`), targets })
        .code.toString();
      expect(out, `Standard-Eigenschaft verschwindet für "backdrop-filter: ${value}"`).toMatch(
        /(^|[^-])backdrop-filter\s*:/m,
      );
    }
  });
});
