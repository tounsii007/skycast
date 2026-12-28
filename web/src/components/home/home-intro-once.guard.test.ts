// DER EINLEITUNGSSATZ DER STARTSEITE STEHT GENAU EINMAL — der Waechter dazu.
//
// Gemessen am 13.10.2026 am ausgelieferten HTML von `/` und `/de`: `home.intro` kam in ECHTEN
// Absaetzen zweimal vor — unsichtbar in der `sr-only`-Kopfzeile von HomeBody und sichtbar in
// HomeExplore, wortgleich. Von den 16 Vorkommen einer rohen Zaehlung sind 11 die RSC-Nutzlast in
// `<script>` und 3 die `<meta>`-Beschreibungen; nur die zwei Absaetze zaehlen.
//
// Ein wortgleicher Satz zweimal auf derselben Seite ist genau das Muster, das der
// AdSense-Bescheid vom 02.10.2026 „minderwertige Inhalte" nennt — und die Startseite ist die
// sichtbarste Seite der Domain. Die Kopie in HomeBody ist entfernt.
//
// Der Test zaehlt die ZEICHENSTELLEN, nicht das gezeichnete HTML: die Startseite ist ein
// Klient-Brett hinter DashboardGate und laesst sich hier nicht als Ganzes zeichnen. Die
// Gegenprobe am echten Dokument ist eine Zeile:
//   curl -s https://weathervio.com/ | grep -coE '<p[^>]*>[^<]{0,120}over a million places'
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const SRC = resolve(process.cwd(), "src");

/** Alle .ts/.tsx unter src, ohne Tests — die duerfen den Schluessel nennen. */
function quellen(dir: string, raus: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) quellen(p, raus);
    else if (/\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name)) raus.push(p);
  }
  return raus;
}

describe("home.intro wird genau einmal gezeichnet", () => {
  it("nur HomeExplore zeichnet ihn", () => {
    const zeichner: string[] = [];
    for (const f of quellen(SRC)) {
      const src = readFileSync(f, "utf8");
      // Die Sprachtabellen DEFINIEREN den Schluessel, sie zeichnen ihn nicht.
      if (/home-locales\.ts$|i18n-seo-pages\.ts$/.test(f)) continue;
      // Gezeichnet heisst: durch die Uebersetzungsfunktion gelesen.
      for (const m of src.matchAll(/\bps\(\s*[A-Za-z0-9_.]+\s*,\s*"home\.intro"\s*\)/g)) {
        void m;
        zeichner.push(f.slice(SRC.length + 1).replace(/\\/g, "/"));
      }
    }
    // Faellt, sobald eine zweite Stelle denselben Satz noch einmal setzt.
    expect(zeichner).toEqual(["components/seo/HomeExplore.tsx"]);
  });

  it("die sr-only-Kopfzeile von HomeBody traegt nur die H1", () => {
    const src = readFileSync(join(SRC, "components/home/HomeBody.tsx"), "utf8");
    const kopf = src.match(/<header className="sr-only">([\s\S]*?)<\/header>/);
    expect(kopf, "die sr-only-Kopfzeile ist weg oder anders geschrieben").not.toBeNull();
    const inhalt = kopf![1];
    expect(inhalt, "die H1 fehlt — sie ist die einzige der Uebersicht").toContain('"home.h1"');
    expect(inhalt, "der Einleitungssatz ist zurueck in der sr-only-Kopfzeile").not.toContain("home.intro");
  });
});
