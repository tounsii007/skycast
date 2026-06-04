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
      <h1 className="text-xl font-semibold text-ink">{t(titleKey)}</h1>
      <p className="text-sm text-ink-dim">{t(descKey)}</p>
    </div>
  );
}
