"use client";

import { useT } from "@/lib/i18n";
import { tstr } from "@/lib/i18n-server";

/**
 * Localized page heading (title + description). A small client component so the
 * surrounding route files can stay server components while their headings still
 * read from the i18n table. `lang` (optional): SSR-localizes for the /<lang>/<view>
 * routes (the client `useT` resolves to English during SSR — see ViewIntro).
 */
export function PageHeading({
  titleKey,
  descKey,
  className = "mb-4",
  lang: propLang,
}: {
  titleKey: string;
  descKey: string;
  className?: string;
  lang?: string;
}) {
  const t = useT();
  const tr = (k: string) => (propLang ? tstr(propLang, k) : t(k));
  return (
    <div className={className}>
      {/* text-shadow scrim keeps the heading legible over a bright "clear sky"
          WeatherBackground gradient; it's imperceptible over the dark app bg. */}
      <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl [text-shadow:0_1px_12px_rgba(2,6,18,0.55)]">{tr(titleKey)}</h1>
      <p className="mt-0.5 text-sm text-ink-soft [text-shadow:0_1px_10px_rgba(2,6,18,0.5)]">{tr(descKey)}</p>
    </div>
  );
}
