/**
 * WELCHE STUNDE IST "JETZT" — und was steht darin.
 *
 * Am 27.09.2026 zeigten die beiden Flaechen der Seite DREI verschiedene Temperaturen fuer
 * denselben Moment (Marburg, 10:45, gemessen 17,6 Grad):
 *
 *   Uebersicht  "Jetzt" = 10:00 -> 15,5 Grad   (die Stundenprognose der laufenden Stunde)
 *   Ortsseite   "Jetzt" = 11:00 -> 18,3 Grad   (die NAECHSTE Stunde, also die Zukunft)
 *   Hero daneben                   17,6 Grad   (die Messung)
 *
 * 2,8 Grad Spanne, untereinander auf einem Bildschirm. Fuer eine Wettermarke ist das
 * teurer als ein fehlendes Feature: wer zwei Zahlen nebeneinander sieht, glaubt keiner.
 *
 * Zwei getrennte Fehler steckten dahinter:
 *
 * 1. ZWEI RECHNUNGEN. Die Uebersicht filterte `zeit >= jetzt - 1h` (was zur vollen Stunde
 *    die VERGANGENE Stunde durchliess), die Ortsseite nahm `findIndex(zeit >= jetzt)` (was
 *    ausser exakt zur vollen Stunde IMMER die naechste Stunde griff). Beide klebten
 *    "Jetzt" auf Position 0.
 *
 * 2. PROGNOSE STATT MESSUNG. Selbst mit der richtigen Stunde zeigte die Zelle den
 *    Stundenwert des Modells, waehrend der Hero daneben die Messung zeigt. Die laufende
 *    Stunde ist ein Mittelwert ueber sechzig Minuten — "Jetzt" verspricht etwas anderes.
 *
 * Ortszeit ohne Versatz wird als ISO-Zeichenkette verglichen, unabhängig von der Umgebung.
 * Bei zwei Zeitstempeln mit Versatz zählt der tatsächliche Zeitpunkt.
 */

export interface HatZeit {
  time: string;
}

const zoneSuffix = /(?:Z|[+-]\d{2}:?\d{2})$/i;

function compareTimes(a: string, b: string): number {
  if (zoneSuffix.test(a) && zoneSuffix.test(b)) return Date.parse(a) - Date.parse(b);
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Index der Stunde, die `currentTime` ENTHAELT — die letzte Stunde, die nicht in der
 * Zukunft liegt. Bei 10:45 ist das 10:00, bei glatt 10:00 ebenfalls 10:00.
 *
 * Liegt die ganze Reihe in der Zukunft (frisch geladene Vorhersage eines Ortes, dessen Tag
 * noch nicht begonnen hat), ist es Index 0 — dort ist die erste Stunde die naechste, und
 * das Etikett faellt ueber `istLaufendeStunde` von selbst weg.
 */
export function laufendeStundeIndex(hourly: readonly HatZeit[], currentTime: string): number {
  if (!hourly.length || !currentTime) return 0;
  let idx = -1;
  for (let i = 0; i < hourly.length; i++) {
    if (compareTimes(hourly[i].time, currentTime) <= 0) idx = i;
    else break; // die Reihe ist aufsteigend — ab hier ist alles Zukunft
  }
  return idx < 0 ? 0 : idx;
}

/**
 * Traegt die Stunde an `idx` wirklich den aktuellen Moment? Nur dann darf "Jetzt" darauf.
 *
 * Das ist die Frage, die die veraltete Antwort aus dem Zwischenspeicher abfaengt: kommt die
 * Vorhersage eine Stunde zu spaet, liegt der aktuelle Moment nicht mehr in ihrer ersten
 * Stunde — und "Jetzt" waere eine Behauptung ueber eine Stunde, die vorbei ist.
 */
export function istLaufendeStunde(hourly: readonly HatZeit[], idx: number, currentTime: string): boolean {
  const h = hourly[idx];
  if (!h || !currentTime) return false;
  // Ortszeiten werden für diese Rechnung wie UTC gelesen, vorhandene Versätze bleiben erhalten.
  const parse = (iso: string) => Date.parse(zoneSuffix.test(iso) ? iso : iso + "Z");
  const elapsed = parse(currentTime) - parse(h.time);
  const next = hourly[idx + 1];
  if (next && compareTimes(currentTime, next.time) >= 0) return false;
  return elapsed >= 0 && elapsed < 3600_000;
}

/**
 * Das Fenster, das eine Stundenleiste zeigt: ab der laufenden Stunde, `anzahl` Stunden weit.
 * Gibt den Startindex mit zurueck, damit die Aufrufer ihre eigenen Reihen gleich schneiden
 * koennen (Wind, Symbol, Regen liegen bei ihnen in getrennten Feldern).
 */
export function stundenFenster<T extends HatZeit>(
  hourly: readonly T[],
  currentTime: string,
  anzahl = 24,
): { startIdx: number; hours: T[]; jetztIdx: number } {
  const currentIdx = laufendeStundeIndex(hourly, currentTime);
  const isCurrent = istLaufendeStunde(hourly, currentIdx, currentTime);
  // Bei einer Datenlücke mit der nächsten verfügbaren Prognosestunde beginnen.
  const hasGap = !isCurrent && hourly[currentIdx + 1] && compareTimes(hourly[currentIdx].time, currentTime) < 0;
  const startIdx = hasGap ? currentIdx + 1 : currentIdx;
  const hours = hourly.slice(startIdx, startIdx + anzahl);
  // Position der "Jetzt"-Zelle IM FENSTER — oder -1, wenn keine Stunde den Moment traegt
  // (veraltete Antwort, oder eine Reihe, die erst in der Zukunft beginnt).
  const jetztIdx = hours.length > 0 && isCurrent ? 0 : -1;
  return { startIdx, hours, jetztIdx };
}
