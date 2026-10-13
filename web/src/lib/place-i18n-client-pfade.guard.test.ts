import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join } from "node:path";

/**
 * ── RATSCHE: welche Client-Komponenten die Exonymtabellen noch erreichen ───────────────────────
 *
 * `shell-client-bundle.guard.test.ts` prueft die VIER Rahmen-Dateien und haelt dort fest, was
 * v1.41.32 erreicht hat. Dieser Waechter prueft den GANZEN Baum — und zwar aus einem gemessenen
 * Grund:
 *
 *   TURBOPACK RECHNET NICHT ANTEILIG. Nach der Shell-Migration war `rootMainFiles` sauber, und das
 *   Tabellen-Chunk stand TROTZDEM als `<script async>` im HTML von /about, weil noch andere
 *   Client-Komponenten das Modul importieren. Solange EINE bleibt, bleibt die ganze Chunk-Gruppe
 *   referenziert und es faellt **kein einziges Byte**. Die 396 KB brotli sind also erst weg, wenn
 *   die Liste unten LEER ist.
 *
 * Darum ist dieser Test eine Ratsche und kein Verbot: die 27 bekannten Pfade stehen namentlich
 * drin, ein NEUER faellt durch, und die Liste darf nur schrumpfen.
 *
 * ── UND WARUM DIE 27 NICHT EINFACH AUF `place-i18n-client` UMGEHAENGT WERDEN KOENNEN ──────────
 *
 * Das ist versucht und gemessen verworfen worden (12.10.2026). Der Import-Tausch ist mechanisch —
 * 27 Zeilen, der Tabellenpfad wird sofort gruen — aber er waere eine SEO-Regression:
 *
 *   `place-i18n-client.localizedCity` liest eine Scheibe, die der Client erst NACH dem Mounten
 *   holt (`PlaceNamesLoader`). Auf dem Server ist sie leer, und der Rueckfall ist der LATEINISCHE
 *   Name. Fuer die Shell ist das folgenlos — ihr Kopf begruendet das ausdruecklich: sie rendert
 *   serverseitig gar keinen echten Ortsnamen, weil `location-context` mit `resolved: false`
 *   startet. Fuer diese 27 gilt das NICHT: sie rendern Ortslisten, die im SSR-HTML stehen.
 *   Gemessen an /ja/weather-cities: 657 Stadt-Anker, davon 237 von 400 geprueften mit
 *   japanischem Verweistext („ロンドンの天気"). Die wuerden zu „London" zurueckfallen.
 *
 * Der richtige Weg fuer diese Gruppe ist deshalb nicht die Scheibe, sondern **serverseitig
 * aufgeloeste Namen als Prop** — oder eine serverseitig in das HTML geseedete Scheibe. Welche
 * der 27 ueberhaupt Namen ins SSR-HTML schreiben, ist JE KOMPONENTE zu messen und nicht zu
 * raten: die rein zustandsgetriebenen (Nachbarorte, Hero, Karte) duerfen die Scheibe nehmen, die
 * listenrendernden nicht.
 *
 * ── ZWEITER TEIL: wer die Scheibe liest, haengt sich auch an sie ───────────────────────────────
 *
 * `localizedCity`/`localizedRegion` aus `place-i18n-client` lesen einen Store, der erst gefuellt
 * ist, wenn die Scheibe eintrifft. Eine Komponente, die sich nicht ueber `usePlaceNames()` daran
 * haengt, zeichnet den Namen des ERSTEN Renders fuer immer — also den lateinischen. Nichts wird
 * rot, nichts wirft, der Name ist nur falsch.
 *
 * GRENZE, ausdruecklich: dieser Teil prueft je DATEI, nicht je Komponente. Eine Datei mit mehreren
 * Komponenten, von denen nur eine den Haken ruft, kommt durch. Eine Komponentengrenze aus einer
 * Regex zu raten hat beim Schreiben hier Konstanten wie `CAT_KEY` und `VERDICT_KEY` fuer
 * Komponenten gehalten — wer so eine Datei anfasst, prueft es selbst.
 */
const SRC = resolve(__dirname, "..");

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

/**
 * Die Client-Komponenten, die eine Tabelle NOCH erreichen. Stand 13.10.2026 (nach v1.41.36:
 * `TravelExplorer` ist migriert und hier gestrichen — genau diese Pflege erzwingt der zweite Test).
 * Diese Liste darf nur SCHRUMPFEN — jeder neue Eintrag ist ein Rueckschritt, und solange sie
 * nicht leer ist, faellt wegen der Chunk-Gruppierung kein Byte.
 */
const NOCH_OFFEN = [
  "components/dashboard/CitySurroundings.tsx",
  "components/dashboard/CurrentHero.tsx",
  "components/dashboard/NearbyCities.tsx",
  "components/dashboard/TravelCard.tsx",
  "components/dashboard/WorldMetros.tsx",
  "components/home/OverviewRadar.tsx",
  "components/map/WeatherMap.tsx",
  "components/outlook/CountryMap.tsx",
  "components/seo/BeachHubView.tsx",
  "components/seo/BeachRegionHub.tsx",
  "components/seo/BestTimeHubView.tsx",
  "components/seo/BestTimeRegionHub.tsx",
  "components/seo/CitiesDirectory.tsx",
  "components/seo/CityPicker.tsx",
  "components/seo/CompareHubView.tsx",
  "components/seo/CompareView.tsx",
  "components/seo/CountryCities.tsx",
  "components/seo/EventView.tsx",
  "components/seo/EventsHubView.tsx",
  "components/seo/LocalCityCta.tsx",
  "components/seo/OktoberfestView.tsx",
  "components/seo/RegionCities.tsx",
  "components/seo/SeoWorldStrip.tsx",
  "components/seo/SkiHubView.tsx",
  "components/seo/SkiRegionHub.tsx",
  "components/seo/WorldAirStrip.tsx",
];

/** Die Direktive muss die ERSTE Anweisung sein — davor nur Leerraum und Kommentare.
 *
 *  Beide Nachlaessigkeiten sind hier schon passiert und lieferten je ein Ergebnis, das wie ein
 *  Sachbefund aussah: `startsWith` uebersieht jede Datei, die die Direktive hinter einen
 *  Lizenzkommentar setzt; „irgendwo in den ersten 600 Zeichen" meldet umgekehrt Serverhaelften
 *  als Client, deren KOMMENTARKOPF die Zeichenkette enthaelt — eine davon erklaert dort gerade,
 *  warum sie NICHT `"use client"` ist. */
const USE_CLIENT = /^(?:\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)*["']use client["']/;

function alleQuellen(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) alleQuellen(p, out);
    else if (/\.tsx?$/.test(e) && !/\.test\.tsx?$/.test(e) && !/\.guard\.tsx?$/.test(e)) out.push(p);
  }
  return out;
}

/** Jeder aufgeloeste Importpfad einer Datei. `import type` zaehlt NICHT — TypeScript loescht ihn
 *  beim Bauen, es landet kein Byte im Buendel. Genau diese Unterscheidung war der Unterschied
 *  zwischen „19 Pfade am Rahmen jeder Seite" und „4 Pfade auf drei Ansichten" (Plan, B13). */
function importsOf(file: string): string[] {
  const src = readFileSync(file, "utf8");
  const dir = resolve(file, "..");
  const out: string[] = [];
  for (const m of src.matchAll(/^(?:import|export)\s+([^"']*)from\s+"([^"]+)"/gm)) {
    if (/^\s*type\s/.test(m[1])) continue;
    const spec = m[2];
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

function erreichtTabelle(entry: string): boolean {
  const gesehen = new Set<string>();
  const queue = [entry];
  while (queue.length) {
    const f = queue.pop()!;
    if (gesehen.has(f)) continue;
    gesehen.add(f);
    if (VERBOTEN.some((v) => f.endsWith(`${v}.ts`))) return true;
    for (const next of importsOf(f)) queue.push(next);
  }
  return false;
}

const QUELLEN = alleQuellen(SRC);
const CLIENT = QUELLEN.filter((f) => USE_CLIENT.test(readFileSync(f, "utf8")));
const kurz = (p: string) => p.slice(SRC.length + 1).replace(/\\/g, "/");

describe("die Erhebung selbst", () => {
  // Ein stiller Nuller sieht wie ein Erfolg aus. Beide Schranken sind grosszuegig; sie halten nur
  // fest, dass ueberhaupt etwas gefunden wurde.
  it("findet Quelldateien", () => {
    expect(QUELLEN.length).toBeGreaterThan(500);
  });
  it('findet "use client"-Dateien', () => {
    expect(CLIENT.length).toBeGreaterThan(100);
  });
});

describe("Ratsche: die Exonymtabellen im Client-Baum", () => {
  const treffer = CLIENT.filter(erreichtTabelle).map(kurz).sort();

  it("keine NEUE Client-Komponente erreicht eine Tabelle", () => {
    expect(treffer.filter((f) => !NOCH_OFFEN.includes(f))).toEqual([]);
  });

  it("die Ausnahmeliste enthaelt keine erledigten Eintraege mehr", () => {
    // Zwingt dazu, die Liste beim Migrieren zu pflegen — eine Ausnahme, die niemand mehr braucht,
    // verdeckt sonst den naechsten Rueckschritt.
    expect(NOCH_OFFEN.filter((f) => !treffer.includes(f))).toEqual([]);
  });
});

describe("wer die Scheibe liest, haengt sich auch an sie", () => {
  it("jede Datei mit localizedCity/localizedRegion ruft usePlaceNames()", () => {
    const ohneHaken: string[] = [];
    for (const f of QUELLEN) {
      const src = readFileSync(f, "utf8");
      if (!/from "@\/lib\/place-i18n-client"/.test(src)) continue;
      if (!/\blocalizedCity\s*\(/.test(src) && !/\blocalizedRegion\s*\(/.test(src)) continue;
      if (!/\busePlaceNames\s*\(/.test(src)) ohneHaken.push(kurz(f));
    }
    expect(ohneHaken).toEqual([]);
  });
});
