"use client";

import { useT } from "@/lib/i18n";

/**
 * Localized page heading (title + description). A small client component so the
 * surrounding route files can stay server components while their headings still
 * read from the i18n table.
 */
export function PageHeading({
  titleKey,
  descKey,
  className = "mb-4",
}: {
  titleKey: string;
  descKey: string;
  className?: string;
}) {
  const t = useT();
  return (
    <div className={className}>
      <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{t(titleKey)}</h1>
      <p className="mt-0.5 text-sm text-ink-soft">{t(descKey)}</p>
    </div>
  );
}
