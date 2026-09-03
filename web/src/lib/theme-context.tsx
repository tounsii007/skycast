"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  applyTheme,
  readStoredTheme,
  resolveTheme,
  THEME_STORAGE_KEY,
  type ResolvedTheme,
  type ThemePreference,
} from "@/lib/theme";

type ThemeContextValue = {
  /** The stored preference (may be `system`). */
  theme: ThemePreference;
  /** What is actually rendering right now. */
  resolved: ResolvedTheme;
  setTheme: (t: ThemePreference) => void;
  /** Flip the RESOLVED theme (the one-button TopBar affordance). An explicit
   *  flip always stores an explicit preference — `system` is left by choice. */
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const systemDark = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;

export function ThemeProvider({ children }: { children: ReactNode }) {
  // SSR rendert mit der Vorgabe HELL (seit 03.09.2026, siehe lib/theme.ts); auf dem Client
  // wird die gespeicherte Praeferenz SYNCHRON gelesen — sonst wuerde ein Klick in den ersten
  // Frames nach dem Laden gegen den veralteten Startwert kippen. Frueher stand hier "dark".
  // on the client the stored preference is
  // read SYNCHRONOUSLY in the initializer — otherwise a click that lands in
  // the first frames after load would toggle off the stale "dark" default and
  // pick the wrong target theme. (The pre-hydration script in layout.tsx has
  // already stamped data-theme, so paint is correct either way; ThemeToggle
  // mount-guards its icon, so the server/client state difference never
  // reaches SSR markup.)
  const [theme, setThemeState] = useState<ThemePreference>(() =>
    typeof window === "undefined" ? "light" : readStoredTheme(window.localStorage),
  );
  // Auf dem Server `false`, nicht `true`: der SSR-Baum muss dieselbe Vorgabe tragen wie
  // RootDocument und das No-Flash-Skript, sonst rechnet der Provider im ersten Frame gegen ein
  // anderes Ergebnis als das, was schon auf dem Bildschirm steht.
  const [prefersDark, setPrefersDark] = useState(() =>
    typeof window === "undefined" ? false : systemDark(),
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => setPrefersDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const resolved = resolveTheme(theme, prefersDark);

  // Apply on every resolution change (covers mount catch-up, toggles, and live
  // OS switches while pref is `system`). applyTheme is idempotent.
  useEffect(() => {
    applyTheme(document, resolved);
  }, [resolved]);

  const setTheme = useCallback((t: ThemePreference) => {
    setThemeState(t);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, t);
    } catch {
      // storage blocked — the choice still applies for this page lifetime
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemePreference = resolveTheme(prev, systemDark()) === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // storage blocked — same as above
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ theme, resolved, setTheme, toggleTheme }),
    [theme, resolved, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
