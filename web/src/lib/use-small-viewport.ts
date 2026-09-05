"use client";

import { useCallback, useSyncExternalStore } from "react";

// Below Tailwind's `sm`. The whole homepage board is laid out against this same edge
// (`gap-3 sm:gap-4`, `grid-cols-2 sm:grid-cols-1`), so "small view" means the same thing to the
// motion rules as it does to the layout. 639.98 rather than 639: a fractional viewport width on a
// scaled display would otherwise fall between `max-width: 639px` and Tailwind's `min-width: 640px`
// and match NEITHER rule.
const SMALL = "(max-width: 639.98px)";

/**
 * Is the viewport a phone-sized one?
 *
 * `false` on the server and through hydration, then the real answer — the same
 * useSyncExternalStore shape as [[useHydrated]], for the same reason: the server cannot know the
 * viewport, so it must render the desktop branch and swap after hydration rather than guess and
 * mismatch. That is safe for MOTION specifically because nothing animates before hydration
 * anyway: framer-motion has not mounted, and the CSS half of the still-mode rule is a media query
 * that needs no JavaScript at all and is therefore already correct on the very first paint.
 *
 * Deliberately NOT a width read (`window.innerWidth < 640`): that is a layout-thrashing measure on
 * every call and does not update on rotation without a resize listener. matchMedia notifies.
 */
export function useSmallViewport(): boolean {
  const subscribe = useCallback((onChange: () => void) => {
    if (typeof window === "undefined" || !window.matchMedia) return () => {};
    const mql = window.matchMedia(SMALL);
    // `change` + addEventListener: `addListener` is the deprecated Safari <14 spelling and the
    // app's browser floor is above it (see the `matchMedia` uses in WeatherBackground / MapWeatherFx).
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return useSyncExternalStore(
    subscribe,
    () => (typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(SMALL).matches),
    () => false,
  );
}

// Ab hier ist eine Ansicht ein Schreibtisch: `lg`. Genau dort wird aus der gestapelten
// Spalte der Uebersicht eine echte Seitenspalte (`lg:grid-cols-3` in HomeBody), und nur dort
// steht neben dem Hauptinhalt Platz, den eine reine Schaukarte fuellen darf.
const LARGE = "(min-width: 1024px)";

/**
 * Ist die Ansicht schreibtischgross?
 *
 * Umgekehrte Vorsicht als bei [[useSmallViewport]]: der Server antwortet "nein". Das ist hier
 * die richtige Richtung, weil der einzige Aufrufer damit entscheidet, ob er eine faul geladene
 * Karte ueberhaupt EINBINDET. Ein "ja" waehrend der Hydration wuerde ihr Buendel auch auf dem
 * Telefon anfordern — auf genau dem Geraet, dem die Verzoegerung gilt. Auf dem Schreibtisch
 * erscheint die Karte dadurch eine Runde spaeter; sie laedt ohnehin erst nach der Hydration
 * (`ssr: false`), also kostet das dort nichts.
 */
export function useLargeViewport(): boolean {
  const subscribe = useCallback((onChange: () => void) => {
    if (typeof window === "undefined" || !window.matchMedia) return () => {};
    const mql = window.matchMedia(LARGE);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return useSyncExternalStore(
    subscribe,
    () => (typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(LARGE).matches),
    () => false,
  );
}

// Die beiden Kanten, an denen das Ergebnisraster seine Spaltenzahl aendert (grid-cols-1,
// `sm:grid-cols-2`, `xl:grid-cols-3` in TravelExplorer).
const ZWEI_SPALTEN = "(min-width: 640px)";
const DREI_SPALTEN = "(min-width: 1280px)";

/**
 * Wie viele Ergebnisse eine Ansicht auf einmal zeigt — und wie viele ein Klick nachlegt.
 *
 * Die Zahl folgt der SPALTENZAHL, nicht dem Geschmack: eine Spalte -> 3, zwei -> 4, drei -> 6.
 * So bringt jeder Klick genau zwei volle Reihen, und es bleibt nie eine halbe Reihe mit einer
 * einzelnen Karte stehen — der Anblick, an dem man merkt, dass eine Zahl geraten war.
 *
 * Auf dem Server steht die groesste Stufe. Das ist hier gefahrlos, weil die Karten ohnehin
 * erst entstehen, wenn die Kurzberichte da sind: es gibt keine server-gerenderte Liste, die
 * nach der Hydration zusammenfallen koennte.
 */
export function useResultStep(): number {
  const subscribe = useCallback((onChange: () => void) => {
    if (typeof window === "undefined" || !window.matchMedia) return () => {};
    const a = window.matchMedia(ZWEI_SPALTEN);
    const b = window.matchMedia(DREI_SPALTEN);
    a.addEventListener("change", onChange);
    b.addEventListener("change", onChange);
    return () => {
      a.removeEventListener("change", onChange);
      b.removeEventListener("change", onChange);
    };
  }, []);

  return useSyncExternalStore(
    subscribe,
    () => {
      if (typeof window === "undefined" || !window.matchMedia) return 6;
      if (window.matchMedia(DREI_SPALTEN).matches) return 6;
      return window.matchMedia(ZWEI_SPALTEN).matches ? 4 : 3;
    },
    () => 6,
  );
}
