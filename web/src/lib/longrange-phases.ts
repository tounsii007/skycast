/**
 * Abschnitte statt sechzehn Einzeltage.
 *
 * Die Langfristansicht zeigte sechzehn Balken und eine Wolke aus Wahrscheinlichkeiten. Wer
 * darauf schaut, sucht aber nicht den Wert des 11. Tages - er sucht die GESTALT: wie lange
 * bleibt es mild, ab wann wird es kuehl, wo liegt die trockene Strecke. Genau diese Lesart
 * musste der Leser bisher selbst zusammenbauen.
 *
 * Die Schwellen sind bewusst grob, weil eine Langfristprognose grob ist:
 *   * Waerme/Kaelte relativ zum Mittel des eigenen Zeitraums (nicht zum Klima - das waere eine
 *     andere Aussage und braucht andere Daten), mit einem Totband von 1,5 K, damit ein halbes
 *     Grad Unterschied keinen "Abschnitt" erfindet.
 *   * Nass ab 50 % Eintrittswahrscheinlichkeit, trocken unter 30 % - dazwischen zaehlt ein Tag
 *     weder als das eine noch als das andere und beendet eine Strecke auch nicht.
 *   * Abschnitte unter zwei Tagen sind kein Abschnitt, sondern ein Ausreisser.
 */

export type PhaseKind = "warm" | "cold" | "mild";

export interface Phase {
  kind: PhaseKind;
  /** Tagesindizes, beide einschliesslich. */
  from: number;
  to: number;
  /** Mittlere Abweichung dieses Abschnitts vom Mittel des Zeitraums, in K. */
  deltaK: number;
}

const DEAD_BAND_K = 1.5;
const MIN_DAYS = 2;

/** Mittelwert einer Reihe; 0 bei leerer Reihe (die Aufrufer pruefen die Laenge vorher). */
function mean(xs: readonly number[]): number {
  return xs.length ? xs.reduce((s, v) => s + v, 0) / xs.length : 0;
}

/**
 * Warme und kuehle Abschnitte relativ zum Mittel des Zeitraums. Tage im Totband gehoeren zu
 * keinem Abschnitt; zu kurze Abschnitte werden verworfen, nicht zusammengezogen.
 */
export function temperaturePhases(tmean: readonly number[]): Phase[] {
  const usable = tmean.filter((v) => Number.isFinite(v));
  if (usable.length < MIN_DAYS) return [];
  const base = mean(usable);
  const kindOf = (v: number): PhaseKind =>
    !Number.isFinite(v) || Math.abs(v - base) < DEAD_BAND_K ? "mild" : v > base ? "warm" : "cold";

  const out: Phase[] = [];
  let start = 0;
  for (let i = 1; i <= tmean.length; i++) {
    if (i < tmean.length && kindOf(tmean[i]) === kindOf(tmean[start])) continue;
    const kind = kindOf(tmean[start]);
    const len = i - start;
    if (kind !== "mild" && len >= MIN_DAYS) {
      out.push({ kind, from: start, to: i - 1, deltaK: Math.round((mean(tmean.slice(start, i)) - base) * 10) / 10 });
    }
    start = i;
  }
  return out;
}

export interface Run {
  from: number;
  to: number;
  /** Mittlere Wahrscheinlichkeit ueber die Strecke, in Prozentpunkten. */
  meanProb: number;
}

const WET_FROM = 50;
const DRY_BELOW = 30;

function runsBy(probs: readonly number[], keep: (v: number) => boolean, ends: (v: number) => boolean): Run[] {
  const out: Run[] = [];
  let start = -1;
  const close = (end: number) => {
    if (start >= 0 && end - start + 1 >= MIN_DAYS) {
      const seg = probs.slice(start, end + 1);
      out.push({ from: start, to: end, meanProb: Math.round(mean(seg)) });
    }
    start = -1;
  };
  for (let i = 0; i < probs.length; i++) {
    const v = probs[i];
    if (keep(v)) {
      if (start < 0) start = i;
    } else if (ends(v)) {
      close(i - 1);
    }
    // Werte dazwischen laufen mit, ohne eine Strecke zu beginnen oder zu beenden.
  }
  close(probs.length - 1);
  return out;
}

/** Nasse Strecken: mindestens zwei Tage ab 50 %, beendet von einem Tag unter 30 %. */
export function wetRuns(precipProb: readonly number[]): Run[] {
  return runsBy(precipProb, (v) => v >= WET_FROM, (v) => v < DRY_BELOW);
}

/** Trockene Strecken: mindestens zwei Tage unter 30 %, beendet von einem Tag ab 50 %. */
export function dryRuns(precipProb: readonly number[]): Run[] {
  return runsBy(precipProb, (v) => v < DRY_BELOW, (v) => v >= WET_FROM);
}

/** Die laengste Strecke einer Liste (die frueheste bei Gleichstand) - `null` bei leerer Liste. */
export function longestRun(runs: readonly Run[]): Run | null {
  let best: Run | null = null;
  for (const r of runs) {
    if (!best || r.to - r.from > best.to - best.from) best = r;
  }
  return best;
}

/**
 * Wie weit der Kegel noch etwas wert ist.
 *
 * Der Guete-Horizont der Ansicht ist eine feste Zahl aus dem Modell (Tag 10) - er sagt, wo der
 * deterministische Lauf endet, nicht, wie weit DIESE Lage tragbar ist. Ein ruhiges Hoch haelt
 * den Kegel zwei Wochen schmal, eine Umstellung sprengt ihn nach vier Tagen. Genau das steht in
 * den Quantilen und wurde nie ausgesprochen.
 *
 * `maxSpreadK` ist die Breite, ab der eine Tagesangabe fuer eine Planung nichts mehr hergibt.
 * 6 K ist bewusst grosszuegig: bei 6 K Unterschied zwischen dem 10. und dem 90. Perzentil kann
 * ein Tag noch "mild" oder "kuehl" heissen, aber nicht mehr eine Zahl tragen.
 */
export function planableDays(spreads: readonly number[], maxSpreadK = 6): number {
  let i = 0;
  while (i < spreads.length && Number.isFinite(spreads[i]) && spreads[i] <= maxSpreadK) i++;
  return i;
}

/** Wie viele Tage der Reihe die Schwelle erreichen - fuer "an 6 Tagen ueber 50 %". */
export function countAtLeast(values: readonly number[], threshold: number): number {
  return values.reduce((n, v) => (Number.isFinite(v) && v >= threshold ? n + 1 : n), 0);
}
