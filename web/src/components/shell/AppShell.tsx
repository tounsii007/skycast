"use client";

import { useEffect, useState, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MapPinned,
  Plane,
  Radar,
  Sparkles,
  Waves,
} from "lucide-react";
import WeatherBackground from "@/components/backgrounds/WeatherBackground";
import { useForecastData } from "@/lib/forecast-context";
import { useT } from "@/lib/i18n";
import { weatherKind } from "@/lib/weather-codes";
import { cn } from "@/lib/cn";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { CommandSearch } from "./CommandSearch";

const MOBILE_NAV = [
  { href: "/", key: "nav.home", icon: LayoutDashboard },
  { href: "/map", key: "nav.radarShort", icon: Radar },
  { href: "/cities", key: "nav.citiesShort", icon: MapPinned },
  { href: "/copilot", key: "nav.copilot", icon: Sparkles },
  { href: "/travel", key: "nav.travelShort", icon: Plane },
  { href: "/pro", key: "nav.proShort", icon: Waves },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { forecast } = useForecastData();
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const t = useT();

  const kind = forecast ? weatherKind(forecast.current.weatherCode) : "partly";
  const isDay = forecast ? forecast.current.isDay : true;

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
      <WeatherBackground kind={kind} isDay={isDay} />
      <div className="mx-auto flex min-h-screen w-full max-w-[1640px]">
        <Sidebar onOpenSearch={() => setSearchOpen(true)} />
        <div className="flex min-w-0 flex-1 flex-col pb-24 lg:pb-0">
          <TopBar onOpenSearch={() => setSearchOpen(true)} />
          <main className="flex-1 px-4 pb-8 sm:px-6">{children}</main>
        </div>
      </div>

      {/* Mobile bottom navigation */}
      <nav aria-label={t("aria.navPrimaryMobile")} className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-3xl glass-strong px-2 py-2 lg:hidden">
        {MOBILE_NAV.map(({ href, key, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 rounded-2xl py-1.5 text-[10px] font-medium transition",
                active ? "text-brand" : "text-ink-dim",
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
              {t(key)}
            </Link>
          );
        })}
      </nav>

      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </MotionConfig>
  );
}
