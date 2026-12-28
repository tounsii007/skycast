/**
 * Kennzahlen eines Rueckblicks: Strecken und Tageszaehlungen.
 *
 * Die Verlaufsansicht zeigte Summen und Extreme - 62 mm, waermster Tag, kaeltester Tag - und
 * damit die beiden Enden der Reihe. Was dazwischen passiert ist, stand nirgends: wie lange es
 * am Stueck trocken war, an wie vielen Tagen es ueberhaupt geregnet hat, wie viele Frost- oder
 * Sommertage der Zeitraum hatte. Genau daraus besteht aber die Erinnerung an einen Monat.
 *
 * Die Schwellen sind die ueblichen Klimaindizes, damit die Zahlen mit denen vergleichbar
 * bleiben, die Wetterdienste nennen:
 *   * Regentag ab 1 mm (WMO Rr1) - darunter sind es Spurenwerte.
 *   * Frosttag: Minimum unter 0 °C. Eistag: Maximum unter 0 °C.
 *   * Sommertag ab 25 °C, heisser Tag ab 30 °C (jeweils Tagesmaximum).
 * Sie gelten in °C, weil die Definitionen in °C gelten; die Ansicht rechnet erst beim Anzeigen um.
 */

import { consecutiveHistoryDays } from "./history";

export interface IndexDay {
  date: string;
  tempMax: number | null;
  tempMin: number | null;
  precipitationSum: number | null;
}

export const WET_DAY_MM = 1;

export interface Streak {
  /** Tagesindizes, beide einschliesslich. */
  from: number;
  to: number;
  days: number;
}

/**
 * Die laengste Strecke am Stueck, in der kein Tag die Regentagsgrenze erreicht. `null`, wenn es
 * an jedem Tag geregnet hat - dann gibt es nichts zu erzaehlen, und eine Strecke der Laenge 0
 * waere eine Behauptung ueber einen Zeitraum, den es nicht gab.
 */
function longestStreak(days: readonly IndexDay[], matches: (d: IndexDay) => boolean): Streak | null {
  let best: Streak | null = null;
  let start = -1;
  const close = (end: number) => {
    if (start < 0) return;
    const len = end - start + 1;
    if (!best || len > best.days) best = { from: start, to: end, days: len };
    start = -1;
  };
  for (let i = 0; i < days.length; i++) {
    if (i > 0 && !consecutiveHistoryDays(days[i - 1].date, days[i].date)) close(i - 1);
    if (matches(days[i])) {
      if (start < 0) start = i;
    } else {
      close(i - 1);
    }
  }
  close(days.length - 1);
  return best;
}

export function longestDryStreak(days: readonly IndexDay[]): Streak | null {
  return longestStreak(days, (d) => d.precipitationSum !== null && d.precipitationSum < WET_DAY_MM);
}

/** Dieselbe Rechnung fuer die nasse Seite: die laengste Strecke mit Regen an jedem Tag. */
export function longestWetStreak(days: readonly IndexDay[]): Streak | null {
  return longestStreak(days, (d) => d.precipitationSum !== null && d.precipitationSum >= WET_DAY_MM);
}

export interface DayCounts {
  wet: number;
  frost: number;
  ice: number;
  summer: number;
  hot: number;
}

/**
 * Die klassischen Tageszaehlungen des Zeitraums. Schwellen in °C, Niederschlag in mm.
 * `summer` schliesst `hot` ein (ein heisser Tag IST ein Sommertag, so ist der Index definiert),
 * `frost` schliesst `ice` ein - die Ansicht zeigt sie nebeneinander und muss das wissen.
 */
export function dayCounts(days: readonly IndexDay[]): DayCounts {
  const out: DayCounts = { wet: 0, frost: 0, ice: 0, summer: 0, hot: 0 };
  for (const d of days) {
    if (d.precipitationSum !== null && d.precipitationSum >= WET_DAY_MM) out.wet++;
    if (d.tempMin !== null && Number.isFinite(d.tempMin) && d.tempMin < 0) out.frost++;
    if (d.tempMax !== null && Number.isFinite(d.tempMax)) {
      if (d.tempMax < 0) out.ice++;
      if (d.tempMax >= 25) out.summer++;
      if (d.tempMax >= 30) out.hot++;
    }
  }
  return out;
}
