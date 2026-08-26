// Local i18n for the compare-page "When to go?" (Wann & Wo) month-by-month block — the
// Destination × Destination × travel-month long-tail ("Wo ist es im November wärmer: Mallorca oder
// Teneriffa?"). Month NAMES come from Intl (no table needed); only these few framing strings are
// localized here. Same local-table pattern as compare-qa-i18n. {month} = localized month name,
// {w} = winner, {a}/{b} = the two places. Missing languages fall back to English.
export interface CompareMonthStrings {
  heading: string;
  subtitle: string;
  avgTemp: string;
  rainfall: string;
  pick: string;
  pickTie: string;
}


import type { Dict } from "./compare-faq-i18n";

/** The month-block strings, read out of the caller's dictionary (they live in i18n-extra so
 *  the 34-language table stays out of the client bundle). */
export function compareMonth(t: Dict): CompareMonthStrings {
  return {
    heading: t("cmon.heading"),
    subtitle: t("cmon.subtitle"),
    avgTemp: t("cmon.avgTemp"),
    rainfall: t("cmon.rainfall"),
    pick: t("cmon.pick"),
    pickTie: t("cmon.pickTie"),
  };
}
