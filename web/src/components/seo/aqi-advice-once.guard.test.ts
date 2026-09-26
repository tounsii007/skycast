/**
 * ── Der AQI-Beratungssatz darf auf der Seite genau EINMAL sichtbar sein ────────────────────
 *
 * Die Luftqualitaetsseite hatte denselben Satz zweimal untereinander: einmal als Ende des
 * Hero-summary und einmal als Zeile der Indexkarte wenige Pixel darunter. Dazu stand auf der
 * Karte `band.label` direkt darueber — und `advice` beginnt in JEDER der 34 Sprachen mit
 * demselben Urteil, das dieses Etikett schon nennt. Im Chinesischen ohne Wortabstand las sich
 * das ueber den Zeilenumbruch als ein Block.
 *
 * Warum eine QUELLEN-Probe und kein Render: die Ansicht ist eine Server-Komponente, die den
 * Ortsspeicher und Live-Luftdaten braucht. Lokal antwortet jede ortsgebundene Seite
 * „location not found", ein Render-Test wuerde also nur die Umgebung messen. Die Doppelung ist
 * dagegen im Quelltext eindeutig: `advice` darf als JSX-Textknoten nicht vorkommen.
 *
 * Die drei erlaubten Verwendungen bleiben ausdruecklich erlaubt:
 *   1. die Zuweisung selbst  (`const advice = ps(lang, …)`)
 *   2. das Hero-summary      (Template-Literal)
 *   3. die FAQ-Antwort       (`a: advice`) — sie geht ins FAQPage-JSON-LD, wo Google ein
 *                             Q/A-Paar ALLEIN ausspielen kann und das Urteil enthalten muss.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const FILE = join(process.cwd(), "src", "components", "seo", "AirQuality.tsx");

/** Kommentare raus, damit die Begruendung im Code nicht als Treffer zaehlt. */
function stripComments(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .map((l) => l.replace(/^\s*\/\/.*$/, ""))
    .join("\n");
}

describe("AQI: der Beratungssatz steht nur einmal", () => {
  const code = stripComments(readFileSync(FILE, "utf8"));

  it("`advice` wird nicht als JSX-Textknoten gerendert", () => {
    // `>{advice}<` bzw. `{advice}` als alleiniger Inhalt eines Elements — genau die Form,
    // die auf der Indexkarte stand.
    const jsxText = code.match(/>\s*\{\s*advice\s*\}\s*</g) ?? [];
    expect(
      jsxText,
      "advice steht wieder als eigene Zeile im Markup — der Hero traegt den Satz schon"
    ).toEqual([]);
  });

  it("die drei erlaubten Verwendungen sind noch da", () => {
    // Waere eine davon weg, wuerde die Probe oben still gruen bleiben, obwohl die Seite
    // ihre Beratung verloren hat (oder das JSON-LD sein Urteil).
    expect(code, "die Zuweisung von advice fehlt").toMatch(/const\s+advice\s*=\s*ps\(/);
    expect(code, "advice fehlt im Hero-summary").toMatch(/const\s+summary\s*=\s*`[^`]*\$\{advice\}/);
    expect(code, "advice fehlt als FAQ-Antwort (aqi.faqQ2)").toMatch(/aqi\.faqQ2[\s\S]{0,80}a:\s*advice/);
  });

  it("das Bandetikett bleibt auf der Karte — es ist dort der Befund", () => {
    expect(code, "band.label fehlt im Markup").toMatch(/\{\s*band\.label\s*\}/);
  });
});
