// Language-explicit string lookup, usable from BOTH server and client code.
//
// This lives outside lib/i18n.tsx on purpose: that module carries "use client", and a function
// exported from a client module cannot be CALLED by a server component — React hands the server
// a client reference, not the function. ViewExplore is a server component and needs exactly this
// lookup, so the pure part lives here and i18n.tsx re-exports it for existing client callers.
import { EXTRA } from "./i18n-extra";
import { STRINGS } from "./i18n-strings";

/**
 * Translate for an EXPLICIT language, outside React state.
 *
 * The LocaleProvider resolves the visitor's language in a layout effect, so `useLocale()` returns
 * "en" during SSR — invisible in the app (the client re-renders before paint) but decisive for
 * SEO: a crawler only ever sees that first, English render. A localized /<lang>/ route knows its
 * language from the URL and can pass it here, so the SSR HTML is already in the right language.
 *
 * Same resolution order as the provider's `t`: exact code, then the extra table, then English,
 * then the raw key. A base subtag is tried too, so "de-AT" still finds the German strings.
 */
export function translate(code: string, key: string): string {
  const base = code.split("-")[0];
  return (
    STRINGS[code]?.[key] ??
    EXTRA[code]?.[key] ??
    STRINGS[base]?.[key] ??
    EXTRA[base]?.[key] ??
    STRINGS.en[key] ??
    EXTRA.en[key] ??
    key
  );
}

/** Curried `translate` — drop-in for the `t` a component gets from `useLocale()`. */
export function tFor(code: string): (key: string) => string {
  return (key) => translate(code, key);
}
