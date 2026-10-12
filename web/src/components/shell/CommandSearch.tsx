"use client";

import { AnimatePresence, m as motion } from "framer-motion";
import { Loader2, MapPin, Navigation, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { geocode } from "@/lib/open-meteo";
import type { RevGeoResponse } from "@/lib/types";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { coarsenCoord } from "@/lib/geo-relocalize";
import { icuFormat } from "@/lib/i18n-plural";
import { localizedCity, localizedCountry, localizedRegion, placeContext, usePlaceNames } from "@/lib/place-i18n-client";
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
  const { place, setPlace, recents, toggleFavorite, isFavorite } = useLocation();
  const { code: lang, t } = useLocale();
  // Die Ortsnamen kommen aus der nach Sprache geschnittenen Scheibe (siehe place-i18n-client):
  // dieser Haken zeichnet neu, sobald sie liegt. Das Panel rendert ohnehin erst bei `open`, und
  // seine Treffer kommen aus einem Client-`geocode` — es steht also nie im SSR-HTML.
  usePlaceNames();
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

  // Reset when the dialog closes, using React's documented "adjust state when a prop changes"
  // pattern rather than an effect. It was an effect wrapped in requestAnimationFrame, which does
  // not run at all while the tab is backgrounded — so closing the dialog there kept the old query
  // and its results, and reopening showed a stale search. Doing it during render is synchronous,
  // cannot be skipped by the scheduler, and keeps the effect free of cascading setState.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (!open) {
      setQ("");
      setResults([]);
      setSettled(null);
      setActive(0);
      setGeoError(null);
    }
  }

  // Focus handling, both directions. Refs are off-limits during render, so the focus RESTORE
  // lives here rather than beside the state reset above.
  useEffect(() => {
    if (!open) {
      restoreRef.current?.focus?.();
      restoreRef.current = null;
      return;
    }
    // Remember what was focused so we can return focus when the dialog closes.
    restoreRef.current = document.activeElement as HTMLElement | null;
    // Focus NOW, not after a timer. It used to wait 60 ms for the dialog to mount, and every key
    // typed in that window landed on <body>: click the search, type "Berl" straight away, and the
    // field stayed empty (reproduced live on 12.09.2026). The input also carries autoFocus, so it
    // is focused in the same commit that mounts it; this call covers a reopen of a mounted input.
    inputRef.current?.focus();
    // The focus-trap cache still waits one frame for the rows to exist.
    const focusTimer = window.setTimeout(refreshFocusables, 60);
    return () => window.clearTimeout(focusTimer);
  }, [open]);

  // Sortier-Anker für die Suche: der Ort, an dem der Nutzer gerade steht. Als Primitive in
  // die Abhängigkeitsliste des Effekts, nicht als Objekt — ein frisch gebautes Objekt wäre bei
  // jedem Rendern ungleich und würde die Suche bei jedem Tastendruck doppelt auslösen.
  const nearLat = place?.latitude;
  const nearLon = place?.longitude;
  const nearCc = place?.countryCode;

  useEffect(() => {
    const near = nearLat != null && nearLon != null
      ? { latitude: nearLat, longitude: nearLon, countryCode: nearCc || undefined }
      : null;
    const term = q.trim();
    // Nothing typed, or a single character the geocoder would reject anyway (it requires two):
    // no request is sent. The render DERIVES the empty view from the term (see `rows` /
    // `settledNow` below) instead of clearing state here, so there is nothing to reset and no
    // frame callback to depend on. Reporting "no places found" for a query that was never
    // searched is a false negative.
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      setLoading(true);
      // Der aktuelle Ort geht als Sortier-Anker mit. Ohne ihn kam auf die Eingabe „Marb"
      // in Marburg an erster Stelle Koronadal City (Philippinen) und Marburg gar nicht —
      // die Reihenfolge kannte nur die Einwohnerzahl. Siehe lib/geo-rank.ts.
      geocode(term, ctrl.signal, lang, undefined, near)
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
  }, [q, lang, retryNonce, nearLat, nearLon, nearCc]);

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
  // A query the geocoder will actually accept. Below two characters nothing was ever sent, so
  // the rows and the settled marker of an EARLIER query must not be shown — derived here rather
  // than cleared in an effect, which is what makes deleting the query reliable.
  const searchable = term.length >= 2;
  const rows = searchable ? results : [];
  const settledNow = searchable && settled?.q === term ? settled : null;
  const list = term ? rows : recents;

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

  // True from the moment a searchable query exists until the search for THAT query has come
  // back — i.e. the debounce window plus the request. It is the state that had no visual: the
  // hint disappeared at the second character and nothing replaced it until the response, so
  // the panel body collapsed from 168px to 72px and back out to 336px on every first search.
  const pending = searchable && (loading || !settledNow);

  // Live-region announcement. Silent while a search is in flight: a type-ahead that speaks on
  // every keystroke drowns out its own result. It also no longer repeats the failure text —
  // that copy is rendered in a role="alert" below, and having it in both meant a screen
  // reader announced the outage twice.
  const announce =
    !pending && settledNow && !settledNow.failed
      ? rows.length > 0
        ? icuFormat(t("search.resultCount"), { n: rows.length }, lang)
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
                // A placeholder is not an accessible name — it is gone the moment the user types.
                aria-label={t("search.placeholder")}
                // type=search gives the native clear affordance; the rest is the input hygiene a
                // place search needs and this one lacked: no autofill panel covering the result
                // list, no iOS autocorrect rewriting "Köln", no red squiggles under every foreign
                // city, a search-shaped Enter key on mobile. maxLength matches /api/geocode's own
                // 120-char cap — past it the route 400s, which the UI could only report as an
                // outage, complete with a Retry button that could never succeed.
                type="search"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="search"
                maxLength={120}
                role="combobox"
                // The combobox owns an open dialog: report expanded whenever the
                // dialog is open, not by result count — an open-but-empty dialog
                // (recents cleared, query pending) must not announce "collapsed".
                aria-expanded={open}
                aria-controls={listboxId}
                aria-autocomplete="list"
                aria-activedescendant={list[active] ? optionId(active) : undefined}
                // WebKit's native search-cancel button is suppressed HERE only: this dialog
                // already shows a ✕ about 30px to its right, and two adjacent ✕ glyphs meaning
                // different things ("clear the field" vs "close the search") is worse than none.
                // The CityPicker popover has no competing control and keeps its clear button.
                className="w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-dim [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-cancel-button]:appearance-none"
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

              <div id={listboxId} role="listbox" aria-label={t("act.search")} aria-busy={pending}>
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
                          <span className="block truncate text-sm font-medium text-ink">{localizedCity(p.name, lang, p.countryCode)}</span>
                          {/* On a phone this line is ~199px wide and the parts that matter sit at
                              its END: "Clark County, Ohio, United States" needs 209px, so the
                              COUNTRY — the one thing that tells two same-named places apart — was
                              always the part ellipsised away. Below sm it wraps to a second line
                              instead; short contexts still occupy one, so rows only grow when the
                              text actually needs it. Desktop keeps single-line truncation (measured
                              302-388px available there, nothing clipped). */}
                          <span className="block truncate text-xs text-ink-dim max-sm:overflow-hidden max-sm:whitespace-normal max-sm:[display:-webkit-box] max-sm:[-webkit-box-orient:vertical] max-sm:[-webkit-line-clamp:2]">
                            {[placeContext(p), localizedRegion(p.admin1, lang, p.countryCode), localizedCountry(p.countryCode, lang, p.country)].filter(Boolean).join(", ")}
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

              {/* A search is on its way and there is nothing yet to show it against (the first
                  query of a session, or the one after a miss). Placeholder rows keep the panel
                  at its height and say "working" — the alternative, which is what shipped, was
                  an empty panel that shrank to the location row and then jumped back open. Once
                  ANY rows exist we keep showing them instead: stale results beat a blank. */}
              {pending && list.length === 0 && (
                <div aria-hidden="true" className="space-y-1 px-3 py-2">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex items-center gap-3 py-1.5">
                      <span className="size-9 shrink-0 animate-pulse rounded-xl bg-veil" />
                      <span className="min-w-0 flex-1 space-y-1.5">
                        <span className="block h-3 animate-pulse rounded bg-veil" style={{ width: `${58 - i * 12}%` }} />
                        <span className="block h-2.5 animate-pulse rounded bg-veil/70" style={{ width: `${76 - i * 9}%` }} />
                      </span>
                    </div>
                  ))}
                </div>
              )}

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
              {!loading && settledNow?.failed && (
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
              {!loading && settledNow && !settledNow.failed && rows.length === 0 && (
                <div className="px-3 py-8 text-center text-sm text-ink-dim">
                  <MapPin className="mx-auto mb-2 size-5 opacity-60" />
                  {/* The query in bold rather than in quotes: the English “…” pair was wrong in every
                      language that quotes differently („…“, «…», 「…」) — bold reads right in all 34. */}
                  {t("lbl.noPlaces")} <strong className="font-semibold text-ink">{q}</strong>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
