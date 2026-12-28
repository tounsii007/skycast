import { reviewCopy } from "@/lib/review-copy";
import type { WarningResult } from "@/lib/warnings";
import { dtf } from "@/lib/intl-cache";

export function WarningStatus({ status, checkedAt, lang, onRetry }: Pick<WarningResult, "status" | "checkedAt"> & { lang: string; onRetry?: () => void }) {
  const copy = reviewCopy(lang);
  if (status === "ok") {
    const checked = checkedAt ? new Date(checkedAt) : null;
    return checked && Number.isFinite(checked.getTime()) ? <p className="mt-2 text-xs text-ink-dim">{copy.checked}: <time dateTime={checkedAt!}>{dtf(lang, { dateStyle: "short", timeStyle: "short", timeZone: "UTC" }).format(checked)} UTC</time></p> : null;
  }
  return <div role="status" className="rounded-2xl border border-border p-3 text-sm text-ink-soft">
    <p>{status === "loading" ? copy.loadingWarnings : status === "unsupported" ? copy.warningsUnsupported : status === "partial" ? copy.warningsPartial : copy.warningsUnavailable}</p>
    {(status === "unavailable" || status === "partial") && onRetry && <button type="button" onClick={onRetry} className="mt-2 min-h-11 underline underline-offset-4">{copy.retry}</button>}
  </div>;
}
