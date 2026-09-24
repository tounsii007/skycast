// Localized copy for the /best-time-to-visit vertical. EN is served on the un-prefixed
// route; SEO languages get localized /<lang>/best-time-to-visit routes. Mirrors the
// activity-i18n pattern: a flat {key → template} map per language with {placeholder}
// interpolation, wrapped in a typed accessor. Languages are added incrementally; any
// language without a table falls back to EN (hasBestTimeLocale gates hreflang/routes).

import { EXTRA_LOCALES } from "./best-time-locales";
import { maybeClampTitle, entityOf } from "./title-clamp";
import { frInterpolate } from "./fr-liaison";

export type BestTimeLang = string;

const BASE: Record<string, Record<string, string>> = {
  en: {
    metaTitle: "Best Time to Visit {name} — Month-by-Month Weather",
    metaDesc: "When is the best time to visit {name}? A month-by-month guide to temperature and rainfall, with the ideal months to travel based on 10 years of climate data.",
    crumbHome: "Home",
    crumb: "Best time to visit · {name}",
    h1: "Best Time to Visit {name}",
    summaryBest: "The best time to visit {name} is {months}, when average temperatures sit around {temp} °C with comfortable, drier conditions. Below: a live two-week outlook, a month-by-month breakdown and the seasonal picture — all from the last 10 years of climate data.",
    summaryNone: "A month-by-month temperature and rainfall guide for {name}, based on the last 10 years of climate data.",
    bestWindow: "Best window to go",
    comfort: "Comfort",
    comfortTip: "A 0–100 travel-comfort score for the recommended months, blending pleasant daytime temperatures with low rainfall. 75+ is ideal; it dips when a month is too hot, too cold or too wet.",
    avgAbout: "~{temp} °C average",
    driest: "{month} is driest",
    warmDaysYr: "{n} warm days/yr",
    nextTwoWeeks: "The next two weeks in {name}",
    liveForecast: "Live forecast",
    monthByMonth: "Month-by-month weather",
    monthByMonthSub: "Average temperature and rainfall for each month, rated for travel comfort. Based on the {baseline} climate normals.",
    monthTip: "Each month's average temperature and rainfall, rated for travel: Ideal (comfortable and dry), Pleasant, Mild, Cool, Hot, Cold or Rainy. Built from the last 10 years of climate data.",
    avgTemperature: "Average temperature",
    tempNote: "Green months are the most comfortable to visit.",
    avgRainfall: "Average rainfall",
    rainNote: "Monthly precipitation total, in millimetres.",
    // The rainfall row's bands. Measured against THIS place's own wettest month, not an absolute
    // mm scale: 80 mm is a downpour in Seville and a dry spell in Cherrapunji, and a scale that
    // called both the same would be describing the latitude rather than the month.
    "rainBand.dry": "Dry",
    "rainBand.light": "Light",
    "rainBand.wet": "Wet",
    "rainBand.wettest": "Wettest",
    driestMonth: "Driest",
    wettestMonth: "Wettest",
    seasonBySeason: "Season by season",
    climateDetail: "The climate in detail",
    hottestDay: "Hottest day (10 yr)",
    coldestDay: "Coldest day (10 yr)",
    warmDaysYear: "Warm days / year",
    wettestDay: "Wettest day (10 yr)",
    warmingTrend: "{name} has warmed about {slope} °C per decade since {year} ({total} °C over the record).",
    warmestCoolest: "Warmest month {warm} · coolest {cool}.",
    nearbyHeading: "Best time to visit cities in {country}",
    worldHeading: "Popular destinations worldwide",
    worldNote: "Big cities, holiday islands and beach towns loved by travellers — a fresh pick every visit.",
    fullClimate: "Full climate & averages",
    liveWeather: "Live weather in {name}",
    sourceNote: "Travel-timing guidance from 10 years of climate normals + a live 16-day forecast · Data: Open-Meteo / ECMWF ERA5.",
    unavailableTitle: "Best Time to Visit {name}",
    unavailableBody: "The travel-timing guide for {name} is being prepared — meanwhile, explore the live weather.",
    unavailableLink: "Climate & averages",
    // month rating tags
    "tag.Ideal": "Ideal", "tag.Pleasant": "Pleasant", "tag.Mild": "Mild", "tag.Hot": "Hot", "tag.Cold": "Cold", "tag.Rainy": "Rainy", "tag.Cool": "Cool",
    // season bands
    "band.ideal": "Ideal", "band.good": "Good", "band.fair": "Fair", "band.avoid": "Off-season",
    // seasons
    "season.Winter": "Winter", "season.Spring": "Spring", "season.Summer": "Summer", "season.Autumn": "Autumn",
    avg: "avg",
    // FAQ
    faqQ1: "When is the best time to visit {name}?",
    faqA1: "The best time to visit {name} is {months}, when average temperatures sit near {temp} °C and conditions are at their driest and most comfortable. That window comes from ten years of climate data rather than one season, so it describes what to expect rather than what any single year did. The month-by-month table below shows the full picture.",
    faqA1none: "There is no single stand-out window for {name} — its months sit close enough together that the choice comes down to what you want from the trip rather than to the climate. The month-by-month table below gives average temperature and rainfall for all twelve, which is the better way to read a destination like this.",
    faqQ2: "What is the weather like in {name} year-round?",
    faqA2: "Average monthly temperatures in {name} range from {min} °C in {coolMonth} to {max} °C in {warmMonth}. On average {name} sees about {summer} warm days (≥25 °C) and {hot} hot days (≥30 °C) a year.",
    faqQ3: "Which month has the least rain in {name}?",
    faqA3: "{month} is typically the driest month in {name}, averaging about {mm} mm of rainfall.",
    faqA3none: "Rainfall in {name} is spread fairly evenly across the year.",
  },
  de: {
    metaTitle: "Beste Reisezeit für {name} – Wetter Monat für Monat",
    metaDesc: "Wann ist die beste Reisezeit für {name}? Ein Monat-für-Monat-Leitfaden zu Temperatur und Niederschlag mit den idealen Reisemonaten, basierend auf 10 Jahren Klimadaten.",
    crumbHome: "Startseite",
    crumb: "Beste Reisezeit · {name}",
    h1: "Beste Reisezeit für {name}",
    summaryBest: "Die beste Reisezeit für {name} ist {months}, wenn die Durchschnittstemperaturen bei etwa {temp} °C liegen und es angenehm und trockener ist. Weiter unten: ein Live-Ausblick auf zwei Wochen, eine Monat-für-Monat-Übersicht und das saisonale Bild – alles aus den Klimadaten der letzten 10 Jahre.",
    summaryNone: "Ein Monat-für-Monat-Leitfaden zu Temperatur und Niederschlag für {name}, basierend auf den Klimadaten der letzten 10 Jahre.",
    bestWindow: "Beste Reisezeit",
    comfort: "Komfort",
    comfortTip: "Ein Reisekomfort-Wert von 0–100 für die empfohlenen Monate, der angenehme Tagestemperaturen mit geringem Niederschlag verbindet. 75+ ist ideal; er sinkt, wenn ein Monat zu heiß, zu kalt oder zu nass ist.",
    avgAbout: "~{temp} °C im Schnitt",
    driest: "{month} am trockensten",
    warmDaysYr: "{n} warme Tage/Jahr",
    nextTwoWeeks: "Die nächsten zwei Wochen in {name}",
    liveForecast: "Live-Vorhersage",
    monthByMonth: "Wetter Monat für Monat",
    monthByMonthSub: "Durchschnittliche Temperatur und Niederschlag pro Monat, bewertet nach Reisekomfort. Basierend auf den Klimanormalen {baseline}.",
    monthTip: "Durchschnittstemperatur und Niederschlag jedes Monats, bewertet fürs Reisen: Ideal (angenehm & trocken), Angenehm, Mild, Heiß, Kalt oder Regnerisch. Aus den Klimadaten der letzten 10 Jahre.",
    avgTemperature: "Durchschnittstemperatur",
    tempNote: "Grüne Monate sind am angenehmsten für einen Besuch.",
    avgRainfall: "Durchschnittlicher Niederschlag",
    rainNote: "Monatliche Niederschlagssumme in Millimetern.",
    "rainBand.dry": "Trocken",
    "rainBand.light": "Wenig",
    "rainBand.wet": "Nass",
    "rainBand.wettest": "Am nassesten",
    driestMonth: "Trockenster Monat",
    wettestMonth: "Nassester Monat",
    seasonBySeason: "Jahreszeit für Jahreszeit",
    climateDetail: "Das Klima im Detail",
    hottestDay: "Heißester Tag (10 J.)",
    coldestDay: "Kältester Tag (10 J.)",
    warmDaysYear: "Warme Tage / Jahr",
    wettestDay: "Regenreichster Tag (10 J.)",
    warmingTrend: "{name} hat sich seit {year} um etwa {slope} °C pro Jahrzehnt erwärmt ({total} °C über den gesamten Zeitraum).",
    warmestCoolest: "Wärmster Monat {warm} · kältester {cool}.",
    nearbyHeading: "Beste Reisezeit für Städte in {country}",
    worldHeading: "Beliebte Reiseziele weltweit",
    worldNote: "Große Städte, Urlaubsinseln und Strandorte, die Reisende lieben – bei jedem Besuch eine neue Auswahl.",
    fullClimate: "Vollständiges Klima & Durchschnittswerte",
    liveWeather: "Live-Wetter in {name}",
    sourceNote: "Reisezeit-Empfehlung aus 10 Jahren Klimanormalen + einer Live-16-Tage-Vorhersage · Daten: Open-Meteo / ECMWF ERA5.",
    unavailableTitle: "Beste Reisezeit für {name}",
    unavailableBody: "Der Reisezeit-Leitfaden für {name} wird gerade vorbereitet – erkunde in der Zwischenzeit das Live-Wetter.",
    unavailableLink: "Klima & Durchschnittswerte",
    "tag.Ideal": "Ideal", "tag.Pleasant": "Angenehm", "tag.Mild": "Mild", "tag.Hot": "Heiß", "tag.Cold": "Kalt", "tag.Rainy": "Regnerisch", "tag.Cool": "Kühl",
    "band.ideal": "Ideal", "band.good": "Gut", "band.fair": "Mäßig", "band.avoid": "Nebensaison",
    "season.Winter": "Winter", "season.Spring": "Frühling", "season.Summer": "Sommer", "season.Autumn": "Herbst",
    avg: "Schnitt",
    faqQ1: "Wann ist die beste Reisezeit für {name}?",
    faqA1: "Die beste Reisezeit für {name} sind {months}, wenn die Durchschnittstemperaturen bei rund {temp} °C liegen und es am trockensten und angenehmsten ist. Dieses Fenster stammt aus zehn Jahren Klimadaten und nicht aus einer einzelnen Saison – es beschreibt also, was zu erwarten ist, nicht was ein bestimmtes Jahr gebracht hat. Die Monatstabelle unten zeigt das vollständige Bild.",
    faqA1none: "Für {name} gibt es kein einzelnes herausragendes Zeitfenster – die Monate liegen so nah beieinander, dass die Wahl eher von den eigenen Reisewünschen abhängt als vom Klima. Die Monatstabelle unten nennt Durchschnittstemperatur und Niederschlag für alle zwölf Monate, und das ist bei einem solchen Ziel der bessere Zugang.",
    faqQ2: "Wie ist das Wetter in {name} das ganze Jahr über?",
    faqA2: "Die durchschnittlichen Monatstemperaturen in {name} reichen von {min} °C im {coolMonth} bis {max} °C im {warmMonth}. Im Schnitt hat {name} etwa {summer} warme Tage (≥25 °C) und {hot} heiße Tage (≥30 °C) pro Jahr.",
    faqQ3: "In welchem Monat regnet es in {name} am wenigsten?",
    faqA3: "Der {month} ist in {name} normalerweise der trockenste Monat mit durchschnittlich etwa {mm} mm Niederschlag.",
    faqA3none: "Der Niederschlag in {name} verteilt sich recht gleichmäßig über das Jahr.",
  },
};

// EN + DE are the hand-authored source; the remaining SEO languages are merged in from the
// generated locales module (empty until translations land).
const T: Record<string, Record<string, string>> = { ...BASE, ...EXTRA_LOCALES };

export function hasBestTimeLocale(lang: string): boolean {
  return Object.prototype.hasOwnProperty.call(T, lang);
}

const sub = (t: string, v: Record<string, string | number>) => (t ?? "").replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

/** Callable localized-string accessor for the best-time page. `t("key")` returns the raw
 *  string; `t("key", {name})` interpolates {placeholders}. Unknown languages fall to EN. */
export function bestTimeStrings(lang: string) {
  const M = T[hasBestTimeLocale(lang) ? lang : "en"];
  const EN = T.en;
  return (key: string, vars?: Record<string, string | number>): string => {
    const tpl = M[key] ?? EN[key] ?? key;
    const filled = !vars ? tpl : lang === "fr" ? frInterpolate(tpl, vars, false) : sub(tpl, vars);
    return maybeClampTitle(key, filled, entityOf(vars));
  };
}
