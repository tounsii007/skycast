"use client";
import { getDict } from "@/i18n/dictionaries";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2 } from "lucide-react";
import { Flag } from "@/components/ui/Flag";
import { cn, slugify, regionName } from "@/lib/utils";
import { useSettings } from "@/components/providers/Settings";
import type { Locale } from "@/i18n/config";
import { ROUTE } from "@/i18n/config";

interface Result {
  id: number; name: string; country: string; countryCode: string;
  flag: string; lat: number; lon: number; slug: string; population: number | null;
  parent?: string | null; // city this district/village belongs to
}

// Unified dropdown row (live search Result and stored recent flattened to one shape).
interface NormItem {
  name: string; lat: number; lon: number; slug: string; countryCode: string;
  parent?: string | null; country: string; population?: number | null;
}

export function SearchBox({ locale, placeholder, compact = false }: { locale: Locale; placeholder: string; compact?: boolean }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const { recents, addRecent } = useSettings(); // shared history (also shown in the sidebar)
  const [active, setActive] = useState(0);
  const [biasCc, setBiasCc] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Wire the "/" shortcut to focus the (visible) search box. (Recents come from Settings.)
  useEffect(() => {
    // Home-country bias: the detected home's country (persisted by GeolocateOnLoad) so
    // search ranks the visitor's own country above bigger foreign namesakes ("sou" → Sousse).
    try { const loc = JSON.parse(localStorage.getItem("wg-home") || localStorage.getItem("wg-loc") || "null"); if (loc?.cc) setBiasCc(String(loc.cc).toUpperCase()); } catch { /* ignore */ }
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      const typing = el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || (el as HTMLElement).isContentEditable);
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && inputRef.current?.offsetParent) {
        e.preventDefault(); inputRef.current.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (q.trim().length < 2) { setResults([]); return; }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}${biasCc ? `&cc=${biasCc}` : ""}`, { signal: ctrl.signal });
        const data = await res.json();
        setResults(data.results ?? []);
        setActive(0);
        setOpen(true);
      } catch { /* aborted */ }
      finally { setLoading(false); }
    }, 220);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q, biasCc]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // Keep the keyboard-highlighted row in view as the (now scrollable) list is arrowed through.
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  function go(r: NormItem) {
    const country = slugify(r.country || "");
    // Remember this place in the shared history (viewed/searched) — the home stays fixed.
    addRecent({ name: r.name, lat: r.lat, lon: r.lon, cc: r.countryCode, slug: r.slug, parent: r.parent ?? null, countrySlug: country });
    router.push(`/${locale}/${ROUTE[locale].weather}/${country}/${r.slug}?lat=${r.lat}&lon=${r.lon}&cc=${r.countryCode}`);
    setOpen(false);
    setQ("");
  }

  // What the dropdown shows: live results while typing, else recent searches. Normalise both
  // shapes (live Result vs stored ActiveLocation) to one item type for a uniform render.
  const showRecents = q.trim().length < 2 && recents.length > 0;
  const items: NormItem[] = showRecents
    ? recents.map((r) => ({ name: r.name, lat: r.lat, lon: r.lon, slug: r.slug ?? "", countryCode: r.cc ?? "", parent: r.parent ?? null, country: "" }))
    : results.map((r) => ({ name: r.name, lat: r.lat, lon: r.lon, slug: r.slug, countryCode: r.countryCode, parent: r.parent ?? null, country: r.country, population: r.population }));

  function onKey(e: React.KeyboardEvent) {
    if (!open || items.length === 0) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % items.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + items.length) % items.length); }
    else if (e.key === "Enter") { e.preventDefault(); go(items[active]); }
    else if (e.key === "Escape") { setOpen(false); inputRef.current?.blur(); }
  }

  return (
    <div ref={boxRef} className="relative w-full">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          placeholder={placeholder}
          aria-label={placeholder}
          className={cn(
            "w-full rounded-full border border-white/10 bg-white/[0.04] pl-11 pr-10 text-sm text-ink placeholder:text-ink-faint",
            "outline-none transition focus:border-cyan/40 focus:bg-white/[0.06] focus:ring-2 focus:ring-cyan/15",
            compact ? "h-10" : "h-11"
          )}
        />
        {loading
          ? <Loader2 className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-ink-muted" />
          : !compact && !q && <kbd className="pointer-events-none absolute right-3.5 top-1/2 hidden -translate-y-1/2 rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-medium text-ink-faint sm:block">/</kbd>}
      </div>

      {open && items.length > 0 && (
        <div ref={listRef} className="glass-solid absolute z-50 mt-2 max-h-[min(70vh,32rem)] w-full overflow-y-auto overflow-x-hidden overscroll-contain rounded-2xl p-1.5 animate-fade-up">
          {showRecents && (
            <div className="px-3 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wide text-ink-faint">
              {getDict(locale).ui.recentSearches}
            </div>
          )}
          {items.map((r, i) => (
            <button
              key={`${r.slug}-${i}`}
              data-idx={i}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(r)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition",
                i === active ? "bg-primary/20" : "hover:bg-white/5"
              )}
            >
              <Flag code={r.countryCode} className="text-lg" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">{r.name}</span>
                <span className="block truncate text-xs text-ink-muted">
                  {r.parent ? `${r.parent} · ` : ""}{r.countryCode ? regionName(r.countryCode, locale) : r.country}
                </span>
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
