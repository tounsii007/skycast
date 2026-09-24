/**
 * Was die naechsten Stunden mit der Flugkategorie machen.
 *
 * Die Zeitleiste zeichnete den Verlauf, sprach ihn aber nicht aus: wer wissen wollte, wann es
 * von VFR auf MVFR faellt, musste die Farbstreifen absuchen. Genau das ist aber die Frage vor
 * einem Flug - nicht "wie sieht es aus", sondern "wie lange haelt es".
 *
 * Die Reihenfolge der Kategorien ist die uebliche (VFR am besten, LIFR am schlechtesten); ein
 * Wechsel nach oben ist eine Verbesserung, einer nach unten eine Verschlechterung.
 */
import type { FlightCategory } from "./flugwetter";

export const CATEGORY_RANK: Record<FlightCategory, number> = { VFR: 0, MVFR: 1, IFR: 2, LIFR: 3 };

export interface OutlookHour {
  time: string;
  category: FlightCategory;
}

export interface CategoryChange {
  /** Index der ersten Stunde MIT der neuen Kategorie. */
  index: number;
  time: string;
  from: FlightCategory;
  to: FlightCategory;
  /** Faellt die Kategorie (true) oder hebt sie sich (false)? */
  worse: boolean;
}

/** Der erste Kategoriewechsel im Fenster, von der ersten Stunde aus gesehen. */
export function nextCategoryChange(hours: readonly OutlookHour[]): CategoryChange | null {
  if (hours.length < 2) return null;
  const from = hours[0].category;
  for (let i = 1; i < hours.length; i++) {
    const to = hours[i].category;
    if (to === from) continue;
    return { index: i, time: hours[i].time, from, to, worse: CATEGORY_RANK[to] > CATEGORY_RANK[from] };
  }
  return null;
}

/**
 * Die schlechteste Kategorie im Fenster - aber nur, wenn sie schlechter ist als die jetzige.
 * Sonst gibt es nichts zu warnen, und die Ansicht soll keine Zeile fuer "bleibt gut" ausgeben.
 */
export function worstAhead(hours: readonly OutlookHour[]): { index: number; time: string; category: FlightCategory } | null {
  if (hours.length < 2) return null;
  const nowRank = CATEGORY_RANK[hours[0].category];
  let best: { index: number; time: string; category: FlightCategory } | null = null;
  for (let i = 1; i < hours.length; i++) {
    const c = hours[i].category;
    if (CATEGORY_RANK[c] <= nowRank) continue;
    if (best && CATEGORY_RANK[c] <= CATEGORY_RANK[best.category]) continue;
    best = { index: i, time: hours[i].time, category: c };
  }
  return best;
}

/**
 * Wie lange die jetzige Kategorie noch haelt, in Stunden - `null`, wenn sie das ganze Fenster
 * ueber haelt (dann ist "noch 24 Stunden" eine Aussage ueber das Fenster, nicht ueber das Wetter).
 */
export function holdsForHours(hours: readonly OutlookHour[]): number | null {
  const change = nextCategoryChange(hours);
  return change ? change.index : null;
}

/**
 * Der Verlauf in Abschnitten gleicher Kategorie — die Form, in der man ihn AUSSPRECHEN kann.
 * Eine Farbleiste mit 24 Feldern ist fuer jemanden am Screenreader nichts; "VFR 13:00 bis
 * 04:00, dann LIFR bis 09:00" ist dieselbe Auskunft in einem Satz.
 */
export function categoryRuns(hours: readonly OutlookHour[]): Array<{ from: number; to: number; category: FlightCategory }> {
  const runs: Array<{ from: number; to: number; category: FlightCategory }> = [];
  for (let i = 0; i < hours.length; i++) {
    const last = runs[runs.length - 1];
    if (last && last.category === hours[i].category) last.to = i;
    else runs.push({ from: i, to: i, category: hours[i].category });
  }
  return runs;
}

/** Index des groessten Werts (der erste bei Gleichstand). `null` bei leerer Reihe. */
export function peakIndex(values: readonly number[]): number | null {
  let best: number | null = null;
  for (let i = 0; i < values.length; i++) {
    if (!Number.isFinite(values[i])) continue;
    if (best == null || values[i] > values[best]) best = i;
  }
  return best;
}

/**
 * Der erste zusammenhaengende Abschnitt, in dem die Reihe die Grenze erreicht - die Antwort
 * auf "ab wann ist es zu viel, und wie lange". Eine einzelne Spitzenstunde ist ein Abschnitt
 * der Laenge eins; `null`, wenn die Grenze nie erreicht wird.
 */
export function firstRunAbove(values: readonly number[], limit: number): { from: number; to: number } | null {
  let from = -1;
  for (let i = 0; i < values.length; i++) {
    const over = Number.isFinite(values[i]) && values[i] >= limit;
    if (over && from < 0) from = i;
    if (!over && from >= 0) return { from, to: i - 1 };
  }
  return from >= 0 ? { from, to: values.length - 1 } : null;
}
