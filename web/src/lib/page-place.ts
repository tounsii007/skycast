import type { NavigationPlace } from "./local-view-path";

/**
 * Tiny client-only external store for the "place this page is about" — set by SEO
 * city pages (SetPagePlace) and read by the TopBar via useSyncExternalStore. Lets
 * a deep-linked /weather/<city> page show ITS city + country flag in the header
 * instead of the visitor's geolocated home, WITHOUT overwriting the saved place or
 * triggering a forecast refetch. Cleared on unmount so the home returns.
 *
 * Mutated only from client effects; on the server get() returns null (the header
 * falls back to the saved place), so there is no cross-request leakage.
 */
export type PagePlace = {
  name: string;
  countryCode: string;
  admin1?: string;
  navigationPlace?: NavigationPlace;
  /** The page place's CURRENT weather — lets the shell's animated background + accent follow
   *  the viewed/searched location (not the visitor's geolocated home). Omitted by pages that
   *  only want the header pill (then the bg keeps following the user's own forecast). */
  weatherCode?: number;
  isDay?: boolean;
  /** Die Seite handelt von einem LAND, nicht von einem Ort (z. B. /best-weather/germany). Dann
   *  zeigt die Kopfleiste den uebersetzten Laendernamen allein — `localizedCity` kennt keine
   *  Laender, und daneben stand sonst noch einmal das Land: "Germany · Deutschland". */
  isCountry?: boolean;
} | null;

let current: PagePlace = null;
const listeners = new Set<() => void>();

export const pagePlaceStore = {
  get: (): PagePlace => current,
  set: (p: PagePlace) => {
    current = p;
    for (const l of listeners) l();
  },
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};
