// Localized copy for the vertical INDEX HUBS (/beach, /ski, /best-time-to-visit) —
// the crawlable directory pages that list every curated destination and give the
// verticals a real hub-and-spoke architecture (they previously existed only as
// /<slug> leaf routes, an orphan-page risk). Mirrors the maps-i18n pattern: a flat
// {key → string} map per language, EN+DE authored inline, the rest merged from the
// generated hub-locales module. Languages without a table fall back to EN.
import { EXTRA_LOCALES } from "./hub-locales";

const BASE: Record<string, Record<string, string>> = {
  en: {
    "beach.metaTitle": "Beach Weather — Sea Temperature, Waves & Surf Forecast",
    "beach.metaDesc": "Live beach weather for the world's top beaches and islands: sea temperature, waves, wind, UV and a swim-comfort score. Pick your destination.",
    "beach.h1": "Beach Weather Forecasts",
    "beach.intro": "Live conditions for the world's most-loved beaches and islands — sea temperature, wave height, wind, UV and a daily swim-comfort score.",
    "beach.crumb": "Beaches",
    "ski.metaTitle": "Ski Weather — Snow Report, Snow Depth & Piste Forecast",
    "ski.metaDesc": "Live ski weather for the world's top resorts: snow depth, fresh snowfall, wind, temperature and the snow line. Plan your ski trip.",
    "ski.h1": "Ski Resort Weather & Snow Reports",
    "ski.intro": "Live mountain weather for the world's top ski resorts — snow depth, fresh snowfall, wind, temperature and the snow line.",
    "ski.crumb": "Ski resorts",
    "bt.metaTitle": "Best Time to Visit — Month-by-Month Weather for Top Destinations",
    "bt.metaDesc": "When is the best time to visit? Month-by-month weather and the ideal travel months for the world's most popular cities, islands and beaches.",
    "bt.h1": "Best Time to Visit — Popular Destinations",
    "bt.intro": "Find the best time to visit the world's most popular destinations — a month-by-month climate guide with the ideal travel window for each.",
    "bt.crumb": "Best time to visit",
    "cmp.metaTitle": "Compare Weather — Two Cities Side by Side, Month by Month",
    "cmp.metaDesc": "Compare the weather of any two cities side by side: temperature, rain, sunshine, humidity and the best time to visit — live now and month by month.",
    "cmp.h1": "Compare the Weather of Two Cities",
    "cmp.intro": "Put any two cities side by side and see which has the better weather — live conditions now, plus a month-by-month climate comparison for temperature, rain and sunshine.",
    "cmp.crumb": "Compare",
    "cmp.ctaTitle": "Compare your location",
    "cmp.ctaText": "Start from where you are — compare your current city against a popular destination.",
    "cmp.ctaBtn": "Compare my city",
    "cmp.whatTitle": "What you can compare",
    "cmp.dimTemp": "Temperature",
    "cmp.dimTempD": "Day and night temperatures and how they feel, side by side.",
    "cmp.dimPrecip": "Rainfall",
    "cmp.dimPrecipD": "Rain chance and monthly precipitation totals for each city.",
    "cmp.dimSun": "Sunshine",
    "cmp.dimSunD": "Cloud cover and sunshine, so you can chase the clearer skies.",
    "cmp.dimHumidity": "Humidity",
    "cmp.dimHumidityD": "How muggy or dry each place feels, via humidity and dew point.",
    "cmp.dimBestTime": "Best time to visit",
    "cmp.dimBestTimeD": "The ideal travel months for each city, compared at a glance.",
    "cmp.dimMonthly": "Month by month",
    "cmp.dimMonthlyD": "A full-year climate comparison built from 10 years of data.",
    "cmp.popularTitle": "Popular comparisons",
    "cmp.catRivals": "City rivalries",
    "cmp.catHoliday": "Holiday destinations",
    "cmp.catCapitals": "Capitals & classics",
    "cmp.faqTitle": "FAQ",
    "cmp.faqQ1": "How do I compare the weather of two cities?",
    "cmp.faqA1": "Open any comparison below, or use “Compare my city” to start from your location, then swap in any second city. You'll see live conditions and a month-by-month climate breakdown side by side.",
    "cmp.faqQ2": "Which city has better weather?",
    "cmp.faqA2": "It depends on when you go. Each comparison scores both cities on today's conditions and shows the month-by-month climate, so you can pick the better fit for your travel dates.",
    "cmp.faqQ3": "Can I compare the best time to visit?",
    "cmp.faqA3": "Yes — every comparison highlights each city's warmest, driest and most comfortable months, so you can line up the ideal travel window for both.",
    "home": "Home",
  },
  de: {
    "beach.metaTitle": "Strandwetter — Wassertemperatur, Wellen & Surf-Vorhersage",
    "beach.metaDesc": "Live-Strandwetter für die schönsten Strände und Inseln weltweit: Wassertemperatur, Wellen, Wind, UV und ein Badekomfort-Score. Wähle dein Ziel.",
    "beach.h1": "Strandwetter-Vorhersagen",
    "beach.intro": "Live-Bedingungen für die beliebtesten Strände und Inseln der Welt — Wassertemperatur, Wellenhöhe, Wind, UV und ein täglicher Badekomfort-Score.",
    "beach.crumb": "Strände",
    "ski.metaTitle": "Skiwetter — Schneebericht, Schneehöhe & Pisten-Vorhersage",
    "ski.metaDesc": "Live-Skiwetter für die Top-Skigebiete der Welt: Schneehöhe, Neuschnee, Wind, Temperatur und Schneegrenze. Plane deinen Skiurlaub.",
    "ski.h1": "Skigebiets-Wetter & Schneeberichte",
    "ski.intro": "Live-Bergwetter für die besten Skigebiete der Welt — Schneehöhe, Neuschnee, Wind, Temperatur und Schneegrenze.",
    "ski.crumb": "Skigebiete",
    "bt.metaTitle": "Beste Reisezeit — Wetter Monat für Monat für Top-Reiseziele",
    "bt.metaDesc": "Wann ist die beste Reisezeit? Monat-für-Monat-Wetter und die idealen Reisemonate für die beliebtesten Städte, Inseln und Strände der Welt.",
    "bt.h1": "Beste Reisezeit — beliebte Reiseziele",
    "bt.intro": "Finde die beste Reisezeit für die beliebtesten Ziele der Welt — ein Monat-für-Monat-Klimaüberblick mit dem idealen Reisefenster für jedes Ziel.",
    "bt.crumb": "Beste Reisezeit",
    "cmp.metaTitle": "Wetter vergleichen — zwei Städte nebeneinander, Monat für Monat",
    "cmp.metaDesc": "Vergleiche das Wetter zweier Städte direkt nebeneinander: Temperatur, Regen, Sonne, Luftfeuchtigkeit und beste Reisezeit — live und Monat für Monat.",
    "cmp.h1": "Das Wetter zweier Städte vergleichen",
    "cmp.intro": "Stelle zwei beliebige Städte nebeneinander und sieh, welche das bessere Wetter hat — aktuelle Bedingungen plus ein Monat-für-Monat-Klimavergleich für Temperatur, Regen und Sonne.",
    "cmp.crumb": "Vergleich",
    "cmp.ctaTitle": "Deinen Standort vergleichen",
    "cmp.ctaText": "Starte von deinem Standort — vergleiche deine aktuelle Stadt mit einem beliebten Reiseziel.",
    "cmp.ctaBtn": "Meine Stadt vergleichen",
    "cmp.whatTitle": "Was du vergleichen kannst",
    "cmp.dimTemp": "Temperatur",
    "cmp.dimTempD": "Tag- und Nachttemperaturen und wie sie sich anfühlen, nebeneinander.",
    "cmp.dimPrecip": "Niederschlag",
    "cmp.dimPrecipD": "Regenwahrscheinlichkeit und monatliche Niederschlagssummen je Stadt.",
    "cmp.dimSun": "Sonnenschein",
    "cmp.dimSunD": "Bewölkung und Sonne — so findest du den klareren Himmel.",
    "cmp.dimHumidity": "Luftfeuchtigkeit",
    "cmp.dimHumidityD": "Wie schwül oder trocken sich jeder Ort anfühlt — über Feuchte und Taupunkt.",
    "cmp.dimBestTime": "Beste Reisezeit",
    "cmp.dimBestTimeD": "Die idealen Reisemonate beider Städte auf einen Blick verglichen.",
    "cmp.dimMonthly": "Monat für Monat",
    "cmp.dimMonthlyD": "Ein Ganzjahres-Klimavergleich aus 10 Jahren Daten.",
    "cmp.popularTitle": "Top-Vergleiche",
    "cmp.catRivals": "Städte-Duelle",
    "cmp.catHoliday": "Urlaubsziele",
    "cmp.catCapitals": "Hauptstädte & Klassiker",
    "cmp.faqTitle": "Häufige Fragen",
    "cmp.faqQ1": "Wie vergleiche ich das Wetter zweier Städte?",
    "cmp.faqA1": "Öffne unten einen Vergleich oder nutze „Meine Stadt vergleichen“, um von deinem Standort zu starten — und tausche dann die zweite Stadt beliebig aus. Du siehst Live-Bedingungen und einen Monat-für-Monat-Klimavergleich nebeneinander.",
    "cmp.faqQ2": "Welche Stadt hat das bessere Wetter?",
    "cmp.faqA2": "Das hängt vom Reisezeitraum ab. Jeder Vergleich bewertet beide Städte anhand der heutigen Bedingungen und zeigt das Monat-für-Monat-Klima — so findest du die bessere Wahl für deine Reisedaten.",
    "cmp.faqQ3": "Kann ich die beste Reisezeit vergleichen?",
    "cmp.faqA3": "Ja — jeder Vergleich hebt die wärmsten, trockensten und angenehmsten Monate beider Städte hervor, sodass du das ideale Reisefenster für beide abstimmen kannst.",
    "home": "Startseite",
  },
};

const T: Record<string, Record<string, string>> = { ...BASE, ...EXTRA_LOCALES };

export function hasHubLocale(lang: string): boolean {
  return Object.prototype.hasOwnProperty.call(T, lang);
}

/** Callable localized-string accessor for the vertical hubs. Unknown languages fall to EN. */
export function hubStrings(lang: string) {
  const M = T[hasHubLocale(lang) ? lang : "en"];
  const EN = T.en;
  return (key: string): string => M[key] ?? EN[key] ?? key;
}
