"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Star, Trash2, Plus } from "lucide-react";
import { regionName } from "@/lib/utils";
import { withLoc } from "@/lib/loc-link";
import { useSettings } from "@/components/providers/Settings";
import { Card } from "@/components/ui/Card";
import { SearchBox } from "@/components/shell/SearchBox";
import { Flag } from "@/components/ui/Flag";
import { CITIES, DEFAULT_CITY } from "@/lib/cities";
import { ROUTE, type Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";

export function LocationsView({ dict, locale }: { dict: Dict; locale: Locale }) {
  const { favorites, toggleFavorite, location } = useSettings();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const favCities = favorites.map((s) => CITIES.find((c) => c.slug === s)).filter(Boolean) as typeof CITIES;
  const suggestions = CITIES.filter((c) => !favorites.includes(c.slug)).slice(0, 8);

  return (
    <div className="mx-auto max-w-2xl">
      {/* Worldwide search (queries the 5M-place store, not just the flagship list) */}
      <div className="mb-4">
        <SearchBox locale={locale} placeholder={dict.common.searchPlaceholder} />
      </div>

      {/* Current */}
      {/* Active location (falls back to the default city until settings hydrate). */}
      {(() => {
        const cur = mounted && location
          ? {
              name: location.name,
              country: location.cc ? regionName(location.cc, locale) : "",
              countryCode: location.cc ?? DEFAULT_CITY.countryCode,
              href: location.slug && location.countrySlug
                ? `/${locale}/${ROUTE[locale].weather}/${location.countrySlug}/${location.slug}`
                : withLoc(`/${locale}`, location),
            }
          : {
              name: DEFAULT_CITY.name,
              country: DEFAULT_CITY.country,
              countryCode: DEFAULT_CITY.countryCode,
              href: `/${locale}/${ROUTE[locale].weather}/${DEFAULT_CITY.countrySlug}/${DEFAULT_CITY.slug}`,
            };
        return (
          <>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">{dict.common.myLocation}</div>
            <Link href={cur.href}>
              <Card className="card-pad mb-4 flex items-center gap-3" hover>
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/20"><MapPin className="h-5 w-5 text-cyan" /></span>
                <div className="flex-1">
                  <div className="font-semibold text-ink">{cur.name}{cur.country ? `, ${cur.country}` : ""}</div>
                </div>
                <Flag code={cur.countryCode} className="text-xl" />
              </Card>
            </Link>
          </>
        );
      })()}

      {/* Favorites */}
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
          {dict.ui.myPlaces}
        </span>
        <span className="text-xs text-ink-faint">{mounted ? favCities.length : 0}</span>
      </div>
      <div className="mb-5 grid gap-2">
        {mounted && favCities.length === 0 && (
          <div className="rounded-xl border border-dashed border-white/10 p-4 text-center text-sm text-ink-muted">
            {dict.ui.noPlaces}
          </div>
        )}
        {mounted && favCities.map((c) => (
          <Card key={c.slug} className="flex items-center gap-3 p-3" hover>
            <Flag code={c.countryCode} className="text-xl" />
            <Link href={`/${locale}/${ROUTE[locale].weather}/${c.countrySlug}/${c.slug}`} className="flex-1">
              <div className="text-sm font-medium text-ink">{c.name}</div>
              <div className="text-xs text-ink-muted">{c.country}</div>
            </Link>
            <button onClick={() => toggleFavorite(c.slug)} className="grid h-8 w-8 place-items-center rounded-lg text-ink-muted transition hover:bg-danger/15 hover:text-danger">
              <Trash2 className="h-4 w-4" />
            </button>
          </Card>
        ))}
      </div>

      {/* Quick-add flagship cities */}
      <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-muted">
        <Plus className="h-3.5 w-3.5" /> {dict.common.addCity}
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {suggestions.map((c) => (
          <button key={c.slug} onClick={() => toggleFavorite(c.slug)}
            className="glass glass-hover flex items-center gap-2.5 rounded-xl p-3 text-left">
            <Flag code={c.countryCode} className="text-xl" />
            <span className="flex-1">
              <span className="block text-sm font-medium text-ink">{c.name}</span>
              <span className="block text-xs text-ink-muted">{c.country}</span>
            </span>
            <Star className="h-4 w-4 text-ink-muted" />
          </button>
        ))}
      </div>
    </div>
  );
}
