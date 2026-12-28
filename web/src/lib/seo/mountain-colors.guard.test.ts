import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

// WAECHTER: keine festen Farbwerte in den Berg-Ansichten.
//
// Jeder wertetragende Text dieser Seiten faerbt sich nach seiner Groesse — Tagestief,
// Schneemenge, Bandwort, Ursache, Gipfeltemperatur der Nachbarn, Nullgradgrenze. Solange das
// feste Hex-Werte waren, ging es nur im DUNKLEN Thema auf. Gemessen am 04.10.2026 auf
// /mountains/matterhorn im hellen Thema:
//
//   "1,5 cm" (Schneemenge)            1,47:1
//   "20 cm" (Neuschnee-Chip)          1,88:1
//   "-7 Grad" (Tagestief)             2,10:1
//   "Excellent" (Bandwort)            2,29:1
//   "Poor" / "Good"                   2,45 / 2,71:1
//   "Nullgradgrenze 3430 m" (im SVG)  1,93:1
//
// Alle brauchen 4,5:1. Die Theme-Marken (--color-frost, --color-snow-*, ACCENTS) sind je Thema
// eigens gesetzt und in src/test/contrast-light.test.ts eingeratscht; dieser Waechter haelt
// fest, dass die Ansichten sie auch NEHMEN. Ein Verhaeltnis prueft er nicht — das tut die
// Ratsche; er prueft, dass keine Farbe an ihr vorbeigeht.

const FILES = [
  "src/components/seo/MountainPage.tsx",
  "src/components/seo/MountainWeather.tsx",
  "src/components/seo/MountainsHub.tsx",
  "src/components/seo/MountainRegionHub.tsx",
  "src/components/seo/MountainSuggestions.tsx",
  "src/lib/seo/mountain-bands.ts",
  "src/components/seo/SummitProfile.tsx",
];

/**
 * GRAFIKEN, die absichtlich fest sind — und warum.
 *
 * Der Querschnitt ist eine ZEICHNUNG: Fels, Schneeflaeche und die weissen Punkte sind in beiden
 * Themen dieselben, weil das Bild selbst keine dunkle Fassung hat. Sie tragen keinen Text.
 * `#dbe7ff` sind die Schneefall-Punkte auf dem Stundenband der Ortsseite, ebenfalls ohne Text.
 */
const ALLOWED = new Set(["#6b7280", "#4b5563", "#eaf2ff", "#fff", "#dbe7ff"]);

/**
 * Kommentare entfernen — mit Zusicherung, dass dabei kein CODE verschwindet.
 *
 * Nicht ueber die Laenge: `mountain-bands.ts` besteht zu zwei Dritteln aus Begruendung, eine
 * Schwelle von 50 % der Zeichen waere dort sofort rot. Gezaehlt wird stattdessen, was NUR im
 * Code vorkommt — bleiben `export` und die Pfeilfunktionen vollzaehlig, hat der Filter nichts
 * gefressen. (Einem Waechter hat ein Blockkommentar-Anfang im Fliesstext schon einmal 2.675
 * Zeichen weggenommen, ohne dass es auffiel.)
 *
 * NICHT das Semikolon: die erste Fassung zaehlte es, und ein deutscher Kommentar mit zwei
 * Semikolons darin machte den Waechter rot, obwohl kein Code fehlte. Ein Zeichen, das in Prosa
 * vorkommt, taugt nicht als Code-Marke — derselbe Fehler eine Ebene hoeher.
 */
function stripComments(src: string, file: string): string {
  const out = src.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:"'`])\/\/[^\n]*/g, "$1");
  const count = (t: string, re: RegExp) => (t.match(re) ?? []).length;
  expect(count(out, /\bexport\b/g), `${file}: Kommentarfilter hat export-Zeilen gefressen`).toBe(count(src, /\bexport\b/g));
  expect(count(out, /=>/g), `${file}: Kommentarfilter hat Pfeilfunktionen gefressen`).toBe(count(src, /=>/g));
  return out;
}

describe("Berg-Ansichten: Farben nur ueber Theme-Marken", () => {
  it("traegt keine festen Farbwerte ausser den benannten Grafiken", () => {
    let scanned = 0;
    const findings: string[] = [];
    for (const rel of FILES) {
      const src = readFileSync(new URL(`../../../${rel}`, import.meta.url), "utf8");
      expect(src.length, `${rel} leer`).toBeGreaterThan(200);
      scanned++;
      const code = stripComments(src, rel);
      for (const m of code.matchAll(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) {
        const hex = m[0].toLowerCase();
        if (ALLOWED.has(hex)) continue;
        const line = code.slice(0, m.index).split("\n").length;
        findings.push(`${rel}:${line} ${m[0]}`);
      }
    }
    expect(scanned).toBe(FILES.length);
    expect(findings, "feste Farbwerte gefunden").toEqual([]);
  });

  it("die Pruefung ist nicht blind: ein eingeschmuggelter Wert faellt auf", () => {
    const fake = 'const x = { color: "#ff00aa" };';
    const hits = [...stripComments(fake + " ".repeat(400), "probe").matchAll(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)];
    expect(hits).toHaveLength(1);
    expect(ALLOWED.has(hits[0][0].toLowerCase())).toBe(false);
  });
});
