"use client";

import {
  CloudSun,
  LayoutDashboard,
  MapPinned,
  Plane,
  Plus,
  Radar,
  Sparkles,
  Waves,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { cn } from "@/lib/cn";
import { Flag } from "@/components/ui/Flag";

const NAV = [
  { href: "/", key: "nav.overview", icon: LayoutDashboard },
  { href: "/map", key: "nav.radar", icon: Radar },
  { href: "/cities", key: "nav.cities", icon: MapPinned },
  { href: "/copilot", key: "nav.ai", icon: Sparkles },
  { href: "/travel", key: "nav.travel", icon: Plane },
  { href: "/pro", key: "nav.pro", icon: Waves },
];

export function Sidebar({ onOpenSearch }: { onOpenSearch: () => void }) {
  const pathname = usePathname();
  const { place, recents, setPlace } = useLocation();
  const { t, code } = useLocale();
  const favorites = recents.length ? recents : [place];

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
                <span className="absolute start-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-brand" aria-hidden="true" />
              )}
              <Icon className={cn("size-[18px]", active ? "text-brand" : "")} aria-hidden="true" />
              {t(key)}
            </Link>
          );
        })}
      </nav>

      <div className="flex-1 overflow-y-auto no-scrollbar">
        <div className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-widest text-ink-dim">
          {t("lbl.favorites")}
        </div>
        <div className="flex flex-col gap-1">
          {favorites.map((c, i) => (
            <button
              key={`${c.id}-${i}`}
              onClick={() => setPlace(c)}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-3 py-2 text-start transition hover:bg-white/5",
                c.id === place.id && "bg-white/5",
              )}
            >
              <span className="grid size-8 place-items-center rounded-xl bg-white/5 text-base">
                <Flag code={c.countryCode} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">{localizedCity(c.name, code)}</span>
                <span className="block truncate text-xs text-ink-dim">{localizedCountry(c.countryCode, code, c.country)}</span>
              </span>
            </button>
          ))}
        </div>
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
