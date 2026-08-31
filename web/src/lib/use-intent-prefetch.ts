"use client";

import { useCallback, useRef } from "react";
import { useRouter } from "next/navigation";

/**
 * Vorabruf bei ABSICHT statt bei Sichtbarkeit.
 *
 * Die Navigationselemente stehen bewusst auf `prefetch={false}`: die Seitenleiste hat ~35
 * Einträge und die untere Leiste ist auf jeder Seite sichtbar — mit dem Vorgabeverhalten zöge
 * allein das Laden der Startseite den Routenbaum jeder Vertikalen mit (bei /travel-weather
 * ~2,9 MB, die als „ungenutztes JavaScript“ liegen blieben). In der App-Router-Fassung heißt
 * `prefetch={false}` allerdings NIE — auch nicht beim Überfahren mit der Maus. Ergebnis: jede
 * Navigation begann bei null, und der Nutzer sah bis zur Antwort das alte Bild.
 *
 * Dieser Haken holt die Route in dem Moment, in dem der Nutzer sie ANSTEUERT — Zeiger
 * darüber, Finger aufgesetzt, Tastaturfokus. Das sind je Sitzung eine Handvoll Routen statt
 * fünfunddreißig beim Laden, und zwischen „Maus über dem Eintrag“ und „Klick“ liegen typisch
 * 200–400 ms, die der Vorabruf nutzt.
 *
 * Ein Ziel wird höchstens EINMAL geholt (die Menge unten); Next hält das Ergebnis selbst
 * vorrätig, ein zweiter Aufruf wäre nur Rauschen. Der Vorabruf ist im Entwicklungsmodus
 * ohnehin abgeschaltet — dort kostet der Haken nichts und tut nichts.
 */
export function useIntentPrefetch(): (href: string) => void {
  const router = useRouter();
  const seen = useRef<Set<string>>(new Set());
  return useCallback(
    (href: string) => {
      if (!href || seen.current.has(href)) return;
      seen.current.add(href);
      try {
        router.prefetch(href);
      } catch {
        // Ein fehlgeschlagener Vorabruf ist folgenlos: der Klick lädt die Route regulär.
        // Auf keinen Fall darf er den Zeiger-Handler abbrechen lassen.
      }
    },
    [router],
  );
}
