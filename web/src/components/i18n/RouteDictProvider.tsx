"use client";

import { createContext, useContext, type ReactNode } from "react";

type Dict = Record<string, string>;

/**
 * The ROUTE language's complete dictionary, seeded server-side by the root layout (which passes
 * `mergedDict(lang)` as a prop — plain data, NOT a static import). This is what lets the
 * components that SSR in the route language (PageHeading, ViewFaq, ViewBreadcrumb, the hub
 * explorers, …) keep their route-language SSR WITHOUT importing the ~1.6 MB all-languages table
 * into the client bundle: the one route locale travels as ~45 KB of hydration data instead.
 *
 * IT IS ALSO THE ONLY COPY. This provider now sits ABOVE LocaleProvider, which seeds its own
 * `dicts` map from here rather than from a `<script data-wv-i18n>` island of the same language.
 * Before that, the same dictionary shipped THREE times on every page — once as the raw JSON
 * island, once escaped inside the RSC flight payload (an island rendered by a server component
 * appears there too), and once as this prop; a localized page carried two languages, so five
 * copies. Measured on /de/weather/germany/berlin (25.08.2026): 777 KB of HTML, ~260 KB of it
 * repeated dictionary. The locale travels WITH the dict for exactly this reason — LocaleProvider
 * has to know which key of its map to file it under.
 */
export interface RouteDict {
  /** The dictionary's language ("en" on the un-prefixed tree, the route locale otherwise). */
  locale: string;
  dict: Dict;
}

export const RouteDictCtx = createContext<RouteDict | null>(null);

export function RouteDictProvider({ locale, dict, children }: { locale: string; dict: Dict; children: ReactNode }) {
  // The value object is rebuilt per render, but this provider sits in the root layout and only
  // re-renders on a real navigation, where the dictionary genuinely may change.
  return <RouteDictCtx.Provider value={{ locale, dict }}>{children}</RouteDictCtx.Provider>;
}

/**
 * A lookup for the ROUTE language, seeded by the root layout. Every shipped locale is complete
 * (enforced by the i18n-coverage tests), so a lookup always resolves; the raw key is only a last
 * resort. Components use it exactly where they used to call `tstr(propLang, …)`:
 *
 *     const tRoute = useRouteDict();
 *     const tr = (k) => (propLang ? tRoute(k) : t(k));   // t = useLocale().t (English root)
 */
export function useRouteDict(): (key: string) => string {
  const ctx = useContext(RouteDictCtx);
  return (key: string) => ctx?.dict[key] ?? key;
}
