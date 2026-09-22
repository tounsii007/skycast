// The one card that leads from a view hub to "this view, for my place" (v1.25.99). Until then the
// hubs had two unrelated designs for the same job: a brand-tinted bar on /air-quality and /pollen
// (LocalCityCta) and a small pill on /uv-index, /heat-stress and their siblings (ViewMyPlace). Both
// now draw this: a tinted tile with a pin, an eyebrow naming what it is, the target in bold, and an
// arrow — in the view's own accent, so it matches the hero above it.
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { NAV_TONES, type NavTone } from "@/components/shell/nav-items";
import { NavIcon } from "@/components/shell/NavIcon";
import { cn } from "@/lib/cn";

/** Die Karte selbst — geteilt mit dem "Mein Standort"-Knopf in ViewMyPlace, der vor dem Aufloesen
 *  des Ortes an ihrer Stelle steht und deshalb genau dieselbe Flaeche haben muss. Normales Glas
 *  wie jede Karte der Uebersicht; die Rueckmeldung beim Zeigen ist `card-interactive` (leichtes
 *  Anheben, kraeftigere Kante) statt eines farbigen Dauerrings — seit v1.33.39 traegt keine Karte
 *  mehr einen farbigen Rand als Schmuck. */
export const PLACE_CTA_SURFACE = "group flex w-full items-center gap-3 rounded-3xl glass card-interactive p-3 pe-4 text-start";

export function PlaceCtaCard({
  href,
  tone = "brand",
  eyebrow,
  children,
  className = "",
}: {
  href: string;
  /** Der Ton der Ansicht — derselbe wie ihre Kachel im Menue und im Seitenkopf (viewIconFor). */
  tone?: NavTone;
  eyebrow?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={cn(PLACE_CTA_SURFACE, className)}>
      <NavIcon icon={MapPin} tone={tone} size="lg" />
      <span className="min-w-0 flex-1">
        {/* Normale Schreibung wie die Kachelbeschriftungen der Uebersicht (TodayConditions) —
            nicht mehr die 10-px-Versalienzeile. */}
        {eyebrow && <span className="block text-[11px] font-medium leading-tight text-ink-dim">{eyebrow}</span>}
        <span className="block text-sm font-semibold leading-snug text-ink">{children}</span>
      </span>
      <ArrowRight
        className="size-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
        style={{ color: NAV_TONES[tone] }}
        aria-hidden="true"
      />
    </Link>
  );
}
