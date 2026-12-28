"use client";

import { useSyncExternalStore } from "react";
import { CloudOff, RefreshCw } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { recoveryCopy, recoveryLocale } from "@/lib/recovery-copy";
function subscribe(listener: () => void) {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => { window.removeEventListener("online", listener); window.removeEventListener("offline", listener); };
}
function isFreshDocument() {
  if (!navigator.onLine) return false;
  const navigation = performance.getEntriesByType?.("navigation")[0] as PerformanceNavigationTiming | undefined;
  return !navigation?.serverTiming?.some((entry) => entry.name === "wv-offline");
}

export function OfflineNotice() {
  const { code } = useLocale();
  const fresh = useSyncExternalStore(subscribe, isFreshDocument, () => true);
  if (fresh) return null;
  const language = recoveryLocale(code);
  const copy = recoveryCopy(language);
  return (
    <aside role="status" lang={language} className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-warn/30 bg-warn/10 px-4 py-3 text-ink">
      <CloudOff className="size-5 shrink-0 text-warn" aria-hidden="true" />
      <div className="min-w-0 flex-1 text-sm"><p className="font-semibold">{copy.offlineTitle}</p><p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{copy.offlineBody}</p></div>
      <button type="button" onClick={() => window.location.reload()} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-veil px-3 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"><RefreshCw className="size-3.5" aria-hidden="true" />{copy.reload}</button>
    </aside>
  );
}
