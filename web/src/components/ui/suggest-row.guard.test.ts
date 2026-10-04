// Eine Vorschlagsreihe deckelt sich ZWEIMAL: einmal in CSS (`.suggest-row` blendet die Chips
// jenseits der Stufe aus) und einmal in JavaScript (die Zahl am „Mehr"-Knopf). Zwei Leitern fuer
// eine Regel laufen auseinander, sobald jemand nur eine davon anfasst — und genau das war am
// 26.09.2026 passiert: die CSS-Leiter bekam zwei Stufen dazu (3 / 4 / 5 / 7 / 9), die Zaehlung
// blieb bei 3 / 4 / 5.
//
// Gemessen am 04.10.2026 auf /best-time-to-visit/country/spain bei genau 1280 px: sechs Ziele,
// alle sechs sichtbar, darunter ein Knopf „Mehr · 1". Ab 1536 px bot derselbe Knopf vier weitere
// an. Ein Umschalter, der nichts aufdeckt, behauptet, die Seite halte etwas zurueck.
//
// Dieser Waechter liest die Leiter aus globals.css und vergleicht sie mit der im Bauteil.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { SUGGEST_CAP_STEPS } from "./SuggestRow";

const CSS = readFileSync(fileURLToPath(new URL("../../app/globals.css", import.meta.url)), "utf8");

/**
 * Die CSS-Leiter, aus den Regeln gelesen.
 *
 * `.suggest-row:not(.suggest-row-open) > :nth-child(n + X)` blendet ab dem X-ten Kind aus, zeigt
 * also X − 1. Die Regel ohne Medienabfrage ist die breiteste Stufe; jede `max-width: R rem` gilt
 * BIS R, die naechste Stufe beginnt also bei (R + 0.0625) × 16 px — 39.9375rem → 640, 63.9375rem
 * → 1024, 79.9375rem → 1280, 95.9375rem → 1536.
 */
function cssLadder(): Array<{ minPx: number; cap: number }> {
  const out: Array<{ minPx: number; cap: number }> = [];
  // Die Basisregel (ohne Medienabfrage) — sie steht vor dem ersten @media-Block.
  const firstMedia = CSS.indexOf("@media (max-width: 95.9375rem)");
  const head = CSS.slice(0, firstMedia);
  const base = [...head.matchAll(/\.suggest-row:not\(\.suggest-row-open\)\s*>\s*:nth-child\(n \+ (\d+)\)/g)].at(-1);
  if (!base) throw new Error("Basisregel von .suggest-row nicht gefunden");
  out.push({ minPx: 1536, cap: Number(base[1]) - 1 });

  for (const m of CSS.matchAll(
    /@media \(max-width: ([\d.]+)rem\)\s*\{\s*\.suggest-row:not\(\.suggest-row-open\)\s*>\s*:nth-child\(n \+ (\d+)\)/g,
  )) {
    const rem = Number(m[1]);
    const cap = Number(m[2]) - 1;
    // Die Stufe gilt BIS rem; sie beginnt dort, wo die naechstkleinere endet.
    out.push({ minPx: Math.round((rem + 0.0625) * 16), cap });
  }
  // Nach Breite absteigend: die Stufen aus den Medienabfragen sind Obergrenzen, ihre Untergrenze
  // ist die Obergrenze der naechstkleineren Regel.
  out.sort((a, b) => b.minPx - a.minPx);
  const shifted = out.map((s, i) => ({ minPx: i === out.length - 1 ? 0 : out[i + 1].minPx, cap: s.cap }));
  shifted[0] = { minPx: out[0].minPx, cap: out[0].cap };
  return shifted;
}

describe("SuggestRow: die Zahl am Knopf und die CSS-Deckelung sind EINE Leiter", () => {
  const css = cssLadder();

  // Nicht leerlaufen: ein Leser, der nichts findet, prueft nichts.
  it("liest ueberhaupt eine Leiter aus globals.css", () => {
    expect(css.length).toBeGreaterThanOrEqual(5);
    expect(css.every((s) => s.cap >= 3 && s.cap <= 12)).toBe(true);
  });

  it("die Stufen stimmen Zahl fuer Zahl ueberein", () => {
    expect(SUGGEST_CAP_STEPS.map((s) => `${s.minPx}:${s.cap}`)).toEqual(css.map((s) => `${s.minPx}:${s.cap}`));
  });

  it("die Leiter faellt mit der Breite und endet bei 0", () => {
    const steps = [...SUGGEST_CAP_STEPS];
    expect(steps.map((s) => s.minPx)).toEqual([...steps.map((s) => s.minPx)].sort((a, b) => b - a));
    expect(steps.map((s) => s.cap)).toEqual([...steps.map((s) => s.cap)].sort((a, b) => b - a));
    expect(steps[steps.length - 1].minPx).toBe(0);
  });

  // Der Befund selbst, als Fall: sechs Chips auf 1280 px duerfen keinen Knopf mehr ergeben.
  it("sechs Chips auf 1280 px verstecken nichts", () => {
    const cap = SUGGEST_CAP_STEPS.find((s) => 1280 >= s.minPx)!.cap;
    expect(Math.max(0, 6 - cap)).toBe(0);
  });
});
