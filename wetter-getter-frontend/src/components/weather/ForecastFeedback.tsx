"use client";

import { useEffect, useState } from "react";
import { ThumbsUp, ThumbsDown, Check } from "lucide-react";
import type { Dict } from "@/i18n/dictionaries";

// Per-place forecast-accuracy feedback (👍/👎) — a light user-generated engagement
// signal on every city page. Remembers a vote per place in localStorage (so the same
// browser isn't re-prompted), beacons to /api/feedback, and shows the community accuracy
// score when there is one. Fully client-side + best-effort; renders inert on any error.
export function ForecastFeedback({ slug, cc, city, dict }: { slug: string; cc?: string; city: string; dict: Dict }) {
  const t = dict.feedback;
  const key = `wg-fb-${cc ?? ""}-${slug}`;
  const [voted, setVoted] = useState(false);
  const [pct, setPct] = useState<number | null>(null);

  useEffect(() => {
    try {
      if (localStorage.getItem(key)) setVoted(true);
    } catch { /* ignore */ }
    // Best-effort community score (hidden when there are no votes yet).
    const q = new URLSearchParams({ slug, ...(cc ? { cc } : {}) }).toString();
    fetch(`/api/feedback?${q}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && typeof d.pct === "number") setPct(d.pct); })
      .catch(() => { /* ignore */ });
  }, [key, slug, cc]);

  function vote(verdict: "accurate" | "off") {
    setVoted(true);
    try { localStorage.setItem(key, verdict); } catch { /* ignore */ }
    try {
      const body = JSON.stringify({ slug, cc, verdict });
      if (navigator.sendBeacon) navigator.sendBeacon("/api/feedback", new Blob([body], { type: "application/json" }));
      else void fetch("/api/feedback", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } });
    } catch { /* ignore */ }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
      {voted ? (
        <span className="flex items-center gap-2 text-sm text-ink-muted">
          <Check className="h-4 w-4 text-cyan" /> {t.thanks}
        </span>
      ) : (
        <>
          <span className="text-sm text-ink">{t.question.replace("{city}", city)}</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => vote("accurate")}
              className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-ink transition hover:border-cyan/30 hover:bg-cyan/10"
            >
              <ThumbsUp className="h-3.5 w-3.5 text-cyan" /> {t.yes}
            </button>
            <button
              onClick={() => vote("off")}
              className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-ink transition hover:border-white/20 hover:bg-white/[0.06]"
            >
              <ThumbsDown className="h-3.5 w-3.5 text-ink-muted" /> {t.no}
            </button>
          </div>
        </>
      )}
      {pct != null && (
        <span className="w-full text-right text-[11px] text-ink-muted sm:w-auto">{t.score.replace("{pct}", String(pct))}</span>
      )}
    </div>
  );
}
