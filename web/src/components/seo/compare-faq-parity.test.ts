import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// The comparison page writes its FAQ TWICE: CompareView renders it for the reader, and
// CompareDetailView emits it as the page's FAQPage node. They must describe the same page — a
// structured-data node may only list what the page actually shows.
//
// The two used to be kept in step by a comment asking the next author to do so, and that promise
// had already broken once: the route's FAQPage listed four questions where the page rendered
// nine. Every answer now comes from a shared builder in lib/seo, and this gate is what keeps it
// that way — the two callers must reach for the SAME set of builders.
const SRC = resolve(__dirname);
const view = readFileSync(resolve(SRC, "CompareView.tsx"), "utf8");
const route = readFileSync(resolve(SRC, "CompareDetailView.tsx"), "utf8");

const BUILDERS = ["compareBetterAnswer", "compareTempAnswer", "compareHowAnswer", "compareQaItems"];

describe("compare FAQ parity between the rendered page and its FAQPage node", () => {
  it("builds every answer through the shared builders on both sides", () => {
    const missing: string[] = [];
    for (const b of BUILDERS) {
      if (!view.includes(`${b}(`)) missing.push(`CompareView does not call ${b}`);
      if (!route.includes(`${b}(`)) missing.push(`CompareDetailView does not call ${b}`);
    }
    expect(missing).toEqual([]);
  });

  it("interpolates no answer template by hand any more", () => {
    // `interp(fq.aBetterWin, …)` in either file would mean one side had drifted back to building
    // an answer itself, which is exactly how the two got out of step before.
    const HAND_ROLLED = /interp\(\s*fq\.(aBetterWin|aBetterTie|aTempDiff|aTempSame|aHow)\b/;
    expect(HAND_ROLLED.test(view), "CompareView").toBe(false);
    expect(HAND_ROLLED.test(route), "CompareDetailView").toBe(false);
  });

  it("asks the same four questions on both sides", () => {
    const questions = (src: string) => (src.match(/q: interp\(fq\.(q\w+)/g) ?? []).sort().join(",");
    expect(questions(view)).toBe(questions(route));
    expect(questions(view).split(",")).toHaveLength(4);
  });

  it("keeps the tie threshold in one place", () => {
    // The view and the route each decide "too close to call" before calling the builder. A second
    // literal would let the FAQPage crown a winner the page calls a tie.
    const thresholds = (src: string) => (src.match(/Math\.abs\([^)]*score[^)]*\)\s*<\s*(\d+)/gi) ?? []).length;
    expect(thresholds(view) + thresholds(route)).toBeLessThanOrEqual(2);
  });
});

// Dieselbe Klasse, andere Auszeichnung: die sichtbare Krume und der BreadcrumbList-Knoten der
// Route beschreiben denselben Pfad — oder sie widersprechen sich.
//
// Der Anlass: beide fuehrten „Start / London vs Paris" und liessen den Hub aus, von dem die ganze
// Seite handelt. Ueber zehntausend Vergleichsseiten ohne einen Verweis auf /weather-compare. Beim
// Nachtragen muessen BEIDE mitgehen, und zwar in jedem Zweig der Route — auch in dem, der ohne
// Live-Daten rendert.
describe("compare breadcrumb parity", () => {
  it("die sichtbare Krume fuehrt ueber den Hub", () => {
    expect(view).toMatch(/href: localePath\("\/weather-compare", code\)/);
    // Und sie benutzt den gemeinsamen Baustein, nicht wieder einen eigenen <nav>.
    expect(view).toContain("<Breadcrumb");
    expect(view).not.toMatch(/<nav[^>]*aria-label=\{t\("lbl\.breadcrumb"\)\}/);
  });

  it("jeder trailLd der Route traegt dieselbe Hub-Sprosse", () => {
    const trails = route.match(/trailLd\(\[[\s\S]*?\]\)/g) ?? [];
    // Zwei Zweige: mit Live-Daten und ohne. Eine leere Fundmenge waere ein stiller Durchlauf.
    expect(trails.length, "kein trailLd gefunden — die Sonde liest die falsche Datei").toBe(2);
    for (const t of trails) {
      expect(t, t.slice(0, 60)).toContain("/weather-compare`");
      expect(t).toContain('hubStrings(lang)("cmp.crumb")');
    }
  });
});
