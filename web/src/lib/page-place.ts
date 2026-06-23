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
export type PagePlace = { name: string; countryCode: string; admin1?: string } | null;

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
