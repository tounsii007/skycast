"use client";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSettings } from "./Settings";
import { getPosition, reverseGeocodeCoords, placeToDashboardUrl } from "@/lib/geolocate";

// Makes the overview ALWAYS show the user's location. On plain /de:
//   1. if we already know the place (persisted from a previous detection) → reflect it
//      immediately, so the overview never falls back to the Berlin default; else
//   2. on the first visit, detect the EXACT location via the browser Geolocation API,
//      reverse-geocode it to the nearest real town (/api/revgeo → "Marburg an der Lahn").
// Never overrides a city the user explicitly opened (?lat present in the URL).
export function GeolocateOnLoad({ locale }: { locale: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const { setLocation } = useSettings();

  useEffect(() => {
    // Respect an explicitly-opened city — don't hijack it with the current position.
    if (params.get("lat")) return;

    // 1) Restore a previously known location so the overview shows YOUR place, not Berlin.
    try {
      const stored = JSON.parse(localStorage.getItem("wg-loc") || "null");
      if (stored && typeof stored.lat === "number" && typeof stored.lon === "number") {
        setLocation(stored);
        const qs = new URLSearchParams({ lat: String(stored.lat), lon: String(stored.lon), name: stored.name || "", cc: stored.cc || "" });
        if (stored.parent) qs.set("parent", stored.parent);
        router.replace(`/${locale}?${qs.toString()}`, { scroll: false });
        return;
      }
    } catch { /* no/invalid stored location → detect below */ }

    // 2) First visit, nothing known yet → detect the exact position once per session.
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    try {
      if (sessionStorage.getItem("wg-geo-done")) return;
    } catch { /* private mode → just proceed */ }

    let cancelled = false;
    const done = () => { try { sessionStorage.setItem("wg-geo-done", "1"); } catch { /* ignore */ } };

    (async () => {
      try {
        const pos = await getPosition();
        if (cancelled) return; // superseded mount (e.g. StrictMode) — let the live one handle it
        done();
        const p = await reverseGeocodeCoords(pos.coords.latitude, pos.coords.longitude);
        if (!p || cancelled) return;
        setLocation({ name: p.name, lat: p.lat, lon: p.lon, cc: p.countryCode, slug: p.slug, countrySlug: p.countrySlug, parent: p.parent ?? null });
        // Re-render the dashboard for the detected city (SSR hero/cards follow the params).
        router.replace(placeToDashboardUrl(locale, p), { scroll: false });
      } catch { if (!cancelled) done(); /* denied / unavailable → stay on the default city */ }
    })();

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
