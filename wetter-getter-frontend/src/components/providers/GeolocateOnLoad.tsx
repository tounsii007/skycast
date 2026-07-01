"use client";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSettings } from "./Settings";

// On app open, detect the user's EXACT location via the browser Geolocation API,
// reverse-geocode it to the nearest real town (/api/revgeo → e.g. "Marburg an der Lahn"),
// then reflect it on the dashboard (SSR hero + cards) and store it as the active location
// so every sub-view follows it. Runs once per browser session (sessionStorage flag) and
// never overrides a location the user explicitly opened (?lat present in the URL).
export function GeolocateOnLoad({ locale }: { locale: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const { setLocation } = useSettings();

  useEffect(() => {
    // Respect an explicitly-opened city — don't hijack it with the current position.
    if (params.get("lat")) return;
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    try {
      if (sessionStorage.getItem("wg-geo-done")) return;
    } catch { /* private mode → just proceed */ }

    let cancelled = false;
    const done = () => { try { sessionStorage.setItem("wg-geo-done", "1"); } catch { /* ignore */ } };

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (cancelled) return; // superseded mount (e.g. StrictMode) — let the live one handle it
        done();
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(`/api/revgeo?lat=${latitude}&lon=${longitude}`);
          const data = await res.json();
          const p = data?.place;
          if (!p || cancelled) return;
          setLocation({ name: p.name, lat: p.lat, lon: p.lon, cc: p.countryCode, slug: p.slug, countrySlug: p.countrySlug });
          // Re-render the dashboard for the detected city (SSR hero/cards follow the params).
          const qs = new URLSearchParams({ lat: String(p.lat), lon: String(p.lon), name: p.name, cc: p.countryCode });
          router.replace(`/${locale}?${qs.toString()}`, { scroll: false });
        } catch { /* keep the default city on any failure */ }
      },
      () => { if (!cancelled) done(); /* denied / unavailable → stay on the default city */ },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
