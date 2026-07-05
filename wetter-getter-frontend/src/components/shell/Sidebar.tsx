"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Crown, MapPin, Star, History, LocateFixed } from "lucide-react";
import { Flag } from "@/components/ui/Flag";
import { NAV, SECTIONS } from "./nav";
import { NavIcon } from "./NavIcon";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSwitch } from "./LanguageSwitch";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { BrandMark } from "@/components/ui/BrandMark";
import { CITY_IMAGES, imgUrl } from "@/lib/city-images";
import { useSettings } from "@/components/providers/Settings";
import { withLoc, CITY_AWARE } from "@/lib/loc-link";
import { hourlyStrings } from "@/lib/hourly-i18n";
import { cn } from "@/lib/utils";

interface Props {
  locale: Locale;
  dict: Dict;
  location?: { name: string; country: string; temp: string; code: number; isDay: boolean; condition: string };
}

interface LiveConds { temp: string; code: number; isDay: boolean; condition: string }

export function Sidebar({ locale, dict, location }: Props) {
  const pathname = usePathname();
  const { home, location: activeLoc, recents, favorites, toggleFavorite } = useSettings();

  // The "Mein Standort" card follows the FIXED home (detected once) — it does NOT change when
  // the user searches/opens another city. Fetch the home's live conditions for the card.
  const [live, setLive] = useState<LiveConds | null>(null);
  useEffect(() => {
    if (!home) { setLive(null); return; }
    let off = false;
    setLive(null);
    fetch(`/api/current?lat=${home.lat}&lon=${home.lon}&locale=${locale}`)
      .then((r) => r.json())
      .then((d) => { if (!off && d?.current) setLive(d.current); })
      .catch(() => { /* keep name-only until data arrives */ });
    return () => { off = true; };
    // Depend on the home coords (primitives), not the object identity — refetch only on a real change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [home?.lat, home?.lon, locale]);

  const cardSlug = (n: string) => n.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const card = home
    // `label` = the street when detected ("Neue Kasseler Straße"), else the place name.
    // `name` stays the place name so the background image (keyed by city slug) still resolves.
    ? { name: home.name, label: home.address || home.name, condition: live?.condition ?? "…", temp: live?.temp ?? "–", code: live?.code ?? 0, isDay: live?.isDay ?? true }
    : null; // no Berlin default — until the home is detected the card is a detect-prompt
  const homeHref = home
    ? `/${locale}?lat=${home.lat}&lon=${home.lon}&name=${encodeURIComponent(home.name)}&cc=${home.cc ?? ""}` +
      (home.parent ? `&parent=${encodeURIComponent(home.parent)}` : "") +
      (home.address ? `&addr=${encodeURIComponent(home.address)}` : "")
    : `/${locale}`;
  // Short localized description per menu item — shown as a tooltip on hover/focus.
  const navHint: Partial<Record<keyof Dict["nav"], string>> = {
    hourly: hourlyStrings(locale).sub,
    forecast14: dict.pages.forecast14Sub,
    maps: dict.pages.mapsSub,
    radar: dict.pages.radarSub,
    air: dict.pages.airSub,
    pollen: dict.pages.pollenSub,
    severe: dict.pages.severeSub,
    sunmoon: dict.pages.sunmoonSub,
    travel: dict.pages.travelSub,
    widgets: dict.pages.widgetsSub,
    settings: dict.pages.settingsSub,
  };

  // Favourited places first, then the rest of the visited/searched history.
  const isFav = (slug?: string | null) => !!slug && favorites.includes(slug);
  const history = [...recents].sort((a, b) => Number(isFav(b.slug)) - Number(isFav(a.slug)));

  return (
    <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col gap-4 overflow-y-auto border-r border-white/[0.06] px-4 py-5 no-scrollbar lg:flex">
      {/* Logo */}
      <Link href={`/${locale}`} className="flex items-center gap-2 px-2">
        <BrandMark className="h-9 w-9 shadow-glow" />
        <span className="text-[17px] font-bold tracking-tight text-ink">
          {dict.brand}<span className="text-cyan">.de</span>
        </span>
      </Link>

      {/* Nav */}
      <nav className="flex flex-col gap-0.5">
        {NAV.map((item) => {
          const base = item.href(locale);
          const seg = base.split("/").pop() || "";
          const href = CITY_AWARE.has(seg) ? withLoc(base, activeLoc) : base;
          const active = base === `/${locale}` ? pathname === `/${locale}` : pathname.startsWith(base);
          return (
            <Link
              key={item.key}
              href={href}
              data-tooltip={navHint[item.key]}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active ? "text-white" : "text-ink-muted hover:bg-white/[0.07] hover:text-ink"
              )}
            >
              {active && (
                <span className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-primary to-primary/50 shadow-glow" />
              )}
              <NavIcon name={item.icon} className={cn("h-[18px] w-[18px]", active ? "text-white" : "text-ink-faint group-hover:text-cyan")} />
              <span className="truncate">{dict.nav[item.key]}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        {/* My location mini card — the FIXED home (stays put when browsing other cities). */}
        {card ? (
          <Link
            href={homeHref}
            className="glass glass-hover relative block overflow-hidden rounded-xl p-3"
            style={CITY_IMAGES[cardSlug(card.name)] ? { backgroundImage: `linear-gradient(180deg, rgba(8,15,28,0.72), rgba(8,15,28,0.55)), url(${imgUrl(CITY_IMAGES[cardSlug(card.name)])})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
          >
            <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-cyan">
              <MapPin className="h-3 w-3" /> {dict.common.myLocation}
            </div>
            <div className="mt-1 flex items-center justify-between">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-ink">{card.label}</div>
                <div className="truncate text-xs text-ink-muted">{card.condition}</div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-bold text-ink">{card.temp}</span>
                <WeatherIcon code={card.code} isDay={card.isDay} className="h-6 w-6" />
              </div>
            </div>
          </Link>
        ) : (
          // No home detected yet → a detect prompt (never the Berlin default).
          <Link href={`/${locale}`} className="glass glass-hover flex items-center gap-2.5 rounded-xl border border-dashed border-white/15 p-3 text-sm text-ink-muted">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary/15"><LocateFixed className="h-4 w-4 text-cyan" /></span>
            <span className="min-w-0"><span className="block font-medium text-ink">{dict.common.myLocation}</span><span className="block truncate text-xs">{dict.common.searchPlaceholder}</span></span>
          </Link>
        )}

        {/* Visited/searched history — favourites first, each with a star toggle. */}
        {history.length > 0 && (
          <div className="rounded-xl border border-white/[0.06] p-2">
            <div className="flex items-center gap-1.5 px-1.5 pb-1.5 pt-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-faint">
              <History className="h-3 w-3" /> {dict.ui.recentSearches}
            </div>
            <div className="flex max-h-[40vh] flex-col gap-0.5 overflow-y-auto no-scrollbar">
              {history.map((r) => (
                <div key={`${r.slug}-${r.cc}`} className="group flex items-center gap-2 rounded-lg pl-2 pr-1 transition hover:bg-white/[0.06]">
                  <Link
                    href={`/${locale}?lat=${r.lat}&lon=${r.lon}&name=${encodeURIComponent(r.name)}&cc=${r.cc ?? ""}`}
                    className="flex min-w-0 flex-1 items-center gap-2 py-2"
                  >
                    <Flag code={r.cc ?? ""} className="text-base" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-ink">{r.name}</span>
                      {r.parent && <span className="block truncate text-[11px] text-ink-faint">{r.parent}</span>}
                    </span>
                  </Link>
                  <button
                    onClick={() => r.slug && toggleFavorite(r.slug)}
                    aria-label="Favorit"
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-ink-faint transition hover:text-sun"
                  >
                    <Star className={cn("h-3.5 w-3.5 transition", isFav(r.slug) ? "fill-sun text-sun" : "group-hover:text-ink-muted")} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PREMIUM card (temporarily disabled — kept for re-enabling later)
        <div className="relative overflow-hidden rounded-xl border border-sun/20 bg-gradient-to-br from-warm/15 to-primary/10 p-3.5">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-ink">{dict.brand} {dict.common.premium}</span>
            <Crown className="ml-auto h-5 w-5 text-sun" />
          </div>
          <p className="mt-1 text-xs leading-snug text-ink-muted">{dict.common.premiumBlurb}</p>
          <Link
            href={`/${locale}/${SECTIONS.premium}`}
            className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-ink transition hover:bg-white/15"
          >
            {dict.common.learnMore}
          </Link>
        </div>
        */}

        {/* Controls */}
        <div className="flex flex-col gap-3 rounded-xl border border-white/[0.06] p-3">
          <ThemeToggle label={dict.common.darkMode} />
          <div className="flex items-center justify-between">
            <span className="text-sm text-ink-muted">{dict.common.language}</span>
            <LanguageSwitch locale={locale} />
          </div>
        </div>
      </div>
    </aside>
  );
}
