"use client";

import {
  CloudSun,
  Globe2,
  LayoutDashboard,
  MapPinned,
  Plane,
  Plus,
  Radar,
  Sparkles,
  Waves,
} from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { cn } from "@/lib/cn";
import { Flag } from "@/components/ui/Flag";
import { FavoriteStar } from "@/components/ui/FavoriteStar";
import type { GeoPlace } from "@/lib/types";

const NAV = [
  { href: "/", key: "nav.overview", icon: LayoutDashboard },
  { href: "/map", key: "nav.radar", icon: Radar },
  { href: "/cities", key: "nav.cities", icon: MapPinned },
  { href: "/outlook", key: "nav.outlook", icon: Globe2 },
  { href: "/copilot", key: "nav.ai", icon: Sparkles },
  { href: "/travel", key: "nav.travel", icon: Plane },
  { href: "/pro", key: "nav.pro", icon: Waves },
];

export function Sidebar({ onOpenSearch }: { onOpenSearch: () => void }) {
  const pathname = usePathname();
  const { place, recents, favorites, setPlace, toggleFavorite, isFavorite } = useLocation();
  const { t, code } = useLocale();

  // A single clickable place row: flag + localized name/country, plus a star on
  // the right that toggles favorite WITHOUT navigating (stopPropagation). Shared
  // by both the Favoriten and the Verlauf (history) lists.
  const PlaceRow = ({ c, keyHint }: { c: GeoPlace; keyHint: string }) => {
    const fav = isFavorite(c.id);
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
      <Link href="/" className="flex items-center gap-2.5 px-2 pt-1">
        <span className="grid size-9 place-items-center rounded-2xl bg-gradient-to-br from-brand to-brand-2 shadow-lg shadow-brand/30">
          <CloudSun className="size-5 text-[#06122a]" strokeWidth={2.2} />
        </span>
        <span className="text-lg font-semibold tracking-tight text-ink">
          SKY<span className="text-brand">CAST</span>
        </span>
      </Link>

      <nav aria-label={t("aria.navPrimary")} className="flex flex-col gap-1">
        {NAV.map(({ href, key, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition",
                active
                  ? "glass text-ink"
                  : "text-ink-soft hover:bg-white/5 hover:text-ink",
              )}
            >
              {active && (
                <motion.span
                  layoutId="nav-rail"
                  // Weather-reactive accent (defaults to brand cyan) so the
                  // active-route rail glows with the live condition, matching the
                  // mobile bottom-nav pill and the card sheen.
                  className="absolute start-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full"
                  style={{ background: "var(--accent-now)" }}
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  aria-hidden="true"
                />
              )}
              <Icon className={cn("size-[18px]", active ? "text-brand" : "")} aria-hidden="true" />
              {t(key)}
            </Link>
          );
        })}
      </nav>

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
              {favorites.map((c, i) => (
                <PlaceRow key={`fav-${c.id}-${i}`} c={c} keyHint={`fav-${c.id}-${i}`} />
              ))}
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
              {recents.map((c, i) => (
                <PlaceRow key={`hist-${c.id}-${i}`} c={c} keyHint={`hist-${c.id}-${i}`} />
              ))}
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
    </aside>
  );
}
