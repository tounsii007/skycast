"use client";

import { AnimatePresence, m as motion } from "framer-motion";
import { Loader2, MapPin, Navigation, Search, UsersRound, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { geocode } from "@/lib/open-meteo";
import type { RevGeoResponse } from "@/lib/types";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { coarsenCoord } from "@/lib/geo-relocalize";
import { icuFormat } from "@/lib/i18n-plural";
import { labelSep } from "@/lib/i18n-punctuation";
import { fmtNum } from "@/lib/units";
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
  const router = useRouter();
  const { place, setPlace, recents, favorites, toggleFavorite, isFavorite } = useLocation(); 
  const { code: lang, tag, t } = useLocale();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<GeoPlace[]>([]);
  // The query whose search has actually COME BACK, and whether it failed. The empty and
  // error states are keyed off this instead of `results.length === 0`: between a keystroke
  // and the debounced request there is no search in flight AND no results yet, and reading
  // that as "nothing found" made the panel claim «no places found “Berl”» while the user
  // was still typing the rest of "Berlin" — measured on every single keystroke.
  const [settled, setSettled] = useState<{ key: string; failed: boolean } | null>(null);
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
  const locationRequest = useRef<AbortController | null>(null);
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
      setLocating(false);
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
    // Focus immediately so the first keystroke lands in the search field.
    inputRef.current?.focus();
    return () => locationRequest.current?.abort();
  }, [open]);

  // Sortier-Anker für die Suche: der Ort, an dem der Nutzer gerade steht. Als Primitive in
  // die Abhängigkeitsliste des Effekts, nicht als Objekt — ein frisch gebautes Objekt wäre bei
  // jedem Rendern ungleich und würde die Suche bei jedem Tastendruck doppelt auslösen.
  const nearLat = place?.latitude;
  const nearLon = place?.longitude;
  const nearCc = place?.countryCode;
  const searchKey = JSON.stringify([q.trim(), lang, retryNonce, nearLat, nearLon, nearCc]);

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
    if (!open || term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      // Der aktuelle Ort geht als Sortier-Anker mit. Ohne ihn kam auf die Eingabe „Marb"
      // in Marburg an erster Stelle Koronadal City (Philippinen) und Marburg gar nicht —
      // die Reihenfolge kannte nur die Einwohnerzahl. Siehe lib/geo-rank.ts.
      geocode(term, ctrl.signal, lang, undefined, near)
        .then((r) => {
          if (ctrl.signal.aborted) return;
          setResults(r);
          setActive(0);
          setSettled({ key: searchKey, failed: false });
        })
        .catch((err) => {
          // An abort is this run being superseded by the next keystroke — not a failure,
          // and the newer run owns the state from here. Anything else (backend down,
          // network gone) IS a failure and must not be dressed up as "no such place".
          if (ctrl.signal.aborted || (err as { name?: string })?.name === "AbortError") return;
          setResults([]);
          setSettled({ key: searchKey, failed: true });
        });
    }, 240);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, lang, retryNonce, nearLat, nearLon, nearCc, open, searchKey]);

  const close = () => {
    locationRequest.current?.abort();
    setLocating(false);
    onClose();
  };

  // Auswahl = kanonische Stadt-URL. Frueher blieb die Suche auf der Uebersicht stehen
  // (nur setPlace) — die Ortsseite mit ihrer teilbaren URL wurde nie erreicht.
  // `setPlace` laeuft trotzdem ZUERST und immer: es traegt das bestehende Enrichment
  // (seoPath, Recents/Favoriten-Persistenz im Location-Context), und es ist zugleich
  // der Rueckfall, wenn /api/place nicht antwortet — dann bleibt es beim bisherigen
  // Verhalten statt bei einer toten Auswahl. Liefert die Route einen angereicherten
  // Ort mit, wird er ueber denselben setPlace-Weg uebernommen (kein zweiter Speicherpfad).
  const choose = (p: GeoPlace) => {
    setPlace(p);
    close();
    if (!Number.isFinite(p.latitude) || !Number.isFinite(p.longitude)) return;
    void (async () => {
      try {
        const r = await fetch(`/api/place?lat=${p.latitude}&lon=${p.longitude}`, {
          signal: AbortSignal.timeout(6000),
        });
        if (!r.ok) return;
        const j = (await r.json()) as {
          path?: unknown;
          url?: unknown;
          seoPath?: unknown;
          place?: (Partial<GeoPlace> & { path?: unknown; seoPath?: unknown }) | null;
        };
        const raw = [j.path, j.url, j.seoPath, j.place?.path, j.place?.seoPath].find(
          (v): v is string => typeof v === "string" && v.startsWith("/") && !v.startsWith("//"),
        );
        if (!raw) return;
        if (j.place && typeof j.place === "object") setPlace({ ...p, ...j.place });
        // Sprachpraefix: en ist die Wurzelsprache ohne Praefix, alle anderen tragen
        // /<lang> davor. Traegt der Pfad das Praefix schon, wird es nicht verdoppelt.
        const target =
          lang === "en" || raw === `/${lang}` || raw.startsWith(`/${lang}/`)
            ? raw
            : `/${lang}${raw}`;
        router.push(target);
      } catch {
        // /api/place nicht erreichbar/zu langsam: setPlace oben ist schon gelaufen,
        // die Auswahl wirkt wie bisher auf der Uebersicht. Kein Fehlerzustand.
      }
    })();
  };

  // Der eigene Standort bleibt bewusst auf der Uebersicht: er ist ein Dashboard-Ort,
  // keine Stadtseite, zu der man navigieren wuerde.
  const chooseLocal = (p: GeoPlace) => {
    setPlace(p);
    close();
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      // No geolocation API at all — surface the same "unavailable" message as a
      // failed fix rather than silently doing nothing.
      setGeoError(t("map.locateUnavailable"));
      return;
    }
    locationRequest.current?.abort();
    const request = new AbortController();
    locationRequest.current = request;
    setGeoError(null);
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (request.signal.aborted) return;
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
            { signal: AbortSignal.any([request.signal, AbortSignal.timeout(6000)]) },
          );
          if (!r.ok) throw new Error(`revgeo ${r.status}`);
          const j = (await r.json()) as RevGeoResponse;
          name = j.city || j.locality || j.principalSubdivision || name;
          country = j.countryName || "";
          cc = j.countryCode || "";
          admin1 = j.principalSubdivision || "";
        } catch (err) {
          if (request.signal.aborted) return;
          // The fix is still good — we just couldn't name it. Don't abort the
          // selection (the coords stand), but don't swallow the failure either:
          // log it so a broken /api/revgeo route is diagnosable.
          console.warn("revgeo lookup failed; using coordinate fallback name", err);
        }
        if (request.signal.aborted) return;
        chooseLocal({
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
      (err) => {
        if (request.signal.aborted) return;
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
  const settledNow = searchable && settled?.key === searchKey ? settled : null;
  // Old rows must disappear before the debounce starts, including for Enter.
  const rows = settledNow && !settledNow.failed ? results : [];
  const recentPlaces = recents.filter((recent) => !favorites.some((favorite) => favorite.id === recent.id));
  const list = term ? rows : [...favorites, ...recentPlaces];
  const activeIndex = Math.min(active, Math.max(0, list.length - 1));
  const activePlace = list[activeIndex];

  // Stable ids wiring the combobox input to the listbox + its active option.
  const listboxId = "command-search-listbox";
  const optionId = (i: number) => `command-search-opt-${i}`;

  const optionGroups = term ? [{ label: null, start: 0, places: rows }] : [
    { label: t("nav.favorites"), start: 0, places: favorites },
    { label: t("lbl.recent"), start: favorites.length, places: recentPlaces },
  ].filter((group) => group.places.length > 0);

  // Keep the keyboard selection visible in the scrollable result list, so
  // arrowing past the fold moved aria-activedescendant onto a row that stayed off-screen:
  // a keyboard-only user was selecting a place they could not see.
  useEffect(() => {
    if (!open || !list.length) return;
    // Optional CALL, not just optional chain: jsdom (the unit-test DOM) defines the element
    // but not scrollIntoView, and a hard call there throws inside the effect.
    document.getElementById(optionId(activeIndex))?.scrollIntoView?.({ block: "nearest" });
  }, [activeIndex, open, list.length]);

  // True from the moment a searchable query exists until the search for THAT query has come
  // back — i.e. the debounce window plus the request. It is the state that had no visual: the
  // hint disappeared at the second character and nothing replaced it until the response, so
  // the panel body collapsed from 168px to 72px and back out to 336px on every first search.
  const pending = searchable && !settledNow;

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
    // IME uses Enter/arrows to finish text, before they can select a place.
    if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return;
    if (e.key === "Escape") close();
    if (e.key === "Tab") {
      // Query on Tab since search results can change the set of tabbable controls.
      const f = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href],button:not([disabled]),input,[tabindex]:not([tabindex="-1"])',
      ) ?? []).filter((node) => node.tabIndex >= 0);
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
    if (e.target === inputRef.current && e.key === "ArrowDown") {
      e.preventDefault();
      if (list.length) setActive(Math.min(activeIndex + 1, list.length - 1));
    }
    if (e.target === inputRef.current && e.key === "ArrowUp") {
      e.preventDefault();
      if (list.length) setActive(Math.max(activeIndex - 1, 0));
    }
    if (e.target === inputRef.current && e.key === "Enter" && activePlace) { e.preventDefault(); choose(activePlace); }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] px-4 pt-[max(12dvh,env(safe-area-inset-top,0px))]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={close}
        >
          <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" aria-hidden="true" />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={t("act.search")}
            className="glass-strong relative flex max-h-full w-full max-w-xl flex-col overflow-hidden rounded-3xl"
            initial={{ y: -16, scale: 0.98, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -10, scale: 0.98, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            onMouseDown={(e) => e.stopPropagation()}
            onKeyDown={onKey}
          >
            <div className="flex shrink-0 items-center gap-2 border-b border-border px-3 py-2 sm:gap-3 sm:px-4 sm:py-3.5">
              <Search className="size-5 shrink-0 text-ink-dim" />
              <input suppressHydrationWarning
                ref={inputRef}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(0);
                }}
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
                aria-activedescendant={activePlace ? optionId(activeIndex) : undefined}
                // WebKit's native search-cancel button is suppressed HERE only: this dialog
                // already shows a ✕ about 30px to its right, and two adjacent ✕ glyphs meaning
                // different things ("clear the field" vs "close the search") is worse than none.
                // The CityPicker popover has no competing control and keeps its clear button.
                className="min-w-0 flex-1 bg-transparent text-base text-ink md:text-[15px] outline-none placeholder:text-ink-dim [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-cancel-button]:appearance-none"
              />
              {pending && <Loader2 className="size-4 shrink-0 animate-spin text-ink-dim" />}
              <button
                onClick={close}
                aria-label={t("act.close")}
                className="grid size-8 shrink-0 place-items-center rounded-lg text-ink-dim transition hover:bg-veil hover:text-ink pointer-coarse:size-11"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="@container min-h-0 overflow-y-auto overscroll-contain p-2 lg:max-h-[46dvh]">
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

              {!term && list.length === 0 && (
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
                {optionGroups.map(({ label, start, places }) => (
                  <div key={label ?? "search"} role={label ? "group" : "presentation"} aria-label={label ?? undefined}>
                    {label && (
                      <div aria-hidden="true" className="eyebrow px-3 pb-1 pt-3 text-[11px] font-semibold text-ink-dim">
                        {label}
                      </div>
                    )}
                    {places.map((p, index) => {
                      const i = start + index;
                      return (
                        <div
                          key={`${p.id}-${i}`}
                          role="presentation"
                          className={`flex items-center gap-1 rounded-2xl pe-1.5 transition ${
                            i === activeIndex ? "bg-veil-strong" : "hover:bg-veil"
                          }`}
                        >
                          <button
                            id={optionId(i)}
                            role="option"
                            tabIndex={-1}
                            aria-selected={i === activeIndex}
                            onMouseEnter={() => setActive(i)}
                            onClick={() => choose(p)}
                            className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-3 py-2.5 text-start"
                          >
                            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-veil text-lg">
                              <Flag code={p.countryCode} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-medium leading-snug text-ink hyphens-auto [overflow-wrap:anywhere]">{localizedCity(p.name, lang, p.countryCode)}</span>
                              <span className="block text-xs leading-snug text-ink-dim hyphens-auto [overflow-wrap:anywhere]">
                                {[placeContext(p), localizedRegion(p.admin1, lang), localizedCountry(p.countryCode, lang, p.country)].filter(Boolean).join(", ")}
                              </span>
                            </span>
                            <span className="hidden shrink-0 items-center gap-2 text-xs text-ink-dim @min-[26rem]:flex">
                              {p.population != null && p.population > 0 && (
                                <span className="inline-flex items-center gap-1">
                                  <UsersRound className="size-3.5 shrink-0" aria-hidden="true" />
                                  <bdi className="tnum" aria-hidden="true">{fmtNum(p.population, tag, { notation: "compact" })}</bdi>
                                  <span className="sr-only">{t("search.population")}{labelSep(lang)}<bdi>{fmtNum(p.population, tag, { useGrouping: true })}</bdi></span>
                                </span>
                              )}
                              <span className="rounded-full bg-veil px-2 py-0.5">{t(placeTypeKey(p.featureCode))}</span>
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

              {activePlace && (
                <div role="group" aria-label={t("nav.favorites")} className="mt-2 flex items-center gap-3 rounded-2xl border border-border bg-veil px-3 py-2">
                  <div className="min-w-0 flex-1">
                    <span className="block text-[11px] font-medium text-ink-dim">{t("nav.favorites")}</span>
                    <span className="block text-sm font-medium leading-snug text-ink hyphens-auto [overflow-wrap:anywhere]">{localizedCity(activePlace.name, lang, activePlace.countryCode)}</span>
                  </div>
                  <FavoriteStar
                    active={isFavorite(activePlace.id)}
                    label={`${t(isFavorite(activePlace.id) ? "act.removeFavorite" : "act.addFavorite")}${labelSep(lang)}${localizedCity(activePlace.name, lang, activePlace.countryCode)}`}
                    onToggle={(event) => { event.stopPropagation(); toggleFavorite(activePlace); }}
                  />
                </div>
              )}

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
              {settledNow?.failed && (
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
              {settledNow && !settledNow.failed && rows.length === 0 && (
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
