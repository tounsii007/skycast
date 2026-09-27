import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join, sep } from "node:path";

/**
 * ── DIE ZWEITE HÄLFTE VON `no-store` ───────────────────────────────────────────────────────
 *
 * `render-path-caching.test.ts` nebenan verhindert, dass ein `cache: "no-store"` im Renderpfad
 * die ganze Route dynamisch macht. Es gibt einen leiseren Weg, dieselbe Route zu verteuern:
 * ein `next: { revalidate: n }` mit einem KLEINEREN n als dem der Route. Wörtlich aus der Doku
 * dieser Next-Version (`01-app/02-guides/caching-without-cache-components.md`):
 *
 *   "Individual `fetch` requests can set a lower `revalidate` than the route's default
 *    `revalidate` to increase the revalidation frequency of the entire route."
 *
 * Am 27.09.2026 gemessen: `/de/weather/germany/frankfurt-am-main` deklariert
 * `revalidate = 1800` und lieferte `Cache-Control: s-maxage=300`. Ursache war ein einziger
 * Abruf — das Ortsbild (`lib/api/hero-images.ts`) mit `revalidate: 300`, im Kommentar daneben
 * ausdrücklich als "folgenlos" bezeichnet. Folge war die sechsfache Renderhäufigkeit für
 * ~232.000 Ortsseiten, bei 2,4–2,9 s je kaltem Render.
 *
 * Der Test prüft die Werte, die im Renderpfad gesetzt werden, gegen die Untergrenze der
 * Seiten, die sie benutzen. Er ist bewusst eine kurze, benannte Liste statt einer Ableitung
 * aus dem Importgraphen: eine Liste, die man beim Hinzufügen pflegen muss, ist ehrlicher als
 * eine Heuristik, die still danebenliegt.
 */
const SRC = resolve(process.cwd(), "src");

/** Der `revalidate`-Wert der Seiten, um die es geht. Ändert er sich, muss das hier auffallen. */
const ORTSSEITE_REVALIDATE = 1800;

import { stripComments } from "./strip-comments";

function files(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) files(p, out);
    else if (/\.(ts|tsx)$/.test(e) && !/\.test\.(ts|tsx)$/.test(e)) out.push(p);
  }
  return out;
}

describe("die Ortsseite deklariert, was sie meint", () => {
  it("beide Ortsseiten-Routen stehen auf demselben revalidate", () => {
    for (const p of [
      join(SRC, "app", "(intl)", "[lang]", "weather", "[...slug]", "page.tsx"),
      join(SRC, "app", "(en)", "weather", "[...slug]", "page.tsx"),
    ]) {
      const code = readFileSync(p, "utf8");
      const m = /export const revalidate = (\d+)/.exec(code);
      expect(m, `kein revalidate in ${p}`).not.toBeNull();
      expect(Number(m![1]), p).toBe(ORTSSEITE_REVALIDATE);
    }
  });
});

describe("kein Abruf im Renderpfad unterbietet die Route", () => {
  it("das Ortsbild zieht die Seite nicht mehr herunter", () => {
    // Der konkrete Fall. `resolveLocationHero` steht mitten im Render der Ortsseite.
    const code = stripComments(readFileSync(join(SRC, "lib", "api", "hero-images.ts"), "utf8"));
    const m = /READ_REVALIDATE_S = (\d+)/.exec(code);
    expect(m, "READ_REVALIDATE_S nicht gefunden").not.toBeNull();
    expect(
      Number(m![1]),
      "ein kleinerer Wert als der der Route erhoeht die Renderhaeufigkeit der GANZEN Ortsseite",
    ).toBeGreaterThanOrEqual(ORTSSEITE_REVALIDATE);
  });

  it("die kurzen Werte, die es noch gibt, liegen ALLE auf Wiederholungspfaden", () => {
    // Diese beiden sind bewusst kurz: sie gelten fuer die Wiederholung NACH einem Fehler, und
    // eine Fehlantwort soll sich nicht festsetzen (ein gecachter 429 hielt einmal jede Sitemap
    // zehn Stunden auf HTTP 500). Sie ziehen die Route im Fehlerfall trotzdem herunter — das
    // ist ein bekannter Zielkonflikt und steht hier, damit er nicht in Vergessenheit geraet.
    const kurz: Array<[string, string]> = [
      [join("lib", "api", "places.ts"), "RETRY_REVALIDATE_S"],
      [join("lib", "forecast-server.ts"), "GEOCODE_RETRY_REVALIDATE_S"],
    ];
    for (const [datei, name] of kurz) {
      const code = stripComments(readFileSync(join(SRC, datei), "utf8"));
      const m = new RegExp(`${name} = (\\d+)`).exec(code);
      expect(m, `${name} nicht gefunden in ${datei}`).not.toBeNull();
      expect(Number(m![1])).toBeLessThan(ORTSSEITE_REVALIDATE);
      // Die Eigenschaft, die sie zu Wiederholungspfaden macht: der Name sagt es, und der Wert
      // wird nur im zweiten Versuch benutzt.
      expect(name).toMatch(/RETRY/);
    }
  });

  /**
   * EIN BEKANNTER, NICHT BEHOBENER FALL — bewusst als Zahl festgehalten statt weggefiltert.
   *
   * `lib/warnings/sources/backend.ts` holt amtliche Unwetterwarnungen mit 900 s. Der Abruf
   * liegt ueber `getWarningsCached` im Renderpfad von `/flood-risk/<ort>`, und die Seite
   * deklariert `revalidate = 21600`. Gemessen am 27.09.2026 liefert sie
   * `Cache-Control: s-maxage=900` — sie rendert also VIERUNDZWANZIGMAL haeufiger neu als
   * beabsichtigt. (Der Crawler-Befund vom 22.–26.09. nennt genau /flood-risk und /climate als
   * die beiden Adressen mit dem laengsten Latenz-Schwanz.)
   *
   * Hier steht eine echte Abwaegung, keine Nachlaessigkeit: eine Unwetterwarnung soll aktuell
   * sein. Der Ausweg waere, sie wie die Uebersicht ueber `/api/warnings` client-seitig zu
   * holen, statt sie in die ISR zu ziehen — das ist ein Umbau an RiverFlood.tsx und eine
   * Entscheidung ueber Warnaktualitaet, die nicht nebenbei getroffen wird.
   *
   * Steht der Eintrag eines Tages nicht mehr hier, ist er entweder behoben oder jemand hat
   * ihn weggeraeumt, ohne die Seite zu reparieren. Beides faellt so auf.
   */
  // Mit "/" geschrieben und beim Vergleich normalisiert: ein hartkodierter
  // Windows-Pfad waere in CI auf Linux rot.
  const BEKANNT = ["lib/warnings/sources/backend.ts: revalidate: 900 (= 900s)"];

  it("kein neuer Abruf im lib-Renderpfad setzt einen Zahlenwert unter der Route", () => {
    // Faengt die naechste Stelle, die jemand ohne Kenntnis der Regel hinschreibt. Nur
    // LITERALE (`revalidate: 300`) — benannte Konstanten sind oben einzeln gefuehrt.
    const treffer: string[] = [];
    for (const f of files(join(SRC, "lib"))) {
      if (f.includes(`${sep}app${sep}api${sep}`)) continue;
      const code = stripComments(readFileSync(f, "utf8"));
      // Bis zum schliessenden `}` lesen, NICHT nur die erste Zahl: `revalidate: 7 * 24 * 3600`
      // sind sieben Tage, und eine Regex auf `(\d+)` liest daraus eine 7. Genau diesen
      // Fehlalarm hat der Waechter bei seinem ersten Lauf ueber event-weather-server.ts und
      // oktoberfest-server.ts produziert.
      for (const m of code.matchAll(/revalidate:\s*([0-9_\s*+]+?)\s*[,}]/g)) {
        const ausdruck = m[1].trim();
        if (!/^[0-9_\s*+]+$/.test(ausdruck)) continue; // benannte Konstante — oben einzeln gefuehrt
        const wert = ausdruck
          .split("+")
          .reduce((s, teil) => s + teil.split("*").reduce((p, z) => p * Number(z.replace(/_/g, "")), 1), 0);
        if (Number.isFinite(wert) && wert < ORTSSEITE_REVALIDATE) {
          treffer.push(`${f.slice(SRC.length + 1).split(sep).join("/")}: revalidate: ${ausdruck} (= ${wert}s)`);
        }
      }
    }
    expect(
      treffer,
      "ein kleinerer revalidate im Renderpfad erhoeht die Renderhaeufigkeit der ganzen Route",
    ).toEqual(BEKANNT);
  });

  it("der Scan laeuft wirklich ueber Dateien (sonst besteht er leer)", () => {
    expect(files(join(SRC, "lib")).length).toBeGreaterThan(100);
  });
});
