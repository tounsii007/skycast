// Cached Intl factories. Constructing an Intl.DateTimeFormat is relatively
// expensive (locale data lookup), and several views build one inline inside a
// formatter closure that runs on every render — including hover-driven re-renders
// where it allocates a fresh formatter per pointer move. Reuse per (locale,
// options) instead. The cache is unbounded but keyed by a small finite set of
// (locale × option) combinations, so it stays tiny.

const dtfCache = new Map<string, Intl.DateTimeFormat>();

// Pin the numbering system to Western (latn) for the RTL locales so date/time
// labels (day numbers, "14:00") render in Latin digits — matching the rest of the
// UI, which by product decision uses Western numerals even for ar/fa. Mirrors the
// `withDigits` policy in lib/units.ts. A tag already carrying a `-u-nu-` extension
// is honoured verbatim. Keyed on the original `locale` so the cache key is stable.
export function latnDigits(locale: string): string {
  if (/-u-.*nu-/.test(locale)) return locale;
  const base = locale.split("-")[0].toLowerCase();
  return base === "ar" || base === "fa" ? `${locale}-u-nu-latn` : locale;
}

/** A cached `Intl.DateTimeFormat` for `(locale, options)` — same instance across
 *  renders, so formatter construction happens once per unique combination. */
export function dtf(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let f = dtfCache.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(latnDigits(locale), options);
    dtfCache.set(key, f);
  }
  return f;
}
