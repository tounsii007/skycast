import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

// WAECHTER: ein `HoverTip` der Berg-Ansichten darf kein Etikett tragen, das nur den NAMEN
// einer Groesse nennt.
//
// `HoverTip` setzt `role="img"` auf die Kachel (components/ui/chart-tooltip.tsx). Damit ist ihr
// INHALT fuer einen Screenreader praesentationell: gelesen wird allein das `aria-label`, und
// alles, was in der Kachel steht, ist weg. Ein Etikett wie `ariaLabel={p("freezingLevel")}`
// liest sich deshalb als "Nullgradgrenze" — und dann nichts. Kein Wert, keine Einheit, keine
// zweite Zeile.
//
// Gefunden am 04.10.2026 an fuenf Stellen: die Nullgradgrenze und die Schneefallgrenze auf der
// Ortsseite, die Nullgradgrenze auf der Gipfelseite, die Sprossen der Hoehenleiter in beiden
// (Hoehe und Temperatur, aber nicht der Wind), und die Aktivitaetskacheln (Wert und Band, aber
// nicht Fenster und nicht Ursache — genau die beiden Zeilen, die diese Runde eingefuehrt hat).
//
// Die Regel ist bewusst eng: sie trifft nur `ariaLabel={<fn>("…")}` ohne jede Interpolation.
// Ein Etikett, das einen Wert einsetzt, kann sie nicht beurteilen, und die Diagramm-Etiketten
// (ScrubOverlay, HourlyBarStrip) tragen ihren Namen zu Recht — dort steht der Inhalt in einem
// `sr-only`-Satz daneben, worauf chart-speech.guard.test.ts achtet.

const FILES = [
  "src/components/seo/MountainPage.tsx",
  "src/components/seo/MountainWeather.tsx",
];

/** `ariaLabel={irgendeinAufruf("…")}` bzw. `{irgendeinAufruf("…", {…})}` — kein `${`. */
const BARE = /ariaLabel=\{[a-zA-Z_$][\w$]*\(\s*"[^"]*"\s*(?:,\s*\{[^{}]*\}\s*)?\)\}/g;

describe("Berg-Ansichten: kein HoverTip-Etikett ohne Wert", () => {
  it("traegt an keiner HoverTip-Kachel ein blosses Namensetikett", () => {
    const findings: string[] = [];
    let hoverTips = 0;
    for (const rel of FILES) {
      const src = readFileSync(new URL(`../../../${rel}`, import.meta.url), "utf8");
      expect(src.length, `${rel} leer`).toBeGreaterThan(2000);
      hoverTips += (src.match(/<HoverTip\b/g) ?? []).length;
      // Nur die Etiketten INNERHALB eines HoverTip-Aufrufs: ein `<ScrubOverlay ariaLabel={p(…)}>`
      // ist in Ordnung, weil dort ein sr-only-Satz daneben steht.
      for (const tip of src.matchAll(/<HoverTip\b[\s\S]{0,600}?>/g)) {
        for (const m of tip[0].matchAll(BARE)) {
          const line = src.slice(0, (tip.index ?? 0) + (m.index ?? 0)).split("\n").length;
          findings.push(`${rel}:${line} ${m[0]}`);
        }
      }
    }
    // Nicht leerlaufen: es MUSS HoverTips geben, sonst prueft der Test nichts.
    expect(hoverTips, "keine HoverTip-Kachel gefunden").toBeGreaterThanOrEqual(4);
    expect(findings, "HoverTip-Etikett ohne Wert").toEqual([]);
  });

  it("die Regel trifft, was sie treffen soll, und nicht mehr", () => {
    const hit = `<HoverTip className="block" ariaLabel={p("freezingLevel")} tip={{}}>`;
    const ok1 = `<HoverTip className="block" ariaLabel={\`\${p("freezingLevel")}: \${m(x)}\`} tip={{}}>`;
    const ok2 = `<HoverTip className="block" ariaLabel={[a, b].filter(Boolean).join(" ")} tip={{}}>`;
    expect([...hit.matchAll(BARE)]).toHaveLength(1);
    expect([...ok1.matchAll(BARE)]).toHaveLength(0);
    expect([...ok2.matchAll(BARE)]).toHaveLength(0);
  });
});
