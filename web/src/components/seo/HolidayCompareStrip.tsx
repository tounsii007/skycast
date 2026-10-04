"use client";

// "Urlaubsvergleiche" — a rotating strip of top summer holiday destination-vs-destination
// compare links, each place carrying its country flag. HYBRID: the server pre-renders a
// deterministic seeded sample of `count` (crawlable, rotates per ISR bucket so Google keeps
// discovering the whole ≤150 pool over time); on mount the client re-shuffles a fresh `count`
// from the full pool, so the list visibly changes on every page visit. useState(initial) keeps
// the first client render identical to SSR (no hydration mismatch); the effect swaps afterwards.
import { useHydrated } from "@/lib/use-hydrated";
import { useState } from "react";
import Link from "next/link";
import { useLocale } from "@/lib/i18n";
import { localePath } from "@/lib/seo-url";
import { Flag } from "@/components/ui/Flag";
import { compareSuggestLabels } from "@/lib/seo/compare-suggest-i18n";
import { localizeHolidayLabel } from "@/lib/seo/holiday-labels";
import type { HolidayComparePair } from "@/lib/seo/compare-pairs";

/** Fisher–Yates sample of `count` items — client-only (Math.random), fresh per mount/visit. */
function clientSample<T>(pool: T[], count: number): T[] {
  if (pool.length <= count) return pool.slice();
  const idx = pool.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx.slice(0, count).map((i) => pool[i]);
}

export function HolidayCompareStrip({
  pool,
  initial,
  count = 6,
  lang,
  label: labelProp,
  bare = false,
}: {
  pool: HolidayComparePair[];
  initial: HolidayComparePair[];
  count?: number;
  lang?: string;
  /** Die Ueberschrift, wenn der Aufrufer sie schon kennt (die Vergleichsseite bekommt sie vom
   *  Server). Ohne sie nimmt der Streifen sie aus seiner eigenen Tabelle. */
  label?: string;
  /** Nur die Reihe, ohne Karte und ohne Ueberschrift — fuer den Einbau als eine Zeile unter
   *  anderen (`ExploreGroup`), wo Rahmen und Titel von der umgebenden Karte kommen. */
  bare?: boolean;
}) {
  const loc = useLocale();
  const code = lang ?? loc.code;
  const label = labelProp ?? compareSuggestLabels(code).holiday;
  // Start from the SSR sample (matches server HTML), then re-shuffle once after mount. The shuffle
  // is drawn in a lazy initializer so Math.random runs once per mount rather than on every render,
  // and only replaces the SSR sample once hydration is past.
  const [shuffled] = useState(() => clientSample(pool, count));
  // At most `count` — the server still hands over a larger seeded sample on older call sites.
  const items = (useHydrated() ? shuffled : initial).slice(0, count);

  if (items.length === 0) return null;
  /* Six rendered, 3 / 4 / 5 / 6 shown by width (`.suggest-row-6`), no "more" toggle: the strip is a
     pick of top holiday pairs, not a list someone needs to see in full (14.09.2026). */
  const row = (
    <div className={`suggest-row-6 flex flex-wrap gap-2${bare ? "" : " mt-3"}`}>
        {items.map(({ pair, a, aLabel, aCc, b, bLabel, bCc }) => (
          <Link
            key={pair}
            href={localePath(`/weather-compare/${pair}`, code)}
            className="chip-icon"
          >
            <Flag code={aCc} className="text-sm" />
            {localizeHolidayLabel(a, aLabel, code)}
            <span className="text-ink-soft opacity-60">vs</span>
            <Flag code={bCc} className="text-sm" />
            {localizeHolidayLabel(b, bLabel, code)}
          </Link>
        ))}
    </div>
  );
  if (bare) return row;
  return (
    <section className="rounded-3xl glass p-5" aria-labelledby="holiday-compare-strip-label">
      <h2 id="holiday-compare-strip-label" className="text-sm font-semibold text-ink">{label}</h2>
      {row}
    </section>
  );
}
