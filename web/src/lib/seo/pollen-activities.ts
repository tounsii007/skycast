/**
 * Die vier Alltagsfragen der Allergiker-Ampel, jede mit ihrer EIGENEN Staffel.
 *
 * Bis v1.33.86 trugen drei der vier Kacheln schlicht das Tagesurteil: Joggen, Fenster oeffnen
 * und "langer Aufenthalt draussen" standen immer auf derselben Stufe, nur die Waesche rechnete
 * eigenstaendig. Vier Kacheln, die dasselbe sagen, sind eine Kachel mit drei Kopien — und sie
 * sagen das Falsche: Joggen heisst tiefes Atmen ueber eine halbe Stunde und kippt frueher als
 * ein Nachmittag im Garten, und Lueften wird durch Regen besser statt schlechter.
 *
 * Index = Pollenrang des staerksten Allergens (0 keine … 4 sehr hoch).
 */
import type { AmpelTone } from "@/components/seo/PollenAmpel";

export type PollenActivity = "jog" | "windows" | "laundry" | "outdoor";

const LADDER: Record<PollenActivity, readonly AmpelTone[]> = {
  // Tiefes Atmen ueber eine halbe Stunde: kippt als erstes — schon bei "gering" nicht mehr
  // uneingeschraenkt, ab "hoch" abzuraten.
  jog: ["good", "mod", "mod", "poor", "poor"],
  // Lueften laesst Aussenluft herein — aber kurzes Stosslueften bleibt laenger vertretbar als
  // Sport, und nach Regen ist die Luft gewaschen (siehe `rain` unten).
  windows: ["good", "good", "mod", "poor", "poor"],
  // Waesche traegt Pollen ins Haus, und Regen macht sie nass: sie rechnet mit beidem.
  laundry: ["good", "good", "mod", "poor", "poor"],
  // Ein langer Aufenthalt draussen ist ruhiges Atmen, aber viele Stunden davon.
  outdoor: ["good", "good", "mod", "poor", "poor"],
};

const STEP: AmpelTone[] = ["good", "mod", "poor"];
const up = (t: AmpelTone): AmpelTone => STEP[Math.max(0, STEP.indexOf(t) - 1)];
const down = (t: AmpelTone): AmpelTone => STEP[Math.min(STEP.length - 1, STEP.indexOf(t) + 1)];

/**
 * Stufe einer Aktivitaet beim gegebenen Pollenrang.
 *
 * `rain` = im Fenster dieser Seite ist Regen zu erwarten. Er waescht die Luft (Lueften wird eine
 * Stufe besser), macht die Waesche draussen aber unbrauchbar (eine Stufe schlechter, mindestens
 * "mittel"). Fuer Sport und Aufenthalt bleibt er ohne Wirkung — wer im Regen laeuft, laeuft
 * trotzdem durch die Pollen davor und danach.
 */
export function pollenActivityLevel(activity: PollenActivity, rank: number, rain: boolean): AmpelTone {
  const ladder = LADDER[activity];
  const base = ladder[Math.max(0, Math.min(ladder.length - 1, Math.round(rank)))];
  if (!rain) return base;
  if (activity === "windows") return up(base);
  if (activity === "laundry") return base === "good" ? "mod" : down(base);
  return base;
}
