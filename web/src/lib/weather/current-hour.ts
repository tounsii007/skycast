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
 * VERGLICHEN WIRD ALS ZEICHENKETTE, nicht ueber `new Date()`. Die Zeitstempel der
 * Vorhersage tragen keinen Versatz ("2026-09-27T10:00") und meinen ORTSZEIT; `new Date()`
 * liest sie als Zeit des Servers oder des Browsers. Ein Vergleich zweier ISO-Zeichenketten
 * gleicher Form ist lexikografisch derselbe wie der zeitliche, kostet kein Parsen und kann
 * zwischen Node und Chromium nicht auseinanderlaufen.
 */

export interface HatZeit {
  time: string;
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
    if (hourly[i].time <= currentTime) idx = i;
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
  if (h.time > currentTime) return false; // die Stunde hat noch nicht begonnen
  const naechste = hourly[idx + 1];
  if (naechste) return currentTime < naechste.time;
  // OHNE NACHFOLGER reicht "hat begonnen" NICHT. Genau daran haengt der Fall, der den
  // Befund erzeugt hat: eine Antwort aus dem Zwischenspeicher, deren Reihe vor dem
  // aktuellen Moment endet. Ihre letzte Stunde hat begonnen — und ist laengst vorbei.
  // Das Ende wird hier gerechnet, und zwar mit einem angehaengten "Z" auf BEIDEN Seiten:
  // damit liest `Date.parse` beide als UTC, der Versatz hebt sich auf, und das Ergebnis
  // haengt nicht an der Zeitzone des Auswertenden.
  const beginn = Date.parse(`${h.time}Z`);
  const jetzt = Date.parse(`${currentTime}Z`);
  if (!Number.isFinite(beginn) || !Number.isFinite(jetzt)) return true; // unlesbar → nicht raten
  return jetzt < beginn + 3600_000;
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
  const startIdx = laufendeStundeIndex(hourly, currentTime);
  const hours = hourly.slice(startIdx, startIdx + anzahl);
  // Position der "Jetzt"-Zelle IM FENSTER — oder -1, wenn keine Stunde den Moment traegt
  // (veraltete Antwort, oder eine Reihe, die erst in der Zukunft beginnt).
  const jetztIdx = istLaufendeStunde(hourly, startIdx, currentTime) ? 0 : -1;
  return { startIdx, hours, jetztIdx };
}
