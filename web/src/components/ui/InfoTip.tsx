import { Info } from "lucide-react";

/**
 * Modern, dependency-free tooltip. Pure CSS (hover + focus-within on a named group) so it
 * works inside SERVER components with no client JS. Accessible: the trigger is a real
 * focusable button with an aria-label, and the bubble is role="tooltip". Shows on hover
 * AND keyboard focus AND tap (focus). `place` flips it below for near-the-top rows.
 */
export function InfoTip({ label, place = "top", children, className = "" }: { label: string; place?: "top" | "bottom"; children?: React.ReactNode; className?: string }) {
  const pos = place === "top" ? "bottom-full mb-2" : "top-full mt-2";
  const arrow = place === "top" ? "top-full -mt-1 border-t-white/10" : "bottom-full -mb-1 border-b-white/10";
  return (
    <span className={`group/tip relative inline-flex align-middle ${className}`}>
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
        role="tooltip"
        // Stays CENTRED on the trigger. Anchoring it to the inner edge instead was
        // tried and reverted: it fixed the right-hand desktop column but pushed the
        // left-hand column's tips 35px off-screen on a 412px phone, because a 224px
        // box never fits a ~178px grid cell and centring is what keeps it inside the
        // VIEWPORT there. max-w guards the very narrow end. The remaining case — a
        // trigger sitting <112px from the right edge, where centring overflows and
        // body{overflow-x:hidden} does not stop the page being dragged — needs
        // position-aware flipping (see useTipFlip in chart-tooltip.tsx, which does
        // this vertically with client JS) and is deliberately NOT solved here.
        className={`pointer-events-none absolute left-1/2 z-30 w-56 max-w-[calc(100vw-2rem)] -translate-x-1/2 ${pos} translate-y-1 rounded-xl border border-white/10 bg-[#0c1424]/95 px-3 py-2 text-left text-[11px] font-normal leading-relaxed text-ink-soft opacity-0 shadow-[0_12px_36px_-12px_rgba(0,0,0,0.85)] backdrop-blur-md transition duration-150 group-hover/tip:translate-y-0 group-hover/tip:opacity-100 group-focus-within/tip:translate-y-0 group-focus-within/tip:opacity-100`}
      >
        {label}
        <span aria-hidden="true" className={`absolute left-1/2 size-0 -translate-x-1/2 border-x-4 border-x-transparent border-t-4 border-b-4 ${arrow}`} />
      </span>
    </span>
  );
}
