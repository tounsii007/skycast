import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join } from "node:path";

// DIE REISE-TEXTKORPORA DUERFEN DAS CLIENT-BUENDEL NICHT MEHR ERREICHEN.
//
// Das war der Befund (gemessen 12.10.2026, docs/pagespeed-plan-2026-10-12.md B3/B13):
// `components/travel/TravelExplorer.tsx` war der EINZIGE echte Client-Pfad dreier Datenmodule
// und holte sie damit alle in das Buendel von `/travel-weather`:
//
//   lib/travel-blurbs-data-*.ts  33 Dateien, 6,2 MB  ->  1.583 KB brotli / 7.223 KB roh
//   lib/travel-data.ts           521 KB              ->     98 KB brotli
//   lib/place-i18n.ts (Exonyme)                      ->    396 KB brotli
//
// Bei den Schlagzeilen stand JEDE genau 33 mal im ausgelieferten Chunk, einmal je Sprache: ein
// franzoesischer Besucher lud die japanische und die kroatische Fassung von „Andean Inca capital"
// mit. `/travel-weather` war damit mit 3.212 KB brotli die schwerste Ansicht der App.
//
// ZWEI MESSUNGEN, WEIL SIE VERSCHIEDENES ZUSICHERN:
//
//  (1) VORWAERTS von `TravelExplorer` — dem Hausmuster von `shell-client-bundle.guard.test.ts`
//      folgend. Praezise und billig, faellt sofort, wenn diese eine Datei zurueckfaellt.
//  (2) RUECKWAERTS von den Korpora bis zum naechsten `"use client"`-Modul, ueber den GANZEN
//      Baum. Das ist die staerkere Zusicherung: sie faellt auch, wenn eine KUENFTIGE, heute
//      noch nicht geschriebene Client-Komponente eines der Korpora importiert. Turbopack rechnet
//      naemlich nicht anteilig — EIN Importeur haelt die ganze Chunk-Gruppe, und dann misst man
//      auf der Seite wieder nichts (in der P0-2-Runde genau so passiert).
//
// DREI WERKZEUGFALLEN, die in dieser Sache schon zugeschlagen haben und die unten vermieden sind
// (ausfuehrlich in B13 des Plans):
//
//  * `"use client"` per `lstrip().startsWith(...)` erkannt uebersieht jede Datei, die die
//    Direktive hinter einen Kommentarkopf setzt — meldete „0 Client-Pfade" fuer ein Modul, das
//    nachweislich im ausgelieferten Chunk stand. Darum: Kommentare UND Leerraum abraeumen und
//    pruefen, ob die Direktive die ERSTE Anweisung ist.
//  * Die Gegenrichtung, zu lax („`use client` irgendwo in den ersten 600 Zeichen"), meldet
//    Serverhaelften als Client, deren KOMMENTARKOPF die Zeichenkette enthaelt — eine davon
//    erklaert dort gerade, warum sie NICHT `"use client"` ist.
//  * `import type` mitgezaehlt. TypeScript loescht ihn beim Bauen, es kostet kein Byte; acht
//    Dateien erreichen `travel-data` nur so (darunter `Sidebar`, `CurrentHero`, `TravelCard`).
//    `import { WERT, type T }` ist dagegen ein ECHTER Import — das Modul wird geladen.
//
// Und zu jeder Behauptung gehoert eine Zusicherung „findet ueberhaupt etwas": ein stiller Nuller
// sieht aus wie ein Erfolg.
//
// NICHT mit `grep` ueber den Build-Output nachpruefen: die Chunks stehen dort als einzelne,
// millionenzeichenlange Zeilen, an denen `grep` versagt und NULL Treffer meldet.
const HERE = resolve(__dirname);
const SRC = resolve(HERE, "..");

/** Die Korpora, die kein Client-Modul mehr erreichen darf. */
const VERBOTEN = [
  /^travel-data\.ts$/,
  /^travel-blurbs\.ts$/,
  /^travel-blurbs-data-[a-z-]+\.ts$/,
  /^travel-blurbs-el-gr\.ts$/,
  /^travel-destinations\.ts$/,
  /^air-world-pool\.ts$/,
];

/** Was `TravelExplorer` zusaetzlich nicht mehr erreichen darf: die Exonymtabellen. */
const EXONYME = ["place-i18n", "place-major-exonyms", "place-region-exonyms", "place-russian-exonyms",
  "place-mena-exonyms", "place-ja-city-names", "place-greek-exonyms", "place-dest-exonyms",
  "place-ch-city-names"];

/**
 * Kommentare raus, Zeichenketten- und Vorlagenliterale bleiben stehen.
 *
 * Blockweise mit `indexOf` + `slice`, NICHT zeichenweise: der Baum enthaelt reine Datentabellen
 * von bis zu 59 MB (`seo/world-places.ts`), und eine Schleife mit `out += src[i]` darueber
 * kostete den Modulaufbau dieses Waechters 38 Sekunden.
 */
function ohneKommentare(src: string): string {
  const out: string[] = [];
  let i = 0;
  while (i < src.length) {
    const a = src.indexOf("//", i);
    const b = src.indexOf("/*", i);
    const j = a < 0 ? b : b < 0 ? a : Math.min(a, b);
    if (j < 0) {
      out.push(src.slice(i));
      break;
    }
    out.push(src.slice(i, j));
    if (j === a) {
      const e = src.indexOf("\n", j);
      if (e < 0) break;
      out.push("\n");
      i = e + 1;
    } else {
      const e = src.indexOf("*/", j + 2);
      if (e < 0) break;
      out.push("\n");
      i = e + 2;
    }
  }
  return out.join("");
}

/**
 * Ist `"use client"` die ERSTE Anweisung der Datei?
 *
 * Geprueft wird auf den ersten 8 KB: die Direktive MUSS vor allem anderen stehen, und der
 * laengste Kommentarkopf im Baum liegt bei etwa 2 KB. Das haelt die Pruefung von den
 * Megabyte-Datentabellen fern, ohne die Frage zu veraendern.
 */
export function istClientModul(src: string): boolean {
  return /^["']use client["']\s*;?/.test(ohneKommentare(src.slice(0, 8192)).replace(/^[﻿\s]+/, ""));
}

/** Jeder WERT-Import einer Datei, aufgeloest auf eine Datei auf der Platte. */
function importsOf(file: string, src: string): string[] {
  const dir = resolve(file, "..");
  const sauber = ohneKommentare(src);
  const specs = new Set<string>();
  for (const m of sauber.matchAll(/(?:^|[;\n])\s*(?:import|export)\s+([^;]*?)\bfrom\s*["']([^"']+)["']/g)) {
    const clause = m[1].trim();
    // `import type { … } from` / `export type { … } from` — beim Bauen geloescht.
    if (/^type\b/.test(clause)) continue;
    // `import { type A, type B } from` — jede Bindung nur ein Typ, also ebenfalls geloescht.
    if (clause.startsWith("{") && clause.includes("}")) {
      const namen = clause.slice(1, clause.lastIndexOf("}")).split(",").map((s) => s.trim()).filter(Boolean);
      if (namen.length > 0 && namen.every((n) => /^type\s/.test(n))) continue;
    }
    specs.add(m[2]);
  }
  for (const m of sauber.matchAll(/(?:^|[;\n])\s*import\s*["']([^"']+)["']/g)) specs.add(m[1]);
  for (const m of sauber.matchAll(/\bimport\s*\(\s*["']([^"']+)["']\s*\)/g)) specs.add(m[1]);

  const out: string[] = [];
  for (const spec of specs) {
    if (!spec.startsWith("@/") && !spec.startsWith(".")) continue;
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

/** Jede .ts/.tsx-Datei unter src/, ohne die Tests selbst. */
function alleDateien(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next") continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) alleDateien(p, acc);
    else if (/\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name)) acc.push(p);
  }
  return acc;
}

const DATEIEN = alleDateien(SRC);
const CLIENT = new Set<string>();
/** Rueckwaerts: Modul -> seine WERT-Importeure. */
const RUECK = new Map<string, Set<string>>();
// Jede Datei EINMAL lesen und den Inhalt sofort wieder fallen lassen. Der Baum traegt reine
// Datentabellen von zusammen ueber 70 MB (`seo/world-places.ts` allein 59 MB) — sie in einer
// Map zu halten kostete Speicher und Zeit, gebraucht wird aber nur das Ergebnis.
for (const f of DATEIEN) {
  const src = readFileSync(f, "utf8");
  if (istClientModul(src)) CLIENT.add(f);
  for (const ziel of importsOf(f, src)) {
    if (!RUECK.has(ziel)) RUECK.set(ziel, new Set());
    RUECK.get(ziel)!.add(f);
  }
}

const kurz = (p: string) => p.split(/[\\/]/).pop()!;

/** Alle Wege von `ziel` rueckwaerts bis zum naechsten `"use client"`-Modul. */
function clientPfade(ziel: string): string[] {
  const treffer: string[] = [];
  const stack: string[][] = [[ziel]];
  const gesehen = new Set<string>();
  while (stack.length) {
    const weg = stack.pop()!;
    const kopf = weg[weg.length - 1];
    if (CLIENT.has(kopf)) {
      treffer.push(weg.map(kurz).join(" <- "));
      continue;
    }
    for (const importeur of RUECK.get(kopf) ?? []) {
      const kante = `${importeur}>${kopf}`;
      if (weg.includes(importeur) || gesehen.has(kante)) continue;
      gesehen.add(kante);
      stack.push([...weg, importeur]);
    }
  }
  return treffer;
}

/** Der vollstaendige transitive Importbaum vorwaerts, mit dem Weg dorthin. */
function importBaum(entry: string): Map<string, string[]> {
  const wege = new Map<string, string[]>();
  const queue: Array<[string, string[]]> = [[entry, [entry]]];
  while (queue.length) {
    const [f, weg] = queue.pop()!;
    if (wege.has(f)) continue;
    wege.set(f, weg);
    const src = existsSync(f) ? readFileSync(f, "utf8") : "";
    for (const next of importsOf(f, src)) queue.push([next, [...weg, next]]);
  }
  return wege;
}

describe("der Importgraph, auf dem beide Messungen stehen", () => {
  it("findet den Baum, die Kanten und die Client-Module, die er pruefen soll", () => {
    // Drei stille Nuller, die jede Behauptung darunter gegenstandslos machen wuerden.
    expect(DATEIEN.length).toBeGreaterThan(1000);
    expect(RUECK.size).toBeGreaterThan(500);
    expect(CLIENT.size).toBeGreaterThan(100);
  });

  it("erkennt `use client` an der ERSTEN Anweisung, nicht am Kommentarkopf", () => {
    expect(istClientModul('"use client";\nimport x from "y";')).toBe(true);
    // Die Falle, die „0 Client-Pfade" fuer ein ausgeliefertes Modul meldete.
    expect(istClientModul('// erst ein Kommentar\n\n"use client";\n')).toBe(true);
    expect(istClientModul('/* Block */ "use client";\n')).toBe(true);
    // Die Gegenfalle: ein Kommentar, der ERKLAERT, warum die Datei nicht `use client` ist.
    expect(istClientModul('// Diese Datei ist NICHT "use client".\nexport const a = 1;\n')).toBe(false);
    expect(istClientModul('export const a = 1;\n"use client";\n')).toBe(false);
  });

  it("zaehlt `import type` nicht mit, `import { WERT, type T }` aber doch", () => {
    const f = resolve(SRC, "lib", "travel.ts");
    const nurTyp = importsOf(f, 'import type { Destination } from "./travel-data";');
    expect(nurTyp).toEqual([]);
    const gemischt = importsOf(f, 'import { CITIES, type Destination } from "./travel-data";');
    expect(gemischt.map(kurz)).toEqual(["travel-data.ts"]);
    const nurTypeBindungen = importsOf(f, 'import { type A, type B } from "./travel-data";');
    expect(nurTypeBindungen).toEqual([]);
  });
});

describe("(1) vorwaerts: TravelExplorer traegt keines der vier Module", () => {
  const entry = resolve(SRC, "components", "travel", "TravelExplorer.tsx");
  const wege = importBaum(entry);

  it("findet den Importbaum, den es pruefen soll", () => {
    expect(wege.size).toBeGreaterThan(20);
  });

  it("erreicht weder travel-data noch travel-blurbs noch travel-destinations", () => {
    const treffer: string[] = [];
    for (const [datei, weg] of wege) {
      if (VERBOTEN.some((re) => re.test(kurz(datei)))) {
        treffer.push(`${kurz(datei)} ueber ${weg.map(kurz).join(" -> ")}`);
      }
    }
    expect(treffer).toEqual([]);
  });

  it("erreicht keine Exonymtabelle (nur `place-i18n-client`)", () => {
    const treffer: string[] = [];
    for (const [datei, weg] of wege) {
      const modul = EXONYME.find((v) => kurz(datei) === `${v}.ts`);
      if (modul) treffer.push(`${modul} ueber ${weg.map(kurz).join(" -> ")}`);
    }
    expect(treffer).toEqual([]);
  });
});

describe("(2) rueckwaerts: kein Client-Modul erreicht ein Reise-Korpus", () => {
  const korpora = DATEIEN.filter((f) => VERBOTEN.some((re) => re.test(kurz(f))));

  it("findet die Korpusdateien, die es pruefen soll", () => {
    // 33 Sprachdateien + die griechische Einstreuung + travel-blurbs + travel-data
    // + travel-destinations + air-world-pool.
    expect(korpora.length).toBeGreaterThan(30);
  });

  it("der Rueckwaertslauf findet an einem GEGENPROBE-Modul sehr wohl Pfade", () => {
    // Ohne diese Gegenprobe wuerde ein kaputter Rueckwaertslauf (falsch aufgeloeste Pfade,
    // leeres RUECK) als lauter Nullen durchgehen und wie ein Erfolg aussehen.
    const probe = resolve(SRC, "lib", "place-i18n.ts");
    expect(clientPfade(probe).length).toBeGreaterThan(0);
  });

  for (const korpus of [resolve(SRC, "lib", "travel-data.ts"), resolve(SRC, "lib", "travel-blurbs.ts")]) {
    it(`${kurz(korpus)}: null Client-Pfade`, () => {
      expect(clientPfade(korpus)).toEqual([]);
    });
  }

  it("alle Korpusdateien zusammen: null Client-Pfade", () => {
    const treffer: string[] = [];
    for (const k of korpora) treffer.push(...clientPfade(k).map((p) => `${kurz(k)}: ${p}`));
    expect(treffer).toEqual([]);
  });
});
