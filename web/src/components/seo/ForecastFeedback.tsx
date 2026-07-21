"use client";

import { useEffect, useState } from "react";
import { ThumbsUp, ThumbsDown, Check } from "lucide-react";
import { useLocale } from "@/lib/i18n";

// Per-place forecast-accuracy feedback (👍/👎) — a light user-generated engagement signal
// on every city page. Remembers a vote per place in localStorage, beacons to
// /api/feedback, and shows the community accuracy score when there is one. Fully
// client-side + best-effort; renders inert on any error.
export function ForecastFeedback({ slug, cc, city }: { slug: string; cc?: string; city: string }) {
  const { t } = useLocale();
  const key = `weathervio.fb.${cc ?? ""}.${slug}`;
  const [voted, setVoted] = useState(false);
  const [pct, setPct] = useState<number | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        if (localStorage.getItem(key)) setVoted(true);
      } catch { /* ignore */ }
    });
    const q = new URLSearchParams({ slug, ...(cc ? { cc } : {}) }).toString();
    fetch(`/api/feedback?${q}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && typeof d.pct === "number") setPct(d.pct); })
      .catch(() => { /* ignore */ });
    return () => cancelAnimationFrame(frame);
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
    <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
      {voted ? (
        <span className="flex items-center gap-2 text-sm text-ink-soft">
          <Check className="size-4 text-brand" /> {t("feedback.thanks")}
        </span>
      ) : (
        <>
          <span className="text-sm text-ink-soft">{t("feedback.question").replace("{city}", city)}</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => vote("accurate")}
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-ink transition hover:border-brand/40 hover:bg-brand/10"
            >
              <ThumbsUp className="size-3.5 text-brand" /> {t("feedback.yes")}
            </button>
            <button
              onClick={() => vote("off")}
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-ink transition hover:border-white/25 hover:bg-white/10"
            >
              <ThumbsDown className="size-3.5 text-ink-dim" /> {t("feedback.no")}
            </button>
          </div>
        </>
      )}
      {pct != null && (
        <span className="w-full text-right text-[11px] text-ink-dim sm:w-auto">{t("feedback.score").replace("{pct}", String(pct))}</span>
      )}
    </div>
  );
}
