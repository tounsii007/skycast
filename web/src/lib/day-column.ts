/**
 * Weekday label for one column of a day strip (the 14–16-day column charts on the mountain,
 * summit, wind-energy, farming, heat-stress and surf views).
 *
 * `weekday: "short"` is three or four letters in most locales but a WHOLE word in some: Arabic
 * "الأربعاء", Persian "چهارشنبه", Latvian "Ceturtd.", Polish "niedz.". A 16-column strip leaves
 * about 16 px per column on a phone, so on /ar/mountains/everest the labels ran into each other
 * and out of the card (15.09.2026). Those locales get the narrow form ("ر", "چ", "C", "N") —
 * what their own calendars print in a tight grid. Decided once per locale from the longest
 * short name of a whole week; the tooltip keeps the short form.
 */
const cache = new Map<string, Intl.DateTimeFormat>();
const WEEK = [0, 1, 2, 3, 4, 5, 6].map((i) => new Date(Date.UTC(2026, 8, 14 + i, 12)));

export function dayColumnFormat(bcp: string): Intl.DateTimeFormat {
  let f = cache.get(bcp);
  if (!f) {
    const short = new Intl.DateTimeFormat(bcp, { weekday: "short" });
    const longest = Math.max(...WEEK.map((d) => short.format(d).length));
    f = longest > 4 ? new Intl.DateTimeFormat(bcp, { weekday: "narrow" }) : short;
    cache.set(bcp, f);
  }
  return f;
}

/** The column label for an ISO date (`YYYY-MM-DD`), read at local noon like the strips do. */
export function dayColumnLabel(isoDate: string, bcp: string): string {
  return dayColumnFormat(bcp).format(new Date(`${isoDate}T12:00:00`));
}
