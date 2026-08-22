"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { dtf } from "@/lib/intl-cache";

/** Localized "5 minutes ago" for `ts`, falling back to a clock time where RelativeTimeFormat is
 *  unavailable. Mirrors StaleBadge's helper — that one marks data as STALE after a failed refetch,
 *  this one states the age of data that is fine. */
function timeAgo(ts: number, tag: string): string {
  const diffMin = Math.round((Date.now() - ts) / 60_000);
  try {
    const rtf = new Intl.RelativeTimeFormat(tag, { numeric: "auto" });
    if (Math.abs(diffMin) < 60) return rtf.format(-diffMin, "minute");
    const diffHr = Math.round(diffMin / 60);
    if (Math.abs(diffHr) < 24) return rtf.format(-diffHr, "hour");
    return rtf.format(-Math.round(diffHr / 24), "day");
  } catch {
    return dtf(tag, { hour: "2-digit", minute: "2-digit" }).format(ts);
  }
}

/**
 * How old the ranking on this page is.
 *
 * Every /weather-news lead ends by promising the ranking updates hourly, in all 34 languages, and
 * until now the page never said when it last had. The page is ISR with a one-hour window, so a
 * reader can land on HTML rendered 59 minutes ago — the promise is kept, but only the timestamp
 * makes that checkable rather than something they have to take on faith.
 *
 * Client-only after mount, deliberately: the age is computed against the READER's clock, so
 * rendering it on the server (whose clock is the page's build time) would hydrate to a different
 * string every time. Rendering nothing first paint costs nothing — crawlers index the ranking, not
 * the chrome — and removes the mismatch entirely.
 */
export function NewsFreshness({ ts, className = "" }: { ts: number; className?: string }) {
  const { t, tag } = useLocale();
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    const render = () => setLabel(timeAgo(ts, tag));
    render();
    // Re-render on the minute so a page left open does not keep claiming "just now".
    const id = setInterval(render, 60_000);
    return () => clearInterval(id);
  }, [ts, tag]);

  if (label == null) return null;
  const raw = t("stale.lastUpdated");
  const template = raw === "stale.lastUpdated" ? "Last updated {time}" : raw;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full glass px-2.5 py-1 text-[11px] font-medium text-ink-dim ${className}`}>
      <Clock className="size-3 shrink-0" aria-hidden="true" />
      <time dateTime={new Date(ts).toISOString()}>{template.replace("{time}", label)}</time>
    </span>
  );
}
