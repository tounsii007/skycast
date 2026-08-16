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

const L: Record<string, CompareMonthStrings> = {
  en: { heading: "When to go? Month by month", subtitle: "Long-term average climate — pick your travel month.", avgTemp: "Avg. temperature", rainfall: "Rainfall", pick: "Best pick for {month}: {w}", pickTie: "{a} and {b} are similar in {month}." },
  de: { heading: "Wann reisen? Monat für Monat", subtitle: "Langjähriges Klimamittel — wähle deinen Reisemonat.", avgTemp: "Ø Temperatur", rainfall: "Niederschlag", pick: "Beste Wahl für {month}: {w}", pickTie: "{a} und {b} sind im {month} ähnlich." },
};

/** Compare-month strings for a language, falling back to English. */
export function compareMonth(lang?: string): CompareMonthStrings {
  return (lang && L[lang]) || L.en;
}
