"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2, MapPin } from "lucide-react";
import { cn, slugify } from "@/lib/utils";
import type { Locale } from "@/i18n/config";
import { ROUTE } from "@/i18n/config";

interface Result {
  id: number; name: string; country: string; countryCode: string;
  flag: string; lat: number; lon: number; slug: string; population: number | null;
}

export function SearchBox({ locale, placeholder, compact = false }: { locale: Locale; placeholder: string; compact?: boolean }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (q.trim().length < 2) { setResults([]); return; }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
        const data = await res.json();
        setResults(data.results ?? []);
        setActive(0);
        setOpen(true);
      } catch { /* aborted */ }
      finally { setLoading(false); }
    }, 220);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function go(r: Result) {
    const country = slugify(r.country);
    router.push(`/${locale}/${ROUTE[locale].weather}/${country}/${r.slug}?lat=${r.lat}&lon=${r.lon}&cc=${r.countryCode}`);
    setOpen(false);
    setQ("");
  }

  function onKey(e: React.KeyboardEvent) {
    if (!open || results.length === 0) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % results.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + results.length) % results.length); }
    else if (e.key === "Enter") { e.preventDefault(); go(results[active]); }
    else if (e.key === "Escape") setOpen(false);
  }

  return (
    <div ref={boxRef} className="relative w-full">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          onKeyDown={onKey}
          placeholder={placeholder}
          aria-label={placeholder}
          className={cn(
            "w-full rounded-full border border-white/10 bg-white/[0.04] pl-11 pr-10 text-sm text-ink placeholder:text-ink-faint",
            "outline-none transition focus:border-cyan/40 focus:bg-white/[0.06] focus:ring-2 focus:ring-cyan/15",
            compact ? "h-10" : "h-11"
          )}
        />
        {loading && <Loader2 className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-ink-muted" />}
      </div>

      {open && results.length > 0 && (
        <div className="glass absolute z-50 mt-2 w-full overflow-hidden rounded-2xl border border-white/10 p-1.5 shadow-glass animate-fade-up">
          {results.map((r, i) => (
            <button
              key={`${r.id}-${r.slug}-${i}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(r)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition",
                i === active ? "bg-primary/20" : "hover:bg-white/5"
              )}
            >
              <span className="text-lg leading-none">{r.flag || <MapPin className="h-4 w-4" />}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">{r.name}</span>
                <span className="block truncate text-xs text-ink-muted">{r.country}</span>
              </span>
              {r.population ? (
                <span className="text-[11px] tabular-nums text-ink-faint">
                  {Intl.NumberFormat(locale).format(r.population)}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
