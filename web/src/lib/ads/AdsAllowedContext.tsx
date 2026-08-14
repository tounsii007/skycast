"use client";

import { createContext, useContext, type ReactNode } from "react";

/**
 * Page-level ad monetizability — the "thin long-tail" gate.
 *
 * AdSense forbids ads on low-value / scaled content. Our small-town long-tail
 * pages (below the population / index-value gate) render `noindex,follow` and
 * must ALSO stay ad-free so a policy reviewer never lands on a thin page with
 * ads. This context carries ONE boolean per page: "may ad units inside this
 * page render at all?". Every `AdUnit` reads it and fails closed when false, so
 * a view only has to declare monetizability ONCE at its root instead of
 * threading a prop into every individual ad slot.
 *
 * The rule is deliberately the mirror of indexability — "monetize only what we
 * index" — so a page is fed the SAME signal that decides its robots meta
 * (`citySecondaryIndexable` / `cityMicroNicheIndexable`).
 *
 * Default `true`: a page that does not wrap itself in the provider is
 * unaffected (strong pages, hubs, and the marketing surface keep ads). Only the
 * thin pages opt OUT by providing `false`.
 */
const AdsAllowedContext = createContext<boolean>(true);

export function AdsAllowedProvider({
  value,
  children,
}: {
  value: boolean;
  children: ReactNode;
}) {
  return <AdsAllowedContext.Provider value={value}>{children}</AdsAllowedContext.Provider>;
}

/** Whether ad units on the current page may render (see AdsAllowedProvider). */
export function useAdsAllowed(): boolean {
  return useContext(AdsAllowedContext);
}
