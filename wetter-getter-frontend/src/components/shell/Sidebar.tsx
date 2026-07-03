"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Crown, MapPin } from "lucide-react";
import { NAV, SECTIONS } from "./nav";
import { NavIcon } from "./NavIcon";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSwitch } from "./LanguageSwitch";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { CITY_IMAGES, imgUrl } from "@/lib/city-images";
import { useSettings } from "@/components/providers/Settings";
import { withLoc, CITY_AWARE } from "@/lib/loc-link";
import { cn } from "@/lib/utils";

interface Props {
  locale: Locale;
  dict: Dict;
  location?: { name: string; country: string; temp: string; code: number; isDay: boolean; condition: string };
}

interface LiveConds { temp: string; code: number; isDay: boolean; condition: string }

export function Sidebar({ locale, dict, location }: Props) {
  const pathname = usePathname();
  const { location: activeLoc } = useSettings();

  // Follow the detected/active location: keep the server-rendered default city as the
  // fallback, but once the user has an active location, fetch its live conditions so the
  // card matches the dashboard hero (e.g. shows "Marburg an der Lahn", not Berlin).
  const [live, setLive] = useState<LiveConds | null>(null);
  const usingActive = !!activeLoc && (!location || activeLoc.name !== location.name);
  useEffect(() => {
    if (!usingActive || !activeLoc) { setLive(null); return; }
    let off = false;
    setLive(null);
    fetch(`/api/current?lat=${activeLoc.lat}&lon=${activeLoc.lon}&locale=${locale}`)
      .then((r) => r.json())
      .then((d) => { if (!off && d?.current) setLive(d.current); })
      .catch(() => { /* keep name-only until data arrives */ });
    return () => { off = true; };
  }, [usingActive, activeLoc?.lat, activeLoc?.lon, locale]);

  const cardSlug = (n: string) => n.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const card = usingActive && activeLoc
    ? { name: activeLoc.name, condition: live?.condition ?? "…", temp: live?.temp ?? "–", code: live?.code ?? 0, isDay: live?.isDay ?? true }
    : location;

  return (
    <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col gap-4 overflow-y-auto border-r border-white/[0.06] px-4 py-5 no-scrollbar lg:flex">
      {/* Logo */}
      <Link href={`/${locale}`} className="flex items-center gap-2 px-2">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-grad shadow-glow">
          <WeatherIcon code={0} isDay className="h-5 w-5 text-white" animate={false} />
        </span>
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
        {/* My location mini card */}
        {card && (
          <Link
            href={withLoc(`/${locale}/${SECTIONS.locations}`, activeLoc)}
            className="glass glass-hover relative block overflow-hidden rounded-xl p-3"
            style={CITY_IMAGES[cardSlug(card.name)] ? { backgroundImage: `linear-gradient(180deg, rgba(8,15,28,0.72), rgba(8,15,28,0.55)), url(${imgUrl(CITY_IMAGES[cardSlug(card.name)])})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
          >
            <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-cyan">
              <MapPin className="h-3 w-3" /> {dict.common.myLocation}
            </div>
            <div className="mt-1 flex items-center justify-between">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-ink">{card.name}</div>
                <div className="truncate text-xs text-ink-muted">{card.condition}</div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-bold text-ink">{card.temp}</span>
                <WeatherIcon code={card.code} isDay={card.isDay} className="h-6 w-6" />
              </div>
            </div>
          </Link>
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
