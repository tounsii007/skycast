/**
 * Zeit bis zum Sonnenbrand, aus dem UV-Index und dem Hauttyp.
 *
 * Der UV-Index ist eine Zahl ohne Einheit — "8,9" sagt niemandem, wie lange er draussen bleiben
 * kann. Die Umrechnung macht daraus eine Dauer, und zwar je Fitzpatrick-Typ eine andere: genau
 * der Unterschied, den eine Skala mit einer einzigen Zahl verschweigt.
 *
 * Rechnung (Standardansatz der WHO/ICNIRP-Literatur):
 *   UV-Index 1 entspricht 25 mW/m² erythemwirksamer Bestrahlungsstaerke.
 *   Minuten = MED [J/m²] / (UVI · 0,025 W/m² · 60 s)
 * MED ist die minimale Erythemdosis — die Dosis, ab der ungeschuetzte Haut sichtbar rot wird.
 * Die Werte je Typ sind die gaengigen Richtwerte (200 J/m² fuer Typ I bis 1000 fuer Typ VI).
 *
 * Bewusst konservativ zu lesen: ungeschuetzte Haut, Mittagssonne, keine Reflexion durch Schnee,
 * Sand oder Wasser. Die Ansicht schreibt das als Fussnote dazu.
 */

/** Fitzpatrick-Hauttypen I–VI. */
export const SKIN_TYPES = [1, 2, 3, 4, 5, 6] as const;
export type SkinType = (typeof SKIN_TYPES)[number];

/** Minimale Erythemdosis je Hauttyp in J/m². */
const MED: Record<SkinType, number> = { 1: 200, 2: 250, 3: 350, 4: 450, 5: 600, 6: 1000 };

/** Roemische Ziffer des Typs — in jeder Sprache dieselbe, also ohne Uebersetzung. */
export const SKIN_NUMERAL: Record<SkinType, string> = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI" };

/**
 * Minuten bis zum Sonnenbrand bei diesem UV-Index, oder `null`, wenn die Frage sich nicht
 * stellt (kein Wert, oder UV unter 1 — dann dauert es laenger als ein Tag Licht hat).
 */
export function burnMinutes(uvi: number | null, type: SkinType): number | null {
  if (uvi == null || !Number.isFinite(uvi) || uvi < 1) return null;
  return Math.round(MED[type] / (uvi * 0.025 * 60));
}

/**
 * Wie dringlich diese Dauer ist — fuer die Farbe der Kachel. Die Schwellen sind die
 * Alltagsgroessen, in denen Leute planen: eine Viertelstunde, eine halbe, eine ganze.
 * 0 gelassen … 3 kritisch.
 */
export function burnUrgency(minutes: number | null): 0 | 1 | 2 | 3 {
  if (minutes == null) return 0;
  if (minutes < 15) return 3;
  if (minutes < 30) return 2;
  if (minutes < 60) return 1;
  return 0;
}
