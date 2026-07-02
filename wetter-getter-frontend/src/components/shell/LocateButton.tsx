"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LocateFixed, Loader2 } from "lucide-react";
import { useSettings } from "@/components/providers/Settings";
import { getPosition, reverseGeocodeCoords, placeToDashboardUrl } from "@/lib/geolocate";
import { cn } from "@/lib/utils";

// Manual "detect my exact location" control. Complements the on-open auto-detect: lets
// the user re-locate after denying, or jump back to their position from another city.
export function LocateButton({ locale, title }: { locale: string; title: string }) {
  const router = useRouter();
  const { setLocation } = useSettings();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);

  async function locate() {
    if (busy) return;
    setBusy(true); setErr(false);
    try {
      const pos = await getPosition();
      const p = await reverseGeocodeCoords(pos.coords.latitude, pos.coords.longitude);
      if (!p) { setErr(true); return; }
      setLocation({ name: p.name, lat: p.lat, lon: p.lon, cc: p.countryCode, slug: p.slug, countrySlug: p.countrySlug, parent: p.parent ?? null });
      try { sessionStorage.setItem("wg-geo-done", "1"); } catch { /* ignore */ }
      router.push(placeToDashboardUrl(locale, p));
    } catch {
      setErr(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={locate}
      disabled={busy}
      title={title}
      aria-label={title}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-ink-muted transition hover:bg-white/[0.08] hover:text-cyan disabled:opacity-60",
        err && "border-red-400/40 text-red-300"
      )}
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}
    </button>
  );
}
