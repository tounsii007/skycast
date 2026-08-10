"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { GeoPlace, UnitSystem } from "./types";
import { reverseLocalizePlace } from "./geo-relocalize";
import { detectIpLocation, IP_FALLBACK_NAME } from "./geo-ip";
import { settleLocation } from "./location-gate";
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
  // `recents` is the SEARCH HISTORY ("Verlauf") — the most recent places the
  // user has explicitly selected, newest first. It is distinct from `favorites`.
  recents: GeoPlace[];
  // `favorites` is the user's hand-picked, starred set of places ("Favoriten").
  // A place can be in favorites without being in recents and vice versa.
  favorites: GeoPlace[];
  // Star toggle: add the place to favorites if absent, remove it if present.
  toggleFavorite: (p: GeoPlace) => void;
  // Whether a place id is currently starred (drives the glowing star UI).
  isFavorite: (id: number) => boolean;
  units: UnitSystem;
  setUnits: (u: UnitSystem) => void;
  toggleUnits: () => void;
  /** False until a REAL place is known (saved, IP or device geolocation). The
   *  header uses it to avoid flashing the San-Francisco default place on first
   *  paint of a deep link — it shows a neutral placeholder until this is true. */
  resolved: boolean;
}

const Ctx = createContext<LocationState | null>(null);

export const PLACE_KEY = "weathervio.place";
const UNITS_KEY = "weathervio.units";
// Search history (the places the user has navigated to), newest first.
const RECENT_KEY = "weathervio.recents";
// Starred favorites — persisted separately from the search history.
const FAVORITES_KEY = "weathervio.favorites";

// The three regions that use US-customary/imperial units for weather: the
// United States, Liberia and Myanmar. Everywhere else defaults to metric.
const IMPERIAL_REGIONS = new Set(["US", "LR", "MM"]);

// How long the coordinate hooks may wait for a real location before falling back to fetching for
// DEFAULT_PLACE. The device-geolocation prompt itself times out at 10 s, but the coarse IP fix
// normally lands in well under a second, and that is enough to unblock the hooks.
const LOCATION_SETTLE_DEADLINE_MS = 4000;

/**
 * Pick the default unit system from the runtime locale's region — used only when
 * the user has no saved preference. MUST be called in the browser (inside the
 * mount effect), never during render: it reads `navigator`/`Intl`, which differ
 * between server and client and would otherwise cause a hydration mismatch.
 *
 * We read the region subtag from the resolved Intl locale first (most reliable,
 * e.g. "en-US" → "US"), falling back to `navigator.language`. A bare language
 * tag with no region (e.g. "de") yields no region and stays metric.
 */
function localeDefaultUnits(): UnitSystem {
  try {
    const tags: string[] = [];
    if (typeof Intl !== "undefined") {
      const resolved = Intl.DateTimeFormat().resolvedOptions().locale;
      if (resolved) tags.push(resolved);
    }
    if (typeof navigator !== "undefined") {
      if (navigator.language) tags.push(navigator.language);
      if (Array.isArray(navigator.languages)) tags.push(...navigator.languages);
    }
    for (const tag of tags) {
      const region = new Intl.Locale(tag).region;
      if (region) return IMPERIAL_REGIONS.has(region.toUpperCase()) ? "imperial" : "metric";
    }
  } catch {
    /* ignore — fall through to metric */
  }
  return "metric";
}

export function LocationProvider({ children }: { children: ReactNode }) {
  const [place, setPlaceState] = useState<GeoPlace>(DEFAULT_PLACE);
  // Stays false (→ header shows a placeholder, never the SF default) until a real
  // place lands from localStorage / IP / device geolocation. SSR + first client
  // render both see false, so there is no hydration mismatch.
  const [resolved, setResolved] = useState(false);
  const [units, setUnitsState] = useState<UnitSystem>("metric");
  const [recents, setRecents] = useState<GeoPlace[]>([]);
  const [favorites, setFavorites] = useState<GeoPlace[]>([]);
  const { code } = useLocale();
  const relocalizedKey = useRef<string>("");
  const enrichedKey = useRef<string>("");

  // Hydrate from localStorage on mount, then auto-detect the CURRENT location.
  // IP geolocation (keyless, no prompt) lands first as an instant placeholder so a
  // city shows immediately; then PRECISE device geolocation is requested and, when
  // granted, supersedes it — IP resolves to the ISP hub (e.g. Frankfurt) while the
  // browser fix is the user's actual city (e.g. Marburg). Denied/unavailable → the
  // IP placeholder stands. Requesting precise location on load is intentional here
  // (the user wants their exact location); the browser remembers the grant/deny.
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
    if (cancelled) return;
    try {
      const p = localStorage.getItem(PLACE_KEY);
      if (p) {
        setPlaceState(JSON.parse(p));
        setResolved(true); // a saved place is a real place → reveal it immediately
        settleLocation(); // …and release the coordinate hooks: no placeholder fetch at all
      }
      // The user's saved choice is authoritative; only when there is none do we
      // derive the initial default from the locale/region (US, LR, MM →
      // imperial, else metric). Computed here in the mount effect so it stays
      // SSR-safe and never triggers a hydration mismatch.
      const u = localStorage.getItem(UNITS_KEY);
      if (u === "metric" || u === "imperial") setUnitsState(u);
      else setUnitsState(localeDefaultUnits());
      const r = localStorage.getItem(RECENT_KEY);
      if (r) setRecents(JSON.parse(r));
      // Hydrate starred favorites the same SSR-safe way (mount effect only, so
      // the server render and first client render agree → no hydration mismatch).
      const f = localStorage.getItem(FAVORITES_KEY);
      if (f) setFavorites(JSON.parse(f));
    } catch {
      /* ignore corrupt storage */
    }
    });

    const ctrl = new AbortController();
    // Persist the detected place, but don't push it into "recents" — those are
    // the user's explicit searches.
    const apply = (p: GeoPlace) => {
      if (cancelled) return;
      setPlaceState(p);
      setResolved(true); // IP / device geolocation is a real place → reveal it
      settleLocation(); // the coordinate hooks may fetch now — for THIS place, not the default
      try {
        localStorage.setItem(PLACE_KEY, JSON.stringify(p));
      } catch {
        /* ignore */
      }
    };

    // 1) Coarse IP geolocation — instant placeholder (overridden by the precise fix).
    let preciseApplied = false;
    detectIpLocation(ctrl.signal).then(async (ip) => {
      if (!ip || preciseApplied || cancelled) return;
      apply(ip); // instant placeholder — resolveIpLocation now prefers a provider that names the city
      // If NO provider could name the place (bare placeholder), try a reverse-geocode as a
      // last resort (graceful no-op if revgeo fails), unless a precise device fix has landed.
      if (ip.name === IP_FALLBACK_NAME) {
        const named = await reverseLocalizePlace(ip, code, ctrl.signal);
        if (!preciseApplied && !cancelled && named.name !== ip.name) apply(named);
      }
    });

    // 2) Precise device geolocation — the accurate source. Reverse-geocoded to a
    //    localized place and applied over the IP placeholder. The browser caches the
    //    permission, so a granted user is never re-prompted on later loads.
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          if (cancelled) return;
          const { latitude, longitude } = pos.coords;
          const seed: GeoPlace = {
            id: Math.round(latitude * 1000 + longitude),
            name: IP_FALLBACK_NAME,
            latitude,
            longitude,
            country: "",
            countryCode: "",
            timezone: "auto",
          };
          const precise = await reverseLocalizePlace(seed, code, ctrl.signal);
          if (cancelled) return;
          // Only supersede the IP fix when reverse-geocoding actually NAMED the precise
          // location. If revgeo is unavailable the precise fix still carries the bare
          // "Current location" seed — keep the (named) IP-resolved place rather than
          // downgrading the label to the placeholder.
          if (precise.name !== IP_FALLBACK_NAME) {
            preciseApplied = true;
            apply(precise);
          }
        },
        () => {
          /* denied / unavailable → the IP placeholder stands */
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
      );
    }

    // Nothing may resolve at all: no saved place, IP lookup down, geolocation denied. Release the
    // coordinate hooks on a deadline so the app still renders the San-Francisco default instead of
    // spinning forever. Generous enough that the normal IP/device path always wins the race.
    const deadline = setTimeout(settleLocation, LOCATION_SETTLE_DEADLINE_MS);

    return () => {
      cancelled = true;
      ctrl.abort();
      clearTimeout(deadline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-localize ONLY the active place whenever the language changes, so its
  // city / region / country reads in the active language (mobile parity). Uses
  // reverse-geocoding by coordinates, which is robust to the stored name's
  // script; id and coordinates are preserved so the forecast never re-fetches.
  // Idempotent per language. PRIVACY: we deliberately do NOT fan reverse-geocode
  // requests out over the whole recents list on a mere language toggle — that
  // would ship every saved location's coordinates to the third-party geocoder.
  // Recents keep their stored localized name.
  useEffect(() => {
    const key = `${place.id}:${code}`;
    if (!code || relocalizedKey.current === key) return;
    relocalizedKey.current = key;
    const ctrl = new AbortController();
    let cancelled = false;
    (async () => {
      const np = await reverseLocalizePlace(place, code, ctrl.signal);
      if (cancelled) return;
      // Keep the user-selected SPECIFIC name — a district / PPLX like "Höchst"
      // (a part of Frankfurt). reverseLocalizePlace resolves by COORDINATES and
      // returns the parent municipality, which would erase "Höchst" → "Frankfurt".
      // The display layer already translates the name via localizedCity(); here we
      // only adopt the language-localized region/country. EXCEPTION: the coarse IP /
      // device seed carries the generic "Current location" placeholder — that is NOT
      // a user choice, so adopt the reverse-geocoded city name instead of preserving it.
      const isPlaceholder = place.name === IP_FALLBACK_NAME;
      const merged: GeoPlace = { ...np, name: isPlaceholder ? np.name : place.name };
      relocalizedKey.current = `${merged.id}:${code}`;
      setPlaceState(merged);
      try {
        localStorage.setItem(PLACE_KEY, JSON.stringify(merged));
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
      ctrl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, place.id]);

  // Enrich the ACTIVE place from the Postgres place store: fill in the FULL official
  // name (the geocoder / curated travel lists give a bare "Marburg"; the store has
  // "Marburg an der Lahn") and the admin1 REGION (missing on travel/nearby places, so
  // their hero showed no state). Coordinates are preserved — the forecast never
  // re-fetches. Guarded so it can never hijack the place: the name is only upgraded when
  // the DB place is clearly the SAME one (contains / is contained by the current name);
  // the region is coarse, so it's always safe to fill. Runs only once a REAL place is
  // resolved (never for the San-Francisco default). DB down / offline → silent no-op.
  useEffect(() => {
    if (!resolved) return;
    const key = `${place.latitude.toFixed(3)},${place.longitude.toFixed(3)}`;
    if (enrichedKey.current === key) return;
    enrichedKey.current = key;
    const ctrl = new AbortController();
    fetch(`/api/place?lat=${place.latitude}&lon=${place.longitude}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { place?: { name?: string; admin1?: string | null; countryCode?: string } } | null) => {
        const p = d?.place;
        if (!p?.name) return;
        setPlaceState((prev) => {
          if (`${prev.latitude.toFixed(3)},${prev.longitude.toFixed(3)}` !== key) return prev; // moved on
          const cur = (prev.name || "").trim();
          const db = p.name!.trim();
          const sameCity = !cur || cur === IP_FALLBACK_NAME || db === cur || db.startsWith(cur) || cur.startsWith(db) || db.includes(cur);
          const name = sameCity ? db : cur; // only replace the NAME for the same place
          const admin1 = p.admin1 || prev.admin1; // region is coarse → always safe to fill
          if (name === prev.name && admin1 === prev.admin1) return prev;
          const next: GeoPlace = { ...prev, name, admin1 };
          try { localStorage.setItem(PLACE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
          return next;
        });
      })
      .catch(() => { /* offline / db unavailable → keep the place as-is */ });
    return () => ctrl.abort();
  }, [resolved, place.latitude, place.longitude]);

  const setPlace = useCallback((p: GeoPlace) => {
    // A place chosen from search is already named in the active language (geocode
    // ran with `code`), so mark it localized — the language-relocalize effect then
    // leaves its specific name (e.g. the district "Höchst") untouched instead of
    // reverse-geocoding it back to the parent city.
    relocalizedKey.current = `${p.id}:${code}`;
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
  }, [code]);

  const setUnits = useCallback((u: UnitSystem) => {
    setUnitsState(u);
    try {
      localStorage.setItem(UNITS_KEY, u);
    } catch {}
  }, []);

  // Star toggle: a place already in favorites (matched by id) is removed,
  // otherwise it is prepended (newest-starred first). Persisted immediately.
  const toggleFavorite = useCallback((p: GeoPlace) => {
    setFavorites((prev) => {
      const exists = prev.some((x) => x.id === p.id);
      const next = exists ? prev.filter((x) => x.id !== p.id) : [p, ...prev];
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const isFavorite = useCallback((id: number) => favorites.some((x) => x.id === id), [favorites]);

  const value = useMemo<LocationState>(
    () => ({
      place,
      setPlace,
      recents,
      favorites,
      toggleFavorite,
      isFavorite,
      units,
      setUnits,
      toggleUnits: () => setUnits(units === "metric" ? "imperial" : "metric"),
      resolved,
    }),
    [place, setPlace, recents, favorites, toggleFavorite, isFavorite, units, setUnits, resolved],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLocation(): LocationState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useLocation must be used within LocationProvider");
  return ctx;
}

/**
 * Overrides ONLY the active `place` for its subtree, inheriting the visitor's
 * units / favorites / recents / setters from the real LocationProvider above it.
 * Lets an SEO city page drive the shared dashboard cards (air-quality, copilot,
 * alerts) off the PAGE's city instead of the visitor's geolocation, while the
 * °C/°F preference still follows the visitor. Must be rendered inside the app's
 * LocationProvider.
 */
export function CityLocationProvider({
  place,
  children,
}: {
  place: GeoPlace;
  children: ReactNode;
}) {
  const parent = useLocation();
  const value = useMemo<LocationState>(() => ({ ...parent, place }), [parent, place]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/**
 * Shows a SERVER-SEEDED anchor `place` until the visitor's REAL place resolves (saved / IP / GPS),
 * then transparently hands over to it. Lets the homepage SSR its hero + board for a default city so
 * the LCP element paints server-side, while the client still refines to the user's location. Server
 * and the first client render both see `resolved === false` → `place = seedPlace`, so the markup is
 * identical (no hydration mismatch); the moment the parent LocationProvider flips `resolved`, `place`
 * switches to the visitor's real place and the nested ForecastProvider re-fetches for it.
 */
export function SeedLocationProvider({ seedPlace, children }: { seedPlace: GeoPlace; children: ReactNode }) {
  const parent = useLocation();
  const place = parent.resolved ? parent.place : seedPlace;
  const value = useMemo<LocationState>(() => ({ ...parent, place }), [parent, place]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
