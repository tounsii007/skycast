"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";

export type TempUnit = "c" | "f";
export type WindUnit = "kmh" | "mph";
export type Theme = "dark" | "light" | "system";

interface SettingsState {
  theme: Theme;
  unit: TempUnit;
  wind: WindUnit;
  favorites: string[]; // city slugs
  setTheme: (t: Theme) => void;
  setUnit: (u: TempUnit) => void;
  setWind: (w: WindUnit) => void;
  toggleFavorite: (slug: string) => void;
}

const Ctx = createContext<SettingsState | null>(null);

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  const resolved =
    theme === "system"
      ? window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"
      : theme;
  root.setAttribute("data-theme", resolved);
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [unit, setUnitState] = useState<TempUnit>("c");
  const [wind, setWindState] = useState<WindUnit>("kmh");
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    try {
      const t = (localStorage.getItem("wg-theme") as Theme) || "dark";
      const u = (localStorage.getItem("wg-unit") as TempUnit) || "c";
      const w = (localStorage.getItem("wg-wind") as WindUnit) || "kmh";
      const f = JSON.parse(localStorage.getItem("wg-fav") || "[]");
      setThemeState(t); setUnitState(u); setWindState(w); setFavorites(Array.isArray(f) ? f : []);
      applyTheme(t);
    } catch { /* ignore */ }
  }, []);

  const setTheme = useCallback((t: Theme) => { setThemeState(t); localStorage.setItem("wg-theme", t); applyTheme(t); }, []);
  const setUnit = useCallback((u: TempUnit) => { setUnitState(u); localStorage.setItem("wg-unit", u); }, []);
  const setWind = useCallback((w: WindUnit) => { setWindState(w); localStorage.setItem("wg-wind", w); }, []);
  const toggleFavorite = useCallback((slug: string) => {
    setFavorites((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      localStorage.setItem("wg-fav", JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <Ctx.Provider value={{ theme, unit, wind, favorites, setTheme, setUnit, setWind, toggleFavorite }}>
      {children}
    </Ctx.Provider>
  );
}

export function useSettings(): SettingsState {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSettings must be used within SettingsProvider");
  return c;
}
