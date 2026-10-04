// The WORDS for the best-time rating factors — what holds a month, or a season, back.
//
// Every one is BORROWED from a vertical that already carries it in all 34 languages: the month
// tags of this page for temperature and rain, the climate-change metrics for wet days, the beach
// view for wind, sunshine and humidity. Naming the reason behind a weak month therefore cost not
// one new string to translate, which is the only reason it was affordable to do at all.
//
// WHY A MODULE AND NOT TWO CONSTS IN THE VIEW. They started life inside BestTimeBody, and the
// season block above them reached `limitLabelOf` in its temporal dead zone — a ReferenceError
// thrown INSIDE the Suspense boundary, which the route answers with HTTP 200 and a skeleton. No
// error page, no failed request, just a page missing every section below the heading. A function
// at module scope cannot be used before it exists, and it can be unit-tested, which the closure
// could not.
import type { FactorKey, MonthEval } from "./best-time-bands";
import { bestTimeStrings } from "./best-time-i18n";
import { beachStrings } from "./beach-i18n";
import { getClimateDict } from "./climate-change-i18n";

/** All six factor names in `lang`. */
export function factorLabels(lang: string): Record<FactorKey, string> {
  const t = bestTimeStrings(lang);
  const beach = beachStrings(lang);
  return {
    warmth: t("tag.Hot"),
    dry: t("tag.Rainy"),
    rainDays: getClimateDict(lang).metrics.wetDays,
    sun: beach("bdSun"),
    humidity: beach("humidity"),
    wind: beach("wind"),
  };
}

/**
 * The word for what holds `e` back, or null when nothing does.
 *
 * Warmth splits by side — too hot and too cold are different words — and the engine has already
 * decided whether a factor is worth naming at all (see `limiting`: an ideal month names nothing,
 * and a limit never restates the month's own tag).
 */
export function limitLabel(lang: string, e: MonthEval): string | null {
  if (e.limiting == null) return null;
  if (e.limiting === "warmth") return bestTimeStrings(lang)(e.limitingSide === "cold" ? "tag.Cold" : "tag.Hot");
  return factorLabels(lang)[e.limiting];
}

/** The reason most of `evals` share, for a block that summarises several months (a season). */
export function dominantLimit(lang: string, evals: MonthEval[]): string | null {
  const tally = new Map<string, number>();
  for (const e of evals) {
    const l = limitLabel(lang, e);
    if (l) tally.set(l, (tally.get(l) ?? 0) + 1);
  }
  // Ties go to the first word encountered, i.e. the earliest month of the block — deterministic,
  // which matters because this string lands in server-rendered HTML.
  let best: string | null = null;
  let bestN = 0;
  for (const [word, n] of tally) if (n > bestN) { best = word; bestN = n; }
  return best;
}
