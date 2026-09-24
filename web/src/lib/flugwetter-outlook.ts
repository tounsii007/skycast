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
