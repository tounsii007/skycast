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
