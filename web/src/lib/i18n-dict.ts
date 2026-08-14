// SERVER-ONLY helper: builds ONE locale's COMPLETE UI dictionary from the full
// STRINGS + EXTRA tables. This is the bridge for the per-locale i18n split — instead
// of shipping all 34 languages in the client bundle (via i18n.tsx's static import),
// the server serializes only the ACTIVE locale's merged dict into the page and the
// switch path fetches other locales from /api/i18n/<locale>, both built here.
//
// NEVER import this from a client component — it pulls the full ~1.6 MB EXTRA table.
// Client code gets a single serialized locale (see LocaleProvider), not this module.
import { EXTRA } from "./i18n-extra";
import { STRINGS } from "./i18n-strings";

export type Dict = Record<string, string>;

/**
 * The COMPLETE merged UI dictionary for one locale, as a flat key→string map.
 *
 * Layering mirrors tstr()'s per-key precedence, flattened into one object so a
 * single client-side lookup (dict[key]) reproduces the same result the server
 * resolved: base-subtag first, then the exact region code, with STRINGS layered
 * over EXTRA on top (the i18n-no-shadow test guarantees they never collide, so the
 * order only matters for a hypothetical regional override). A regional code we ship
 * no table for (e.g. de-AT) collapses onto its base language (de), never English.
 */
export function mergedDict(code: string): Dict {
  const base = code.split("-")[0];
  return {
    ...(EXTRA[base] ?? {}),
    ...(EXTRA[code] ?? {}),
    ...(STRINGS[base] ?? {}),
    ...(STRINGS[code] ?? {}),
  };
}

/** Base locale codes we actually ship a table for (en, de, fr, …) — the set the
 *  /api/i18n route prerenders and validates against. Derived from the tables so it
 *  can never drift from the real coverage. */
export const DICT_LOCALES: string[] = Array.from(
  new Set([...Object.keys(STRINGS), ...Object.keys(EXTRA)]),
);
