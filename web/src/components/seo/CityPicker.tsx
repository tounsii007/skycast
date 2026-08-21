"use client";

// Inline city picker for the Compare page: the city name (with its flag) is a button
// that opens a modern search popover (same keyless geocoder as the header
// CommandSearch). Picking a city fires onSelect with the GeoPlace; the parent rebuilds
// the /compare/<a>-vs-<b> route. Reuses only existing i18n keys (search.placeholder /
// act.search / search.emptyHint). The popover is a normal absolute layer — the Compare
// hero cards must NOT be overflow-hidden.
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Loader2, MapPin, Search } from "lucide-react";
import { geocode } from "@/lib/open-meteo";
import { useLocale } from "@/lib/i18n";
import { localizedCity, localizedCountry, placeContext } from "@/lib/place-i18n";
import { Flag } from "@/components/ui/Flag";
import type { GeoPlace } from "@/lib/types";

export function CityPicker({ label, flagCode, onSelect }: { label: string; flagCode?: string; onSelect: (p: GeoPlace) => void }) {
  const { t, code } = useLocale();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<GeoPlace[]>([]);
  const [loading, setLoading] = useState(false);
  // True once a search for the CURRENT term came back as a failure (backend down, network
  // gone). Without it a failed lookup silently left the "search for a place" hint on screen
  // forever, so an outage was indistinguishable from the user not having typed enough.
  const [failedFor, setFailedFor] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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
    if (term.length < 2) {
      const frame = requestAnimationFrame(() => {
        setResults([]);
        setLoading(false);
        setFailedFor(null);
      });
      return () => cancelAnimationFrame(frame);
    }
    const ctrl = new AbortController();
    const id = setTimeout(() => {
      setLoading(true);
      geocode(term, ctrl.signal, code)
        .then((r) => {
          setResults(r.slice(0, 6));
          setFailedFor(null);
        })
        .catch((err) => {
          // An abort is the next keystroke superseding this run, not a failure.
          if ((err as { name?: string })?.name === "AbortError") return;
          setResults([]);
          setFailedFor(term);
        })
        .finally(() => setLoading(false));
    }, 220);
    return () => {
      ctrl.abort();
      clearTimeout(id);
    };
  }, [q, open, code]);

  const term = q.trim();

  return (
    <div ref={wrapRef} className="relative block w-full">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t("act.search")}
        className="group mx-auto flex w-full max-w-full items-center justify-center gap-1 rounded-full px-1 py-0.5 text-sm font-semibold text-ink outline-none transition hover:bg-veil-strong focus-visible:ring-2 focus-visible:ring-brand/60 sm:text-base"
      >
        {flagCode && <Flag code={flagCode} className="shrink-0 text-base" />}
        {/* Long names (e.g. "Marburg an der Lahn", "Frankfurt-Flughafen") wrap to TWO
            lines instead of truncating, so the full name stays readable; short names
            (Rom) stay on one line. */}
        <span className="min-w-0 break-words text-center leading-tight [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2] overflow-hidden">{label}</span>
        <ChevronDown className={`size-3.5 shrink-0 text-ink-dim transition-transform group-hover:text-ink ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute left-1/2 top-full z-40 mt-2 w-72 max-w-[82vw] -translate-x-1/2 rounded-2xl glass-strong p-2.5 text-left shadow-[0_24px_60px_-20px_rgba(2,6,16,0.9)] ring-1 ring-white/10">
          {/* Search field */}
          <div className="flex items-center gap-2 rounded-xl bg-veil px-3 py-2.5 ring-1 ring-white/10 transition focus-within:ring-brand/50">
            <Search className="size-4 shrink-0 text-ink-dim" aria-hidden="true" />
            <input suppressHydrationWarning
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("search.placeholder")}
              className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-dim"
            />
            {loading && <Loader2 className="size-4 shrink-0 animate-spin text-brand" aria-hidden="true" />}
          </div>

          {/* Results / states */}
          <div className="mt-2 max-h-72 overflow-y-auto">
            {term.length < 2 ? (
              <p className="flex items-center gap-2 px-2 py-3 text-xs text-ink-dim">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                {t("search.emptyHint")}
              </p>
            ) : failedFor === term && !loading ? (
              <p role="alert" className="px-2 py-3 text-center text-xs text-ink-dim">{t("search.failed")}</p>
            ) : results.length === 0 && !loading ? (
              <p className="px-2 py-3 text-center text-xs text-ink-dim">{t("search.emptyHint")}</p>
            ) : (
              results.map((p, i) => (
                <button
                  key={`${p.name}-${p.latitude}-${i}`}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setQ("");
                    onSelect(p);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition hover:bg-veil hover:ring-1 hover:ring-white/10"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-veil text-base">
                    <Flag code={p.countryCode} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">{localizedCity(p.name, code)}</span>
                    <span className="block truncate text-[11px] text-ink-dim">
                      {[placeContext(p), p.admin1, localizedCountry(p.countryCode, code, p.country)].filter(Boolean).join(", ")}
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
