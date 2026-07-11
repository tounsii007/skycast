"use client";

import { useRef, type ComponentType } from "react";
import { cn } from "@/lib/cn";

export interface SegmentedItem<T extends string> {
  key: T;
  label: string;
  /** Optional leading icon (lucide component or any SVG-returning component). */
  icon?: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  /** Optional per-item icon classes (e.g. a category-specific colour + animation).
   *  When set, it replaces the default selected/unselected icon colour. */
  iconClassName?: string;
}

interface Props<T extends string> {
  items: SegmentedItem<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Accessible name for the group (becomes the tablist's aria-label). */
  ariaLabel: string;
  /**
   * Visual treatment. Both share one component + one set of a11y semantics:
   *   - "track":  a single pill track (StatsChart's temp/precip/wind tabs).
   *   - "pills":  separate glass pills (TravelExplorer's category tabs).
   * The rendered classes match each site's prior markup exactly.
   */
  variant?: "track" | "pills";
  /** pills only: lay every item out in a SINGLE horizontally-scrollable row
   *  (no wrapping to multiple lines). Keeps a long category list to one line. */
  scroll?: boolean;
  className?: string;
  /** Optional id prefix so external tabpanels can be wired via aria-controls. */
  idBase?: string;
  /** aria-controls target for the active tab (single shared panel). */
  controls?: string;
}

/**
 * One accessible segmented control, replacing the tab/segmented-button idiom
 * that was reinvented across the dashboard. Implements the ARIA tablist pattern
 * with roving tabindex + arrow/Home/End keyboard navigation (the behaviour
 * TravelExplorer added by hand in iteration 7), so every adopter gets the same
 * keyboard a11y for free.
 */
export function Segmented<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  variant = "track",
  scroll = false,
  className,
  idBase,
  controls,
}: Props<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let next = i;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % items.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    else return;
    e.preventDefault();
    onChange(items[next].key);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        variant === "track"
          // max-w-full + overflow-x-auto: when a track has many items (e.g. the
          // climate year selector's 6 years) it would otherwise overrun a ~320px
          // phone. Scroll it horizontally instead — the joined-pill look is kept.
          ? "inset-surface flex max-w-full gap-1 overflow-x-auto rounded-2xl p-1 no-scrollbar"
          // pills: either wrap to multiple rows (default) or, with `scroll`, stay on
          // ONE horizontally-scrollable line (a long category list at a glance).
          : scroll
            ? "flex gap-2 overflow-x-auto no-scrollbar pb-1"
            : "flex flex-wrap gap-2",
        className,
      )}
    >
      {items.map((it, i) => {
        const selected = value === it.key;
        const Icon = it.icon;
        return (
          <button
            key={it.key}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={idBase ? `${idBase}-${it.key}` : undefined}
            aria-selected={selected}
            aria-controls={controls}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(it.key)}
            onKeyDown={(e) => onKey(e, i)}
            className={
              variant === "track"
                ? cn(
                    // min-h-10 (40px) gives a comfortable TOUCH target on phones;
                    // sm:min-h-0 reverts to the compact strip on pointer devices.
                    // shrink-0 so items keep their size and the track scrolls (see container).
                    "inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl px-3 py-1 text-xs font-medium transition sm:min-h-0",
                    selected ? "bg-brand/25 text-brand" : "text-ink-soft hover:text-ink",
                  )
                : cn(
                    // shrink-0 + whitespace-nowrap keep each pill intact so the row
                    // scrolls horizontally instead of squashing/wrapping the labels.
                    "flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl px-4 py-2.5 text-sm font-medium transition",
                    selected ? "glass-strong text-ink" : "glass text-ink-soft hover:text-ink",
                  )
            }
          >
            {Icon && (
              <Icon
                className={cn(
                  "size-4 shrink-0",
                  it.iconClassName ?? (variant === "pills" && selected ? "text-brand" : undefined),
                )}
                aria-hidden={true}
              />
            )}
            {it.label}
          </button>
        );
      })}
    </div>
  );
}
