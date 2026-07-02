// Theme model (ADR-0005): the app is dark-first, with a light palette applied
// purely via CSS-variable overrides under html[data-theme="light"]. This module
// is the single source of truth for the preference storage key, the resolution
// rules and the DOM application — shared by the ThemeProvider (client), the
// pre-hydration no-flash script (layout.tsx, which inlines the same logic) and
// the unit tests.

/** What the user chose. `system` follows prefers-color-scheme live. */
export type ThemePreference = "dark" | "light" | "system";
/** What actually renders. */
export type ResolvedTheme = "dark" | "light";

export const THEME_STORAGE_KEY = "weathervio.theme";

/** Browser-chrome color per theme (meta theme-color follows the toggle so the
 *  address bar / PWA titlebar never clashes with the shell). Dark mirrors
 *  --color-bg; light mirrors the light --color-bg introduced with the palette. */
export const THEME_COLORS: Record<ResolvedTheme, string> = {
  dark: "#060914",
  light: "#eef3fb",
};

export function isThemePreference(v: unknown): v is ThemePreference {
  return v === "dark" || v === "light" || v === "system";
}

/** Read the stored preference; anything unknown/absent falls back to `dark`
 *  (the brand default — existing users keep the identity they know). */
export function readStoredTheme(storage: Pick<Storage, "getItem"> | null): ThemePreference {
  try {
    const raw = storage?.getItem(THEME_STORAGE_KEY);
    return isThemePreference(raw) ? raw : "dark";
  } catch {
    return "dark"; // storage blocked (private mode / permissions) — brand default
  }
}

export function resolveTheme(pref: ThemePreference, systemPrefersDark: boolean): ResolvedTheme {
  if (pref === "system") return systemPrefersDark ? "dark" : "light";
  return pref;
}

/** Apply a resolved theme to the document: the `data-theme` attribute drives
 *  every CSS-variable override; the theme-color meta keeps browser chrome in
 *  sync. Idempotent — safe to call on every preference/system change. */
export function applyTheme(doc: Document, resolved: ResolvedTheme): void {
  doc.documentElement.dataset.theme = resolved;
  let meta = doc.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = doc.createElement("meta");
    meta.name = "theme-color";
    doc.head.appendChild(meta);
  }
  meta.content = THEME_COLORS[resolved];
}

/** The pre-hydration script (inlined into <head> by layout.tsx) — kept here so
 *  the logic exists exactly once and the layout imports a constant string.
 *  Minified by hand; MUST stay dependency-free and throw-safe. It only sets
 *  data-theme (the meta tag is SSR'd dark and corrected by the provider on
 *  mount) so first paint is flash-free on both themes. */
export const THEME_NO_FLASH_SCRIPT =
  `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});` +
  `var r=t==='light'||(t==='system'&&matchMedia('(prefers-color-scheme: light)').matches)?'light':'dark';` +
  `document.documentElement.dataset.theme=r;}catch(e){document.documentElement.dataset.theme='dark';}`;
