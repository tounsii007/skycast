// The UTC offset of an IANA zone, in hours.
//
// Used by the comparison page to qualify its own central claim. "Both places are read at the same
// moment" is true and is what makes the numbers comparable — but the same moment is breakfast in
// one place and evening in the other, and a reader comparing "right now" in Berlin and Tokyo is
// comparing 14:00 with 22:00. The page never said so.
//
// COMPUTED ON THE SERVER, PASSED DOWN. The client view renders the same sentence, and a zone's
// offset changes at a DST boundary — so computing it on both sides could disagree for the hour
// around a switch and trip a hydration mismatch. The route computes the number once and hands it
// to the view, which only ever subtracts.

/**
 * Current UTC offset of `tz` in hours (5.5 for Kolkata, -3.5 for St John's), or null for an
 * unknown or missing zone.
 */
export function utcOffsetHours(tz: string, at: Date = new Date()): number | null {
  if (!tz) return null;
  try {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "longOffset" }).formatToParts(at);
    const name = parts.find((p) => p.type === "timeZoneName")?.value ?? "";
    // "GMT+05:30", "GMT-03:00", or bare "GMT" at zero offset.
    const m = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(name);
    if (!m) return name === "GMT" ? 0 : null;
    const sign = m[1] === "-" ? -1 : 1;
    return sign * (Number(m[2]) + Number(m[3] ?? 0) / 60);
  } catch {
    return null;
  }
}

/**
 * "6 hours" / "6 Stunden" / "6 часов" — the plural form comes from ICU, not from a table.
 *
 * Every language that inflects the noun after a numeral (Slavic 1/2–4/5+, Baltic, Arabic's six
 * forms) is handled by `Intl.NumberFormat`'s unit style. A `{hours} hours` template would have
 * shipped "5 час" or "2 часов" somewhere in the corpus.
 */
export function formatHours(hours: number, tag: string): string {
  const latn = tag === "ar" || tag === "fa" || tag.startsWith("ar-") || tag.startsWith("fa-")
    ? `${tag}-u-nu-latn`
    : tag;
  try {
    return new Intl.NumberFormat(latn, { style: "unit", unit: "hour", unitDisplay: "long", maximumFractionDigits: 0 }).format(hours);
  } catch {
    return `${hours} h`;
  }
}

/** Whole hours apart, and which side is ahead — or null when they share a clock. */
export function clockGap(
  aName: string,
  aOffset: number | null | undefined,
  bName: string,
  bOffset: number | null | undefined,
): { ahead: string; behind: string; hours: number } | null {
  if (typeof aOffset !== "number" || typeof bOffset !== "number") return null;
  const diff = aOffset - bOffset;
  // Under an hour apart there is nothing worth telling the reader, and a half-hour zone pair
  // (Kathmandu vs Delhi) would round to "0 hours later", which is worse than saying nothing.
  if (Math.abs(diff) < 1) return null;
  const hours = Math.round(Math.abs(diff));
  return diff > 0 ? { ahead: aName, behind: bName, hours } : { ahead: bName, behind: aName, hours };
}
