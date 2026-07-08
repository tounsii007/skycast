"use client";

import { useState } from "react";
import { LocateFixed, Loader2 } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { reverseLocalizePlace } from "@/lib/geo-relocalize";
import { IP_FALLBACK_NAME } from "@/lib/geo-ip";
import type { GeoPlace } from "@/lib/types";
import { Tip } from "@/components/ui/chart-tooltip";

// Header button that applies the visitor's CURRENT device location on demand. The
// location context already detects on first load, but a returning user who has since
// browsed to other cities needs a one-tap way back to "here". Requests a precise GPS
// fix, reverse-geocodes it to a localized place, then setPlace() — the whole dashboard
// follows. Label lives in a local table (English fallback), mirroring the UNIT_TIP
// pattern in TopBar, so it needs no global i18n key.
const LABEL: Record<string, string> = {
  en: "My location", de: "Mein Standort", fr: "Ma position", es: "Mi ubicación",
  it: "La mia posizione", pt: "Minha localização", nl: "Mijn locatie", pl: "Moja lokalizacja",
  ru: "Моё местоположение", uk: "Моє місцезнаходження", ro: "Locația mea", el: "Η τοποθεσία μου",
  cs: "Moje poloha", sk: "Moja poloha", hu: "Saját helyem", sv: "Min plats", da: "Min placering",
  fi: "Sijaintini", nb: "Min posisjon", bg: "Моето местоположение", hr: "Moja lokacija",
  sl: "Moja lokacija", lt: "Mano vieta", lv: "Mana atrašanās vieta", et: "Minu asukoht",
  ca: "La meva ubicació", is: "Staðsetning mín", tr: "Konumum", ar: "موقعي", fa: "موقعیت من",
  ja: "現在地", zh: "我的位置", ko: "내 위치", vi: "Vị trí của tôi",
};

export function LocateButton() {
  const { setPlace } = useLocation();
  const { code } = useLocale();
  const [busy, setBusy] = useState(false);
  const label = LABEL[code] ?? LABEL[code.split("-")[0]] ?? LABEL.en;

  const locate = () => {
    if (busy || typeof navigator === "undefined" || !navigator.geolocation) return;
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const seed: GeoPlace = {
          id: Math.round(latitude * 1000 + longitude),
          name: IP_FALLBACK_NAME,
          latitude,
          longitude,
          country: "",
          countryCode: "",
          timezone: "auto",
        };
        try {
          const precise = await reverseLocalizePlace(seed, code);
          // Prefer the named place; if reverse-geocoding is unavailable, still apply the
          // exact coordinates so the forecast follows the user's real position.
          setPlace(precise.name !== IP_FALLBACK_NAME ? precise : seed);
        } catch {
          setPlace(seed);
        } finally {
          setBusy(false);
          if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
        }
      },
      () => setBusy(false), // denied / unavailable → no change
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  };

  return (
    <Tip label={label}>
      <button
        type="button"
        onClick={locate}
        aria-label={label}
        aria-busy={busy}
        className="glass grid h-[38px] place-items-center rounded-2xl px-3 text-ink-soft transition hover:text-ink active:scale-95 disabled:opacity-70"
        disabled={busy}
      >
        {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <LocateFixed className="size-4" aria-hidden="true" />}
      </button>
    </Tip>
  );
}
