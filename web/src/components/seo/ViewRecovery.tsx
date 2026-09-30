"use client";
import Link from "next/link";
import { useLocation } from "@/lib/location-context";
import { localViewPath } from "@/lib/local-view-path";
import { localePath } from "@/lib/seo-url";
import { statusCopy } from "@/lib/status-copy";

export function ViewRecovery({ lang, segment = "weather", message }: { lang: string; segment?: string; message?: string }) {
  const { place, resolved } = useLocation();
  const copy = statusCopy(lang);
  const target = resolved && place.seoPath
    ? segment === "weather" ? place.seoPath : localViewPath(`/${segment}`, place)
    : "/search";
  return <section className="rounded-2xl border border-border p-4" role="status">
    <p className="text-sm text-ink-soft">{message ?? copy.unavailable}</p>
    <div className="mt-3 flex flex-wrap gap-3">
      <button type="button" onClick={() => window.location.reload()} className="min-h-11 rounded-xl bg-veil px-3 text-sm text-ink">{copy.retry}</button>
      <Link href={localePath(target, lang)} className="inline-flex min-h-11 items-center text-sm text-brand underline underline-offset-4">{resolved && place.seoPath ? copy.localAlternative : copy.choosePlace}</Link>
    </div>
  </section>;
}
