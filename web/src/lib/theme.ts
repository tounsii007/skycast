// Theme model (ADR-0005): die CSS ist dark-first — die dunklen Werte stehen auf `:root`, die
// hellen als Ueberschreibung unter html[data-theme="light"].
//
// VORGABE seit 14.09.2026: `system`. Betreiberentscheidung: "bei dunklerem Modus im Browser,
// Handy oder Windows sollte automatisch das dunklere Design angewendet werden, sonst das helle".
// Ohne gespeicherte Wahl folgt die App also prefers-color-scheme, auch live, wenn das System
// umschaltet. Das hebt die Vorgabe vom 03.09.2026 auf ("immer hell, auch bei dunklem System").
// Ein Klick auf den Umschalter uebersteuert weiterhin; wer damit wieder beim Systemzustand
// ankommt, ist wieder auf `system` (siehe toggleTheme in theme-context.tsx).
//
// Die CSS bleibt dark-first, weil das Umdrehen ~200 Variablen und jede `dark:`-Regel beruehrt
// haette. Der SSR-Baum (RootDocument) stempelt data-theme="light" als Rueckfall fuer Besucher
// ohne JavaScript; das No-Flash-Skript setzt vor dem ersten Anstrich den echten Wert. This module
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

/** Read the stored preference; anything unknown/absent falls back to `system`.
 *
 *  Rueckfall-Geschichte: bis 03.09.2026 `dark`, bis 14.09.2026 `light`, seitdem `system`. Eine
 *  gespeicherte Wahl (nur ein Klick auf den Umschalter schreibt eine) bleibt unberuehrt — die
 *  Aenderung betrifft Besucher, die nie umgeschaltet haben, und Besucher mit geblocktem Speicher. */
export function readStoredTheme(storage: Pick<Storage, "getItem"> | null): ThemePreference {
  try {
    const raw = storage?.getItem(THEME_STORAGE_KEY);
    return isThemePreference(raw) ? raw : "system";
  } catch {
    return "system"; // Speicher blockiert (privates Fenster) — dieselbe Vorgabe wie oben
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
  // EVERY theme-color meta, not just the first. The document ships the standard media-scoped
  // PAIR — `(prefers-color-scheme: dark)` → #060914, `(prefers-color-scheme: light)` → #eef3fb —
  // and the browser uses the one whose media query MATCHES THE OS, not the one this function
  // happened to write. Writing only the first therefore did nothing whenever the chosen theme and
  // the operating system disagreed (a light OS with the app switched to dark kept light browser
  // chrome), and in the mirror case it wrote the LIGHT colour into the DARK-scoped tag — a value
  // that is wrong for the query it sits under. Stamping them all makes the visitor's choice win
  // whichever one the browser consults, which is the whole point of the meta.
  const metas = Array.from(doc.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'));
  if (metas.length === 0) {
    const meta = doc.createElement("meta");
    meta.name = "theme-color";
    doc.head.appendChild(meta);
    metas.push(meta);
  }
  for (const meta of metas) meta.content = THEME_COLORS[resolved];
}

/** The pre-hydration script (inlined into <head> by RootDocument) — kept here so the logic
 *  exists exactly once and the layout imports a constant string. Minified by hand; MUST stay
 *  dependency-free and throw-safe.
 *
 *  Seit 14.09.2026: dunkel, wenn es ausdruecklich so gespeichert ist ODER wenn nicht ausdruecklich
 *  hell gespeichert ist und das System dunkel will (kein Eintrag, `system`, unbekannter Wert).
 *  Der Speicher wird in einem EIGENEN try gelesen: ein blockierter Speicher (privates Fenster)
 *  folgt damit ebenfalls dem System, statt pauschal hell zu werden. Nur wenn auch matchMedia
 *  wirft, bleibt es beim hellen Rueckfall.
 *
 *  Das Skript ist nicht die einzige Absicherung: RootDocument liefert data-theme="light" schon im
 *  SSR-Markup mit. Ein Besucher mit abgeschaltetem JavaScript bekaeme sonst die dark-first-CSS von
 *  `:root` zu sehen, egal wie sein System steht. */
export const THEME_NO_FLASH_SCRIPT =
  `var t=null;try{t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});}catch(e){}` +
  `try{var r=t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';` +
  `document.documentElement.dataset.theme=r;}catch(e){document.documentElement.dataset.theme='light';}`;
