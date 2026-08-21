"use client";

import { AnimatePresence, m as motion } from "framer-motion";
import { Loader2, MapPin, Navigation, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { geocode } from "@/lib/open-meteo";
import type { RevGeoResponse } from "@/lib/types";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { coarsenCoord } from "@/lib/geo-relocalize";
import { localizedCity, localizedCountry, localizedRegion, placeContext } from "@/lib/place-i18n";
import { Flag } from "@/components/ui/Flag";
import { FavoriteStar } from "@/components/ui/FavoriteStar";
import type { GeoPlace } from "@/lib/types";

export function flagEmoji(cc: string): string {
  if (!cc || cc.length !== 2) return "🏳️";
  const base = 0x1f1e6;
  return String.fromCodePoint(
    base + (cc.toUpperCase().charCodeAt(0) - 65),
    base + (cc.toUpperCase().charCodeAt(1) - 65),
  );
}

function placeTypeKey(code?: string): string {
  if (!code) return "place.place";
  if (code.startsWith("PPLC")) return "place.capital";
  if (code.startsWith("PPLA")) return "place.city";
  if (code === "PPL") return "place.town";
  if (code.startsWith("PPLX")) return "place.district";
  if (code.startsWith("PPL")) return "place.village";
  return "place.place";
}

interface Props {
  open: boolean;
  onClose: () => void;
}

export function CommandSearch({ open, onClose }: Props) {
  const { setPlace, recents, toggleFavorite, isFavorite } = useLocation();
  const { code: lang, t } = useLocale();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<GeoPlace[]>([]);
  const [loading, setLoading] = useState(false);
  // The query whose search has actually COME BACK, and whether it failed. The empty and
  // error states are keyed off this instead of `results.length === 0`: between a keystroke
  // and the debounced request there is no search in flight AND no results yet, and reading
  // that as "nothing found" made the panel claim «no places found “Berl”» while the user
  // was still typing the rest of "Berlin" — measured on every single keystroke.
  const [settled, setSettled] = useState<{ q: string; failed: boolean } | null>(null);
  // Bumped by the retry button so the effect below runs again for the same query.
  const [retryNonce, setRetryNonce] = useState(0);
  const [active, setActive] = useState(0);
  const [locating, setLocating] = useState(false);
  // Inline feedback for the "use my location" row: a localized message when the
  // geolocation request is denied / unavailable (otherwise the row was a silent
  // dead end). Cleared whenever a fresh attempt starts.
  const [geoError, setGeoError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  // Cached, refreshable list of focusable elements for the Tab focus trap.
  const focusablesRef = useRef<HTMLElement[]>([]);

  // Recompute the dialog's tabbable elements. The list changes as the user types
  // (result rows + their stars appear/disappear), so the trap can't rely on a
  // single snapshot — we refresh on demand at the moment Tab is pressed.
  const refreshFocusables = () => {
    const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(
      'a[href],button:not([disabled]),input,[tabindex]:not([tabindex="-1"])',
    );
    focusablesRef.current = nodes ? Array.from(nodes) : [];
    return focusablesRef.current;
  };

  useEffect(() => {
    if (open) {
      // Remember what was focused so we can return focus when the dialog closes.
      restoreRef.current = document.activeElement as HTMLElement | null;
      // Seed the focus-trap cache once the dialog has mounted.
      const focusTimer = window.setTimeout(() => {
        inputRef.current?.focus();
        refreshFocusables();
      }, 60);
      return () => window.clearTimeout(focusTimer);
    } else {
      const frame = requestAnimationFrame(() => {
        setQ("");
        setResults([]);
        setActive(0);
        setGeoError(null);
        restoreRef.current?.focus?.();
        restoreRef.current = null;
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [open]);

  useEffect(() => {
    const term = q.trim();
    // Nothing typed, or a single character the geocoder would reject anyway (it requires
    // two): clear out and let the render fall through to the "search for a place" hint.
    // Reporting "no places found" for a query that was never searched is a false negative.
    if (term.length < 2) {
      const frame = requestAnimationFrame(() => {
        setResults([]);
        setLoading(false);
        setSettled(null);
      });
      return () => cancelAnimationFrame(frame);
    }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      setLoading(true);
      geocode(term, ctrl.signal, lang)
        .then((r) => {
          setResults(r);
          setActive(0);
          setSettled({ q: term, failed: false });
        })
        .catch((err) => {
          // An abort is this run being superseded by the next keystroke — not a failure,
          // and the newer run owns the state from here. Anything else (backend down,
          // network gone) IS a failure and must not be dressed up as "no such place".
          if ((err as { name?: string })?.name === "AbortError") return;
          setResults([]);
          setSettled({ q: term, failed: true });
        })
        .finally(() => setLoading(false));
    }, 240);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, lang, retryNonce]);

  const choose = (p: GeoPlace) => {
    setPlace(p);
    onClose();
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      // No geolocation API at all — surface the same "unavailable" message as a
      // failed fix rather than silently doing nothing.
      setGeoError(t("map.locateUnavailable"));
      return;
    }
    setGeoError(null);
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        // Localized fallback name (was a hardcoded English "Current location").
        let name = t("search.currentLocation");
        let country = "";
        let cc = "";
        let admin1 = "";
        try {
          // Same-origin reverse-geocode route (proxies BigDataCloud server-side).
          // Send coarsened coords (a city name needs nothing finer); the place
          // keeps full-precision lat/lon.
          const r = await fetch(
            `/api/revgeo?lat=${coarsenCoord(latitude)}&lon=${coarsenCoord(longitude)}&lang=${encodeURIComponent(lang)}`,
          );
          if (!r.ok) throw new Error(`revgeo ${r.status}`);
          const j = (await r.json()) as RevGeoResponse;
          name = j.city || j.locality || j.principalSubdivision || name;
          country = j.countryName || "";
          cc = j.countryCode || "";
          admin1 = j.principalSubdivision || "";
        } catch (err) {
          // The fix is still good — we just couldn't name it. Don't abort the
          // selection (the coords stand), but don't swallow the failure either:
          // log it so a broken /api/revgeo route is diagnosable.
          console.warn("revgeo lookup failed; using coordinate fallback name", err);
        }
        choose({
          id: Math.round(latitude * 1000 + longitude),
          name,
          latitude,
          longitude,
          country,
          countryCode: cc,
          admin1,
          timezone: "auto",
        });
        setLocating(false);
      },
      (err) => {
        // Denied / timeout / position-unavailable used to be a silent dead end.
        // Mirror CityWeatherMap: a permission denial gets the "denied" copy,
        // everything else (timeout, position unavailable) the generic one.
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? t("map.locateDenied")
            : t("map.locateUnavailable"),
        );
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 8000 },
    );
  };

  const term = q.trim();
  const list = term ? results : recents;

  // Stable ids wiring the combobox input to the listbox + its active option.
  const listboxId = "command-search-listbox";
  const optionId = (i: number) => `command-search-opt-${i}`;

  // Keep the keyboard selection visible. The result list scrolls (max-h-[46vh]), so
  // arrowing past the fold moved aria-activedescendant onto a row that stayed off-screen:
  // a keyboard-only user was selecting a place they could not see.
  useEffect(() => {
    if (!open || !list.length) return;
    // Optional CALL, not just optional chain: jsdom (the unit-test DOM) defines the element
    // but not scrollIntoView, and a hard call there throws inside the effect.
    document.getElementById(optionId(active))?.scrollIntoView?.({ block: "nearest" });
  }, [active, open, list.length]);

  // Result-count / loading announcement for the live region. Built from existing
  // localized strings (no new i18n key): while a query is loading we stay silent
  // until results land; an empty query (recents) isn't announced as "no results".
  const announce = loading
    ? t("search.placeholder")
    : term.length >= 2 && settled?.q === term
      ? settled.failed
        ? t("search.failed")
        : results.length > 0
          ? `${results.length} · ${t("act.search")}`
          : `${t("lbl.noPlaces")} ${q}`
      : "";

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    if (e.key === "Tab") {
      // Trap focus within the dialog. Refresh the cache on each Tab because the
      // tabbable set changes as results render in/out.
      const f = refreshFocusables();
      if (!f.length) {
        // Nothing tabbable yet (e.g. mid-render) — keep focus on the dialog
        // itself rather than letting Tab walk out to the page behind it.
        e.preventDefault();
        return;
      }
      const first = f[0];
      const last = f[f.length - 1];
      const activeEl = document.activeElement as HTMLElement | null;
      const inside = !!activeEl && !!dialogRef.current?.contains(activeEl);
      if (!inside) {
        // Focus has escaped the dialog (programmatic move, removed row, etc.).
        // Pull it back to an edge so the trap stays closed.
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && activeEl === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && activeEl === last) {
        e.preventDefault();
        first.focus();
      }
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, list.length - 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    }
    if (e.key === "Enter" && list[active]) choose(list[active]);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={onClose}
        >
          <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" aria-hidden="true" />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={t("act.search")}
            className="glass-strong relative w-full max-w-xl overflow-hidden rounded-3xl"
            initial={{ y: -16, scale: 0.98, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -10, scale: 0.98, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            onMouseDown={(e) => e.stopPropagation()}
            onKeyDown={onKey}
          >
            <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
              <Search className="size-5 shrink-0 text-ink-dim" />
              <input suppressHydrationWarning
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("search.placeholder")}
                role="combobox"
                // The combobox owns an open dialog: report expanded whenever the
                // dialog is open, not by result count — an open-but-empty dialog
                // (recents cleared, query pending) must not announce "collapsed".
                aria-expanded={open}
                aria-controls={listboxId}
                aria-autocomplete="list"
                aria-activedescendant={list[active] ? optionId(active) : undefined}
                className="w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-dim"
              />
              {loading && <Loader2 className="size-4 animate-spin text-ink-dim" />}
              <button
                onClick={onClose}
                aria-label={t("act.close")}
                className="rounded-lg p-1 text-ink-dim transition hover:bg-veil hover:text-ink"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="max-h-[46vh] overflow-y-auto p-2">
              <button
                onClick={useMyLocation}
                className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-start transition hover:bg-veil"
              >
                <span className="grid size-9 place-items-center rounded-xl bg-brand/15 text-brand">
                  {locating ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Navigation className="size-4" />
                  )}
                </span>
                <span className="text-sm font-medium text-ink">{t("act.useMyLocation")}</span>
              </button>

              {/* Inline geolocation feedback — denial / timeout used to fail
                  silently. role="alert" so it's announced when it appears. */}
              {geoError && (
                <div role="alert" className="px-3 pb-1 pt-1 text-xs text-rose-300/90">
                  {geoError}
                </div>
              )}

              {!term && recents.length > 0 && (
                <div className="eyebrow px-3 pb-1 pt-3 text-[11px] font-semibold text-ink-dim">
                  {t("lbl.recent")}
                </div>
              )}

              {/* Empty state: no query and nothing in history → a one-line hint
                  instead of a blank panel (the "use my location" row aside). */}
              {!term && recents.length === 0 && (
                <div className="px-3 py-6 text-center text-sm text-ink-dim">
                  <Search className="mx-auto mb-2 size-5 opacity-60" />
                  {t("search.emptyHint")}
                </div>
              )}

              {/* Politely announce result count / no-results as the query resolves. */}
              <div className="sr-only" role="status" aria-live="polite">
                {announce}
              </div>

              <div id={listboxId} role="listbox" aria-label={t("act.search")}>
                {list.map((p, i) => {
                  const fav = isFavorite(p.id);
                  return (
                    // Row wrapper: the option button stays the listbox option; the
                    // star sits beside it (not nested) so favoriting never selects
                    // the place and the combobox/listbox a11y is unchanged.
                    <div
                      key={`${p.id}-${i}`}
                      className={`flex items-center gap-1 rounded-2xl pe-1.5 transition ${
                        i === active ? "bg-veil-strong" : "hover:bg-veil"
                      }`}
                    >
                      <button
                        id={optionId(i)}
                        role="option"
                        aria-selected={i === active}
                        onMouseEnter={() => setActive(i)}
                        onClick={() => choose(p)}
                        className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-3 py-2.5 text-start"
                      >
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-veil text-lg">
                          <Flag code={p.countryCode} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-ink">{localizedCity(p.name, lang)}</span>
                          <span className="block truncate text-xs text-ink-dim">
                            {[placeContext(p), localizedRegion(p.admin1, lang), localizedCountry(p.countryCode, lang, p.country)].filter(Boolean).join(", ")}
                          </span>
                        </span>
                        {/* Population + place-type badge are secondary, but on a phone they
                            took so much of the row that the NAME and its region — the two
                            things that tell five Springfields apart — were ellipsised to
                            ~80px. Hide them below sm and give the name the width. */}
                        <span className="hidden shrink-0 items-center gap-2 text-xs text-ink-dim sm:flex">
                          {p.population ? `${(p.population / 1000).toFixed(0)}k` : ""}
                          <span className="rounded-full bg-veil px-2 py-0.5">{t(placeTypeKey(p.featureCode))}</span>
                        </span>
                      </button>
                      <FavoriteStar
                        active={fav}
                        label={fav ? t("act.removeFavorite") : t("act.addFavorite")}
                        onToggle={(e) => {
                          // Favorite directly from search — don't select the place.
                          e.stopPropagation();
                          toggleFavorite(p);
                        }}
                      />
                    </div>
                  );
                })}
              </div>

              {/* One character typed: the geocoder needs two, so no search has run. Prompt
                  the user on rather than claiming their place does not exist. */}
              {term.length === 1 && (
                <div className="px-3 py-6 text-center text-sm text-ink-dim">
                  <Search className="mx-auto mb-2 size-5 opacity-60" />
                  {t("search.emptyHint")}
                </div>
              )}

              {/* The search FAILED (backend down, network gone). This used to render as
                  "no places found “Berlin”" — telling the user their city does not exist
                  when the truth was a 502. Say what happened and offer another go. */}
              {term.length >= 2 && !loading && settled?.q === term && settled.failed && (
                <div role="alert" className="px-3 py-8 text-center text-sm text-ink-dim">
                  <MapPin className="mx-auto mb-2 size-5 opacity-60" />
                  <p>{t("search.failed")}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSettled(null);
                      setRetryNonce((n) => n + 1);
                    }}
                    className="mt-3 rounded-full bg-veil px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-veil-strong"
                  >
                    {t("error.retry")}
                  </button>
                </div>
              )}

              {/* Genuinely nothing matched — shown only once the search for THIS query has
                  come back, never during the debounce window before it was even sent. */}
              {term.length >= 2 && !loading && settled?.q === term && !settled.failed && results.length === 0 && (
                <div className="px-3 py-8 text-center text-sm text-ink-dim">
                  <MapPin className="mx-auto mb-2 size-5 opacity-60" />
                  {t("lbl.noPlaces")} “{q}”.
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
