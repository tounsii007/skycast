"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { GeoPlace, UnitSystem } from "./types";
import { reverseLocalizePlace } from "./geo-relocalize";
import { useLocale } from "./i18n";

const DEFAULT_PLACE: GeoPlace = {
  id: 5391959,
  name: "San Francisco",
  latitude: 37.7749,
  longitude: -122.4194,
  country: "United States",
  countryCode: "US",
  admin1: "California",
  timezone: "America/Los_Angeles",
  population: 864816,
  featureCode: "PPLA2",
};

interface LocationState {
  place: GeoPlace;
  setPlace: (p: GeoPlace) => void;
  recents: GeoPlace[];
  units: UnitSystem;
  setUnits: (u: UnitSystem) => void;
  toggleUnits: () => void;
}

const Ctx = createContext<LocationState | null>(null);

const PLACE_KEY = "skycast.place";
const UNITS_KEY = "skycast.units";
const RECENT_KEY = "skycast.recents";

export function LocationProvider({ children }: { children: ReactNode }) {
  const [place, setPlaceState] = useState<GeoPlace>(DEFAULT_PLACE);
  const [units, setUnitsState] = useState<UnitSystem>("metric");
  const [recents, setRecents] = useState<GeoPlace[]>([]);
  const { code } = useLocale();
  const relocalizedFor = useRef<string | null>(null);

  // Hydrate from localStorage once on mount, then auto-detect the current city.
  useEffect(() => {
    try {
      const p = localStorage.getItem(PLACE_KEY);
      if (p) setPlaceState(JSON.parse(p));
      const u = localStorage.getItem(UNITS_KEY);
      if (u === "metric" || u === "imperial") setUnitsState(u);
      const r = localStorage.getItem(RECENT_KEY);
      if (r) setRecents(JSON.parse(r));
    } catch {
      /* ignore corrupt storage */
    }
    detectCurrentLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-localize the saved place + recents whenever the language changes, so any
  // city / region / country reads in the active language (mobile parity). Uses
  // reverse-geocoding by coordinates, which is robust to the stored name's
  // script; id and coordinates are preserved so the forecast never re-fetches.
  // Idempotent per language.
  useEffect(() => {
    if (!code || relocalizedFor.current === code) return;
    relocalizedFor.current = code;
    const ctrl = new AbortController();
    let cancelled = false;
    (async () => {
      const [np, nr] = await Promise.all([
        reverseLocalizePlace(place, code, ctrl.signal),
        Promise.all(recents.map((r) => reverseLocalizePlace(r, code, ctrl.signal))),
      ]);
      if (cancelled) return;
      setPlaceState(np);
      setRecents(nr);
      try {
        localStorage.setItem(PLACE_KEY, JSON.stringify(np));
        localStorage.setItem(RECENT_KEY, JSON.stringify(nr));
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
      ctrl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  // On open: detect the precise current location and show its weather.
  const detectCurrentLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    const lang = (navigator.language || "en").split("-")[0];
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        let name = "Current location";
        let country = "";
        let cc = "";
        let admin1: string | undefined;
        try {
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=${lang}`,
          );
          const j = await res.json();
          name = j.city || j.locality || j.principalSubdivision || name;
          admin1 = j.principalSubdivision || undefined;
          country = j.countryName || "";
          cc = j.countryCode || "";
        } catch {}
        setPlace({
          id: Math.round(latitude * 1000 + longitude),
          name,
          latitude,
          longitude,
          country,
          countryCode: cc,
          admin1,
          timezone: "auto",
        });
      },
      () => {},
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const setPlace = (p: GeoPlace) => {
    setPlaceState(p);
    try {
      localStorage.setItem(PLACE_KEY, JSON.stringify(p));
    } catch {}
    setRecents((prev) => {
      const next = [p, ...prev.filter((x) => x.id !== p.id)].slice(0, 6);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const setUnits = (u: UnitSystem) => {
    setUnitsState(u);
    try {
      localStorage.setItem(UNITS_KEY, u);
    } catch {}
  };

  const value = useMemo<LocationState>(
    () => ({
      place,
      setPlace,
      recents,
      units,
      setUnits,
      toggleUnits: () => setUnits(units === "metric" ? "imperial" : "metric"),
    }),
    [place, recents, units],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLocation(): LocationState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useLocation must be used within LocationProvider");
  return ctx;
}
