"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MoreHorizontal } from "lucide-react";
import { MOBILE_NAV, SECTIONS } from "./nav";
import { NavIcon } from "./NavIcon";
import { useSettings } from "@/components/providers/Settings";
import { withLoc, CITY_AWARE } from "@/lib/loc-link";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { cn } from "@/lib/utils";

export function MobileNav({ locale, dict }: { locale: Locale; dict: Dict }) {
  const pathname = usePathname();
  const { location: activeLoc } = useSettings();
  const items = [
    ...MOBILE_NAV.map((m) => ({ ...m, label: dict.nav[m.key as keyof Dict["nav"]] })),
    { key: "more" as const, href: (l: string) => `/${l}/${SECTIONS.settings}`, icon: "settings" as const, label: "Mehr" },
  ];
  const moreLabel = locale === "en" ? "More" : locale === "fr" ? "Plus" : "Mehr";

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex items-stretch justify-around border-t border-white/[0.08] px-1 pb-[env(safe-area-inset-bottom)] pt-1.5 backdrop-blur-xl lg:hidden" style={{ background: "var(--bar)" }}>
      {items.map((item, i) => {
        const base = item.href(locale);
        const seg = base.split("/").pop() || "";
        const href = CITY_AWARE.has(seg) ? withLoc(base, activeLoc) : base;
        const isMore = item.key === "more";
        const active = base === `/${locale}` ? pathname === `/${locale}` : pathname.startsWith(base);
        return (
          <Link
            key={i}
            href={href}
            className={cn(
              "flex flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-[10px] font-medium transition",
              active ? "text-cyan" : "text-ink-muted"
            )}
          >
            {isMore ? <MoreHorizontal className="h-5 w-5" /> : <NavIcon name={item.icon} className="h-5 w-5" />}
            <span>{isMore ? moreLabel : item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
