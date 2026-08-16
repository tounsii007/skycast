"use client";

// Tiny client entry for the location-aware menu items. /air-quality, /pollen and
// /best-weather (the bare index routes, linked from the app menu) land here and redirect
// to the SEO page for the USER's current place — air-quality/pollen go to the city page,
// best-weather to the country page — in the app language (/<lang>/… for the SEO locales).
// Builds the slug with the client-safe slugify (NOT lib/seo/locations, which would pull the
// 50 MB world dataset into the bundle). Reads the saved place from storage first so a cold
// full-page load doesn't briefly redirect to the default before the context hydrates.
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLocation, PLACE_KEY } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";
import { slugify } from "@/lib/slug";
import type { GeoPlace } from "@/lib/types";

// English country slug from an ISO-2 code — MUST match the server's countrySlug(), which
// slugifies the Intl 'en' region name. Derive it from the code, NOT place.country: that
// display name may already be localized ("Deutschland"), which would 404 the SEO route.
function countrySlugOf(cc: string): string {
  try {
    const en = new Intl.DisplayNames(["en"], { type: "region" }).of((cc || "").toUpperCase());
    return en ? slugify(en) : "";
  } catch {
    return "";
  }
}

// The redirect shell is a real page for the moment it is on screen (and for anyone whose
// redirect is slow or blocked), so it needs a heading naming what is being opened — it used
// to render a bare spinner and a place name, with no h1 at all. These keys already ship in
// all 34 languages, so the heading costs no new strings.
const TITLE_KEY: Record<string, string> = {
  "air-quality": "nav.airQuality",
  pollen: "nav.pollen",
  "best-weather": "nav.bestWeather",
};

export function LocationRedirect({ kind }: { kind: "air-quality" | "pollen" | "best-weather" }) {
  const { place } = useLocation();
  const { code, t } = useLocale();
  const router = useRouter();
  const label = place.name;

  useEffect(() => {
    // Authoritative saved place from storage (covers a cold load where the context place is
    // still the default for a tick); fall back to the live context place (the common in-app
    // menu-click path, already hydrated long ago by the root LocationProvider).
    let p: GeoPlace = place;
    try {
      const saved = localStorage.getItem(PLACE_KEY);
      if (saved) p = JSON.parse(saved) as GeoPlace;
    } catch {
      /* use context place */
    }
    const prefix = (SEO_LANGS as readonly string[]).includes(code) ? `/${code}` : "";
    const country = countrySlugOf(p.countryCode) || slugify(p.country || "");
    const city = slugify(p.name || "");
    const target =
      kind === "best-weather"
        ? country
          ? `${prefix}/best-weather/${country}`
          : "/"
        : country && city
          ? `${prefix}/${kind}/${country}/${city}`
          : "/";
    router.replace(target);
  }, [kind, place, code, router]);

  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3 text-center">
      <div className="size-8 animate-spin rounded-full border-2 border-white/15 border-t-brand" aria-hidden="true" />
      <h1 className="text-lg font-semibold tracking-tight text-ink">{t(TITLE_KEY[kind])}</h1>
      <p className="text-sm text-ink-dim">{label}</p>
    </div>
  );
}
