// The one card that leads from a view hub to "this view, for my place" (v1.25.99). Until then the
// hubs had two unrelated designs for the same job: a brand-tinted bar on /air-quality and /pollen
// (LocalCityCta) and a small pill on /uv-index, /heat-stress and their siblings (ViewMyPlace). Both
// now draw this: a tinted tile with a pin, an eyebrow naming what it is, the target in bold, and an
// arrow — in the view's own accent, so it matches the hero above it.
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { tint } from "@/lib/colors";

export function PlaceCtaCard({
  href,
  accent,
  eyebrow,
  children,
  className = "",
}: {
  href: string;
  /** Any palette value (a var(--color-*) token or a view-theme colour). */
  accent: string;
  /** Small line above the title, e.g. the localized "My location". */
  eyebrow?: string;
  /** The link's main text. */
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group flex items-center gap-3 rounded-2xl glass p-3 pe-4 ring-1 transition duration-200 hover:-translate-y-0.5 ${className}`}
      style={{ ["--tw-ring-color" as string]: tint(accent, 28) }}
    >
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-xl"
        style={{ background: `linear-gradient(150deg, ${tint(accent, 22)}, ${tint(accent, 8)})`, boxShadow: `inset 0 0 0 1px ${tint(accent, 18)}` }}
      >
        <MapPin className="size-5" strokeWidth={1.9} style={{ color: accent }} />
      </span>
      <span className="min-w-0 flex-1">
        {eyebrow && <span className="eyebrow block text-[10px] font-semibold text-ink-dim">{eyebrow}</span>}
        <span className="block text-sm font-semibold leading-snug text-ink">{children}</span>
      </span>
      <ArrowRight
        className="size-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
        style={{ color: accent }}
        aria-hidden="true"
      />
    </Link>
  );
}
