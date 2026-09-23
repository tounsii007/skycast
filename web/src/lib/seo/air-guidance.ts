/**
 * Aus dem AQI-Band wird eine Handlung.
 *
 * Die Ortsseite trug einen Satz zur Gesundheit ("Die Luftqualitaet ist gut — Aktivitaeten im
 * Freien sind fuer alle unbedenklich"). Ein Satz beantwortet die drei Fragen, die Leute
 * tatsaechlich haben, nur nacheinander und nur ungefaehr: Darf mein Kind raus? Kann ich laufen
 * gehen? Soll ich das Fenster aufmachen? Hier wird jede Frage einzeln beantwortet, und zwar
 * abgestuft — nicht dieselbe Warnung fuer alle drei.
 *
 * Die Staffelung folgt der US-EPA-Lesart der sechs AQI-Baender: empfindliche Gruppen sind eine
 * Stufe frueher betroffen als alle uebrigen, und Lueften bleibt laenger vertretbar als Sport,
 * weil kurzes Stosslueften die Innenraumluft auch bei maessiger Aussenluft verbessert.
 */

/** Wie deutlich eingeschraenkt werden soll. */
export type AirVerdict = "ok" | "limit" | "avoid";

/** Die drei Fragen, die die Kacheln beantworten. */
export type AirTopic = "sensitive" | "sport" | "ventilation";

// Index = AQI-Band (0 gut, 1 maessig, 2 ungesund fuer empfindliche Gruppen, 3 ungesund,
// 4 sehr ungesund, 5 gefaehrlich).
const LADDER: Record<AirTopic, readonly AirVerdict[]> = {
  // Ab "maessig" raet die EPA ungewoehnlich empfindlichen Menschen zur Zurueckhaltung; das
  // dritte Band ist nach ihnen benannt, dort steht kein "einschraenken" mehr.
  sensitive: ["ok", "limit", "avoid", "avoid", "avoid", "avoid"],
  // Sport heisst tiefes Atmen ueber Stunden: er kippt ein Band spaeter als die empfindlichen
  // Gruppen, dann aber sofort.
  sport: ["ok", "ok", "limit", "avoid", "avoid", "avoid"],
  // Lueften bleibt am laengsten vertretbar — bis die Aussenluft so schlecht ist, dass sie die
  // Innenraumluft verschlechtert statt verbessert.
  ventilation: ["ok", "ok", "limit", "limit", "avoid", "avoid"],
};

export const AIR_TOPICS: readonly AirTopic[] = ["sensitive", "sport", "ventilation"];

/** Empfehlung fuer eine Frage im gegebenen AQI-Band (0–5). */
export function airVerdict(topic: AirTopic, band: number): AirVerdict {
  const ladder = LADDER[topic];
  const i = Math.max(0, Math.min(ladder.length - 1, Math.round(band)));
  return ladder[i];
}
