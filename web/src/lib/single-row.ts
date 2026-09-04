"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

// Gemessen wird VOR dem Paint. Sonst saehe ein Leser einen Wimpernschlag lang alle
// Kandidaten — zwei, drei Zeilen hoch — bevor gekappt wird. Auf dem Server gibt es kein
// Layout zu messen; dort waere useLayoutEffect nur eine Warnung (dieselbe Weiche wie in
// chart-tooltip.tsx).
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Tailwinds `sm` — dieselbe Kante, an der die Uebersicht ohnehin ihr Raster umstellt.
const BREIT = "(min-width: 640px)";

/**
 * Wie viele der gemessenen Kinder noch in der ersten Zeile stehen.
 *
 * Getrennt vom Haken, weil jsdom kein Layout hat: `offsetTop` ist dort immer 0, also liesse
 * sich die Regel am gerenderten Streifen nicht pruefen — an dieser Funktion schon.
 *
 * Ein Kind gehoert zur ersten Zeile, solange sein Abstand von oben der des ersten ist. Die
 * eine Pixel Toleranz faengt gebrochene Geraetepixel ab (skalierte Anzeigen runden
 * `offsetTop` nicht immer gleich). Wo die erste Zeile ANFAENGT, ist dabei egal — gemessen
 * wird gegen das erste Kind, nicht gegen null.
 *
 * Unter eins faellt das Ergebnis nie: das erste Kind kann nicht gegen sich selbst umbrechen.
 * Ein einzelner Chip, der fuer sich genommen schon zu breit ist, bleibt also stehen und
 * ueberhaengt — besser als eine leere Kategorie.
 */
export function firstRowCount(tops: readonly number[]): number {
  if (tops.length === 0) return 0;
  const umbruch = tops.findIndex((t) => t > tops[0] + 1);
  return umbruch === -1 ? tops.length : umbruch;
}

/**
 * Wie viele Kinder eines umbrechenden Flex-Containers in die ERSTE Zeile passen.
 *
 * Die Chip-Streifen der Uebersicht (Umgebung, Staedte in der Naehe, Weltweit) sollen auf
 * grossen Ansichten die Breite nutzen, die da ist — aber nie mehr als eine Zeile je
 * Kategorie. Eine feste Zahl kann das nicht leisten: ein Chip ist so breit wie sein
 * Ortsname plus Flagge plus Temperatur, und der Name ist in 34 Sprachen verschieden lang
 * ("Bad Nauheim" gegen "Bad Homburg vor der Hoehe"). Sieben Chips passen in Berlin und
 * brechen in Rio um. Also wird nicht geschaetzt, sondern gemessen.
 *
 * Ablauf: erst alle `max` Kandidaten rendern, dann `offsetTop` der Kinder vergleichen und
 * beim ersten Umbruch abschneiden. Der Messdurchlauf erreicht den Bildschirm nie, weil er
 * im Layout-Effekt korrigiert wird.
 *
 * Auf kleinen Ansichten wird gar nicht gemessen — dort gilt fest `small`, und das ist auch
 * der Startwert. Damit rendert der Server (und die erste Fassung nach der Hydration)
 * genau `small` Kinder: kein Aufblitzen einer dreizeiligen Liste auf dem Telefon, und weil
 * die Erweiterung auf grossen Ansichten INNERHALB einer Zeile bleibt, aendert sie keine
 * Hoehe und verschiebt nichts.
 *
 * `remeasure` ist alles, was die Chips breiter macht, ohne dass sich der Container
 * aendert — vor allem die nachgereichten Temperaturen. Aendert sich der Wert, wird neu
 * gemessen.
 *
 * Der ResizeObserver reagiert bewusst NUR auf Breitenaenderungen: die HOEHE aendert dieser
 * Haken selbst, sobald er kappt, und darauf zu reagieren waere eine Schleife.
 */
export function useSingleRow<T extends HTMLElement>(
  max: number,
  small: number,
  remeasure?: unknown,
): { ref: RefObject<T | null>; limit: number } {
  const ref = useRef<T>(null);
  // `messen` heisst: alle `max` rendern, gleich danach zaehlen. `n` ist das Ergebnis.
  const [stand, setStand] = useState<{ messen: boolean; n: number }>({ messen: false, n: small });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia(BREIT);
    const abgleich = () => setStand(mq.matches ? { messen: true, n: max } : { messen: false, n: small });
    abgleich();
    mq.addEventListener("change", abgleich);

    let letzteBreite = -1;
    const ro = typeof ResizeObserver === "undefined"
      ? null
      : new ResizeObserver((eintraege) => {
          const b = Math.round(eintraege[0].contentRect.width);
          if (b === letzteBreite) return;
          letzteBreite = b;
          if (mq.matches) setStand({ messen: true, n: max });
        });
    if (ro && ref.current) ro.observe(ref.current);

    return () => {
      mq.removeEventListener("change", abgleich);
      ro?.disconnect();
    };
  }, [max, small, remeasure]);

  useIsoLayoutEffect(() => {
    if (!stand.messen) return;
    const el = ref.current;
    if (!el) return;
    const kinder = Array.from(el.children) as HTMLElement[];
    if (kinder.length === 0) return;
    setStand({ messen: false, n: firstRowCount(kinder.map((k) => k.offsetTop)) });
  });

  return { ref, limit: stand.messen ? max : stand.n };
}
