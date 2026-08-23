"use client";

import { useSyncExternalStore } from "react";

// Has this component finished hydrating?
//
// Four components needed the same thing: render a deterministic value on the server AND on the
// hydration pass (so the HTML matches), then swap to a client-only one — the visitor's month, a
// random shuffle seed, their detected place. Each did it with `useState(false)` plus
// `useEffect(() => setMounted(true), [])`, which works but costs a second render pass on every
// mount and is what react-hooks/set-state-in-effect flags.
//
// useSyncExternalStore does it without state: React reads the SERVER snapshot while hydrating and
// swaps to the client one immediately after, so there is no mismatch and no effect. Same reasoning
// as the platform probe in TopBar, lifted here because it is not a one-off.
//
// The store never changes, so `subscribe` returns a no-op unsubscribe and is never called back.
const HYDRATED = {
  subscribe: () => () => {},
  get: () => true,
  server: () => false,
};

/** `false` on the server and during hydration, `true` from the first post-hydration render on. */
export function useHydrated(): boolean {
  return useSyncExternalStore(HYDRATED.subscribe, HYDRATED.get, HYDRATED.server);
}
