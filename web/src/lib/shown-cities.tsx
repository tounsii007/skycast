"use client";

// Cross-component registry of cities already shown as suggestions on the overview page, so a
// given city is never offered twice. CitySurroundings (0–25 km) and NearbyCities (25–70 km)
// register the coordinates they display; WorldMetros ("Worldwide") reads them and drops any
// famous metro that coincides with one already shown nearby (e.g. Frankfurt appearing both as a
// nearby city and in the worldwide strip). Coordinate-based so it matches across the two
// different city datasets even when the names differ ("Frankfurt am Main" vs "Frankfurt").
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export interface ShownCoord {
  lat: number;
  lon: number;
}

interface ShownCitiesCtx {
  coords: ShownCoord[];
  register: (source: string, coords: ShownCoord[]) => void;
}

const EMPTY: ShownCoord[] = [];
const Ctx = createContext<ShownCitiesCtx | null>(null);

export function ShownCitiesProvider({ children }: { children: ReactNode }) {
  const [bySource, setBySource] = useState<Record<string, ShownCoord[]>>({});

  const register = useCallback((source: string, coords: ShownCoord[]) => {
    setBySource((prev) => {
      const cur = prev[source];
      const same = !!cur && cur.length === coords.length && cur.every((c, i) => c.lat === coords[i].lat && c.lon === coords[i].lon);
      if (same) return prev;
      if (coords.length === 0) {
        if (!cur) return prev;
        const next = { ...prev };
        delete next[source];
        return next;
      }
      return { ...prev, [source]: coords };
    });
  }, []);

  const coords = useMemo(() => Object.values(bySource).flat(), [bySource]);
  const value = useMemo(() => ({ coords, register }), [coords, register]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Register the coordinates this component currently displays, under a stable `source` key.
 *  A no-op (safely) when rendered outside a provider. */
export function useRegisterShownCities(source: string, coords: ShownCoord[]): void {
  const ctx = useContext(Ctx);
  const register = ctx?.register;
  // Key on the coordinate list so the effect only fires when the displayed set actually changes.
  const key = coords.map((c) => `${c.lat},${c.lon}`).join("|");
  useEffect(() => {
    register?.(source, coords);
    return () => register?.(source, []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [register, source, key]);
}

/** All coordinates registered by sibling lists (empty outside a provider). */
export function useShownCities(): ShownCoord[] {
  return useContext(Ctx)?.coords ?? EMPTY;
}

/** Great-circle proximity test — true when the two points are within `maxKm`. */
export function withinKm(aLat: number, aLon: number, bLat: number, bLon: number, maxKm: number): boolean {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLon = toRad(bLon - aLon);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(s))) <= maxKm;
}
