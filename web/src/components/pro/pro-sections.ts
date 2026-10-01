/**
 * Die Regeln der einklappbaren Gruppen des Profi-Boards — als reine Funktionen, damit sie
 * pruefbar sind, ohne das ganze Board zu montieren.
 *
 * Das Board sind sechzehn Fachkarten; einspaltig untereinander ergibt das einen sehr langen
 * Lauf (gemessen 01.10.2026 bei 390 px: 7.521 px), und wer wegen EINES Fachs gekommen ist —
 * Solarertrag, Flugwetter, Garten — scrollt an allem anderen vorbei. Eingeklappt steht statt
 * der Gruppe ihre Zeile.
 */

/** Die Gruppen in ihrer Reihenfolge auf dem Board. `marine` erscheint nur an der Kueste. */
export const SECTION_IDS = ["energy", "hazards", "garden", "sky", "marine"] as const;
export type SectionId = (typeof SECTION_IDS)[number];
export type SectionState = Record<string, boolean>;

/**
 * Welche Gruppen auf dem Telefon offen stehen, solange niemand etwas anderes gewaehlt hat.
 *
 * Die ERSTE offen, die uebrigen zu. Alles offen hiesse, dass der Ausklapper beim ersten Besuch
 * nichts tut — und genau der lange erste Lauf war der Anlass. Alles zu hiesse, dass das Board
 * leer aussieht; die offene erste Gruppe zeigt das Muster, ohne dass es jemand erklaeren muss.
 * Die Stundenkarte steht ohnehin ueber allen Gruppen und bleibt immer sichtbar.
 */
export const SECTION_DEFAULT: SectionState = {
  energy: true,
  hazards: false,
  garden: false,
  sky: false,
  marine: false,
};

/** Dieselbe Schreibweise wie die uebrigen Schluessel der App (`weathervio.place`, `.theme`). */
export const SECTION_KEY = "weathervio.pro.sections";

/**
 * Ist diese Gruppe aufgeklappt?
 *
 * Ab `sm` IMMER — dort gibt es keinen Schalter, der eine zugeklappte Gruppe zurueckholen
 * koennte. Ohne diese Klammer waere ein Besucher, der auf dem Telefon alles zuklappt und
 * dieselbe Seite am Schreibtisch oeffnet, vor einem fast leeren Board gestanden.
 */
export function sectionIsOpen(id: string, state: SectionState, small: boolean): boolean {
  if (!small) return true;
  return state[id] === true;
}

/**
 * Den gespeicherten Zustand ueber die Vorgabe legen.
 *
 * Nur BEKANNTE Gruppen und nur echte Wahrheitswerte: der Speicher ist fremde Hand (ein alter
 * Stand, ein anderer Tab, ein von Hand gesetzter Eintrag). Ein Schluessel, den es nicht mehr
 * gibt, darf nichts aufmachen; ein `"false"` als Zeichenkette darf nicht als wahr durchgehen.
 * Die uebergebene Vorgabe bleibt unberuehrt.
 */
export function mergeStoredSections(defaults: SectionState, stored: unknown): SectionState {
  const next: SectionState = { ...defaults };
  if (!stored || typeof stored !== "object" || Array.isArray(stored)) return next;
  const roh = stored as Record<string, unknown>;
  for (const id of Object.keys(defaults)) {
    if (typeof roh[id] === "boolean") next[id] = roh[id];
  }
  return next;
}
