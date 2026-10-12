import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

// DER WAECHTER, DEN ES AM 12.10.2026 NOCH NICHT GAB.
//
// `place-major-exonyms.ts` sagt in Zeile 1 `// SERVER-ONLY`. Das ist ein Kommentar, und ein
// Kommentar haelt nichts auf: `place-i18n` importiert die Tabelle auf Modulebene, 38
// Client-Komponenten importierten `place-i18n` — darunter `shell/TopBar`, `shell/Sidebar` und
// `shell/PageHeading`, also der Rahmen JEDER Seite. Gemessen stand dadurch ein geteiltes
// Chunk von 396 KB brotli / 1.269 KB roh im HTML von 11 von 11 geprueften Ansichten, mit 17
// `function` auf 910.000 Zeichen: Staedtenamen in zehn Schriftsystemen (en/zh/ja/ko/ar/fa/el/
// ru/uk/bg), weltweit, auf einer Seite, die genau EINEN Ortsnamen braucht.
// Vollstaendiger Befund: docs/pagespeed-plan-2026-10-12.md, Abschnitt B2.
//
// `place-i18n-pure` ist die client-taugliche Haelfte. Dieser Test ist der Grund, warum sie es
// bleibt: er laeuft den TRANSITIVEN Importbaum ab (nicht nur einen Hop — eine Tabelle kann
// ueber zwei Ecken hereinkommen) und faellt, sobald eine der acht Quelltabellen darin auftaucht.
//
// WARUM NICHT MIT `grep` UEBER DEN BUILD-OUTPUT: diese Tabellen stehen nach dem Bauen als
// EINZELNE, 910.000 Zeichen lange Zeile da, und `grep` versagt an solchen Zeilen ebenso wie an
// NUL-Bytes — es meldet dann NULL Treffer und sieht aus wie ein Erfolg. Der Importgraph ist die
// Messung, die nicht luegt.
const HERE = resolve(__dirname);
const SRC = resolve(HERE, "..");

/** Die acht reinen Quelltabellen, zusammen ~1,64 MB Quelltext. */
const TABLES = [
  "place-major-exonyms",
  "place-region-exonyms",
  "place-russian-exonyms",
  "place-mena-exonyms",
  "place-ja-city-names",
  "place-greek-exonyms",
  "place-dest-exonyms",
  "place-ch-city-names",
];

/** Jeder relative/aliasierte Importpfad einer Datei, aufgeloest auf eine Datei auf der Platte. */
function importsOf(file: string): string[] {
  const src = readFileSync(file, "utf8");
  const dir = resolve(file, "..");
  const out: string[] = [];
  for (const m of src.matchAll(/^(?:import|export)\s+(?:type\s+)?[^"']*from\s+"([^"]+)"/gm)) {
    const spec = m[1];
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

/** Der vollstaendige transitive Importbaum einer Eintrittsdatei. */
function importTree(entry: string): Set<string> {
  const seen = new Set<string>();
  const queue = [entry];
  while (queue.length) {
    const f = queue.pop()!;
    if (seen.has(f)) continue;
    seen.add(f);
    for (const next of importsOf(f)) queue.push(next);
  }
  seen.delete(entry);
  return seen;
}

describe("place-i18n-pure bleibt tabellenfrei", () => {
  const entry = resolve(HERE, "place-i18n-pure.ts");
  const tree = importTree(entry);

  it("findet den Importbaum, den es pruefen soll", () => {
    // Eine stille Null machte jede Behauptung unten gegenstandslos: `region-names` MUSS drin
    // sein, denn `localizedCountry` liest dessen vier Pins.
    expect(tree.size).toBeGreaterThan(0);
    expect([...tree].some((f) => f.endsWith("region-names.ts"))).toBe(true);
  });

  it("zieht keine der acht Exonymtabellen herein", () => {
    const drin = TABLES.filter((t) => [...tree].some((f) => f.endsWith(`${t}.ts`)));
    expect(drin).toEqual([]);
  });

  it("zieht auch `place-i18n` selbst nicht herein", () => {
    // Die Richtung ist EINBAHN: `place-i18n` importiert von hier und exportiert weiter, damit es
    // jede Funktion nur einmal gibt. Umgekehrt waere der Zyklus genau die Tabelle zurueck im
    // Client-Buendel.
    expect([...tree].some((f) => f.endsWith("place-i18n.ts"))).toBe(false);
  });

  it("bleibt selbst klein", () => {
    // Ein Deckel, der eine versehentlich hierher kopierte Tabelle auffaellig macht. Die Datei
    // ist beim Anlegen ~16 KB (Logik plus die Kommentare, die die Befunde tragen).
    expect(statSync(entry).size).toBeLessThan(60 * 1024);
  });
});
