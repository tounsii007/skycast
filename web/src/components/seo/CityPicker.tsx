"use client";

// Inline city picker for the Compare page: the city name is a button that opens a
// small search popover (same keyless geocoder as the header CommandSearch). Picking a
// city fires onSelect with the GeoPlace; the parent rebuilds the /compare/<a>-vs-<b>
// route. Reuses only existing i18n keys (search.placeholder / act.search). The popover
// is a normal absolute layer — the Compare hero cards must NOT be overflow-hidden.
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Loader2, Search } from "lucide-react";
import { geocode } from "@/lib/open-meteo";
import { useLocale } from "@/lib/i18n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { Flag } from "@/components/ui/Flag";
import type { GeoPlace } from "@/lib/types";

export function CityPicker({ label, onSelect }: { label: string; onSelect: (p: GeoPlace) => void }) {
  const { t, code } = useLocale();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<GeoPlace[]>([]);
  const [loading, setLoading] = useState(false);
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
      setResults([]);
      setLoading(false);
      return;
    }
    const ctrl = new AbortController();
    setLoading(true);
    const id = setTimeout(() => {
      geocode(term, ctrl.signal, code)
        .then((r) => setResults(r.slice(0, 6)))
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 220);
    return () => {
      ctrl.abort();
      clearTimeout(id);
    };
  }, [q, open, code]);

  return (
    <div ref={wrapRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t("act.search")}
        className="group inline-flex max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-sm font-semibold text-ink outline-none transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-brand/60"
      >
        <span className="truncate">{label}</span>
        <ChevronDown className={`size-3.5 shrink-0 text-ink-dim transition-transform group-hover:text-ink ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute left-1/2 top-full z-30 mt-2 w-64 max-w-[78vw] -translate-x-1/2 rounded-2xl glass-strong p-2 text-left shadow-2xl">
          <div className="flex items-center gap-2 rounded-xl bg-white/[0.06] px-2.5 py-1.5">
            <Search className="size-4 shrink-0 text-ink-dim" aria-hidden="true" />
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("search.placeholder")}
              className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-dim"
            />
            {loading && <Loader2 className="size-3.5 shrink-0 animate-spin text-ink-dim" aria-hidden="true" />}
          </div>
          <div className="mt-1.5 max-h-64 overflow-y-auto">
            {results.map((p, i) => (
              <button
                key={`${p.name}-${p.latitude}-${i}`}
                type="button"
                onClick={() => {
                  setOpen(false);
                  setQ("");
                  onSelect(p);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition hover:bg-white/[0.08]"
              >
                <Flag code={p.countryCode} className="shrink-0 text-base" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-ink">{localizedCity(p.name, code)}</span>
                  <span className="block truncate text-[11px] text-ink-dim">
                    {[p.admin1, localizedCountry(p.countryCode, code, p.country)].filter(Boolean).join(", ")}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
