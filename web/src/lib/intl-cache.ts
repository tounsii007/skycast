// Cached Intl factories. Constructing an Intl.DateTimeFormat is relatively
// expensive (locale data lookup), and several views build one inline inside a
// formatter closure that runs on every render — including hover-driven re-renders
// where it allocates a fresh formatter per pointer move. Reuse per (locale,
// options) instead. The cache is unbounded but keyed by a small finite set of
// (locale × option) combinations, so it stays tiny.

const dtfCache = new Map<string, Intl.DateTimeFormat>();

/** A cached `Intl.DateTimeFormat` for `(locale, options)` — same instance across
 *  renders, so formatter construction happens once per unique combination. */
export function dtf(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let f = dtfCache.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, options);
    dtfCache.set(key, f);
  }
  return f;
}
