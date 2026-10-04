import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * ── Wenn eine Kachel ihren Namen sagt und ihren Wert verschweigt ───────────────────────────────
 *
 * `HoverTip` setzt `role="img"` auf die Kachel (components/ui/chart-tooltip.tsx). Damit ist deren
 * INHALT laut ARIA praesentationell: ein Screenreader liest allein das `aria-label`, und alles,
 * was in der Kachel steht — die Zahl, die Einheit, die zweite Zeile — ist weg. Ein Etikett wie
 * `ariaLabel={p("freezingLevel")}` liest sich deshalb als "Nullgradgrenze" und dann nichts.
 *
 * Gefunden am 04.10.2026 zuerst an den beiden Berg-Ansichten (fuenf Stellen, v1.36.83/84), dort
 * mit einem FILES-Rost gesichert. Die app-weite Zaehlung danach ergab 30 blosse Etiketten an 13
 * Dateien — darunter zwei Faelle, die der damalige Rost per Bauart nicht sehen konnte:
 *   * `ariaLabel={uvUi(lang, "tomorrow")}` — der Schluessel ist das ZWEITE Argument, also traf
 *     die alte Regel `fn("…")` nicht.
 *   * `ariaLabel={label}` im `tile`-Helfer der Feuer-Ansicht — ein Bezeichner, kein Aufruf. Eine
 *     Stelle, fuenf Kacheln.
 * Deshalb steht hier jetzt keine Dateiliste mehr: der Rost laeuft ueber JEDE `.tsx` unter `src`
 * und beurteilt die FORM des Ausdrucks, nicht die Form des Aufrufs. Eine neue Ansicht ist damit
 * vom ersten Tag an mitgeprueft, ohne dass jemand sie eintragen muss.
 *
 * Die Regel: ein `HoverTip`-Etikett muss einen WERT einsetzen — also interpolieren (`${…}`),
 * verketten (`+`) oder Teile zusammenfuegen (`.join(`). Ein Ausdruck ohne all das kann nur einen
 * feststehenden Namen liefern.
 *
 * Was dieser Rost bewusst NICHT prueft: die Etiketten der DIAGRAMME (ScrubOverlay, Sparkline,
 * BarSeries, HeatStrip, DayRangeChart, WarmingStripes). Die tragen ihren blossen Namen zu Recht —
 * dort steht der Inhalt in einem `sr-only`-Satz oder einer `sr-only`-Tabelle daneben, worauf
 * chart-speech.guard.test.ts achtet. Ebenso nicht geprueft: `Segmented` (`role="tablist"`),
 * `Breadcrumb` (`<nav>`) und die Ranglisten (`<ol aria-label>`) — eine Liste ist nicht
 * praesentationell, ihre Eintraege werden weiter gelesen. Ein Gruppenname ist dort die richtige
 * Auskunft, kein Mangel.
 */

/** Zwei Etiketten sind Bezeichner OHNE Interpolation und trotzdem in Ordnung, weil der Wert
 *  schon in der Variablen steckt. Sie stehen hier namentlich, damit die Regel streng bleiben
 *  kann, statt "Bezeichner" pauschal durchzulassen — das waere das Loch, durch das
 *  `ariaLabel={label}` der Feuer-Ansicht wieder hereinkaeme. */
const TRAEGT_SCHON_EINEN_WERT: Array<{ file: string; expr: string; why: string }> = [
  {
    file: "src/components/seo/ClimateRiskProfile.tsx",
    expr: "agreeText",
    why: '`${agreeNoun}${labelSep(lang)}${agreeN}/${nModels}` — Nomen UND Zaehlung, und die Kachel zeigt nur "3/5"',
  },
  {
    file: "src/components/seo/climate/ChangeUI.tsx",
    expr: "consensus",
    why: 'fmt(d.ui.agreeTitle, { n, total }) — "3 von 5 Modellen", die Kachel zeigt die Prozentform',
  },
  {
    file: "src/components/seo/MonthClimateChart.tsx",
    expr: "aria",
    why: 'Unmittelbar darueber aus vier Teilen zusammengesetzt — Monatsname, Bandwort, "Avg high 17°, Avg low 4°" und das Fensterwort — und mit " · " verbunden. Die Saeule selbst zeigt nur den Hoechstwert, das Etikett traegt also mehr als sie.',
  },
];

function tsxFiles(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name).replaceAll("\\", "/");
    if (e.isDirectory()) out.push(...tsxFiles(p));
    else if (e.name.endsWith(".tsx")) out.push(p);
  }
  return out;
}

/** Vom `<` einer Oeffnung bis zu dem `>`, das sie schliesst. Klammertiefe und Attribut-Strings
 *  werden beachtet, damit ein `=>` in einem Ausdruck oder ein `>` in einem String die Oeffnung
 *  nicht vorzeitig beendet. */
export function openingTag(src: string, start: number): string {
  let depth = 0;
  for (let i = start; i < src.length && i < start + 4000; i++) {
    const c = src[i];
    if (c === '"' || c === "'") {
      const end = src.indexOf(c, i + 1);
      if (end < 0) break;
      i = end;
    } else if (c === "{") depth++;
    else if (c === "}") depth--;
    else if (c === ">" && depth === 0) return src.slice(start, i + 1);
  }
  return src.slice(start, start + 4000);
}

/** Der Ausdruck hinter `ariaLabel=` — der Inhalt der geschweiften Klammern, oder null. */
export function ariaExpr(tag: string): string | null {
  const k = tag.indexOf("ariaLabel=");
  if (k < 0) return null;
  const rest = tag.slice(k + "ariaLabel=".length);
  if (rest[0] !== "{") return rest.split(/[\s>]/)[0] || null;
  let depth = 0;
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === "{") depth++;
    else if (rest[i] === "}" && --depth === 0) return rest.slice(1, i).trim();
  }
  return null;
}

/** Setzt der Ausdruck einen Wert ein? Interpolation, Verkettung oder Zusammenfuegen. */
export function setztWertEin(expr: string): boolean {
  return expr.includes("${") || expr.includes("+") || expr.includes(".join(");
}

interface Stelle {
  file: string;
  line: number;
  expr: string;
}

function hoverTips(): { alle: Stelle[]; ohneEtikett: string[] } {
  const alle: Stelle[] = [];
  const ohneEtikett: string[] = [];
  for (const file of tsxFiles("src")) {
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/<HoverTip\b/g)) {
      const at = m.index ?? 0;
      const line = src.slice(0, at).split("\n").length;
      const expr = ariaExpr(openingTag(src, at));
      if (expr == null) ohneEtikett.push(`${file}:${line}`);
      else alle.push({ file, line, expr });
    }
  }
  return { alle, ohneEtikett };
}

describe("HoverTip: kein Etikett ohne Wert", () => {
  const { alle, ohneEtikett } = hoverTips();

  // Nicht leerlaufen. Beides zugleich: ein Rost, der nichts findet, prueft nichts — und wenn der
  // Klammer-Scanner einmal ueber eine Oeffnung hinausliest, faellt das hier auf, nicht erst als
  // stille Null in der Zaehlung unten.
  it("findet die HoverTip-Kacheln ueberhaupt", () => {
    expect(alle.length, "keine HoverTip-Kachel gefunden").toBeGreaterThanOrEqual(55);
    expect(ohneEtikett, "HoverTip ohne ariaLabel (oder Scanner verlesen)").toEqual([]);
  });

  it("setzt an jeder Kachel einen Wert ein", () => {
    const erlaubt = new Set(TRAEGT_SCHON_EINEN_WERT.map((a) => `${a.file}::${a.expr}`));
    const mangel = alle
      .filter((s) => !setztWertEin(s.expr) && !erlaubt.has(`${s.file}::${s.expr}`))
      .map((s) => `${s.file}:${s.line} ariaLabel={${s.expr}}`);
    expect(mangel, "HoverTip-Etikett ohne Wert").toEqual([]);
  });

  // Die Ausnahmeliste darf nicht zur Ablage werden: jeder Eintrag muss es noch GEBEN. Sonst
  // ueberlebt eine Befreiung die Stelle, fuer die sie geschrieben wurde, und deckt beim naechsten
  // Mal eine andere.
  it("die Ausnahmen gelten noch", () => {
    const vorhanden = new Set(alle.map((s) => `${s.file}::${s.expr}`));
    const verwaist = TRAEGT_SCHON_EINEN_WERT.filter((a) => !vorhanden.has(`${a.file}::${a.expr}`)).map(
      (a) => `${a.file} ariaLabel={${a.expr}}`,
    );
    expect(verwaist, "Ausnahme ohne Stelle").toEqual([]);
  });

  it("die Regel trifft, was sie treffen soll, und nicht mehr", () => {
    // Blosse Namen — in jeder der drei Formen, an denen die Runde sie gefunden hat.
    expect(setztWertEin('p("freezingLevel")')).toBe(false);
    expect(setztWertEin('uvUi(lang, "tomorrow")')).toBe(false);
    expect(setztWertEin("label")).toBe(false);
    // Etiketten, die einen Wert einsetzen.
    expect(setztWertEin('`${p("freezingLevel")}: ${m(x)}`')).toBe(true);
    expect(setztWertEin('[a, b].filter(Boolean).join(" · ")')).toBe(true);
    expect(setztWertEin('p("x") + ": " + v')).toBe(true);
  });

  it("liest eine Oeffnung bis zu ihrem eigenen >, nicht bis zum ersten", () => {
    // Ein `>` in einem Vergleich innerhalb des Ausdrucks hat die alte Fenster-Regel nicht
    // gestoert, weil sie gar nicht bis zum Tag-Ende las — dieser Scanner muss es.
    const src = '<HoverTip ariaLabel={`${a > b ? "x" : "y"}`} tip={{ value: "1 > 0" }}>\n  <div/>\n';
    const tag = openingTag(src, 0);
    expect(tag.endsWith('tip={{ value: "1 > 0" }}>')).toBe(true);
    expect(ariaExpr(tag)).toBe('`${a > b ? "x" : "y"}`');
  });
});
