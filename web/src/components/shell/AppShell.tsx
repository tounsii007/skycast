"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Globe2,
  LayoutDashboard,
  LineChart,
  MapPinned,
  Plane,
  PlaneTakeoff,
  Radar,
  Sparkles,
  Waves,
} from "lucide-react";
import WeatherBackground from "@/components/backgrounds/WeatherBackground";
import { useForecastData } from "@/lib/forecast-context";
import { useT } from "@/lib/i18n";
import { weatherKind } from "@/lib/weather-codes";
import type { WeatherKind } from "@/lib/types";
import { BRAND, ACCENTS } from "@/lib/colors";
import { cn } from "@/lib/cn";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { CommandSearch } from "./CommandSearch";
import { PageTransition } from "./PageTransition";

/** Map a live weather condition to a foreground accent hex (mirrors colors.ts).
 *  Clear day → warm gold, rain/drizzle → brand cyan, snow → cold blue, thunder
 *  → violet; everything else stays on-brand. Used to set `--accent-now`. */
function ACCENT_FOR_KIND(kind: WeatherKind, isDay: boolean): string {
  switch (kind) {
    case "clear":
      return isDay ? ACCENTS.mod : ACCENTS.cold; // gold by day, cool by night
    case "rain":
    case "drizzle":
      return BRAND;
    case "snow":
      return ACCENTS.cold;
    case "thunder":
      return ACCENTS.extreme;
    case "fog":
      return ACCENTS.teal;
    default:
      return BRAND; // partly / cloudy
  }
}

const MOBILE_NAV = [
  { href: "/", key: "nav.home", icon: LayoutDashboard },
  { href: "/map", key: "nav.radarShort", icon: Radar },
  { href: "/cities", key: "nav.citiesShort", icon: MapPinned },
  { href: "/outlook", key: "nav.outlookShort", icon: Globe2 },
  { href: "/history", key: "nav.trendsShort", icon: LineChart },
  { href: "/copilot", key: "nav.copilot", icon: Sparkles },
  { href: "/travel", key: "nav.travelShort", icon: Plane },
  { href: "/pro", key: "nav.proShort", icon: Waves },
  { href: "/flugwetter", key: "nav.flightShort", icon: PlaneTakeoff },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { forecast } = useForecastData();
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const t = useT();

  const kind = forecast ? weatherKind(forecast.current.weatherCode) : "partly";
  const isDay = forecast ? forecast.current.isDay : true;

  // Weather-reactive accent: map the live condition to one of the canonical
  // accents and publish it as `--accent-now` on the shell. The glass sheen
  // (top-edge) and the hero icon glow read this var, so the foreground feels
  // themed by conditions — warm gold on a clear day, cool cyan in rain — rather
  // than always-cyan. Purely a CSS variable; no per-frame state.
  const accentNow = ACCENT_FOR_KIND(kind, isDay);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((s) => !s);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main-content"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-[100] focus-visible:rounded-xl focus-visible:glass-strong focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:text-ink"
      >
        {t("a11y.skip")}
      </a>
      <WeatherBackground kind={kind} isDay={isDay} />
      <div
        className="mx-auto flex min-h-screen w-full max-w-[1640px]"
        style={{ "--accent-now": accentNow } as CSSProperties}
      >
        <Sidebar onOpenSearch={() => setSearchOpen(true)} />
        <div className="flex min-w-0 flex-1 flex-col pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-0">
          <TopBar onOpenSearch={() => setSearchOpen(true)} />
          <main id="main-content" tabIndex={-1} className="flex-1 px-4 pb-8 outline-none sm:px-6">
            <PageTransition>{children}</PageTransition>
          </main>
        </div>
      </div>

      {/* Mobile bottom navigation. Eight tabs crowd a ~360px phone, so the label
          is hidden on the smallest screens (icon-only, name still announced via
          aria-label) and surfaces from `min-[480px]`. The active item gets a
          brand pill so the target reads at a glance, and the bar clears the
          notched safe area. */}
      <nav
        aria-label={t("aria.navPrimaryMobile")}
        className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-3xl glass-strong px-1.5 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
        style={{ "--accent-now": accentNow } as CSSProperties}
      >
        {MOBILE_NAV.map(({ href, key, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          const label = t(key);
          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl px-0.5 py-1.5 text-[10px] font-medium transition",
                active ? "bg-brand/12 text-brand" : "text-ink-dim hover:text-ink-soft",
              )}
            >
              <Icon className="size-5 shrink-0" aria-hidden="true" />
              {/* Label reveals a touch later (480px) and truncates within its tab,
                  so seven localized labels never wrap to two lines / clip. */}
              <span className="hidden w-full truncate text-center min-[480px]:block">{label}</span>
            </Link>
          );
        })}
      </nav>

      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </MotionConfig>
  );
}
