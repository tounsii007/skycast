/**
 * Tendenz der Luftqualitaet aus der Stundenreihe der NAECHSTEN 24 Stunden.
 *
 * Die Ortsseite zeigte bis v1.33.74 einen Momentanwert und darunter eine Balkenreihe — wer die
 * Reihe nicht entziffert, weiss nicht, ob die Luft gerade besser oder schlechter wird. Das ist
 * aber die einzige Frage, die aus der Zahl eine Handlung macht: Fenster jetzt auf, oder Laufrunde
 * auf den Abend verschieben. Hier wird genau das aus denselben Daten berechnet, die die Balken
 * schon tragen (forecast-server.getAirExt().hours, ab der aktuellen Stunde).
 *
 * Bewusst konservativ: gemeldet wird eine Richtung erst ab einer Aenderung, die im AQI auch eine
 * Bedeutung hat. 3 Punkte Rauschen auf der 0–300er Skala sind keine "Verschlechterung".
 */

export interface AirHourPoint {
  /** ISO-Stunde ("2026-09-23T14:00"). */
  t: string;
  usAqi: number | null;
}

export interface AirTrendRead {
  /** "up" = wird schlechter (AQI steigt), "down" = bessert sich, "flat" = bleibt. */
  dir: "up" | "down" | "flat";
  /** Mittelwert des Ausblickfensters minus Jetzt-Wert, gerundet. */
  delta: number;
  /** Stunde des Tagesmaximums ("HH:MM") — nur gesetzt, wenn die Spitze noch kommt und lohnt. */
  peakTime: string | null;
  /** Wert an dieser Spitze. */
  peakValue: number | null;
}

/** Wie viele der kommenden Stunden das Urteil tragen. Sechs Stunden sind der Horizont, in dem
 *  eine Entscheidung ("jetzt lueften", "spaeter laufen") ueberhaupt noch eine ist. */
const WINDOW_H = 6;

/**
 * @param now   aktueller US-AQI (`ext.current.aqi`)
 * @param hours Stundenreihe ab der aktuellen Stunde (`ext.hours`)
 */
export function airTrend(now: number, hours: readonly AirHourPoint[]): AirTrendRead {
  const future = hours.slice(1).filter((h) => h.usAqi != null) as Array<{ t: string; usAqi: number }>;
  if (!Number.isFinite(now) || future.length < 3) return { dir: "flat", delta: 0, peakTime: null, peakValue: null };

  const win = future.slice(0, WINDOW_H);
  const mean = win.reduce((s, h) => s + h.usAqi, 0) / win.length;
  const delta = Math.round(mean - now);
  // Schwelle: 5 AQI-Punkte ODER 10 % des Jetzt-Werts, je nachdem, was groesser ist. Bei AQI 20
  // waeren 5 Punkte ein Viertel der Belastung, bei AQI 180 sind 10 % die ehrlichere Grenze.
  const threshold = Math.max(5, Math.round(now * 0.1));
  const dir = delta >= threshold ? "up" : delta <= -threshold ? "down" : "flat";

  // Spitze im ganzen Ausblick, nicht nur im Urteilsfenster: eine Belastungsspitze am spaeten
  // Abend gehoert genannt, auch wenn die naechsten sechs Stunden ruhig bleiben.
  let peak = future[0];
  for (const h of future) if (h.usAqi > peak.usAqi) peak = h;
  // Nur melden, wenn die Spitze deutlich ueber dem Jetzt-Wert liegt — sonst ist "Hoechstwert
  // gegen 15:00" bei einem flachen Tag eine Zahl ohne Aussage.
  const worthIt = peak.usAqi >= now + threshold;

  return {
    dir,
    delta,
    peakTime: worthIt ? peak.t.slice(11, 16) : null,
    peakValue: worthIt ? Math.round(peak.usAqi) : null,
  };
}
