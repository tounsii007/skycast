/**
 * DIE REISEZIELE IM BROWSER — eine nach Sprache geschnittene Scheibe statt 6,7 MB Quelltabellen.
 *
 * WARUM (gemessen 12.10.2026, docs/pagespeed-plan-2026-10-12.md, B3/B13). `TravelExplorer` war
 * der einzige echte Client-Pfad von `travel-data` (521 KB Quelle) und `travel-blurbs`
 * (33 Dateien, 6,2 MB) und holte beide in das Buendel von `/travel-weather` — 1.583 + 98 KB
 * brotli, mit JEDER Schlagzeile 33 mal im Chunk, einmal je Sprache. Jetzt kommt eine Sprache
 * als JSON von `/api/travel-destinations/<lang>`, unveraenderlich gecacht, nach dem Mounten.
 *
 * WARUM DAS HIER OHNE HYDRATIONSRISIKO GEHT: die Reiseziele stehen nicht im ausgelieferten HTML
 * (nachgemessen auf `/travel-weather` und den Sprachfassungen de/fr/ja: null Treffer, 27
 * Skeletons). Die Karten entstehen erst mit den Kurzberichten aus `/api/briefs`, und die haengen
 * ihrerseits an dieser Liste — es wird also nichts ersetzt, es kommt nur alles aus einer Quelle.
 *
 * Dasselbe Muster wie `place-i18n-client`: Modulebene statt React-State, weil die Listen aus
 * Renderfunktionen heraus synchron gelesen werden, und `useSyncExternalStore`, damit beim
 * Eintreffen neu gezeichnet wird.
 */
import { useSyncExternalStore } from "react";
import type { TravelDestinationsSlice, TravelListKey } from "./travel-destinations";

export type { TravelDestinationsSlice, TravelListKey };

// Die geladenen Scheiben, nach Basissprache.
const SLICES = new Map<string, TravelDestinationsSlice>();

let version = 0;
const listeners = new Set<() => void>();
export const travelDestinationsStore = {
  subscribe: (fn: () => void) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  get: () => version,
  server: () => 0,
};

function baseLang(locale: string): string {
  return (locale || "").split("-")[0];
}

/** Eine fertig geholte Scheibe einhaengen und alle Leser neu zeichnen lassen. */
export function installTravelDestinations(slice: TravelDestinationsSlice): void {
  SLICES.set(baseLang(slice.lang), slice);
  version += 1;
  for (const fn of listeners) fn();
}

/** Ist die Scheibe dieser Sprache schon da? */
export function hasTravelDestinations(locale: string): boolean {
  return SLICES.has(baseLang(locale));
}

/**
 * Die Scheibe dieser Sprache als HOOK — `null`, solange sie unterwegs ist.
 *
 * Das ist der Weg, den eine Komponente nehmen soll, und zwar aus einem bestimmten Grund: der
 * Speicher oben ist gewoehnlicher Modulzustand, den der React-Compiler nicht sehen kann. Ein
 * `travelDestinations(code)` im Renderkoerper, auch in einem `useMemo` mit der Version in den
 * Abhaengigkeiten, bleibt fuer ihn ein Aufruf, dessen Ergebnis nur von `code` abhaengt — und
 * die react-hooks-Regel nennt die Version dort folgerichtig eine „unnecessary dependency".
 * Hier dagegen IST die Scheibe der Schnappschuss des Speichers: React zeichnet neu, sobald er
 * sich meldet, und es gibt nichts zu memoisieren.
 *
 * `getSnapshot` muss referenziell stabil sein, sonst dreht React sich im Kreis — `SLICES.get()`
 * gibt genau dasselbe Objekt zurueck, bis `installTravelDestinations` es ersetzt.
 */
export function useTravelDestinationsSlice(locale: string): TravelDestinationsSlice | null {
  const base = baseLang(locale);
  return useSyncExternalStore(
    travelDestinationsStore.subscribe,
    () => SLICES.get(base) ?? null,
    () => null,
  );
}
