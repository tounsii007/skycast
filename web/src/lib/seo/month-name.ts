// One month-name formatter for the comparison surfaces.
//
// TWO THINGS ICU GETS "RIGHT" THAT ARE WRONG HERE.
//
// PERSIAN CALENDAR. `new Intl.DateTimeFormat("fa", { month: "long" })` formats in the Persian
// solar calendar, so month index 0 comes back as "دی" (Dey, roughly 22 December – 20 January).
// That is correct for a Persian date and wrong for a label on a GREGORIAN climate normal — the
// bar the reader is looking at is January's. `stableCalendarTag` pins the Gregorian calendar
// (and the Latin digits Arabic and Persian pages use everywhere else).
//
// GREEK GENITIVE. `Intl.DateTimeFormat("el", { month: "long" })` answers "Ιανουαρίου" — the
// genitive, because CLDR marks Greek's *format* context that way. Inside a date ("1 Ιανουαρίου
// 2024") that is right; standing alone after a label it reads "of January". Greek is the only
// one of the 34 that does this; every other language answers with the nominative.
import { stableCalendarTag } from "@/lib/intl-cache";

const EL_NOMINATIVE_LONG = [
  "Ιανουάριος", "Φεβρουάριος", "Μάρτιος", "Απρίλιος", "Μάιος", "Ιούνιος",
  "Ιούλιος", "Αύγουστος", "Σεπτέμβριος", "Οκτώβριος", "Νοέμβριος", "Δεκέμβριος",
];

const cache = new Map<string, Intl.DateTimeFormat>();

/**
 * The name of month `index` (0 = January) in `tag`'s language, in the STANDALONE form a label or
 * a chip wants. `style` follows Intl: "long" ("January") or "short" ("Jan").
 */
export function monthName(tag: string, index: number, style: "long" | "short" = "long"): string {
  const m = ((index % 12) + 12) % 12;
  if (style === "long" && tag.startsWith("el")) return EL_NOMINATIVE_LONG[m];
  const safe = stableCalendarTag(tag);
  const key = `${safe}|${style}`;
  let fmt = cache.get(key);
  if (!fmt) {
    try {
      fmt = new Intl.DateTimeFormat(safe, { month: style, timeZone: "UTC" });
    } catch {
      fmt = new Intl.DateTimeFormat("en", { month: style, timeZone: "UTC" });
    }
    cache.set(key, fmt);
  }
  return fmt.format(new Date(Date.UTC(2024, m, 1)));
}
