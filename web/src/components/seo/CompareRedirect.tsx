"use client";

// Menu entry for Compare: the bare /compare route lands here and redirects to a live
// comparison of the USER's current city vs a random European capital — so "Compare"
// in the menu always opens something relevant to where they are (e.g. Marburg vs
// Paris). From there the in-page pickers let them swap either city. Reads the saved
// place from storage first (cold-load safe) and builds COUNTRY-SCOPED slug tokens
// (<countrySlug>_<citySlug>) so a same-name city resolves to the RIGHT one (Marburg
// an der Lahn, DE — not Marburg, AU). Client-safe slug helpers only (no 50 MB dataset).
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Scale } from "lucide-react";
import { useLocation, PLACE_KEY } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { localizedCity } from "@/lib/place-i18n";
import { slugify, countrySlugFromCode } from "@/lib/slug";
import type { GeoPlace } from "@/lib/types";

// Random European capital that isn't the user's own city — [English name, ISO-2].
const EURO_CAPITALS: Array<[string, string]> = [
  ["Paris", "FR"], ["Berlin", "DE"], ["Madrid", "ES"], ["Rome", "IT"], ["Vienna", "AT"],
  ["Amsterdam", "NL"], ["Lisbon", "PT"], ["Prague", "CZ"], ["Athens", "GR"], ["Warsaw", "PL"],
  ["Budapest", "HU"], ["Copenhagen", "DK"], ["Stockholm", "SE"], ["Dublin", "IE"], ["Oslo", "NO"],
  ["Helsinki", "FI"], ["London", "GB"],
];

// Country-scoped compare token; falls back to the bare city slug if the country is unknown.
const tokenFor = (name: string, cc: string): string => {
  const city = slugify(name || "");
  const cs = countrySlugFromCode(cc || "");
  return cs && city ? `${cs}_${city}` : city;
};

export function CompareRedirect() {
  const { place } = useLocation();
  const { t, code } = useLocale();
  const [label, setLabel] = useState(() => localizedCity(place.name, code));

  const router = useRouter();
  useEffect(() => {
    let p: GeoPlace = place;
    try {
      const saved = localStorage.getItem(PLACE_KEY);
      if (saved) p = JSON.parse(saved) as GeoPlace;
    } catch {
      /* use context place */
    }
    setLabel(localizedCity(p.name, code));
    const mine = tokenFor(p.name, p.countryCode);
    const pool = EURO_CAPITALS.filter(([n, cc]) => tokenFor(n, cc) !== mine);
    const [cn, cc] = pool[Math.floor(Math.random() * pool.length)] ?? ["Paris", "FR"];
    // Include the locale prefix ourselves so the browser goes STRAIGHT to the localized
    // page — no extra 307 middleware redirect to inject the locale, and no risk of the
    // middleware guessing the wrong language from Accept-Language.
    router.replace(`/${code}/weather-compare/${mine || "london"}-vs-${tokenFor(cn, cc)}`);
  }, [place, code, router]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5 px-6 text-center">
      {/* Premium loading state — a pulsing compare badge + the city we're opening. */}
      <span className="relative grid size-16 place-items-center rounded-3xl glass">
        <span className="absolute inset-0 animate-ping rounded-3xl bg-brand/10" aria-hidden="true" />
        <Scale className="relative size-7 text-brand" aria-hidden="true" />
      </span>
      <div>
        <div className="text-lg font-semibold text-ink">{label}</div>
        <div className="mt-0.5 text-xs uppercase tracking-wide text-ink-dim">{t("nav.compare")}</div>
      </div>
      <span className="h-1 w-44 max-w-[60vw] overflow-hidden rounded-full bg-veil-strong" aria-hidden="true">
        <span className="block h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-brand to-transparent compare-progress" />
      </span>
    </div>
  );
}
