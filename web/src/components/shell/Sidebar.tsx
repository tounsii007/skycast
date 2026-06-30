"use client";

import { CloudSun, Plus } from "lucide-react";
import { m as motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { useDestinationBriefs } from "@/lib/hooks";
import { useForecastData } from "@/lib/forecast-context";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { fmtTemp } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
import { cn } from "@/lib/cn";
import { Flag } from "@/components/ui/Flag";
import { FavoriteStar } from "@/components/ui/FavoriteStar";
import type { GeoPlace } from "@/lib/types";
import type { Destination } from "@/lib/travel-data";
import { PRIMARY_NAV, PRO_NAV, isActive, type NavItem } from "./nav-items";
import { localePath } from "@/lib/seo-url";
import { isPollenRegion } from "@/lib/pollen-region";
import { APP_VERSION_LABEL } from "@/lib/version";

export function Sidebar({ onOpenSearch }: { onOpenSearch: () => void }) {
  const pathname = usePathname();
  const { place, recents, favorites, setPlace, toggleFavorite, isFavorite, units } = useLocation();
  const { t, code, tag } = useLocale();

  // Live current temperature beside each Favoriten / Verlauf row. The starred and
  // recent places are fetched in ONE batched /api/briefs round-trip (cached and
  // reused across pages, keyed by coordinate), so the sidebar costs a single
  // upstream call no matter how many places are pinned. Empty list → no request
  // (getBriefsForCoords short-circuits).
  const coordKey = (lat: number, lon: number) => `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const tempDests: Destination[] = [];
  const seenTemp = new Set<string>();
  for (const c of [...favorites, ...recents]) {
    const k = coordKey(c.latitude, c.longitude);
    if (seenTemp.has(k)) continue;
    seenTemp.add(k);
    tempDests.push({ name: c.name, country: c.country, countryCode: c.countryCode, lat: c.latitude, lon: c.longitude });
  }
  const { data: briefData } = useDestinationBriefs(tempDests);
  const tempByKey = new Map<string, number>();
  for (const d of briefData) tempByKey.set(coordKey(d.dest.lat, d.dest.lon), d.brief.temperature);

  // Keep the ACTIVE place's row in lock-step with the hero. The rows read a
  // separately-cached /api/briefs batch while the hero reads /api/forecast, so on
  // a refresh the two fetches can land a degree apart (e.g. hero 28°, row 29°).
  // Override the active place's row with the SAME forecast object CurrentHero
  // shows, so the selected city never disagrees with the big number above it.
  const { forecast: heroForecast } = useForecastData();
  if (heroForecast) {
    tempByKey.set(coordKey(place.latitude, place.longitude), heroForecast.current.temperature);
  }

  // A single clickable place row: flag + localized name/country + live temp, plus
  // a star on the right that toggles favorite WITHOUT navigating (stopPropagation).
  // Shared by both the Favoriten and the Verlauf (history) lists.
  // A render HELPER (not an inner component): called directly so it doesn't
  // create a fresh component type each parent render — which would unmount/remount
  // every row (DOM churn, lost animation/layout state). The returned element keeps
  // its own `key` for list reconciliation.
  const renderPlaceRow = (c: GeoPlace, keyHint: string) => {
    const fav = isFavorite(c.id);
    const temp = tempByKey.get(coordKey(c.latitude, c.longitude));
    return (
      <div
        key={keyHint}
        className={cn(
          "group flex items-center gap-2 rounded-2xl pe-1.5 transition hover:bg-white/5",
          c.id === place.id && "bg-white/5",
        )}
      >
        <button
          onClick={() => setPlace(c)}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-3 py-2 text-start"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white/5 text-base">
            <Flag code={c.countryCode} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-ink">{localizedCity(c.name, code)}</span>
            <span className="block truncate text-xs text-ink-dim on-glass">{localizedCountry(c.countryCode, code, c.country)}</span>
          </span>
          {temp != null && (
            <span className="tnum shrink-0 text-sm font-semibold text-ink-soft">
              {fmtTemp(temp, units, true, tag)}
            </span>
          )}
        </button>
        <FavoriteStar
          active={fav}
          label={fav ? t("act.removeFavorite") : t("act.addFavorite")}
          onToggle={(e) => {
            // Don't let the star click bubble to the row → no navigation.
            e.stopPropagation();
            toggleFavorite(c);
          }}
        />
      </div>
    );
  };

  return (
    <aside className="hidden w-[248px] shrink-0 flex-col gap-6 p-5 lg:flex">
      <Link href={localePath("/", code)} className="flex items-center gap-2.5 px-2 pt-1">
        <span className="grid size-9 place-items-center rounded-2xl bg-gradient-to-br from-brand to-brand-2 shadow-lg shadow-brand/30">
          <CloudSun className="size-5 text-[#06122a]" strokeWidth={2.2} />
        </span>
        <span className="text-lg font-semibold tracking-tight text-ink">
          Weather<span className="text-brand">vio</span>
        </span>
      </Link>

      {(() => {
        // One sidebar row, shared by the everyday + Profi groups. The active-rail
        // layoutId is shared so it springs between any two routes.
        const renderNavRow = (item: NavItem, i: number) => {
          const { href, key, icon: Icon, accent } = item;
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={localePath(href, code)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group animate-rise relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition",
                active ? "glass text-ink" : "text-ink-soft hover:bg-white/5 hover:text-ink",
              )}
              style={{ animationDelay: `${i * 0.03}s` }}
            >
              {active && (
                <motion.span
                  layoutId="nav-rail"
                  className="absolute start-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full"
                  style={{ background: "var(--accent-now)" }}
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  aria-hidden="true"
                />
              )}
              {/* Per-item accent tint + a tasteful icon pop on hover (active rows glow a
                  touch brighter). Reduced-motion users keep the colour, lose the motion. */}
              <Icon
                className="size-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110"
                style={{ color: ACCENTS[accent], filter: active ? "drop-shadow(0 0 6px currentColor)" : undefined }}
                aria-hidden="true"
              />
              {t(key)}
            </Link>
          );
        };
        return (
          <nav aria-label={t("aria.navPrimary")} className="flex flex-col gap-1">
            {PRIMARY_NAV.map((item, i) => renderNavRow(item, i))}
            {/* Professional / fachlich views, grouped under a quiet heading. */}
            <div className="eyebrow on-glass mt-3 px-3.5 pb-1 text-[10px] font-semibold text-ink-dim">
              {t("nav.proGroup")}
            </div>
            {/* Pollen is Europe-only data → hide the entry where there is no coverage. */}
            {(isPollenRegion(place?.countryCode) ? PRO_NAV : PRO_NAV.filter((it) => it.href !== "/pollen")).map((item, i) => renderNavRow(item, PRIMARY_NAV.length + i))}
          </nav>
        );
      })()}

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {/* Favoriten — the user's starred places. The header always shows so a
            new user gets a localized hint instead of an empty gap; the star on
            each row un-favorites it. */}
        <section aria-label={t("nav.favorites")}>
          <div className="eyebrow on-glass px-2 pb-2 text-[11px] font-semibold text-ink-dim">
            {t("nav.favorites")}
          </div>
          {favorites.length > 0 ? (
            <div className="flex flex-col gap-1">
              {favorites.map((c, i) => renderPlaceRow(c, `fav-${c.id}-${i}`))}
            </div>
          ) : (
            <p className="px-2 pb-1 text-xs text-ink-dim">{t("sidebar.favEmpty")}</p>
          )}
        </section>

        {/* Verlauf — the search history (recently selected places). Each row
            carries a star so a history entry can be promoted to a favorite; an
            empty history shows a one-line hint rather than nothing. */}
        <section aria-label={t("nav.history")} className="mt-5">
          <div className="eyebrow on-glass px-2 pb-2 text-[11px] font-semibold text-ink-dim">
            {t("nav.history")}
          </div>
          {recents.length > 0 ? (
            <div className="flex flex-col gap-1">
              {recents.map((c, i) => renderPlaceRow(c, `hist-${c.id}-${i}`))}
            </div>
          ) : (
            <p className="px-2 pb-1 text-xs text-ink-dim">{t("sidebar.recentEmpty")}</p>
          )}
        </section>
      </div>

      <button
        onClick={onOpenSearch}
        className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-border-strong px-3 py-2.5 text-sm font-medium text-ink-soft transition hover:border-brand/50 hover:text-ink"
      >
        <Plus className="size-4" /> {t("act.addCity")}
      </button>

      {/* App version (single source of truth: lib/version.ts). */}
      <div className="mt-2 text-center text-[10px] font-medium tabular-nums text-ink-dim/70">
        Weathervio {APP_VERSION_LABEL}
      </div>
    </aside>
  );
}
