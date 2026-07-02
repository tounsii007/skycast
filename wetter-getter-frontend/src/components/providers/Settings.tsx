"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";

export type TempUnit = "c" | "f";
export type WindUnit = "kmh" | "mph";
export type Theme = "dark" | "light" | "system";

// The "active location" — the city whose data every view follows. Persisted so that
// navigating from a city page to Pollen / Air quality / etc. keeps showing THAT city.
export interface ActiveLocation {
  name: string;
  lat: number;
  lon: number;
  cc?: string;
  slug?: string;
  countrySlug?: string;
  /** City this district belongs to (e.g. Wehrda → Marburg an der Lahn). */
  parent?: string | null;
}

interface SettingsState {
  theme: Theme;
  unit: TempUnit;
  wind: WindUnit;
  favorites: string[]; // city slugs
  location: ActiveLocation | null;
  setTheme: (t: Theme) => void;
  setUnit: (u: TempUnit) => void;
  setWind: (w: WindUnit) => void;
  toggleFavorite: (slug: string) => void;
  setLocation: (loc: ActiveLocation) => void;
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
  const [location, setLocationState] = useState<ActiveLocation | null>(null);

  useEffect(() => {
    try {
      const t = (localStorage.getItem("wg-theme") as Theme) || "dark";
      const u = (localStorage.getItem("wg-unit") as TempUnit) || "c";
      const w = (localStorage.getItem("wg-wind") as WindUnit) || "kmh";
      const f = JSON.parse(localStorage.getItem("wg-fav") || "[]");
      const l = JSON.parse(localStorage.getItem("wg-loc") || "null");
      setThemeState(t); setUnitState(u); setWindState(w); setFavorites(Array.isArray(f) ? f : []);
      // Only seed from storage if a child (SetActiveLocation for the current view) hasn't
      // already set it this commit — otherwise the stored (older) city would clobber the
      // one just viewed, since both effects fire in the same passive phase.
      if (l && typeof l.lat === "number") setLocationState((cur) => cur ?? l);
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
  const setLocation = useCallback((loc: ActiveLocation) => {
    setLocationState((prev) => {
      if (prev && prev.lat === loc.lat && prev.lon === loc.lon) return prev; // no-op → avoids re-render loops
      try { localStorage.setItem("wg-loc", JSON.stringify(loc)); } catch { /* ignore */ }
      return loc;
    });
  }, []);

  return (
    <Ctx.Provider value={{ theme, unit, wind, favorites, location, setTheme, setUnit, setWind, toggleFavorite, setLocation }}>
      {children}
    </Ctx.Provider>
  );
}

export function useSettings(): SettingsState {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSettings must be used within SettingsProvider");
  return c;
}
