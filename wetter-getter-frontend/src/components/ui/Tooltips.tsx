"use client";
import { useEffect, useState } from "react";

// App-wide custom tooltips. One delegated listener renders a single styled floating
// tooltip for ANY element carrying `data-tooltip="…"` — on hover AND keyboard focus
// (native `title` tooltips only appear on hover and can't be styled). New UI gets a nice
// tooltip for free just by adding the attribute; there are no per-call-site wrappers.
type Tip = { text: string; x: number; y: number; side: "top" | "bottom" };

export function Tooltips() {
  const [tip, setTip] = useState<Tip | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const clear = () => { if (timer) { clearTimeout(timer); timer = null; } };

    const place = (el: HTMLElement): Tip | null => {
      const text = el.getAttribute("data-tooltip");
      if (!text) return null;
      const r = el.getBoundingClientRect();
      const side: "top" | "bottom" = r.top > 48 ? "top" : "bottom"; // flip below when near the top edge
      const x = Math.min(Math.max(r.left + r.width / 2, 64), window.innerWidth - 64); // clamp to viewport
      const y = side === "top" ? r.top - 8 : r.bottom + 8;
      return { text, x, y, side };
    };

    const onOver = (e: Event) => {
      const el = (e.target as HTMLElement)?.closest?.("[data-tooltip]") as HTMLElement | null;
      clear();
      if (!el) return;
      // Small delay so the tooltip doesn't flicker while sweeping the cursor across the UI.
      timer = setTimeout(() => { const t = place(el); if (t) setTip(t); }, 220);
    };
    const onOut = (e: Event) => {
      if ((e.target as HTMLElement)?.closest?.("[data-tooltip]")) { clear(); setTip(null); }
    };
    const onFocusIn = (e: Event) => {
      const el = (e.target as HTMLElement)?.closest?.("[data-tooltip]") as HTMLElement | null;
      clear();
      if (el) { const t = place(el); if (t) setTip(t); }
    };
    const dismiss = () => { clear(); setTip(null); };

    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", dismiss);
    window.addEventListener("scroll", dismiss, true);
    window.addEventListener("keydown", (e) => { if ((e as KeyboardEvent).key === "Escape") dismiss(); });
    return () => {
      clear();
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", dismiss);
      window.removeEventListener("scroll", dismiss, true);
    };
  }, []);

  if (!tip) return null;
  return (
    <div
      role="tooltip"
      className="pointer-events-none fixed z-[1000] max-w-[240px] rounded-lg border border-white/10 bg-base-900/95 px-2.5 py-1.5 text-center text-xs font-medium leading-snug text-white shadow-glass backdrop-blur-md wg-tip-in"
      style={{
        left: tip.x,
        top: tip.y,
        transform: tip.side === "top" ? "translate(-50%, -100%)" : "translate(-50%, 0)",
      }}
    >
      {tip.text}
    </div>
  );
}
