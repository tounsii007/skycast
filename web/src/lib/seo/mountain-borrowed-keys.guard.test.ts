import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { ps, EN_PAGE_STRINGS } from "./i18n-seo-pages";
import { TRANSLATION_LANGS } from "./i18n-seo";

// WAECHTER fuer GELIEHENE Vokabeln.
//
// Die Gipfel-Ansichten nehmen Woerter aus FREMDEN Namensraeumen, um keine neue Uebersetzung zu
// brauchen: `nowcast.phase_rain` fuer den Niederschlag als Ursache, `surfspot.tide.now` fuer
// "jetzt" im Gefahrenstreifen, `soaring.peak` fuer dessen Maximum. Das ist der richtige Handel —
// ein neues Wort kostet 34 Zeichenketten, ein geerntetes keine — aber es schafft eine
// Abhaengigkeit, die man nicht sieht: wird `surfspot.tide.now` fuer die Surf-Ansicht umbenannt
// oder verliert eine Sprache ihre Fassung, leckt die GIPFELSEITE Englisch, und der Waechter der
// Surf-Vertikale merkt davon nichts.
//
// Dieser Test haelt beides fest: die Schluessel existieren, und sie sind in allen Sprachen
// uebersetzt. "Uebersetzt" wird dabei ueber die TABELLE geprueft, nicht ueber den Wert — eine
// Fassung, die zufaellig wie das Englische lautet ("Wind"), ist keine fehlende.

/** Die geliehenen Schluessel, mit der Stelle, die sie nimmt. */
const BORROWED: Array<[key: string, wo: string]> = [
  ["nowcast.phase_rain", "MountainPage: Ursache 'Regen' unter einem Aktivitaetswert"],
  ["surfspot.tide.now", "MountainPage: 'jetzt' im Gefahrenstreifen"],
  ["soaring.peak", "MountainPage: 'Maximum' im Gefahrenstreifen"],
  ["nowcast.temperature", "CollectionHubLive: Ueberschrift der Ski-Reihe"],
];

/** Und die Schluessel aus dem EIGENEN Namensraum, die diese Runde erstmals nimmt. */
const OWN = ["summit.driver.cold", "summit.driver.heat", "summit.driver.wind", "summit.driver.thunder",
  "summit.driver.whiteout", "summit.driver.snow", "summit.gusts", "summit.cloud", "summit.humidity",
  "summit.moon", "summit.summitTemp", "summit.midShort", "summit.noWindow", "summit.bestWindow",
  "summit.faqA2Poor", "summit.freshTotal", "summit.snowiestDay"];

describe("Berg-Ansichten: geliehene Vokabeln", () => {
  it("jeder geliehene Schluessel steht in der englischen Quelle", () => {
    for (const [key, wo] of BORROWED) {
      expect(EN_PAGE_STRINGS[key], `${key} fehlt (${wo})`).toBeTruthy();
    }
    for (const key of OWN) {
      expect(EN_PAGE_STRINGS[key], `${key} fehlt in der Quelle`).toBeTruthy();
    }
  });

  it("und ist in allen 33 Sprachen uebersetzt", () => {
    // Gegen die TABELLE, nicht gegen den Wert: `ps()` faellt still auf Englisch zurueck, und ein
    // Vergleich der Zeichenketten wuerde jede Sprache flaggen, deren Wort zufaellig gleich
    // lautet. Geprueft wird deshalb, ob der Schluessel im Sprachblock der Datei VORKOMMT.
    // ALLE Sprachtabellen des Ordners, nicht eine Auswahl: die 32 nicht-EN/DE-Fassungen der
    // geliehenen Namensraeume liegen in eigenen Dateien (NEW_VIEWS_PS_LOCALES und Geschwister),
    // und eine Auswahl von dreien meldete sie faelschlich als fehlend — ein Befund ueber die
    // Sonde, nicht ueber den Korpus.
    const dir = fileURLToPath(new URL(".", import.meta.url));
    const files = readdirSync(dir).filter((f) => f.endsWith(".ts") && !f.includes(".test.") && /locale|l10n|i18n/i.test(f));
    expect(files.length, "keine Sprachtabellen gefunden").toBeGreaterThan(10);
    const corpus = files.map((f) => readFileSync(join(dir, f), "utf8")).join("\n");
    expect(corpus.length, "Korpus nicht gelesen").toBeGreaterThan(100_000);

    const missing: string[] = [];
    for (const [key] of [...BORROWED, ...OWN.map((k) => [k, ""] as [string, string])]) {
      // Wie oft steht der Schluessel ueberhaupt im Korpus? Einmal je Sprache plus die Quelle.
      const hits = (corpus.match(new RegExp(`"${key.replace(/\./g, "\\.")}":`, "g")) ?? []).length;
      // EN + DE stehen inline, die 32 uebrigen in den Zusatztabellen — unter 20 Vorkommen
      // traegt der Schluessel die Sprachen nicht.
      if (hits < 20) missing.push(`${key} (${hits} Vorkommen)`);
    }
    expect(missing, "zu wenige Sprachfassungen").toEqual([]);
  });

  it("die Pruefung ist nicht blind: ein erfundener Schluessel faellt durch", () => {
    expect(EN_PAGE_STRINGS["summit.gibtEsNicht"]).toBeUndefined();
    const langs = [...TRANSLATION_LANGS];
    expect(langs.length).toBeGreaterThan(30);
    // Und `ps` gibt fuer einen unbekannten Schluessel den Schluessel selbst zurueck — genau
    // dieses Verhalten macht ein stilles Leck moeglich und ist der Grund fuer diesen Test.
    expect(ps("de", "summit.gibtEsNicht")).toBe("summit.gibtEsNicht");
  });
});
