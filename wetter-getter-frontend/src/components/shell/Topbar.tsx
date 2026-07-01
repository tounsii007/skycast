import Link from "next/link";
import { AlertTriangle, Star, Crown } from "lucide-react";
import { SearchBox } from "./SearchBox";
import { LanguageSwitch } from "./LanguageSwitch";
import { LocateButton } from "./LocateButton";
import { SECTIONS } from "./nav";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { WeatherIcon } from "@/components/ui/WeatherIcon";

export function Topbar({ locale, dict }: { locale: Locale; dict: Dict }) {
  return (
    <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-white/10 px-4 py-3 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:px-6" style={{ background: "var(--bar)" }}>
      {/* Mobile brand */}
      <Link href={`/${locale}`} className="flex items-center gap-2 lg:hidden">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-grad">
          <WeatherIcon code={0} isDay className="h-4 w-4 text-white" animate={false} />
        </span>
        <span className="text-sm font-bold text-ink">{dict.brand}<span className="text-cyan">.de</span></span>
      </Link>

      <div className="hidden max-w-xl flex-1 sm:block">
        <SearchBox locale={locale} placeholder={dict.common.searchPlaceholder} />
      </div>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <LocateButton locale={locale} title={dict.common.myLocation} />
        {/* Severe-weather shortcut (notification-style entry point). */}
        <Link href={`/${locale}/${SECTIONS.severe}`} title={dict.nav.severe} className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-ink-muted transition hover:bg-white/[0.08] hover:text-red-300" aria-label={dict.nav.severe}>
          <AlertTriangle className="h-4 w-4" />
        </Link>
        <Link href={`/${locale}/${SECTIONS.locations}`} title={dict.common.myLocation} className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-ink-muted transition hover:bg-white/[0.08] hover:text-sun" aria-label={dict.common.myLocation}>
          <Star className="h-4 w-4" />
        </Link>
        {/* PREMIUM (temporarily disabled — kept for re-enabling later)
        <Link
          href={`/${locale}/${SECTIONS.premium}`}
          className="hidden items-center gap-1.5 rounded-full bg-sun-grad px-3.5 py-2 text-xs font-bold text-base-900 shadow-glow-sun transition hover:brightness-105 sm:flex"
        >
          <Crown className="h-4 w-4" /> {dict.common.premium}
        </Link>
        */}
        <div className="lg:hidden">
          <LanguageSwitch locale={locale} compact />
        </div>
      </div>
    </header>
  );
}
