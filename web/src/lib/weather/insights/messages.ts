// Localized copy for the weather-insight engine. Templates use {placeholders} filled from
// WeatherInsight.values (numbers already rounded, Western digits). en + de are native here;
// other languages fall back to English until fanned out (same bootstrap pattern as
// variant-locales / view-seo). Keep keys in sync with engine.ts messageKeys.

export interface InsightCopy {
  title: string;
  body: string;
}

type Bundle = Record<string, InsightCopy>;

const EN: Bundle = {
  "insight.section": {
    title: "What stands out in today's weather",
    body: "Data-driven highlights for this location, from the current forecast run.",
  },
  "insight.feelsWarmer": {
    title: "Feels warmer than it is",
    body: "High humidity makes it feel about {delta} °C warmer — around {feels} °C rather than the measured {temp} °C.",
  },
  "insight.feelsColder": {
    title: "Feels colder than it is",
    body: "Wind chill makes it feel about {delta} °C colder — around {feels} °C rather than the measured {temp} °C.",
  },
  "insight.driestWindow": {
    title: "Driest window today",
    body: "The driest stretch for being outdoors is roughly {start}–{end}, with a low chance of rain.",
  },
  "insight.dryAllDay": {
    title: "Dry through the day",
    body: "No meaningful rain is expected during daylight hours — good for outdoor plans.",
  },
  "insight.windPeak": {
    title: "Windiest around {time}",
    body: "The strongest gusts are expected near {time} and may reach about {gust} km/h.",
  },
  "insight.warmNight": {
    title: "Unusually warm night",
    body: "The temperature stays around {min} °C overnight — a notably warm, muggy night for sleeping.",
  },
  "insight.coldNight": {
    title: "Hard frost overnight",
    body: "The temperature drops to about {min} °C overnight — a hard frost is likely.",
  },
  "insight.rainOnset": {
    title: "Rain arrives around {time}",
    body: "It stays dry for now; rain becomes likely from about {time} ({prob}% chance). Around {total} mm is expected over the next 24 h.",
  },
  "insight.rainBreak": {
    title: "Clears up around {time}",
    body: "The rain should ease off from about {time}. Around {total} mm is still expected over the next 24 h.",
  },
  "insight.consensus.high": {
    title: "Confident forecast",
    body: "The forecast models agree closely on temperature (within {spread} °C), so today's forecast is relatively reliable.",
  },
  "insight.consensus.medium": {
    title: "Moderately confident",
    body: "The models differ by about {spread} °C on temperature — a moderate level of forecast uncertainty.",
  },
  "insight.consensus.low": {
    title: "Uncertain forecast",
    body: "The models disagree by about {spread} °C on temperature, so today's forecast is less certain than usual.",
  },
  "insight.vsYesterdayWarmer": {
    title: "Warmer than yesterday",
    body: "Today should be about {delta} °C warmer than yesterday.",
  },
  "insight.vsYesterdayCooler": {
    title: "Cooler than yesterday",
    body: "Today should be about {delta} °C cooler than yesterday.",
  },
  "insight.tempAnomalyAbove": {
    title: "Warmer than the seasonal normal",
    body: "The forecast high of {temp} °C is about {delta} °C above the climatological average for {period}.",
  },
  "insight.tempAnomalyBelow": {
    title: "Cooler than the seasonal normal",
    body: "The forecast high of {temp} °C is about {delta} °C below the climatological average for {period}.",
  },
  "insight.percentileWarm": {
    title: "Among the warmest for the season",
    body: "The expected high ranks in the warmest {top}% of comparable {period} days {since}.",
  },
  "insight.percentileCold": {
    title: "Among the coolest for the season",
    body: "The expected high ranks in the coolest {bottom}% of comparable {period} days {since}.",
  },
};

const DE: Bundle = {
  "insight.section": {
    title: "Was heute beim Wetter auffällt",
    body: "Datenbasierte Auffälligkeiten für diesen Ort aus dem aktuellen Prognoselauf.",
  },
  "insight.feelsWarmer": {
    title: "Fühlt sich wärmer an",
    body: "Durch die hohe Luftfeuchtigkeit fühlt es sich rund {delta} °C wärmer an — etwa {feels} °C statt der gemessenen {temp} °C.",
  },
  "insight.feelsColder": {
    title: "Fühlt sich kälter an",
    body: "Der Wind lässt es rund {delta} °C kälter wirken — etwa {feels} °C statt der gemessenen {temp} °C.",
  },
  "insight.driestWindow": {
    title: "Trockenstes Zeitfenster heute",
    body: "Das trockenste Fenster für draußen liegt etwa zwischen {start} und {end} Uhr, mit geringer Regenwahrscheinlichkeit.",
  },
  "insight.dryAllDay": {
    title: "Tagsüber durchweg trocken",
    body: "Tagsüber ist kein nennenswerter Regen zu erwarten — gut für Aktivitäten im Freien.",
  },
  "insight.windPeak": {
    title: "Am windigsten gegen {time} Uhr",
    body: "Die stärksten Böen werden gegen {time} Uhr erwartet und können etwa {gust} km/h erreichen.",
  },
  "insight.warmNight": {
    title: "Ungewöhnlich warme Nacht",
    body: "Die Temperatur bleibt nachts bei etwa {min} °C — eine auffällig warme, schwüle Nacht.",
  },
  "insight.coldNight": {
    title: "Strenger Frost in der Nacht",
    body: "Die Temperatur fällt nachts auf etwa {min} °C — strenger Frost ist wahrscheinlich.",
  },
  "insight.rainOnset": {
    title: "Regen ab etwa {time} Uhr",
    body: "Vorerst bleibt es trocken; ab etwa {time} Uhr wird Regen wahrscheinlich ({prob}%). In den nächsten 24 Stunden werden rund {total} mm erwartet.",
  },
  "insight.rainBreak": {
    title: "Auflockerung gegen {time} Uhr",
    body: "Der Regen sollte ab etwa {time} Uhr nachlassen. In den nächsten 24 Stunden werden noch rund {total} mm erwartet.",
  },
  "insight.consensus.high": {
    title: "Verlässliche Prognose",
    body: "Die Wettermodelle stimmen bei der Temperatur eng überein (innerhalb {spread} °C) — die heutige Vorhersage ist relativ verlässlich.",
  },
  "insight.consensus.medium": {
    title: "Mäßig sichere Prognose",
    body: "Die Modelle unterscheiden sich bei der Temperatur um etwa {spread} °C — eine mittlere Prognoseunsicherheit.",
  },
  "insight.consensus.low": {
    title: "Unsichere Prognose",
    body: "Die Modelle weichen bei der Temperatur um etwa {spread} °C voneinander ab — die heutige Vorhersage ist unsicherer als sonst.",
  },
  "insight.vsYesterdayWarmer": {
    title: "Wärmer als gestern",
    body: "Heute wird es voraussichtlich rund {delta} °C wärmer als gestern.",
  },
  "insight.vsYesterdayCooler": {
    title: "Kühler als gestern",
    body: "Heute wird es voraussichtlich rund {delta} °C kühler als gestern.",
  },
  "insight.tempAnomalyAbove": {
    title: "Wärmer als das jahreszeitliche Mittel",
    body: "Die vorhergesagte Höchsttemperatur von {temp} °C liegt etwa {delta} °C über dem klimatologischen Mittel für {period}.",
  },
  "insight.tempAnomalyBelow": {
    title: "Kühler als das jahreszeitliche Mittel",
    body: "Die vorhergesagte Höchsttemperatur von {temp} °C liegt etwa {delta} °C unter dem klimatologischen Mittel für {period}.",
  },
  "insight.percentileWarm": {
    title: "Zu den wärmsten der Saison",
    body: "Die erwartete Höchsttemperatur gehört zu den wärmsten {top}% vergleichbarer {period}-Tage {since}.",
  },
  "insight.percentileCold": {
    title: "Zu den kühlsten der Saison",
    body: "Die erwartete Höchsttemperatur gehört zu den kühlsten {bottom}% vergleichbarer {period}-Tage {since}.",
  },
};

const BUNDLES: Record<string, Bundle> = { en: EN, de: DE };

const sub = (t: string, v: Record<string, string | number>) =>
  t.replace(/\{(\w+)\}/g, (_, k) => (v[k] != null ? String(v[k]) : "")).replace(/\s+/g, " ").trim();

/** Resolve a messageKey + values into localized { title, body }. Falls back to English for
 *  any language without native copy, and returns null for an unknown key (never throws). */
export function insightCopy(
  lang: string,
  messageKey: string,
  values: Record<string, string | number>,
): InsightCopy | null {
  const bundle = BUNDLES[lang] ?? EN;
  const entry = bundle[messageKey] ?? EN[messageKey];
  if (!entry) return null;
  return { title: sub(entry.title, values), body: sub(entry.body, values) };
}

/** Languages with native insight copy (others fall back to English). */
export const INSIGHT_NATIVE_LANGS = Object.keys(BUNDLES);
