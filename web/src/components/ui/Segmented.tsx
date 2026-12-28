"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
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
   * Zusatzklasse je Reiter, nach Schluessel. Gedacht fuer RESPONSIVES Ausblenden
   * (`max-sm:hidden`): der Reiter bleibt im Baum, verschwindet aber unterhalb einer Kante.
   * Die Pfeiltasten ueberspringen dann alles, was gerade nicht gerendert ist.
   */
  itemClassName?: Partial<Record<T, string>>;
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
  /** track only: below `sm` the reiter fill the track's full width — each as wide as its label
   *  plus an equal share of what is left (`flex-auto`, not `flex-1`: equal widths cut
   *  "Niederschlag" off at 320 px while "Wind" sat in empty space). From `sm` up they size to
   *  their labels again. A label longer than its share truncates instead of wrapping. */
  stretch?: boolean;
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
  itemClassName,
  stretch = false,
}: Props<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  // Scroll-affordance for the single-row `scroll` pills: fade ONLY the edge that
  // still has hidden items, so a partly-visible pill softly fades (reads as "more
  // to scroll") instead of being hard-clipped by the container edge (which looked
  // like a rendering glitch / overlap).
  const scrollRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  const updateEdges = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setEdges((e) => (e.left === left && e.right === right ? e : { left, right }));
  }, []);
  useEffect(() => {
    if (!scroll) return;
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, [scroll, items.length, updateEdges]);
  // Let a vertical mouse wheel scroll the row horizontally (desktop affordance).
  const onWheel = (e: React.WheelEvent) => {
    const el = scrollRef.current;
    if (!el || e.deltaY === 0 || el.scrollWidth <= el.clientWidth) return;
    el.scrollLeft += e.deltaY;
  };
  const FADE = 32;
  const maskStyle =
    scroll && (edges.left || edges.right)
      ? (() => {
          const l = edges.left ? "transparent" : "#000";
          const r = edges.right ? "transparent" : "#000";
          const g = `linear-gradient(to right, ${l}, #000 ${FADE}px, #000 calc(100% - ${FADE}px), ${r})`;
          return { WebkitMaskImage: g, maskImage: g } as const;
        })()
      : undefined;

  // Ein Aufrufer darf einzelne Reiter per Klasse ausblenden (`itemClassName`, etwa
  // `max-sm:hidden`). Ohne diese Pruefung wanderte der Fokus dann auf einen Reiter, den
  // niemand sieht. `offsetParent == null` ist die Probe darauf, dass ein Element gerade nicht
  // gerendert wird — sie kennt die Medienabfrage, ohne sie zu kennen.
  const sichtbar = (j: number) => refs.current[j]?.offsetParent != null;
  const weiter = (von: number, schritt: number) => {
    let j = von;
    for (let k = 0; k < items.length; k++) {
      j = (j + schritt + items.length) % items.length;
      if (sichtbar(j)) return j;
    }
    return von;
  };
  const erster = (rueckwaerts = false) => {
    const von = rueckwaerts ? items.length : -1;
    return weiter(von, rueckwaerts ? -1 : 1);
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let next = i;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    if (e.key === (rtl ? "ArrowLeft" : "ArrowRight") || e.key === "ArrowDown") next = weiter(i, 1);
    else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft") || e.key === "ArrowUp") next = weiter(i, -1);
    else if (e.key === "Home") next = erster();
    else if (e.key === "End") next = erster(true);
    else return;
    e.preventDefault();
    onChange(items[next].key);
    refs.current[next]?.focus();
  };

  return (
    <div
      ref={scrollRef}
      onScroll={scroll ? updateEdges : undefined}
      onWheel={scroll ? onWheel : undefined}
      style={maskStyle}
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
            className={cn(
              variant === "track"
                ? cn(
                    // min-h-11 (44px) meets the WCAG 2.5.5 target size on phones —
                    // the previous 40px sat just under it; sm:min-h-0 reverts to the
                    // compact strip on pointer devices.
                    // shrink-0 so items keep their size and the track scrolls (see container).
                    "inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl px-3 py-1 text-xs font-medium transition sm:min-h-0",
                    stretch && "min-w-0 flex-auto px-2 sm:flex-none sm:px-3",
                    selected ? "bg-brand/25 text-brand" : "text-ink-soft hover:text-ink",
                  )
                : cn(
                    // shrink-0 + whitespace-nowrap keep each pill intact so the row
                    // scrolls horizontally instead of squashing/wrapping the labels.
                    "flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl px-4 py-2.5 text-sm font-medium transition",
                    selected ? "glass-strong text-ink" : "glass text-ink-soft hover:text-ink",
                  ),
              // Vom Aufrufer, fuer responsives Ausblenden einzelner Reiter.
              itemClassName?.[it.key],
            )}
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
            {stretch ? <span className="truncate">{it.label}</span> : it.label}
          </button>
        );
      })}
    </div>
  );
}
