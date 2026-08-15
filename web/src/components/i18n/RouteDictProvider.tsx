"use client";

import { createContext, useContext, type ReactNode } from "react";

type Dict = Record<string, string>;

// The ROUTE language's complete dictionary, seeded server-side by the /<lang>/ layout (which
// passes mergedDict(lang) as a prop — plain data, NOT a static import). This is what lets the
// components that SSR in the route language (PageHeading, ViewFaq, ViewBreadcrumb, the hub
// explorers, …) keep their route-language SSR WITHOUT importing the ~1.6 MB all-languages table
// into the client bundle: the one route locale travels as ~50 KB of hydration data instead.
// Exported so LocaleProvider's `t` can fall back to it during SSR, where its own serialized
// dicts are necessarily empty (they are read from the DOM, which does not exist yet).
export const RouteDictCtx = createContext<Dict | null>(null);

export function RouteDictProvider({ dict, children }: { dict: Dict; children: ReactNode }) {
  return <RouteDictCtx.Provider value={dict}>{children}</RouteDictCtx.Provider>;
}

/**
 * A lookup for the ROUTE language, seeded by the /<lang>/ layout. Every shipped locale is
 * complete (enforced by the i18n-coverage tests), so a lookup always resolves; the raw key is
 * only a last resort. Components use it exactly where they used to call `tstr(propLang, …)`:
 *
 *     const tRoute = useRouteDict();
 *     const tr = (k) => (propLang ? tRoute(k) : t(k));   // t = useLocale().t (English root)
 *
 * On routes WITHOUT the provider (the un-prefixed English tree) callers guard on `propLang` and
 * use the app-locale `t` instead, so the null-context no-op here is never reached in practice.
 */
export function useRouteDict(): (key: string) => string {
  const dict = useContext(RouteDictCtx);
  return (key: string) => dict?.[key] ?? key;
}
