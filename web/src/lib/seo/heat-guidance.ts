/**
 * Aus der Hitzestress-Stufe wird eine Handlung — je Frage eine eigene Staffel.
 *
 * Die Seite trug einen Satz je Stufe ("Hohe Hitzebelastung — anstrengende Taetigkeiten in die
 * kuehleren Morgen- und Abendstunden legen, regelmaessig trinken …"). Ein Satz beantwortet die
 * Fragen, die Leute haben, nacheinander und ungefaehr: Kann mein Vater heute raus? Kann ich
 * laufen gehen? Koennen wir den Nachmittag draussen verbringen? Hier wird jede einzeln
 * beantwortet und einzeln abgestuft.
 *
 * Dieselbe Bauweise wie lib/seo/air-guidance, und bewusst dieselben Woerter: die Kacheln lesen
 * ihre Beschriftung aus den Tabellen, die die Luftqualitaetsseite schon in 34 Sprachen fuellt.
 *
 * Die Staffelung folgt der Logik der Hitzephysiologie: wer schlechter schwitzt oder Kreislauf-
 * probleme hat, ist eine Stufe frueher betroffen als alle uebrigen, und koerperliche Anstrengung
 * kippt frueher als blosses Draussensein — bei gleicher Umgebung erzeugt sie die zusaetzliche
 * Waerme, die der Koerper dann nicht mehr los wird.
 */
import type { AirVerdict } from "./air-guidance";
import type { HeatStressLevel } from "@/lib/heatstress-server";

/** Die drei Fragen, die die Kacheln beantworten. */
export type HeatTopic = "sensitive" | "sport" | "outdoor";

// Index = Hitzestress-Stufe (0 keine … 4 extrem).
const LADDER: Record<HeatTopic, readonly AirVerdict[]> = {
  // Aeltere Menschen, Kleinkinder, Herz- und Kreislauferkrankte: eine Stufe frueher.
  sensitive: ["ok", "limit", "limit", "avoid", "avoid"],
  // Sport erzeugt Waerme, die bei hoher Feuchte nicht mehr abgegeben werden kann.
  sport: ["ok", "ok", "limit", "avoid", "avoid"],
  // Ein langer Aufenthalt im Schatten bleibt am laengsten vertretbar — bis die Luft selbst
  // den Koerper nicht mehr kuehlt.
  outdoor: ["ok", "ok", "limit", "limit", "avoid"],
};

export const HEAT_TOPICS: readonly HeatTopic[] = ["sensitive", "sport", "outdoor"];

/** Empfehlung fuer eine Frage bei dieser Hitzestress-Stufe. */
export function heatVerdict(topic: HeatTopic, level: HeatStressLevel | number): AirVerdict {
  const ladder = LADDER[topic];
  const i = Math.max(0, Math.min(ladder.length - 1, Math.round(level)));
  return ladder[i];
}
