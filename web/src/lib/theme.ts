// Theme model (ADR-0005): die CSS ist dark-first — die dunklen Werte stehen auf `:root`, die
// hellen als Ueberschreibung unter html[data-theme="light"]. Die VORGABE ist seit 03.09.2026
// trotzdem HELL: wer die Seite zum ersten Mal oeffnet, bekommt den hellen Hintergrund.
//
// Das ist bewusst kein `system`. Betreiberentscheidung: "beim Besuchen der Seite sollte
// standardmaessig der helle Hintergrund aktiviert und nicht der dunklere" — also auch dann hell,
// wenn das Betriebssystem auf Dunkelmodus steht. Wer es anders will, klickt einmal um; die Wahl
// liegt danach in localStorage und ueberlebt jeden Besuch.
//
// Die CSS bleibt dark-first, weil das Umdrehen ~200 Variablen und jede `dark:`-Regel beruehrt
// haette. Stattdessen stempeln der SSR-Baum (RootDocument) und das No-Flash-Skript
// data-theme="light", und die vorhandene Ueberschreibung greift. This module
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

/** Read the stored preference; anything unknown/absent falls back to `light`.
 *
 *  Bis 03.09.2026 war der Rueckfall `dark`. Wer schon einmal da war, hat eine gespeicherte
 *  Praeferenz und merkt nichts — die Aenderung betrifft ausschliesslich Erstbesucher und
 *  Besucher mit geblocktem Speicher. */
export function readStoredTheme(storage: Pick<Storage, "getItem"> | null): ThemePreference {
  try {
    const raw = storage?.getItem(THEME_STORAGE_KEY);
    return isThemePreference(raw) ? raw : "light";
  } catch {
    return "light"; // Speicher blockiert (privates Fenster) — dieselbe Vorgabe wie oben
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

/** The pre-hydration script (inlined into <head> by RootDocument) — kept here so the logic
 *  exists exactly once and the layout imports a constant string. Minified by hand; MUST stay
 *  dependency-free and throw-safe.
 *
 *  Seit 03.09.2026 ist die Bedingung UMGEDREHT: dunkel nur noch, wenn es ausdruecklich so
 *  gespeichert ist oder die Praeferenz `system` lautet UND das System dunkel will. Alles andere
 *  — kein Eintrag, unbekannter Wert, geworfene Ausnahme — ist hell.
 *
 *  Das Skript ist trotzdem nicht die einzige Absicherung: RootDocument liefert `data-theme` schon
 *  im SSR-Markup mit. Ein Besucher mit abgeschaltetem JavaScript bekommt sonst die dark-first-CSS
 *  von `:root` zu sehen — also genau das Gegenteil der Vorgabe. */
export const THEME_NO_FLASH_SCRIPT =
  `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});` +
  `var r=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';` +
  `document.documentElement.dataset.theme=r;}catch(e){document.documentElement.dataset.theme='light';}`;
