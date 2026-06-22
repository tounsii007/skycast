"use client";

import { Clock } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { dtf } from "@/lib/intl-cache";

/** Format `ts` as a localized relative "time ago" (e.g. "5 minutes ago"),
 *  falling back to an absolute clock time when the gap is under a minute or
 *  Intl.RelativeTimeFormat is unavailable. */
function timeAgo(ts: number, tag: string): string {
  const diffMs = Date.now() - ts;
  const diffMin = Math.round(diffMs / 60_000);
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

/** Small glass pill marking displayed data as stale (last-known-good), shown
 *  when a live refetch fails. Renders a clock icon + a localized
 *  "last updated {time}" label using the active locale tag for time formatting. */
export function StaleBadge({ ts, className = "" }: { ts: number; className?: string }) {
  const { t, tag } = useLocale();
  // New key `stale.lastUpdated` (with a {time} placeholder) is deferred to
  // i18n-extra.ts; until it lands, t() returns the raw key, so fall back to a
  // sensible English template so the pill never shows a bare key.
  const raw = t("stale.lastUpdated");
  const template = raw === "stale.lastUpdated" ? "Last updated {time}" : raw;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full glass px-3 py-1 text-[11px] font-medium text-ink-dim ${className}`}
    >
      <Clock className="size-3 shrink-0" aria-hidden="true" />
      {template.replace("{time}", timeAgo(ts, tag))}
    </span>
  );
}
