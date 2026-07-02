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
  // SSR renders with the brand default; the pre-hydration script in layout.tsx
  // has already stamped the real data-theme before React wakes up, so this
  // state only needs to catch up on mount — no theme flash either way.
  const [theme, setThemeState] = useState<ThemePreference>("dark");
  const [prefersDark, setPrefersDark] = useState(true);

  useEffect(() => {
    setThemeState(readStoredTheme(window.localStorage));
    setPrefersDark(systemDark());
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
