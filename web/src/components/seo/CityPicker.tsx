"use client";

// Inline city picker for the Compare page: the city name (with its flag) is a button
// that opens a modern search popover (same keyless geocoder as the header
// CommandSearch). Picking a city fires onSelect with the GeoPlace; the parent rebuilds
// the /compare/<a>-vs-<b> route. Reuses only existing i18n keys (search.placeholder /
// act.search / search.emptyHint / search.failed / lbl.noPlaces). The popover is a normal
// absolute layer — the Compare hero cards must NOT be overflow-hidden.
//
// The combobox/listbox semantics and the arrow-key handling mirror CommandSearch on
// purpose: these are the app's two place-search surfaces, and when they drifted apart
// this one silently lost keyboard access and every ARIA role it should have had.
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Loader2, MapPin, Search } from "lucide-react";
import { geocode } from "@/lib/open-meteo";
import { useLocale } from "@/lib/i18n";
import { localizedCity, localizedCountry, localizedRegion, placeContext } from "@/lib/place-i18n";
import { Flag } from "@/components/ui/Flag";
import type { GeoPlace } from "@/lib/types";

const MAX_RESULTS = 6;

export function CityPicker({ label, flagCode, onSelect }: { label: string; flagCode?: string; onSelect: (p: GeoPlace) => void }) {
  const { t, code } = useLocale();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<GeoPlace[]>([]);
  const [loading, setLoading] = useState(false);
  // The query whose search actually CAME BACK, and whether it failed. Keying the panel's
  // states off this instead of `results.length === 0` is what separates the three cases the
  // picker used to collapse into one "search for a place" hint: nothing typed yet, a search
  // in flight, and a search that came back empty. Typing 12 characters and being told to
  // "search for a place" is the same false negative that was fixed in CommandSearch.
  const [settled, setSettled] = useState<{ q: string; failed: boolean } | null>(null);
  const [active, setActive] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Stable ids wiring the combobox input to its listbox + active option. useId so two
  // pickers on the same Compare page (side A and side B) never share an id.
  const uid = useId();
  const listboxId = `city-picker-list-${uid}`;
  const optionId = (i: number) => `city-picker-opt-${uid}-${i}`;

  // Focus the input on open; close on outside-click / Escape.
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    const onDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onEsc);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  // Debounced keyless geocode while the popover is open.
  useEffect(() => {
    if (!open) return;
    const term = q.trim();
    // Below two characters the geocoder is never asked. The render DERIVES the empty view from
    // the term (see `rows` / `settledNow`) rather than clearing state in an effect — which is
    // both what the lint rule wants and what makes deleting the query reliable, since the
    // previous shape hung the reset on a frame callback that a backgrounded tab never runs.
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const id = setTimeout(() => {
      setLoading(true);
      geocode(term, ctrl.signal, code)
        .then((r) => {
          setResults(r.slice(0, MAX_RESULTS));
          setActive(0);
          setSettled({ q: term, failed: false });
        })
        .catch((err) => {
          // An abort is the next keystroke superseding this run, not a failure.
          if ((err as { name?: string })?.name === "AbortError") return;
          setResults([]);
          setSettled({ q: term, failed: true });
        })
        .finally(() => setLoading(false));
    }, 220);
    return () => {
      ctrl.abort();
      clearTimeout(id);
    };
  }, [q, open, code]);

  const term = q.trim();
  // A query the geocoder will accept. Below that, an earlier query's rows and settled marker
  // must not be shown — derived, not cleared (see the effect above).
  const searchable = term.length >= 2;
  const rows = searchable ? results : [];
  const settledNow = searchable && settled?.q === term ? settled : null;

  // Keep the keyboard selection visible: the list scrolls (max-h-72), so arrowing past the
  // fold would otherwise point aria-activedescendant at an off-screen row.
  useEffect(() => {
    if (!open || !rows.length) return;
    // Optional CALL: jsdom defines the element but not scrollIntoView, and a hard call throws.
    document.getElementById(optionId(active))?.scrollIntoView?.({ block: "nearest" });
    // optionId is derived from the stable uid — not a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, open, rows.length]);

  const choose = (p: GeoPlace) => {
    setOpen(false);
    setQ("");
    setSettled(null);
    onSelect(p);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!rows.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, rows.length - 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    }
    if (e.key === "Enter" && rows[active]) {
      e.preventDefault();
      choose(rows[active]);
    }
  };

  // Which of the four panel states to render. Anything but "results" is a single line of copy,
  // and picking the WRONG one is the whole class of bug this component had.
  const state: "hint" | "failed" | "empty" | "results" =
    rows.length > 0
      ? "results"
      : !searchable || loading || !settledNow
        ? "hint"
        : settledNow.failed
          ? "failed"
          : "empty";

  return (
    <div ref={wrapRef} className="relative block w-full">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t("act.search")}
        // `min-h-6`: die Flaeche war auf 390 px 21,5 px hoch und damit unter der Mindestgroesse
        // einer Trefferflaeche (WCAG 2.5.8, 24 px). Eine Mindesthoehe statt mehr Polster, damit
        // die Ausrichtung der beiden Koepfe im Vergleich unveraendert bleibt — die Zeile dort ist
        // ohnehin auf 2,9 rem festgelegt, damit die Ringe darunter auf einer Hoehe stehen.
        className="group mx-auto flex min-h-6 w-full max-w-full items-center justify-center gap-1 rounded-full px-1 py-0.5 text-sm font-semibold text-ink outline-none transition hover:bg-veil-strong focus-visible:ring-2 focus-visible:ring-brand/60 sm:text-base"
      >
        {flagCode && <Flag code={flagCode} className="shrink-0 text-base" />}
        {/* Long names (e.g. "Marburg an der Lahn", "Frankfurt-Flughafen") wrap to TWO
            lines instead of truncating, so the full name stays readable; short names
            (Rom) stay on one line. */}
        <span className="min-w-0 break-words text-center leading-tight [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2] overflow-hidden">{label}</span>
        <ChevronDown className={`size-3.5 shrink-0 text-ink-dim transition-transform group-hover:text-ink ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open && (
        <div
          onKeyDown={onKey}
          className="absolute left-1/2 top-full z-40 mt-2 w-72 max-w-[82vw] -translate-x-1/2 rounded-2xl glass-strong p-2.5 text-start shadow-[0_24px_60px_-20px_rgba(2,6,16,0.9)] ring-1 ring-white/10"
        >
          {/* Search field */}
          <div className="flex items-center gap-2 rounded-xl bg-veil px-3 py-2.5 ring-1 ring-white/10 transition focus-within:ring-brand/50">
            <Search className="size-4 shrink-0 text-ink-dim" aria-hidden="true" />
            <input suppressHydrationWarning
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("search.placeholder")}
              // A placeholder is not an accessible name — it disappears the moment the user
              // types. Same input hygiene as the /search form: no autofill overlay on top of
              // the results, no iOS autocorrect mangling a foreign city name, a search-shaped
              // Enter key, and a length cap that matches what /api/geocode accepts.
              aria-label={t("search.placeholder")}
              type="search"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="search"
              maxLength={120}
              role="combobox"
              aria-expanded={open}
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-activedescendant={rows[active] ? optionId(active) : undefined}
              className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-dim"
            />
            {loading && <Loader2 className="size-4 shrink-0 animate-spin text-brand" aria-hidden="true" />}
          </div>

          {/* Results / states */}
          <div className="mt-2 max-h-72 overflow-y-auto">
            {state === "hint" && (
              <p className="flex items-center gap-2 px-2 py-3 text-xs text-ink-dim">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                {t("search.emptyHint")}
              </p>
            )}

            {/* An outage is not "your city does not exist" — say which one it was. */}
            {state === "failed" && (
              <p role="alert" className="px-2 py-3 text-center text-xs text-ink-dim">{t("search.failed")}</p>
            )}

            {state === "empty" && (
              <p className="px-2 py-3 text-center text-xs text-ink-dim">
                {t("lbl.noPlaces")} “{q}”.
              </p>
            )}

            <div id={listboxId} role="listbox" aria-label={t("act.search")}>
              {state === "results" &&
                rows.map((p, i) => (
                  <button
                    key={`${p.name}-${p.latitude}-${i}`}
                    id={optionId(i)}
                    type="button"
                    role="option"
                    aria-selected={i === active}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => choose(p)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-start transition ${
                      i === active ? "bg-veil ring-1 ring-white/10" : "hover:bg-veil hover:ring-1 hover:ring-white/10"
                    }`}
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-veil text-base">
                      <Flag code={p.countryCode} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">{localizedCity(p.name, code, p.countryCode)}</span>
                      {/* Wraps to a second line on a phone rather than ellipsising the country
                          away — see the same note in CommandSearch. */}
                      <span className="block truncate text-[11px] text-ink-dim max-sm:overflow-hidden max-sm:whitespace-normal max-sm:[display:-webkit-box] max-sm:[-webkit-box-orient:vertical] max-sm:[-webkit-line-clamp:2]">
                        {/* localizedRegion, not the raw admin1 — the header search localizes the
                            region and this one did not, so the same place read differently on
                            two screens of the same app. */}
                        {[placeContext(p), localizedRegion(p.admin1, code, p.countryCode), localizedCountry(p.countryCode, code, p.country)]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
