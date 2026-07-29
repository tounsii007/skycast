"use client";

import { useT } from "@/lib/i18n";
import { tstr } from "@/lib/i18n-server";
import { tint } from "@/lib/colors";
import { viewTheme } from "@/lib/seo/view-theme";

/**
 * Localized hub heading, rendered as the shared modern gradient hero (glass card with the view's
 * signature colour glow + accent hairline), so every hub landing page reads as one visual family
 * with its per-city detail pages. A small client component so the surrounding route files can stay
 * server components while their headings still read from the i18n table. `lang` (optional):
 * SSR-localizes for the /<lang>/<view> routes (the client `useT` resolves to English during SSR —
 * see ViewIntro). `view` (optional): picks the signature colour theme; unset → neutral brand cyan.
 */
export function PageHeading({
  titleKey,
  descKey,
  className = "mb-4",
  lang: propLang,
  view,
}: {
  titleKey: string;
  descKey: string;
  className?: string;
  lang?: string;
  view?: string;
}) {
  const t = useT();
  const tr = (k: string) => (propLang ? tstr(propLang, k) : t(k));
  const th = viewTheme(view ?? "");
  return (
    <header className={`relative overflow-hidden rounded-3xl glass p-5 sm:p-6 ${className}`}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(120% 150% at 100% 0%, ${tint(th.to, 20)}, transparent 60%), linear-gradient(135deg, ${tint(th.from, 16)}, transparent 55%)` }}
      />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[3px]" style={{ background: `linear-gradient(90deg, ${th.from}, ${th.to})` }} />
      <div className="relative">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{tr(titleKey)}</h1>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-ink-soft">{tr(descKey)}</p>
      </div>
    </header>
  );
}
