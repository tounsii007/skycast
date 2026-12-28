"use client";

import { useEffect, useState } from "react";
import { ThumbsUp, ThumbsDown, Check } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { feedbackSummary } from "@/lib/feedback";
import { reviewCopy } from "@/lib/review-copy";
import { fmtNum } from "@/lib/units";

type FeedbackPlace = { slug: string; cc?: string; city: string };
type VoteStatus = "loading" | "ready" | "sending" | "saved" | "confirmed" | "failed";

export function ForecastFeedback(props: FeedbackPlace) {
  const storageKey = `weathervio.fb.${props.cc ?? ""}.${props.slug}`;
  return <PlaceFeedback key={storageKey} storageKey={storageKey} {...props} />;
}

function PlaceFeedback({ slug, cc, city, storageKey }: FeedbackPlace & { storageKey: string }) {
  const { t, code, tag } = useLocale();
  const [status, setStatus] = useState<VoteStatus>("loading");
  const [summary, setSummary] = useState<ReturnType<typeof feedbackSummary>>(null);
  const confirmed = status === "confirmed";
  const voted = status === "saved" || confirmed;
  const disabled = status === "loading" || status === "sending";
  const [sampleBefore, sampleAfter] = reviewCopy(code).feedbackSample.split("{accurate}/{total}");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        setStatus(localStorage.getItem(storageKey) ? "saved" : "ready");
      } catch { setStatus("ready"); }
    });
    return () => cancelAnimationFrame(frame);
  }, [storageKey]);

  useEffect(() => {
    const controller = new AbortController();
    const q = new URLSearchParams({ slug, ...(cc ? { cc } : {}) }).toString();
    fetch(`/api/feedback?${q}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && !controller.signal.aborted) setSummary(feedbackSummary(d.accurate, d.off));
      })
      .catch(() => { /* ignore */ });
    return () => controller.abort();
  }, [slug, cc, confirmed]);

  async function vote(verdict: "accurate" | "off") {
    setStatus("sending");
    try {
      const response = await fetch("/api/feedback", {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug, cc, verdict }),
        signal: AbortSignal.timeout(8_000),
      });
      if (response.status === 204) {
        try { localStorage.setItem(storageKey, verdict); } catch { /* storage is optional */ }
        setStatus("confirmed");
        return;
      }
    } catch { /* Allow another attempt if the request could not be confirmed. */ }
    setStatus("failed");
  }

  return (
    <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
      {voted ? (
        <span role="status" className="flex items-center gap-2 text-sm text-ink-soft">
          <Check aria-hidden="true" className="size-4 text-brand" /> {t("feedback.thanks")}
        </span>
      ) : (
        <>
          <span className="text-sm text-ink-soft">{t("feedback.question").replace("{city}", city)}</span>
          <div className="flex items-center gap-2" aria-busy={status === "sending"}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => vote("accurate")}
              className="flex min-h-11 min-w-11 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-ink transition hover:border-brand/40 hover:bg-brand/10 disabled:opacity-50"
            >
              <ThumbsUp className="size-3.5 text-brand" /> {t("feedback.yes")}
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => vote("off")}
              className="flex min-h-11 min-w-11 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-ink transition hover:border-white/25 hover:bg-white/10 disabled:opacity-50"
            >
              <ThumbsDown className="size-3.5 text-ink-dim" /> {t("feedback.no")}
            </button>
          </div>
          {status === "failed" && <p role="status" className="w-full text-xs text-ink-soft">{t("lbl.unavailable")} · {t("error.retry")}</p>}
        </>
      )}
      {summary && (
        <span data-feedback-sample className="w-full text-end text-[11px] text-ink-dim sm:w-auto">
          {summary.pct != null && <>{t("feedback.score").replace("{pct}", fmtNum(summary.pct, tag))}{" · "}</>}
          {sampleBefore}<bdi dir="ltr">{fmtNum(summary.accurate, tag)}/{fmtNum(summary.total, tag)}</bdi>{sampleAfter}
        </span>
      )}
    </div>
  );
}
