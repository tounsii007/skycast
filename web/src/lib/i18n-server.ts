// Server-safe UI-string lookup for the SAME tables the client `useT` uses (STRINGS +
// EXTRA, the latter already merged with the ja/ko/vi/zh locale modules). i18n.tsx is a
// "use client" module and can't be imported by server components; this pure function
// gives server components (localized app-view routes, their metadata) access to the
// page.*/nav.* keys without pulling the client runtime. Resolution mirrors useT:
// STRINGS[code] → EXTRA[code] → base subtag → English fallback → the raw key.
//
// Client components use it too, through the `translate`/`tFor` aliases re-exported by
// lib/i18n — the SSR render of a client component needs exactly this lookup, because
// LocaleProvider only resolves the visitor's language in a layout effect and `useLocale()`
// therefore returns "en" during SSR. A visitor never sees that render; a crawler sees
// nothing else. Keeping ONE implementation matters: if the server and client resolutions
// ever disagreed, the SSR HTML and the hydrated tree would differ and React would report
// a hydration mismatch.
import { EXTRA } from "./i18n-extra";
import { STRINGS } from "./i18n-strings";

export function tstr(code: string, key: string): string {
  // The base subtag is tried before English so a regional code we don't ship a table for
  // (de-AT, pt-BR) still lands on its own language rather than on English.
  const base = code.split("-")[0];
  return (
    STRINGS[code]?.[key] ??
    EXTRA[code]?.[key] ??
    STRINGS[base]?.[key] ??
    EXTRA[base]?.[key] ??
    STRINGS.en?.[key] ??
    EXTRA.en?.[key] ??
    key
  );
}

/** `tstr` under the name client-side callers know it by. */
export const translate = tstr;

/** Curried `tstr` — a drop-in for the `t` a component gets from `useLocale()`. */
export function tFor(code: string): (key: string) => string {
  return (key) => tstr(code, key);
}
