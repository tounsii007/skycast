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
