/**
 * WAECHTER: KEIN ANSICHTS-SPRACHKORPUS DARF DAS CLIENT-BUENDEL ERREICHEN.
 *
 * WARUM (gemessen 12.10.2026, docs/pagespeed-plan-2026-10-12.md, B3/B13). `lib/seo/view-seo.ts`
 * zieht neun Sprachkorpora mit 2,1 MB Quelltext nach sich und ging ueber `ViewIntro`/`ViewFaq` —
 * beide `"use client"` — als geteiltes Chunk von 616 KiB brotli / 1.927 KiB roh in das HTML JEDER
 * Ansichtsseite: in derselben ausgelieferten Datei standen der deutsche UV-Absatz, der
 * japanische, der russische und der kroatische Surf-Text. Ein Besucher lud ~34 Fassungen, um
 * EINE zu lesen.
 *
 * `import "server-only"` steht in jedem Korpus und bricht den BUILD, wenn ein Client-Modul es
 * zieht. Dieser Test ist die zweite Haelfte und laeuft ohne Build: er verfolgt den Importgraphen
 * RUECKWAERTS von jedem Korpus bis zum naechsten `"use client"`-Modul und besteht auf NULL
 * Pfaden. Zusammen fangen sie beide Richtungen — den neuen Client-Import und den neuen Korpus.
 *
 * DREI WERKZEUGFALLEN, die der Plan an genau dieser Stelle schon bezahlt hat (B13, "Methodische
 * Notiz") und gegen die dieser Test ausdruecklich gebaut ist:
 *
 *  1. `"use client"` NICHT mit `head -3 | grep` oder `lstrip().startswith(...)` erkennen —
 *     mehrere Dateien setzen die Direktive hinter einen Kommentarkopf. Das meldete schon einmal
 *     "0 Client-Pfade" fuer ein Modul, das nachweislich im ausgelieferten Chunk stand.
 *  2. Die Gegenrichtung, zu lax: "`use client` irgendwo in den ersten 600 Zeichen" meldet
 *     Serverhaelften als Client, deren KOMMENTARKOPF die Zeichenkette enthaelt — eine davon
 *     erklaert dort gerade, warum sie NICHT `"use client"` ist. (Dieser Datei-Kopf hier ist
 *     selbst so ein Fall.)
 *  3. `import type` mitzaehlen. TypeScript loescht es beim Bauen, es landet kein Byte im
 *     Buendel; `import { WERT, type T }` ist dagegen ein echter Import.
 *
 * Richtig ist darum: fuehrenden Leerraum UND Kommentare abraeumen und pruefen, ob die Direktive
 * die ERSTE Anweisung ist; und reine Typ-Importe vor dem Zaehlen ausschliessen. Dazu gehoert
 * eine Zusicherung "findet ueberhaupt etwas" — ein stiller Nuller sieht sonst wie ein Erfolg aus.
 */
import { describe, it, expect } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";

const SRC = path.join(process.cwd(), "src");

/** Die neun Sprachkorpora der Ansichts-SEO, relativ zu src/. */
const CORPORA = [
  "lib/seo/view-seo-locales.ts",
  "lib/seo/new-views-view-locales.ts",
  "lib/seo/fire-view-locales.ts",
  "lib/seo/uv-view-locales.ts",
  "lib/seo/solar-view-locales.ts",
  "lib/seo/flood-view-locales.ts",
  "lib/seo/windenergy-view-locales.ts",
  "lib/seo/confidence-view-locales.ts",
  "lib/seo/climate-risk-hub-l10n.ts",
];

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(e.name)) out.push(p);
  }
  return out;
}

/**
 * Kommentare und Leerraum am Dateianfang abraeumen — Falle 1 und 2. Erst danach darf gefragt
 * werden, ob die Direktive die erste Anweisung ist.
 */
function stripLeadingTrivia(src: string): string {
  let s = src.replace(/^﻿/, "");
  for (;;) {
    const before = s;
    s = s.replace(/^\s+/, "");
    if (s.startsWith("//")) {
      const nl = s.indexOf("\n");
      s = nl === -1 ? "" : s.slice(nl + 1);
    } else if (s.startsWith("/*")) {
      const end = s.indexOf("*/");
      s = end === -1 ? "" : s.slice(end + 2);
    }
    if (s === before) return s;
  }
}

function isClientModule(src: string): boolean {
  const head = stripLeadingTrivia(src);
  return /^(["'])use client\1\s*;?/.test(head);
}

/**
 * Jeder Spezifizierer, den dieses Modul zur LAUFZEIT laedt — reine Typ-Importe/-Exporte
 * ausgeschlossen (Falle 3), `import()` und Re-Exporte eingeschlossen.
 */
function runtimeSpecifiers(src: string): string[] {
  const out: string[] = [];
  // `import ... from "x"` und `export ... from "x"`, mit dem Klauselkopf zum Prüfen auf `type`.
  const re = /(?:^|\n)\s*(import|export)\b([\s\S]*?)from\s*["']([^"']+)["']/g;
  for (let m = re.exec(src); m; m = re.exec(src)) {
    const clause = m[2];
    // `import type { A } from` / `export type { A } from` -> kein Byte im Buendel.
    if (/^\s*type\s/.test(clause)) continue;
    out.push(m[3]);
  }
  // Nebenwirkungs-Import: `import "x";`
  const side = /(?:^|\n)\s*import\s*["']([^"']+)["']\s*;/g;
  for (let m = side.exec(src); m; m = side.exec(src)) out.push(m[1]);
  // Dynamisch: `import("x")`
  const dyn = /\bimport\(\s*["']([^"']+)["']\s*\)/g;
  for (let m = dyn.exec(src); m; m = dyn.exec(src)) out.push(m[1]);
  return out;
}

function resolve(fromFile: string, spec: string): string | null {
  let base: string;
  if (spec.startsWith("@/")) base = path.join(SRC, spec.slice(2));
  else if (spec.startsWith(".")) base = path.resolve(path.dirname(fromFile), spec);
  else return null; // node_modules
  for (const c of [base, base + ".ts", base + ".tsx", path.join(base, "index.ts"), path.join(base, "index.tsx")]) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  return null;
}

const FILES = walk(SRC);
const read = new Map<string, string>();
function srcOf(f: string): string {
  let s = read.get(f);
  if (s === undefined) {
    s = fs.readFileSync(f, "utf8");
    read.set(f, s);
  }
  return s;
}

/** importeur -> importierte Dateien (nur Laufzeit). */
const IMPORTERS = new Map<string, string[]>();
for (const f of FILES) {
  const deps: string[] = [];
  for (const spec of runtimeSpecifiers(srcOf(f))) {
    const r = resolve(f, spec);
    if (r) deps.push(r);
  }
  IMPORTERS.set(f, deps);
}

/** Rueckwaerts: welche Dateien importieren diese Datei zur Laufzeit? */
const REVERSE = new Map<string, string[]>();
for (const [f, deps] of IMPORTERS) {
  for (const d of deps) {
    const l = REVERSE.get(d) ?? [];
    l.push(f);
    REVERSE.set(d, l);
  }
}

const rel = (f: string) => path.relative(SRC, f).replace(/\\/g, "/");

/** Jeder Pfad vom Korpus rueckwaerts bis zum naechsten `"use client"`-Modul. */
function clientPaths(corpus: string): string[][] {
  const found: string[][] = [];
  const seen = new Set<string>([corpus]);
  const queue: string[][] = [[corpus]];
  while (queue.length) {
    const trail = queue.shift()!;
    const head = trail[trail.length - 1];
    for (const imp of REVERSE.get(head) ?? []) {
      // Tests sind kein Buendel.
      if (/\.(test|spec)\.tsx?$/.test(imp)) continue;
      if (isClientModule(srcOf(imp))) {
        found.push([...trail, imp].map(rel));
        continue; // hinter einer Client-Grenze weiter zu suchen sagt nichts mehr
      }
      if (seen.has(imp)) continue;
      seen.add(imp);
      queue.push([...trail, imp]);
    }
  }
  return found;
}

describe("Ansichts-Sprachkorpora erreichen das Client-Buendel nicht", () => {
  // DIE ZUSICHERUNG GEGEN DEN STILLEN NULLER: findet das Werkzeug ueberhaupt etwas?
  it("der Importgraph ist aufgebaut und erkennt Client-Module", () => {
    expect(FILES.length).toBeGreaterThan(500);
    expect([...REVERSE.keys()].length).toBeGreaterThan(200);
    const clients = FILES.filter((f) => isClientModule(srcOf(f)));
    expect(clients.length).toBeGreaterThan(100);
    // ViewIntro/ViewFaq SIND Client-Module — erkennt der Detektor sie trotz Kommentarkopf?
    // Beide setzen `"use client"` in Zeile 1, aber eine Regression, die den Kopf verschiebt,
    // darf nicht lautlos durchgehen.
    for (const f of ["components/seo/ViewIntro.tsx", "components/seo/ViewFaq.tsx"]) {
      expect(clients.map(rel), f + " muss als Client-Modul erkannt werden").toContain(f);
    }
    // Und die Gegenprobe zu Falle 2: dieser Test hier nennt `use client` im Kommentarkopf
    // mehrfach und ist KEIN Client-Modul.
    expect(isClientModule(srcOf(path.join(SRC, "lib/seo/view-seo-leak.guard.test.ts")))).toBe(false);
  });

  it("jeder Korpus traegt `import \"server-only\"`", () => {
    for (const c of CORPORA) {
      const p = path.join(SRC, c);
      expect(fs.existsSync(p), c).toBe(true);
      expect(srcOf(p), c).toContain('import "server-only"');
    }
    expect(srcOf(path.join(SRC, "lib/seo/view-seo.ts"))).toContain('import "server-only"');
  });

  it("NULL Pfade von einem Korpus zu einem `\"use client\"`-Modul", () => {
    const report: string[] = [];
    for (const c of CORPORA) {
      for (const p of clientPaths(path.join(SRC, c))) report.push(p.join("  <-  "));
    }
    expect(report, "Client-Pfade:\n" + report.join("\n")).toEqual([]);
  });

  it("ViewIntro/ViewFaq importieren `view-seo` nicht mehr", () => {
    for (const f of ["components/seo/ViewIntro.tsx", "components/seo/ViewFaq.tsx"]) {
      const deps = (IMPORTERS.get(path.join(SRC, f)) ?? []).map(rel);
      expect(deps, f).not.toContain("lib/seo/view-seo.ts");
    }
  });
});
