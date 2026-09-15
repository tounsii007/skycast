"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Info } from "lucide-react";

// useLayoutEffect on the client (correct the position before paint), useEffect on
// the server render (avoids the "useLayoutEffect does nothing on the server" warning).
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Modern tooltip. Accessible: the trigger is a real focusable button with an
 * aria-label, and the bubble is role="tooltip". Shows on hover AND keyboard focus
 * AND tap (focus) — on a phone that tap IS the only way to read it, so unlike the
 * unit-toggle tip it is deliberately not suppressed on touch. `place` flips it
 * below for near-the-top rows.
 *
 * It carries a little client JS for ONE reason. A 224px bubble centred on a 14px
 * glyph runs off-screen whenever the trigger sits within ~112px of a viewport
 * edge, which it does in the right-hand column of the 2-up stat grids: there it
 * ran 48px past the right edge and made the whole page draggable sideways at
 * 1280px, since body{overflow-x:hidden} does not stop that. Pure CSS cannot know
 * how close to an edge it is, and anchoring the bubble to the trigger's inner
 * edge instead merely moves the overflow to the other side (tried: it pushed the
 * left column's bubbles 35px off a 412px phone). So on open we measure once and
 * nudge it back inside — the horizontal counterpart of what useTipFlip already
 * does vertically for the chart tooltips.
 */
export function InfoTip({ label, place = "top", children, className = "" }: { label: string; place?: "top" | "bottom"; children?: ReactNode; className?: string }) {
  const pos = place === "top" ? "bottom-full mb-2" : "top-full mt-2";
  const arrow = place === "top" ? "top-full -mt-1 border-t-white/10" : "bottom-full -mb-1 border-b-white/10";
  const tipRef = useRef<HTMLSpanElement>(null);
  const [shift, setShift] = useState(0);

  // Always measured from the UNSHIFTED box: reading the already-nudged one would
  // compound the previous correction on each re-open until the bubble walked off
  // the opposite edge.
  const measure = useCallback(() => {
    const el = tipRef.current;
    if (!el) return;
    const prev = el.style.marginLeft;
    el.style.marginLeft = "0px";
    const r = el.getBoundingClientRect();
    el.style.marginLeft = prev;
    const pad = 8;
    // Against the page's own box, not [0, clientWidth]: in RTL an overflow to the LEFT is
    // scrollable, so on a phone the layout viewport grows to swallow it and client x = 0 is no
    // longer the page's left edge. On /ar/beach-weather/<spot> the html box started at 48 px and
    // the bubbles near the left edge at 0 — "inside" by the old test — while they kept the whole
    // page 48 px too wide and pushed the bottom bar off the screen (15.09.2026).
    const doc = document.documentElement;
    const left = doc.getBoundingClientRect().left;
    const lo = left + pad;
    const hi = left + doc.clientWidth - pad;
    const next =
      r.right > hi ? Math.round(hi - r.right)
      : r.left < lo ? Math.round(lo - r.left)
      : 0;
    setShift((s) => (s === next ? s : next));
  }, []);

  // Correct on MOUNT, not just on open. The bubble is opacity-0 but still laid
  // out, so an uncorrected one keeps inflating the page's scrollable width — the
  // 1280px sideways drag was present without anyone hovering anything.
  useIsoLayoutEffect(() => {
    measure();
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [measure]);

  return (
    <span
      className={`group/tip relative inline-flex align-middle ${className}`}
      onPointerEnter={measure}
      onFocus={measure}
    >
      <button
        type="button"
        aria-label={label}
        // The glyph is only 14px, far under the 44px touch guidance. Rather than
        // resize it (it sits inline in tight 2-column definition rows), extend the
        // HIT AREA with a pseudo-element on coarse pointers — the icon keeps its
        // size and the row keeps its height.
        className="relative inline-flex items-center gap-1 rounded-full text-ink-dim outline-none transition hover:text-ink focus-visible:text-ink focus-visible:ring-2 focus-visible:ring-white/30 pointer-coarse:before:absolute pointer-coarse:before:-inset-4 pointer-coarse:before:content-['']"
      >
        {children ?? <Info className="size-3.5" aria-hidden="true" />}
      </button>
      <span
        ref={tipRef}
        role="tooltip"
        // No style attribute at all while shift is 0, so the server render and the
        // first client render agree.
        style={shift ? { marginLeft: `${shift}px` } : undefined}
        className={`pointer-events-none absolute left-1/2 z-30 w-56 max-w-[calc(100vw-2rem)] -translate-x-1/2 ${pos} translate-y-1 rounded-xl border border-white/10 bg-[#0c1424]/95 px-3 py-2 text-start text-[11px] font-normal leading-relaxed text-ink-soft opacity-0 shadow-[0_12px_36px_-12px_rgba(0,0,0,0.85)] backdrop-blur-md transition duration-150 group-hover/tip:translate-y-0 group-hover/tip:opacity-100 group-focus-within/tip:translate-y-0 group-focus-within/tip:opacity-100`}
      >
        {label}
        {/* Counter-shifted so it still points at the glyph after the bubble moves. */}
        <span
          aria-hidden="true"
          style={shift ? { marginLeft: `${-shift}px` } : undefined}
          className={`absolute left-1/2 size-0 -translate-x-1/2 border-x-4 border-x-transparent border-t-4 border-b-4 ${arrow}`}
        />
      </span>
    </span>
  );
}
