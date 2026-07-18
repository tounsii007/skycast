// Server-safe UI-string lookup for the SAME tables the client `useT` uses (STRINGS +
// EXTRA, the latter already merged with the ja/ko/vi/zh locale modules). i18n.tsx is a
// "use client" module and can't be imported by server components; this pure function
// gives server components (localized app-view routes, their metadata) access to the
// page.*/nav.* keys without pulling the client runtime. Resolution mirrors useT:
// STRINGS[code] → EXTRA[code] → English fallback → the raw key.
import { EXTRA } from "./i18n-extra";
import { STRINGS } from "./i18n-strings";

export function tstr(code: string, key: string): string {
  return (
    STRINGS[code]?.[key] ??
    EXTRA[code]?.[key] ??
    STRINGS.en?.[key] ??
    EXTRA.en?.[key] ??
    key
  );
}
