/**
 * Longer `<title>` strings for the app views — snippet copy, not interface copy.
 *
 * An H1 and a search-result title have different jobs. "Hourly Forecast" is right on the page;
 * as a result it renders "Hourly Forecast — Weathervio" and leaves half of Google's ~60-character
 * window empty, carrying none of the terms someone actually typed. These strings fill that window;
 * the heading keeps its short key.
 *
 * Deliberately NOT in the UI string tables. Those are policed by a coverage gate that requires
 * every English key to exist in all 34 languages — the right rule for interface text, since a
 * missing key there leaks English into the page. A `<title>` is different: a language without an
 * entry here simply keeps its own (already translated, if shorter) title, which is correct rather
 * than degraded. Putting them in the UI table would have forced a false choice between weakening
 * that gate and inventing 165 translations in one go.
 *
 * Adding a language is therefore incremental and safe: fill in the keys you can write well, leave
 * the rest out. Target length is ~45 characters, because the root layout appends " — Weathervio".
 */
export const VIEW_META_TITLES: Record<string, Record<string, string>> = {
  en: {
    hourly: "Hourly Weather Forecast — 48 Hours by the Hour",
    copilot: "AI Weather Copilot — Ask Your Weather Questions",
    pro: "Professional Forecasts — Solar, Farm & Marine",
    severe: "Severe Weather & Warnings — Live Storm Alerts",
    flight: "Aviation Weather — METAR, TAF & Flight Category",
  },
  de: {
    hourly: "Stündliches Wetter — 48 Stunden im Überblick",
    copilot: "KI-Wetter-Copilot — Fragen zum Wetter stellen",
    pro: "Profi-Wetter — Solar, Landwirtschaft & Marine",
    severe: "Unwetter & Warnungen — aktuelle Sturmwarnungen",
    flight: "Flugwetter — METAR, TAF & Flugkategorie",
  },
  fr: {
    hourly: "Météo heure par heure — les 48 prochaines heures",
    copilot: "Copilote météo IA — posez vos questions météo",
    pro: "Prévisions pro — solaire, agriculture et marine",
    severe: "Intempéries et alertes — orages en temps réel",
    flight: "Météo aéronautique — METAR, TAF et catégorie",
  },
  es: {
    hourly: "El tiempo por horas — las próximas 48 horas",
    copilot: "Copiloto meteorológico IA — pregunta lo que sea",
    pro: "Previsiones pro — solar, agricultura y marina",
    severe: "Fenómenos adversos y avisos — alertas en vivo",
    flight: "Meteorología aeronáutica — METAR y TAF",
  },
  it: {
    hourly: "Meteo ora per ora — le prossime 48 ore",
    copilot: "Copilota meteo IA — fai le tue domande sul meteo",
    pro: "Previsioni pro — solare, agricoltura e marina",
    severe: "Maltempo e allerte — avvisi temporali live",
    flight: "Meteo aeronautica — METAR, TAF e categoria",
  },
};

/**
 * The snippet title for a view in a language, or null when that language has none — in which
 * case the caller keeps the view's own translated title rather than falling back to English.
 */
export function viewMetaTitle(lang: string, view: string): string | null {
  return VIEW_META_TITLES[lang]?.[view] ?? null;
}
