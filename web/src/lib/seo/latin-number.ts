// One cached number formatter for the evergreen-prose builders.
//
// TWO REASONS THIS EXISTS.
//
// LATIN DIGITS. Arabic and Persian default to Arabic-Indic digits in ICU, but every other figure
// on those pages — temperature, wind, humidity — renders in Latin digits (verified live on
// 21.08.2026). A coordinate or a daylight figure in ٠١٢ would be the only exception on the page,
// so the numbering system is pinned wherever the locale's default is not Latin. The check is done
// by asking ICU rather than by hard-coding a language list, so a locale added later behaves.
//
// CACHING. Constructing an Intl.NumberFormat is expensive relative to formatting with one, and
// these builders run on every server render of every city, summit, beach and comparison page —
// several formats per paragraph. The cache turned a 42k-render test sweep from a 20-second
// timeout into a couple of seconds; on the server it is the same saving per page.
const cache = new Map<string, Intl.NumberFormat>();

/** The locale tag to format with: the given tag, or its Latin-digit variant where ICU would
 *  otherwise pick another numbering system. */
function latinTag(tag: string): string {
  try {
    return new Intl.NumberFormat(tag).resolvedOptions().numberingSystem === "latn" ? tag : `${tag}-u-nu-latn`;
  } catch {
    return "en";
  }
}

/** Format `value` with `digits` decimals, in `tag`'s conventions and always in Latin digits. */
export function latinNumber(tag: string, value: number, digits: number): string {
  const key = `${tag}|${digits}`;
  let nf = cache.get(key);
  if (!nf) {
    nf = new Intl.NumberFormat(latinTag(tag), { minimumFractionDigits: digits, maximumFractionDigits: digits });
    cache.set(key, nf);
  }
  return nf.format(value);
}
