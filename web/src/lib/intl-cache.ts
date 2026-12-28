// Cached Intl factories. Constructing an Intl.DateTimeFormat is relatively
// expensive (locale data lookup), and several views build one inline inside a
// formatter closure that runs on every render — including hover-driven re-renders
// where it allocates a fresh formatter per pointer move. Reuse per (locale,
// options) instead. The cache is unbounded but keyed by a small finite set of
// (locale × option) combinations, so it stays tiny.

const dtfCache = new Map<string, Intl.DateTimeFormat>();
const checkedTimeZones = new Map<string, boolean>();

/** Validates configured time zones against the runtime's time-zone data. */
export function safeTimeZone(zone: string | null | undefined): string | undefined {
  if (typeof zone !== "string" || !/^[A-Za-z][A-Za-z0-9_+\-/]{0,63}$/.test(zone)) return undefined;
  const key = zone.toLowerCase();
  let valid = checkedTimeZones.get(key);
  if (valid === undefined) {
    try {
      new Intl.DateTimeFormat("en", { timeZone: zone });
      valid = true;
    } catch {
      valid = false;
    }
    if (checkedTimeZones.size >= 512) checkedTimeZones.clear();
    checkedTimeZones.set(key, valid);
  }
  return valid ? zone : undefined;
}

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

/**
 * The tag every date/time readout is formatted with: Western digits (see latnDigits) AND the
 * GREGORIAN calendar.
 *
 * Pinning the calendar matters because a few locales default to a non-Gregorian one — bare
 * `fa` resolves to the Persian calendar, so "22 July" rendered as "31 Tir" while every other
 * language (and all the forecast data around it) showed the Gregorian date. The weather data
 * is Gregorian, so the labels must be too. Any explicit `-u-ca-` a caller supplies wins.
 */
export function stableCalendarTag(locale: string): string {
  // Built with Intl.Locale rather than string concatenation: a tag may already carry a `-u-`
  // singleton (e.g. "fa-u-ca-persian"), and appending a second one produces an INVALID tag that
  // Intl silently falls back on. Intl.Locale merges the extension keys correctly instead.
  try {
    const parsed = new Intl.Locale(locale);
    const base = locale.split("-")[0].toLowerCase();
    const wantsLatn = base === "ar" || base === "fa";
    return new Intl.Locale(locale, {
      calendar: parsed.calendar ?? "gregory",
      numberingSystem: parsed.numberingSystem ?? (wantsLatn ? "latn" : undefined),
    }).toString();
  } catch {
    return latnDigits(locale); // malformed tag → at least keep the digit policy
  }
}

/**
 * Whether `tz` is a REAL geographic IANA zone ("Europe/Berlin", "America/St_Johns") as opposed
 * to a fixed-offset placeholder ("Etc/GMT-9", "UTC", "GMT").
 *
 * The distinction matters because a fixed offset cannot express a half-hour zone (Newfoundland
 * is UTC-2:30) and has no DST rules, so it silently misreports the local clock by up to 1.5 h.
 * The MET Norway fallback carries no zone and gets stamped with a longitude-derived `Etc/GMT±N`,
 * which a naive `tz.includes("/")` check happily accepts as authoritative — this is the guard
 * that keeps that guess from overriding the place's real zone.
 */
export function isIanaZone(tz: string | null | undefined): boolean {
  return typeof tz === "string" && tz.includes("/") && !/^Etc\//i.test(tz) && safeTimeZone(tz) !== undefined;
}

/**
 * Options for a CLOCK readout (anything showing an hour). The place's local time is DATA — like
 * the temperature — so it must read identically no matter which UI language is selected. Left to
 * the locale, the same instant renders "3:45 PM" in en/el/ar/ko but "15:45" in de/fr/ja/…, which
 * reads as a different time when switching language. We therefore pin a 24-hour cycle; the
 * surrounding words (weekday, month) stay fully localized.
 * An explicit hourCycle/hour12 from the caller is always honoured.
 */
export function clockOptions(options: Intl.DateTimeFormatOptions): Intl.DateTimeFormatOptions {
  const showsHour = options.hour !== undefined || options.timeStyle !== undefined;
  if (!showsHour || options.hourCycle !== undefined || options.hour12 !== undefined) return options;
  return { ...options, hourCycle: "h23" };
}

/** A cached `Intl.DateTimeFormat` for `(locale, options)` — same instance across
 *  renders, so formatter construction happens once per unique combination. */
export function dtf(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  // Keyed on the CALLER's (locale, options) — the normalisation below is deterministic, so the
  // cache still hands back one shared formatter per combination (no extra construction cost).
  const key = `${locale}|${JSON.stringify(options)}`;
  let f = dtfCache.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(stableCalendarTag(locale), clockOptions(options));
    dtfCache.set(key, f);
  }
  return f;
}
