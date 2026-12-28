"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { COUNTRY_CODES } from "@/lib/country-geo";
import { useLocale } from "@/lib/i18n";
import { localizedCountry } from "@/lib/place-i18n-pure";
import { Flag } from "@/components/ui/Flag";

/** Flag + localized-name combobox over the renderable countries. Mouse AND
 *  keyboard: open with Enter/Space/ArrowDown, move with arrows, commit with
 *  Enter, dismiss with Escape (focus returns to the trigger). */
export function CountryPicker({ value, onChange }: { value: string; onChange: (cc: string) => void }) {
  const { t, code } = useLocale();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0); // highlighted option index
  const ref = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const options = useMemo(
    () =>
      COUNTRY_CODES.map((cc) => ({ cc, name: localizedCountry(cc, code, cc) })).sort((a, b) =>
        a.name.localeCompare(b.name, code),
      ),
    [code],
  );
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? options.filter((o) => o.name.toLowerCase().includes(s) || o.cc.toLowerCase().includes(s)) : options;
  }, [options, q]);
  const safeActive = Math.min(active, Math.max(0, filtered.length - 1));

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  // Keep the highlighted row visible. Its in-range value is derived during render;
  // input/open handlers own the actual selection state.
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${safeActive}"]`)?.scrollIntoView({ block: "nearest" });
  }, [safeActive, open]);

  const closeAndFocus = () => {
    setOpen(false);
    setQ("");
    btnRef.current?.focus();
  };
  const commit = (cc: string) => {
    onChange(cc);
    closeAndFocus();
  };
  const openPicker = () => {
    const i = filtered.findIndex((o) => o.cc === value);
    setActive(i >= 0 ? i : 0);
    setOpen(true);
  };

  const onTriggerKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openPicker();
    }
  };
  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(filtered.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(filtered.length - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const o = filtered[safeActive];
      if (o) commit(o.cc);
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeAndFocus();
    }
  };

  const listId = "country-picker-list";

  return (
    <div ref={ref} className="relative">
      <button
        ref={btnRef}
        onClick={() => {
          if (open) setOpen(false);
          else openPicker();
        }}
        onKeyDown={onTriggerKey}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={t("outlook.pickCountry")}
        className="flex items-center gap-2 rounded-2xl glass px-3 py-2 text-sm font-medium text-ink transition hover:bg-veil"
      >
        <Flag code={value} />
        <span className="max-w-[180px] truncate">{localizedCountry(value, code, value)}</span>
        <ChevronDown className={`size-4 text-ink-dim transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute z-30 mt-1 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-2xl glass-strong p-1.5" onKeyDown={onListKey}>
          <div className="flex items-center gap-2 rounded-xl bg-veil px-2.5 py-1.5">
            <Search className="size-4 text-ink-dim" />
            <input suppressHydrationWarning
              ref={inputRef}
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setActive(0);
              }}
              placeholder={t("outlook.searchCountry")}
              autoFocus
              role="combobox"
              aria-expanded
              aria-controls={listId}
              aria-activedescendant={filtered[safeActive] ? `cp-opt-${filtered[safeActive].cc}` : undefined}
              className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-dim"
            />
          </div>
          <div
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={t("outlook.pickCountry")}
            className="mt-1 max-h-[46vh] overflow-y-auto no-scrollbar"
          >
            {filtered.map((o, i) => (
              <button
                key={o.cc}
                id={`cp-opt-${o.cc}`}
                data-idx={i}
                role="option"
                aria-selected={o.cc === value}
                tabIndex={-1}
                onClick={() => commit(o.cc)}
                onMouseEnter={() => setActive(i)}
                className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-start text-sm transition ${
                  i === safeActive ? "bg-veil-strong text-ink" : o.cc === value ? "bg-veil text-ink" : "text-ink-soft"
                }`}
              >
                <Flag code={o.cc} />
                <span className="truncate">{o.name}</span>
              </button>
            ))}
            {!filtered.length && <div className="px-3 py-4 text-center text-sm text-ink-dim">—</div>}
          </div>
        </div>
      )}
    </div>
  );
}
