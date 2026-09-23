/**
 * Spitze und Entspannung aus der Stundenreihe des Hitzestresses.
 *
 * Die Seite nannte den Tageshoechstwert bisher nur im Einleitungssatz ("… peaking near 43 °C
 * over the next day") — ohne Uhrzeit. Und die eine Frage, die an einem heissen Tag wirklich
 * zaehlt, beantwortete sie gar nicht: ab wann laesst es nach? Beides steht in denselben Stunden,
 * die das Diagramm schon zeichnet.
 */
import type { HeatStressLevel } from "@/lib/heatstress-server";

export interface HeatHour {
  time: string;
  apparentC: number | null;
  level: HeatStressLevel;
}

export interface HeatPeakRelief {
  /** Die heisseste Stunde des Fensters (nach gefuehlter Temperatur). */
  peak: { time: string; apparentC: number; level: HeatStressLevel } | null;
  /** Die erste Stunde NACH der Spitze, deren Stufe unter der Spitzenstufe liegt. */
  relief: { time: string; level: HeatStressLevel } | null;
}

/**
 * @param hours Stundenreihe ab jetzt (das Fenster, das die Ansicht zeichnet).
 */
export function heatPeakRelief(hours: readonly HeatHour[]): HeatPeakRelief {
  let peakIdx = -1;
  for (let i = 0; i < hours.length; i++) {
    const v = hours[i].apparentC;
    if (v == null) continue;
    if (peakIdx < 0 || v > (hours[peakIdx].apparentC as number)) peakIdx = i;
  }
  if (peakIdx < 0) return { peak: null, relief: null };

  const p = hours[peakIdx];
  const peak = { time: p.time, apparentC: p.apparentC as number, level: p.level };

  // Entspannung heisst: eine STUFE tiefer als die Spitze, nicht ein Grad weniger. Ein Abfall
  // von 43 auf 41 °C aendert an der Lage nichts, ein Wechsel von "sehr hoch" auf "hoch" schon.
  // Bei Stufe 0 gibt es nichts zu entspannen — dann bleibt die Zeile weg.
  if (peak.level === 0) return { peak, relief: null };
  for (let i = peakIdx + 1; i < hours.length; i++) {
    if (hours[i].level < peak.level) return { peak, relief: { time: hours[i].time, level: hours[i].level } };
  }
  return { peak, relief: null };
}
