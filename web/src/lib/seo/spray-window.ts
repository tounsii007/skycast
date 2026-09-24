/**
 * Spritzfenster je Stunde — wann Pflanzenschutz ausgebracht werden darf.
 *
 * Die Ansicht trug bisher EIN Pauschalurteil ("gut / bedingt / schlecht"), gerechnet aus dem
 * Wind der aktuellen Stunde und dem Regen des ganzen Tages. Fuer die Frage, die tatsaechlich
 * ansteht — wann fahre ich raus —, ist das die falsche Aufloesung: ein Tag mit 6 mm Regen am
 * Abend hat vormittags oft vier ruhige Stunden.
 *
 * Die Regeln sind die gaengigen Auflagen und Faustwerte der Pflanzenschutzberatung:
 *   * Abdrift: ab etwa 15 km/h Wind wird es eng, ab 20 km/h ist Schluss (in vielen Laendern
 *     ist genau das die Grenze der Anwendungsbestimmungen).
 *   * Regen: Niederschlag in der Stunde selbst waescht das Mittel ab, bevor es wirkt.
 *   * Verdunstung: sehr trockene, heisse Luft (unter 40 % relative Feuchte ueber 25 °C) laesst
 *     die Tropfen verdunsten, bevor sie das Blatt erreichen.
 * Sie sind eine Planungshilfe und ersetzen die Zulassungsauflagen des Mittels nicht — die
 * Ansicht schreibt das dazu.
 */

export type SprayVerdict = "good" | "marginal" | "poor";

export interface SprayInput {
  windKmh: number | null;
  precipMm: number | null;
  tempC: number | null;
  humidity: number | null;
}

const WIND_MARGINAL = 15;
const WIND_STOP = 20;

/** Einstufung einer Stunde. `null`, wenn der Wind fehlt — ohne ihn ist keine Aussage moeglich. */
export function sprayVerdict(h: SprayInput): SprayVerdict | null {
  if (h.windKmh == null || !Number.isFinite(h.windKmh)) return null;
  // Regen in dieser Stunde schliesst das Fenster, unabhaengig vom Wind.
  if ((h.precipMm ?? 0) >= 0.2) return "poor";
  if (h.windKmh >= WIND_STOP) return "poor";
  // Verdunstungsgrenze: heiss UND trocken. Eines von beiden allein reicht nicht.
  const evaporative = (h.tempC ?? 0) > 25 && (h.humidity ?? 100) < 40;
  if (h.windKmh >= WIND_MARGINAL || evaporative) return "marginal";
  return "good";
}

/**
 * Das naechste zusammenhaengende Fenster mit mindestens `minHours` brauchbaren Stunden.
 * "Brauchbar" heisst `good` — `marginal` beendet ein Fenster nicht, zaehlt aber auch nicht
 * als sein Beginn, damit die Empfehlung nicht an einer Grenzstunde anfaengt.
 */
export function nextSprayWindow<T extends SprayInput & { time: string }>(
  hours: readonly T[],
  minHours = 2,
): { from: string; to: string; hours: number } | null {
  let start = -1;
  let good = 0;
  for (let i = 0; i < hours.length; i++) {
    const v = sprayVerdict(hours[i]);
    if (v === "good") {
      if (start < 0) start = i;
      good++;
    } else if (v === "marginal" && start >= 0) {
      // laeuft weiter, zaehlt aber nicht
    } else {
      if (start >= 0 && good >= minHours) return { from: hours[start].time, to: hours[i - 1].time, hours: good };
      start = -1;
      good = 0;
    }
  }
  if (start >= 0 && good >= minHours) return { from: hours[start].time, to: hours[hours.length - 1].time, hours: good };
  return null;
}
