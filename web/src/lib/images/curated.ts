/**
 * KURATIERTE ORTSBILDER — Prioritaet 1 in der Kette aus §6.
 *
 * "1. bereits kuratiertes/gespeichertes Ortsbild" steht dort vor Pexels, und das ist keine
 * Rangfolge der Bequemlichkeit, sondern der Verantwortung: fuer die zwanzig Orte, die den
 * meisten Verkehr tragen, soll nicht ein Bewertungsautomat entscheiden, welches Foto die Stadt
 * repraesentiert.
 *
 * Diese Tabelle ist bewusst LEER ausgeliefert. Ein von Hand gepflegter Eintrag braucht ein
 * konkret geprueftes Foto — Fotograf, Lizenz, Bildausschnitt —, und ein erfundener Eintrag
 * waere eine erfundene Quellenangabe. Die Struktur steht, damit der erste echte Eintrag nur
 * noch eine Zeile ist; gefuellt wird sie, wenn die Bilder ausgesucht sind.
 *
 * `objectPosition` ist der eigentliche Grund, warum es diese Tabelle gibt (§4): das Marburger
 * Schloss steht im oberen Drittel des Bildes, und ein `center` schneidet es in einem
 * 2:1-Rahmen ab. Ein Automat kann das nicht wissen, ein Mensch sieht es sofort.
 */
import type { LocationHeroImage } from "./types";

/** Schluessel: `<cc>:<slug>` — siehe PlaceKey in types.ts. */
export const CURATED_HERO_IMAGES: Record<string, LocationHeroImage> = {
  // Beispiel fuer die Form (auskommentiert, weil das Foto noch nicht ausgesucht ist):
  //
  // "de:marburg": {
  //   placeKey: "de:marburg",
  //   provider: "curated",
  //   providerImageId: "marburg-schloss",
  //   imageUrl: "https://…",
  //   photographer: "…",
  //   photographerUrl: "https://…",
  //   providerUrl: "https://…",
  //   width: 2400, height: 1350,
  //   dominantColor: "#4a5c72",
  //   objectPosition: "50% 38%",      // das Schloss steht oben
  //   queryUsed: "curated",
  //   qualityScore: 1,
  //   verified: true,
  //   lastCheckedAt: "2026-09-20T00:00:00.000Z",
  //   place: "Marburg, Germany",
  // },
};

/** Das kuratierte Bild eines Ortes, falls eines gepflegt ist. */
export function curatedHero(placeKey: string | undefined): LocationHeroImage | null {
  if (!placeKey) return null;
  return CURATED_HERO_IMAGES[placeKey] ?? null;
}
