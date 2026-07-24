"use client";

// A location-aware CALL-TO-ACTION for the crawlable hub pages (/pollen, /air-quality).
// Unlike LocationRedirect it does NOT navigate away — it renders a one-tap link to the
// visitor's local page once their place is known, so the hub itself stays a real,
// indexable landing page (a client redirect would send Googlebot to a city page and the
// hub would never rank). Renders nothing until a place resolves, so SSR/crawler output is
// just the hub. Slug building mirrors LocationRedirect (client-safe slugify, /<lang>/ for
// SEO locales, English country slug so the SEO route never 404s on a localized name).
import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import { useLocation, PLACE_KEY } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";
import { slugify } from "@/lib/slug";
import type { GeoPlace } from "@/lib/types";

function countrySlugOf(cc: string): string {
  try {
    const en = new Intl.DisplayNames(["en"], { type: "region" }).of((cc || "").toUpperCase());
    return en ? slugify(en) : "";
  } catch {
    return "";
  }
}

export function LocalCityCta({ kind, labelKey }: { kind: "pollen" | "air-quality" | "flood-risk" | "river-weather"; labelKey: string }) {
  const { place } = useLocation();
  const { code, t } = useLocale();
  const [target, setTarget] = useState<{ href: string; name: string } | null>(null);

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
      const country = countrySlugOf(p.countryCode) || slugify(p.country || "");
      const city = slugify(p.name || "");
      if (country && city) setTarget({ href: `${prefix}/${kind}/${country}/${city}`, name: p.name });
    });
    return () => cancelAnimationFrame(frame);
  }, [kind, place, code]);

  if (!target) return null;
  return (
    <Link
      href={target.href}
      className="group mb-4 flex items-center justify-between gap-3 rounded-3xl bg-brand/10 p-4 text-ink ring-1 ring-brand/25 transition duration-200 hover:-translate-y-0.5 hover:bg-brand/15"
    >
      <span className="flex items-center gap-2.5 text-sm font-semibold">
        <MapPin className="size-4 shrink-0 text-brand" aria-hidden="true" />
        {t(labelKey)}: {target.name}
      </span>
      <ArrowRight className="size-5 shrink-0 text-brand transition-transform duration-200 group-hover:translate-x-1 rtl:-scale-x-100" aria-hidden="true" />
    </Link>
  );
}
