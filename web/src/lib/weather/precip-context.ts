/**
 * WANN IST NIEDERSCHLAG DAS THEMA? (§29)
 *
 * "Bei Niederschlag/Unwetter kann ein Radar-Modul staerker hervorgehoben werden. Aber NICHT
 * bei jedem sonnigen Tag ein riesiges Radar-Modul im oberen Bereich zeigen. Context-aware UI."
 *
 * Diese Datei ist das "context-aware" in einer Funktion. Sie ist bewusst rein und ohne
 * Netzzugriff, damit beide Flaechen dieselbe Antwort bekommen und ein Test sie festhalten
 * kann — die Alternative waere je Ansicht eine eigene `if (kind === "rain" || …)`-Kette, und
 * dann sagt die Uebersicht "es regnet gleich" und die Ortsseite nichts.
 *
 * DREI GRUENDE, das Modul zu zeigen, und alle drei sind Aussagen ueber die naechsten Stunden,
 * nicht ueber den Augenblick:
 *
 *   1. Es regnet/schneit JETZT. Dann will man wissen, wann es aufhoert.
 *   2. Es faengt BALD an — eine der naechsten Stunden traegt eine hohe Wahrscheinlichkeit.
 *      Das ist der eigentliche Fall fuer ein Radar: die Frage "kann ich noch los?".
 *   3. Gewitter. Auch ohne Regen im Augenblick ist die Zugbahn die Frage.
 *
 * Und ein Grund, es NICHT zu zeigen: alles andere. Ein Radar an einem klaren Tag ist eine
 * Karte, auf der nichts zu sehen ist.
 */
import type { Forecast } from "@/lib/types";
import { weatherKind } from "@/lib/weather-codes";

/** Lagen, die Niederschlag bedeuten. */
const NASS = new Set(["drizzle", "rain", "snow", "thunder"]);

/** Wie weit nach vorn geschaut wird. Drei Stunden ist die Spanne, in der "gleich" noch
 *  "gleich" heisst — sechs waeren schon Tagesplanung, und dafuer gibt es die Vorhersage. */
export const LOOKAHEAD_H = 3;
/** Ab dieser Wahrscheinlichkeit gilt Regen als angekuendigt. */
export const POP_SCHWELLE = 50;

export type PrecipReason = "now" | "soon" | "thunder";

export interface PrecipContext {
  /** Soll das Niederschlagsmodul stehen? */
  show: boolean;
  /** Warum — fuer die Ueberschrift und fuer die Fehlersuche. */
  reason?: PrecipReason;
  /** Die hoechste Wahrscheinlichkeit der naechsten Stunden, gerundet. */
  peakPop?: number;
}

/**
 * Der Kontext fuer eine Vorhersage.
 *
 * `null`/unvollstaendig ergibt `{ show: false }` — ein Modul, das bei fehlenden Daten
 * erscheint, ist schlimmer als keines.
 */
export function precipContext(f: Forecast | null | undefined): PrecipContext {
  if (!f?.current || !Array.isArray(f.hourly)) return { show: false };

  const jetztLage = weatherKind(f.current.weatherCode);
  const nowMs = new Date(f.current.time).getTime();
  if (!Number.isFinite(nowMs)) return { show: false };

  // Die naechsten Stunden ab jetzt. Die laufende Stunde zaehlt mit (ihr Zeitstempel liegt
  // bis zu 59 Minuten in der Vergangenheit), darum die Stunde Nachlauf.
  const naechste = f.hourly.filter((h) => {
    const t = new Date(h.time).getTime();
    return Number.isFinite(t) && t >= nowMs - 3600_000 && t <= nowMs + LOOKAHEAD_H * 3600_000;
  });

  const peakPop = naechste.reduce((m, h) => Math.max(m, Math.round(h.precipitationProbability ?? 0)), 0);
  const gewitterVoraus = naechste.some((h) => weatherKind(h.weatherCode) === "thunder");

  // Reihenfolge = Rangfolge der Begruendung. Gewitter schlaegt alles: es ist die Lage, bei
  // der die Zugbahn zaehlt, auch wenn es hier gerade trocken ist.
  if (jetztLage === "thunder" || gewitterVoraus) return { show: true, reason: "thunder", peakPop };
  if (NASS.has(jetztLage)) return { show: true, reason: "now", peakPop };
  if (peakPop >= POP_SCHWELLE) return { show: true, reason: "soon", peakPop };
  return { show: false, peakPop };
}
