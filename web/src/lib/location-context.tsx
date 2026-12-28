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
import { primeForecast } from "./hooks";
import { useLocale } from "./i18n";
import { mergeFavorites, readSavedPlace } from "./favorites-backup";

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
  importFavorites: (places: GeoPlace[]) => void;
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

function readStoredJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readStoredPlaces(key: string): GeoPlace[] {
  const items = readStoredJson(key);
  if (!Array.isArray(items)) return [];
  return items.map(readSavedPlace).filter(place => place !== null);
}

function persistFavorites(places: GeoPlace[]): GeoPlace[] {
  try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(places)); } catch {}
  return places;
}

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

/**
 * Resolve a coarse IP fix into the FINAL displayable place OFF-SCREEN, so the hero can
 * swap from the SSR anchor straight to the visitor's real city in ONE commit — with no
 * intermediate coarse/country-only state and no separate rename/relocalize repaints
 * (each of which also re-fetched the forecast, so a single load used to paint the hero
 * 3–4 times). It runs exactly the two refinements the reactive effects used to do,
 * but sequenced BEFORE the first visible update:
 *   (1) reverse-geocode for the active-language region/country — and the city NAME only
 *       when the IP fix is an unnamed placeholder — snapping to the municipality coord;
 *   (2) enrich the full official name + region from the place store.
 * Best-effort at each step: a failure just keeps the best place resolved so far. The
 * name/region logic mirrors the former relocalize + enrich effects exactly.
 */
async function resolveFinalPlace(ip: GeoPlace, code: string, signal: AbortSignal): Promise<GeoPlace> {
  let out = ip;
  try {
    const np = await reverseLocalizePlace(ip, code, signal);
    if (np) {
      // The IP provider names the fix `city || region || country` (geo-ip.ts): with no
      // city it falls back to just the REGION or the COUNTRY (e.g. "United States" from a
      // datacenter IP with no city). Treat those coarse names — like the bare placeholder
      // — as "unnamed" and adopt the reverse-geocoded CITY, so the hero never commits a
      // country/region label (the earlier "London → United States" filmstrip frame). A
      // real city name from a good provider is kept (the display layer localizes it).
      // City-states (Singapore/Monaco/Vatican) where name === country are safe: the
      // reverse-geocode returns the same place (or its locality), so adopting is a no-op
      // or a refinement, never a wrong city.
      const trimmed = ip.name.trim();
      const coarse =
        ip.name === IP_FALLBACK_NAME ||
        (!!ip.country && trimmed === ip.country.trim()) ||
        (!!ip.admin1 && trimmed === ip.admin1.trim());
      const npNamed = !!np.name && np.name !== IP_FALLBACK_NAME;
      out = { ...np, name: coarse && npNamed ? np.name : ip.name };
    }
  } catch {
    /* keep the IP fix */
  }
  try {
    const r = await fetch(`/api/place?lat=${out.latitude}&lon=${out.longitude}`, { signal });
    const d = r.ok ? ((await r.json()) as { place?: { name?: string; admin1?: string | null; path?: string } }) : null;
    const p = d?.place;
    if (p?.name) {
      const cur = (out.name || "").trim();
      const db = p.name.trim();
      // Only replace the NAME when the store clearly describes the SAME place; the
      // region and the canonical city path are coordinate-derived, so both are always
      // safe to fill (mirrors the old enrich effect).
      const sameCity = !cur || cur === IP_FALLBACK_NAME || db === cur || db.startsWith(cur) || cur.startsWith(db) || db.includes(cur);
      out = { ...out, name: sameCity ? db : cur, admin1: p.admin1 || out.admin1, seoPath: p.path || out.seoPath };
    }
  } catch {
    /* keep the place as-is (offline / store unavailable) */
  }
  return out;
}

export function LocationProvider({ children, primeLegacyWeather = true }: {
  children: ReactNode; primeLegacyWeather?: boolean;
}) {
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

  // Hydrate from localStorage on mount, then auto-detect the CURRENT location WITHOUT a permission
  // prompt: a saved place wins; otherwise keyless IP geolocation names an approximate city instantly.
  // PRECISE device geolocation is now OPT-IN only (the header "My location" button, LocateButton) —
  // requesting it automatically on load tripped Lighthouse's "requests geolocation permission on page
  // load" Best-Practices audit and prompted the visitor unasked. SSR + first client render both see
  // resolved=false, so there is no hydration mismatch.
  useEffect(() => {
    let cancelled = false;
    // The visitor's saved place is AUTHORITATIVE, so it is read (and validated) SYNCHRONOUSLY
    // here rather than inside the microtask below: it decides whether the IP lookup runs at
    // all, and that decision must be made before the request is started. Parsed defensively —
    // corrupt storage falls through to detection instead of stranding the session.
    const savedPlace = readSavedPlace(readStoredJson(PLACE_KEY));
    queueMicrotask(() => {
      if (cancelled) return;
      if (savedPlace) {
        setPlaceState(savedPlace);
        setResolved(true); // a saved place is a real place → reveal it immediately
        settleLocation(); // …and release the coordinate hooks: no placeholder fetch at all
      }
      // The user's saved choice is authoritative; only when there is none do we
      // derive the initial default from the locale/region (US, LR, MM →
      // imperial, else metric). Computed here in the mount effect so it stays
      // SSR-safe and never triggers a hydration mismatch.
      let units: string | null = null;
      try { units = localStorage.getItem(UNITS_KEY); } catch { /* storage blocked */ }
      setUnitsState(units === "metric" || units === "imperial" ? units : localeDefaultUnits());
      setRecents(readStoredPlaces(RECENT_KEY));
      setFavorites(readStoredPlaces(FAVORITES_KEY));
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

    // Coarse IP geolocation (keyless, NO browser permission prompt) — the automatic source, so an
    // approximate city shows immediately without asking for a permission on load. Precise device
    // geolocation is intentionally NOT requested here anymore (see the effect header): the visitor
    // opts in via the header "My location" button, which requests a GPS fix on click and setPlace()s
    // the exact city.
    // A SAVED place ends it here: the visitor already told us where they are, so the coarse IP
    // fix has nothing to add and must not run. Previously it ran unconditionally and `apply()`
    // below overwrote both the state AND localStorage — so an explicitly chosen city silently
    // reverted on every reload (measured: "Marburg" → "Paris 01 Louvre" after one refresh),
    // which made the visitor's own choice impossible to persist. Re-detection on a real move is
    // the "My location" button's job, not a silent per-load override.
    if (!savedPlace) detectIpLocation(ctrl.signal).then(async (ip) => {
      if (cancelled) return;
      // Nothing resolved (provider down, or — by design since the self-geolocation guard in
      // /api/location — no usable client IP). Release the coordinate hooks NOW instead of
      // letting them idle until LOCATION_SETTLE_DEADLINE_MS: the answer is already known, so
      // waiting the full deadline would only delay the anchor/default render by seconds.
      if (!ip) {
        settleLocation();
        return;
      }
      // ATOMIC GEO SWAP (P0-A): resolve the coarse IP fix to the FINAL place
      // (localized region/country + full official name/region) OFF-SCREEN, then
      // reveal it in a SINGLE commit — the hero goes anchor → the visitor's city
      // once, with no coarse/country-only intermediate and no separate rename
      // repaints. Mark this place as already fully processed for the reactive
      // relocalize/enrich effects (via their *Key refs) so they don't re-commit it
      // and trigger extra forecast fetches. Language switches AFTER load still
      // re-localize normally (the refs are keyed by locale + coord).
      const finalPlace = await resolveFinalPlace(ip, code, ctrl.signal);
      if (cancelled) return;
      // Warm the forecast for the final place BEFORE revealing it, so the temperature
      // is ready in the SAME swap (the hero's city name and its temperature appear
      // together — no anchor temperature briefly showing under the new city). Bounded
      // by a 2.5 s cap so a slow/rate-limited forecast never blocks the reveal: on a
      // miss, useForecast fetches normally on reveal (busy-gate keeps the anchor).
      if (primeLegacyWeather) await Promise.race([
        primeForecast(finalPlace.latitude, finalPlace.longitude, finalPlace.timezone, ctrl.signal),
        new Promise((resolve) => setTimeout(resolve, 2500)),
      ]);
      if (cancelled) return;
      relocalizedKey.current = `${finalPlace.id}:${code}`;
      enrichedKey.current = `${finalPlace.latitude.toFixed(3)},${finalPlace.longitude.toFixed(3)}`;
      apply(finalPlace);
    });

    // Nothing may resolve at all: no saved place, IP lookup down. Release the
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
    // NEVER run for the unresolved DEFAULT_PLACE. This effect persists its result to
    // localStorage, so without this gate a visitor whose location never resolves (IP lookup
    // returns nothing — which, until the IPv6 client-IP path is fixed, is everyone on IPv6)
    // gets the San-Francisco PLACEHOLDER written to storage as if they had chosen it. On the
    // next visit "a saved place wins" then pins them to San Francisco for good. The enrich
    // effect below already guards on `resolved` for exactly this reason.
    if (!resolved) return;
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
  }, [code, place.id, resolved]);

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
      .then((d: { place?: { name?: string; admin1?: string | null; countryCode?: string; path?: string } } | null) => {
        const p = d?.place;
        if (!p?.name) return;
        setPlaceState((prev) => {
          if (`${prev.latitude.toFixed(3)},${prev.longitude.toFixed(3)}` !== key) return prev; // moved on
          const cur = (prev.name || "").trim();
          const db = p.name!.trim();
          const sameCity = !cur || cur === IP_FALLBACK_NAME || db === cur || db.startsWith(cur) || cur.startsWith(db) || db.includes(cur);
          const name = sameCity ? db : cur; // only replace the NAME for the same place
          const admin1 = p.admin1 || prev.admin1; // region is coarse → always safe to fill
          // The canonical city path is COORDINATE-derived (nearest named place in the store), like
          // admin1 — so it is taken even when the name guard above declines to rename, and it is
          // exactly what "show me this view for where I am" should point at.
          const seoPath = p.path || prev.seoPath;
          if (name === prev.name && admin1 === prev.admin1 && seoPath === prev.seoPath) return prev;
          const next: GeoPlace = { ...prev, name, admin1, seoPath };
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
      return persistFavorites(next);
    });
  }, []);
  const importFavorites = useCallback((places: GeoPlace[]) => {
    setFavorites((previous) => persistFavorites(mergeFavorites(previous, places)));
  }, []);

  const isFavorite = useCallback((id: number) => favorites.some((x) => x.id === id), [favorites]);

  const value = useMemo<LocationState>(
    () => ({
      place,
      setPlace,
      recents,
      favorites,
      toggleFavorite,
      importFavorites,
      isFavorite,
      units,
      setUnits,
      toggleUnits: () => setUnits(units === "metric" ? "imperial" : "metric"),
      resolved,
    }),
    [place, setPlace, recents, favorites, toggleFavorite, importFavorites, isFavorite, units, setUnits, resolved],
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
