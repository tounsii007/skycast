"use client";

// A compact 24-hour bar strip (AQI trend / hourly pollen load) with a proper tooltip — the active
// bar shows a styled chip with its time + value and the other bars dim, so the reader can read any
// hour's number instead of guessing from height.
// Client component (hover state); the page computes the bars + their localized labels server-side
// and passes them in, so the SSR HTML still carries the chart and the labels stay in the route
// language.
//
// Interaction (v1.26.63):
// * Pointer: the whole strip is ONE scrub surface — the bar under the mouse or finger is active.
//   Before, each bar listened for mouseenter, which touch never fires, and a bar is ~12 px wide on
//   a phone: on mobile no hour could be read at all. `touch-action: pan-y` keeps vertical page
//   scrolling; a tap or a sideways drag selects.
// * Tooltip: centred on its bar, but pinned to the edge for the outer bars, which used to hang
//   half off the card.
// * Keyboard: one tab stop (roving tabindex) and ←/→/Home/End through the hours instead of 24 tab
//   stops, with a visible focus ring (it was outline-none).
import { useRef, useState } from "react";

export interface HourBar {
  /** ISO hour key (also used for React key + the "HH:MM" axis ticks). */
  t: string;
  /** Bar height as a 0–100 percentage of the strip. */
  pct: number;
  /** Band/rank colour. */
  color: string;
  /** Fully-formed, localized tooltip text, e.g. "14:00 · US AQI 41". */
  label: string;
}

/** Where the chip sits for the active bar: centred, or pinned to the strip's edge near the ends. */
export function tooltipAnchor(index: number, count: number): { side: "left" | "right" | "center"; pct: number } {
  const centre = ((index + 0.5) / count) * 100;
  if (centre < 15) return { side: "left", pct: (index / count) * 100 };
  if (centre > 85) return { side: "right", pct: (1 - (index + 1) / count) * 100 };
  return { side: "center", pct: centre };
}

/** `bare`: the strip is the whole card and the card already shows `heading` as its h2 — no
 *  top margin and no second, smaller copy of the same words (the label stays the aria-label). */
export function HourlyBarStrip({ heading, bars, bare = false }: { heading: string; bars: HourBar[]; bare?: boolean }) {
  const [hover, setHover] = useState<number | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const barRefs = useRef<Array<HTMLButtonElement | null>>([]);
  if (bars.length < 2) return null;
  const n = bars.length;

  const indexAt = (clientX: number) => {
    const r = stripRef.current?.getBoundingClientRect();
    if (!r || r.width <= 0) return null;
    return Math.max(0, Math.min(n - 1, Math.floor(((clientX - r.left) / r.width) * n)));
  };
  const focusBar = (i: number) => barRefs.current[Math.max(0, Math.min(n - 1, i))]?.focus();
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (next == null) return;
    e.preventDefault();
    focusBar(next);
  };
  const tip = hover == null ? null : tooltipAnchor(hover, n);
  const roving = hover ?? 0;

  return (
    <div className={bare ? "mt-4" : "mt-5"}>
      {!bare && <div className="mb-2 text-[11px] font-medium text-ink-dim">{heading}</div>}
      <div className="relative" dir="ltr">
        {hover != null && tip && (
          <div
            data-tooltip-side={tip.side}
            className={`pointer-events-none absolute -top-1 z-10 -translate-y-full whitespace-nowrap rounded-lg border border-border-strong bg-menu px-2 py-1 text-[10px] font-semibold tnum shadow-xl shadow-black/40 backdrop-blur-md ${tip.side === "center" ? "-translate-x-1/2" : ""}`}
            style={{ [tip.side === "right" ? "right" : "left"]: `${tip.pct}%`, color: bars[hover].color }}
          >
            {bars[hover].label}
          </div>
        )}
        <div
          ref={stripRef}
          role="group"
          aria-label={heading}
          className="flex h-16 touch-pan-y items-end gap-[3px]"
          onPointerDown={(e) => setHover(indexAt(e.clientX))}
          onPointerMove={(e) => {
            // A touch drag moves the selection; a mouse selects by hovering.
            if (e.pointerType === "mouse" || e.buttons > 0) setHover(indexAt(e.clientX));
          }}
          onPointerLeave={(e) => {
            // Keep a tapped hour on screen — there is no hover to lose on touch.
            if (e.pointerType === "mouse") setHover(null);
          }}
        >
          {bars.map((b, i) => (
            <button
              key={b.t}
              ref={(el) => { barRefs.current[i] = el; }}
              type="button"
              aria-label={b.label}
              tabIndex={i === roving ? 0 : -1}
              onFocus={() => setHover(i)}
              onBlur={() => setHover((h) => (h === i ? null : h))}
              onKeyDown={(e) => onKey(e, i)}
              className="flex h-full flex-1 cursor-default items-end rounded-t-sm outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
            >
              <span
                className="w-full rounded-t-sm transition-opacity duration-150"
                style={{ height: `${b.pct}%`, background: b.color, opacity: hover == null || hover === i ? 1 : 0.5 }}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="mt-1 flex justify-between text-[10px] tnum text-ink-dim" dir="ltr">
        <span>{bars[0].t.slice(11, 16)}</span>
        <span>{bars[Math.floor(n / 2)].t.slice(11, 16)}</span>
        <span>{bars[n - 1].t.slice(11, 16)}</span>
      </div>
    </div>
  );
}
