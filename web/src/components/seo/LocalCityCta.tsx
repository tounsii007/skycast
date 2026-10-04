"use client";

// A location-aware CALL-TO-ACTION for the crawlable hub pages (/pollen, /air-quality).
// Unlike LocationRedirect it does NOT navigate away — it renders a one-tap link to the
// visitor's local page once their place is known, so the hub itself stays a real,
// indexable landing page (a client redirect would send Googlebot to a city page and the
// hub would never rank). Renders nothing until a place resolves, so SSR/crawler output is
// just the hub. Slug building mirrors LocationRedirect (client-safe slugify, /<lang>/ for
// SEO locales, English country slug so the SEO route never 404s on a localized name).
import { useEffect, useState } from "react";
import { ACCENTS, tint } from "@/lib/colors";
import { viewIconFor } from "@/components/shell/nav-items";
import { pollenHeadline } from "@/lib/copilot-i18n";
import { useAirQuality } from "@/lib/hooks";
import { aqiBand } from "@/lib/units";
import { PlaceCtaCard } from "./PlaceCtaCard";
import { useLocation, PLACE_KEY } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";
import { countrySlugFromCode, slugify } from "@/lib/slug";
import { localizedCity } from "@/lib/place-i18n";
import type { GeoPlace } from "@/lib/types";
import { labelSep } from "@/lib/i18n-punctuation";

export function LocalCityCta({ kind, labelKey }: { kind: "pollen" | "air-quality" | "flood-risk" | "river-weather"; labelKey: string }) {
  const { place } = useLocation();
  const { code, t } = useLocale();
  const [target, setTarget] = useState<{ href: string; name: string; cc: string } | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      let p: GeoPlace = place;
      try {
        const saved = localStorage.getItem(PLACE_KEY);
        if (saved) p = JSON.parse(saved) as GeoPlace;
      } catch {
        /* use context place */
      }
      const prefix = (SEO_LANGS as readonly string[]).includes(code) ? `/${code}` : "";
      const country = countrySlugFromCode(p.countryCode) || slugify(p.country || "");
      const city = slugify(p.name || "");
      if (country && city) setTarget({ href: `${prefix}/${kind}/${country}/${city}`, name: p.name, cc: p.countryCode });
    });
    return () => cancelAnimationFrame(frame);
  }, [kind, place, code]);

  if (!target) return null;
  // Drawn by the shared PlaceCtaCard (v1.25.99), the same card the other view hubs use.
  return (
    <PlaceCtaCard href={target.href} tone={viewIconFor(`/${kind}`)?.tone} className="mb-4">
      {/* The stored place carries the geocoder's name ("Marburg"); on /ar/pollen that stood in Latin
          after an Arabic label. Same lookup the page heading uses for the same place. */}
      {t(labelKey)}{labelSep(code)}{localizedCity(target.name, code, target.cc)}
      {kind === "air-quality" && <LiveAqi lat={place.latitude} lon={place.longitude} locale={code} />}
      {kind === "pollen" && <LivePollen lat={place.latitude} lon={place.longitude} locale={code} />}
    </PlaceCtaCard>
  );
}

/** The strongest pollen type right now and its level, e.g. "Gräser · Niedrig" — same data and
 *  wording as the copilot's allergy line. The /pollen hub had no reading at all before. */
function LivePollen({ lat, lon, locale }: { lat: number; lon: number; locale: string }) {
  const { data } = useAirQuality(lat, lon);
  const head = pollenHeadline(locale, data?.pollen as Record<string, number | undefined> | undefined);
  if (!head) return null;
  const color = head.severity === 2 ? ACCENTS.bad : head.severity === 1 ? ACCENTS.mod : ACCENTS.good;
  return (
    <span className="ms-2 inline-flex items-baseline gap-1 rounded-full px-2 py-0.5 text-xs" style={{ background: tint(color, 16), color }}>
      {head.name} · {head.level}
    </span>
  );
}

/**
 * The visitor's current US AQI and its band, inside the card. The hub showed a link and no reading
 * at all — H1 "Luftqualität · Marburg", then an FAQ (live, 12.09.2026). One number is what a person
 * opening an air-quality page came for; the city page behind the link has the rest.
 */
function LiveAqi({ lat, lon, locale }: { lat: number; lon: number; locale: string }) {
  const { data } = useAirQuality(lat, lon);
  if (!data || !Number.isFinite(data.aqi)) return null;
  const band = aqiBand(data.aqi, locale);
  return (
    <span className="ms-2 inline-flex items-baseline gap-1 rounded-full px-2 py-0.5 text-xs tnum" style={{ background: tint(band.color, 16), color: band.color }}>
      AQI {Math.round(data.aqi)} · {band.label}
    </span>
  );
}