import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

// DER RAHMEN JEDER SEITE DARF DIE EXONYMTABELLEN NICHT MEHR ERREICHEN.
//
// Das war der Befund (gemessen 12.10.2026, docs/pagespeed-plan-2026-10-12.md B2): `TopBar`,
// `Sidebar` und `PageHeading` sind `"use client"` und stehen auf JEDER Seite. Ueber ihren Import
// von `place-i18n` lag deshalb ein GETEILTES Chunk von 396 KB brotli / 1.269 KB roh im HTML von
// 11 von 11 geprueften Ansichten — 17 `function` auf 910.000 Zeichen, der Rest Staedtenamen in
// zehn Schriftsystemen (en/zh/ja/ko/ar/fa/el/ru/uk/bg), weltweit, auf einer Seite, die genau
// EINEN Ortsnamen braucht.
//
// Der Weg dorthin war EIN Importpfad tief, und genau darum ist dieser Waechter noetig: er faellt,
// sobald irgendeine Shell-Komponente ueber irgendeine Zwischenstation wieder bei einer der acht
// Tabellen landet. Ein Kommentar `// SERVER-ONLY` hat das nicht verhindert — das war der Zustand,
// aus dem der Befund entstand.
//
// NICHT mit `grep` ueber den Build-Output: diese Tabellen stehen dort als EINZELNE, 910.000
// Zeichen lange Zeile, und `grep` versagt an solchen Zeilen wie an NUL-Bytes — es meldet dann
// NULL Treffer und sieht aus wie ein Erfolg. Der Importgraph ist die Messung, die nicht luegt.
const HERE = resolve(__dirname);
const SRC = resolve(HERE, "..", "..");

/** Die acht reinen Quelltabellen (~1,64 MB Quelltext) und das Modul, das sie alle zieht. */
const VERBOTEN = [
  "place-i18n",
  "place-major-exonyms",
  "place-region-exonyms",
  "place-russian-exonyms",
  "place-mena-exonyms",
  "place-ja-city-names",
  "place-greek-exonyms",
  "place-dest-exonyms",
  "place-ch-city-names",
];

/** Die Eintrittspunkte: der Rahmen, der auf jeder Seite steht. */
const SHELL = ["TopBar.tsx", "Sidebar.tsx", "PageHeading.tsx", "CommandSearch.tsx"];

/**
 * Jeder relative/aliasierte Importpfad einer Datei, aufgeloest auf eine Datei auf der Platte.
 *
 * `import type` wird NICHT mitgezaehlt: TypeScript loescht ihn beim Bauen, es landet also kein
 * Byte davon im Buendel. `place-i18n-client` nimmt auf diesem Weg den Typ der Scheibe von
 * `place-i18n` — das ist dieselbe Richtung, die der Dateikopf von `place-i18n` fuer
 * `lang-country` schon beschreibt („Nur ein TYP-Import geht in die andere Richtung").
 */
function importsOf(file: string): string[] {
  const src = readFileSync(file, "utf8");
  const dir = resolve(file, "..");
  const out: string[] = [];
  for (const m of src.matchAll(/^(?:import|export)\s+([^"']*)from\s+"([^"]+)"/gm)) {
    const clause = m[1];
    const spec = m[2];
    if (/^\s*type\s/.test(clause)) continue; // `import type { … } from` — beim Bauen geloescht
    if (!spec.startsWith("@/") && !spec.startsWith(".")) continue; // node_modules policen wir nicht
    const base = spec.startsWith("@/") ? resolve(SRC, spec.slice(2)) : resolve(dir, spec);
    for (const ext of [".ts", ".tsx", "/index.ts", "/index.tsx"]) {
      if (existsSync(base + ext)) {
        out.push(base + ext);
        break;
      }
    }
  }
  return out;
}

/** Der vollstaendige transitive Importbaum, mit dem Weg dorthin. */
function importTree(entry: string): Map<string, string[]> {
  const wege = new Map<string, string[]>();
  const queue: Array<[string, string[]]> = [[entry, [entry]]];
  while (queue.length) {
    const [f, weg] = queue.pop()!;
    if (wege.has(f)) continue;
    wege.set(f, weg);
    for (const next of importsOf(f)) queue.push([next, [...weg, next]]);
  }
  return wege;
}

describe("der Rahmen jeder Seite traegt keine Exonymtabelle", () => {
  for (const name of SHELL) {
    const entry = resolve(HERE, name);
    const wege = importTree(entry);

    it(`${name}: findet den Importbaum, den es pruefen soll`, () => {
      // Eine stille Null machte die Behauptung darunter gegenstandslos.
      expect(wege.size).toBeGreaterThan(5);
    });

    it(`${name}: erreicht keine der Tabellen`, () => {
      const treffer: string[] = [];
      for (const [datei, weg] of wege) {
        const modul = VERBOTEN.find((v) => datei.endsWith(`${v}.ts`));
        if (modul) treffer.push(`${modul} ueber ${weg.map((w) => w.split(/[\\/]/).pop()).join(" -> ")}`);
      }
      expect(treffer).toEqual([]);
    });
  }
});
