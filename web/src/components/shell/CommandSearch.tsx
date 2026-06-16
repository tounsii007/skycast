"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Loader2, MapPin, Navigation, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { geocode } from "@/lib/open-meteo";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { coarsenCoord } from "@/lib/geo-relocalize";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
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
  const [active, setActive] = useState(0);
  const [locating, setLocating] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      // Remember what was focused so we can return focus when the dialog closes.
      restoreRef.current = document.activeElement as HTMLElement | null;
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQ("");
      setResults([]);
      setActive(0);
      restoreRef.current?.focus?.();
      restoreRef.current = null;
    }
  }, [open]);

  useEffect(() => {
    if (!q.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      geocode(q, ctrl.signal, lang)
        .then((r) => {
          setResults(r);
          setActive(0);
        })
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 240);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  const choose = (p: GeoPlace) => {
    setPlace(p);
    onClose();
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        let name = "Current location";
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
          const j = await r.json();
          name = j.city || j.locality || j.principalSubdivision || name;
          country = j.countryName || "";
          cc = j.countryCode || "";
          admin1 = j.principalSubdivision || "";
        } catch {}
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
      () => setLocating(false),
      { enableHighAccuracy: false, timeout: 8000 },
    );
  };

  const list = q.trim() ? results : recents;

  // Stable ids wiring the combobox input to the listbox + its active option.
  const listboxId = "command-search-listbox";
  const optionId = (i: number) => `command-search-opt-${i}`;

  // Result-count / loading announcement for the live region. Built from existing
  // localized strings (no new i18n key): while a query is loading we stay silent
  // until results land; an empty query (recents) isn't announced as "no results".
  const announce = loading
    ? t("search.placeholder")
    : q.trim()
      ? results.length > 0
        ? `${results.length} · ${t("act.search")}`
        : `${t("lbl.noPlaces")} ${q}`
      : "";

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    if (e.key === "Tab") {
      // Trap focus within the dialog.
      const f = dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href],button:not([disabled]),input,[tabindex]:not([tabindex="-1"])',
      );
      if (f && f.length) {
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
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
              <input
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
                className="rounded-lg p-1 text-ink-dim transition hover:bg-white/5 hover:text-ink"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="max-h-[46vh] overflow-y-auto p-2">
              <button
                onClick={useMyLocation}
                className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-start transition hover:bg-white/5"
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

              {!q.trim() && recents.length > 0 && (
                <div className="eyebrow px-3 pb-1 pt-3 text-[11px] font-semibold text-ink-dim">
                  {t("lbl.recent")}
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
                        i === active ? "bg-white/8" : "hover:bg-white/5"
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
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/5 text-lg">
                          <Flag code={p.countryCode} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-ink">{localizedCity(p.name, lang)}</span>
                          <span className="block truncate text-xs text-ink-dim">
                            {[p.admin1, localizedCountry(p.countryCode, lang, p.country)].filter(Boolean).join(", ")}
                          </span>
                        </span>
                        <span className="flex items-center gap-2 text-xs text-ink-dim">
                          {p.population ? `${(p.population / 1000).toFixed(0)}k` : ""}
                          <span className="rounded-full bg-white/5 px-2 py-0.5">{t(placeTypeKey(p.featureCode))}</span>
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

              {q.trim() && !loading && results.length === 0 && (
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
