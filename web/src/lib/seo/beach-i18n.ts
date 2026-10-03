// Localized copy for the /beach vertical. EN on the un-prefixed route; SEO languages get
// /<lang>/beach routes. Same pattern as best-time-i18n: flat {key → template} maps with
// {placeholder} interpolation. EN + DE are the hand-authored source; the rest merge in from
// beach-locales.ts (generated). Any language present is treated as fully localized.
import { EXTRA_LOCALES } from "./beach-locales";
import { maybeClampTitle, entityOf } from "./title-clamp";
import { frInterpolate } from "./fr-liaison";

export type BeachLang = string;

const BASE: Record<string, Record<string, string>> = {
  en: {
    metaTitle: "{name} Beach Weather — Water Temperature, UV & Waves",
    metaDesc: "Live beach weather for {name}, {country}: sea temperature, air temperature, UV index, wave height and conditions for a day at the beach.",
    blurbLead: "{name} ({country}) is a popular beach destination — {blurb}.",
    season: "The most reliable beach months at {name} run from {from} to {to}.",
    seasonYear: "{name} works as a beach destination year-round.",
    crumbHome: "Home",
    crumb: "Beach · {name}",
    h1: "{name} Beach Weather",
    unavailableBody: "Live data is temporarily unavailable. Please refresh in a moment.",
    heroSea: "{water} °C sea",
    summary: "Beach weather for {name}, {country}: air {air} °C (feels {feels} °C), UV {uv} ({uvlabel}). Beach score {score}/100 — {cond}.",
    seaTemperature: "Sea temperature",
    // Sea-temperature comfort bands (lib/seo/sea-comfort). The page folded the water into its
    // 0–100 score and printed the number, but never said what the number means for swimming.
    "sea.cold": "Cold — wetsuit water",
    "sea.bracing": "Bracing — a short dip",
    "sea.pleasant": "Pleasant for swimming",
    "sea.warm": "Warm",
    feelsLike: "Feels like",
    uvIndex: "UV index",
    waves: "Waves",
    wind: "Wind",
    humidity: "Humidity",
    sunrise: "Sunrise",
    sunset: "Sunset",
    tipSea: "Sea-surface temperature — around 24–28 °C is comfortable for a long swim; below ~20 °C feels cold without a wetsuit.",
    tipFeels: "Apparent temperature — how warm the air actually feels once humidity, wind and sun are factored in.",
    tipUv: "Today's peak UV. 3–5 moderate, 6–7 high, 8–10 very high, 11+ extreme — sunburn risk rises steeply, so cover up around midday.",
    tipWaves: "Significant wave height and the period between crests. Under ~0.5 m is calm for swimming; longer periods mean cleaner, more powerful swell for surfing.",
    tipWind: "Current wind speed and the direction it blows from. An offshore breeze flattens the sea; a strong onshore wind whips up chop and spray.",
    noMarineNote: "Sea-temperature and wave data cover coastal points; some spots have no marine grid — the score then uses air warmth as a proxy.",
    tideTitle: "Sea temperature & tides — next 24 h",
    hourly: "hourly",
    tideTip: "The tide is the sea level rising and falling as the moon pulls the ocean. Green dots are high water (deepest), amber dots low water — handy for swimming, snorkelling and rock pools.",
    tideNoteHigh: "Green dots mark high water, amber dots low water.",
    tideNoteNone: "No tidal model at this coast — sea-temperature curve only.",
    sunTitle: "Sun & best beach hours",
    daylightLen: "{h}h {m}m of daylight",
    spfNote: "UV is {uvlabel} around midday — use SPF 30+, a hat and shade between roughly 11:00 and 15:00.",
    outlookTitle: "5-day beach outlook",
    outlookNote: "Daily beach score blends afternoon warmth with the chance of rain.",
    scoreTitle: "How today scores {score}/100",
    bdAir: "Air warmth",
    bdWater: "Water warmth",
    bdWaterEst: "Water (est.)",
    bdSun: "Sunshine",
    bdWaves: "Calm seas",
    suggestionsHeading: "More beaches nearby",
    chartTide: "Tide",
    chartRange: "range {x} m",
    chartHigh: "High",
    chartLow: "Low",
    faqQ1: "What is the sea temperature at {name}?",
    faqA1: "The sea at {name} is currently {water} °C, with the air at {air} °C. Water from about 24 °C up feels comfortable for a long swim; below roughly 18 °C most people last only a few minutes without a wetsuit. The hourly sea-temperature curve above shows how much it moves through the day.",
    faqA1none: "Sea-temperature data is not available for {name} right now, so the swim-comfort score leans on the air temperature of {air} °C and the wave height instead. The hourly curve above fills in as soon as the marine model reports again for this stretch of coast.",
    faqQ2: "Is it a good beach day at {name}?",
    faqQ3: "What is the UV index at {name} today?",
    faqA3: "The UV index at {name} peaks at about {uv} today, which counts as {uvlabel}. UV is at its strongest for the two hours either side of solar noon, and it reflects off water and pale sand, so exposure at the shore runs higher than the same index reads inland.",
    faqQ4: "When is the best time to go to the beach at {name}?",
    faqA4: "The most comfortable hours at {name} are usually mid-morning and late afternoon, either side of the midday UV peak. Check the sea temperature and today's UV above to pick your window.",
    faqA2: "{name} scores {score} out of 100 for a beach day today: {cond}, with the air at {air} °C. The score weighs air and sea temperature most heavily, then sunshine and wave height — the four things that decide whether a day at the shore is worth the trip. The five-day outlook above shows whether tomorrow is the better bet.",
    faqQ5: "How big are the waves at {name}?",
    faqA5: "Waves at {name} are running about {wave} m. Up to roughly half a metre is easy swimming; around one metre is choppy but manageable for a confident swimmer; beyond that the water is better watched than entered, and any current runs stronger. Wave height is one of the four parts of the beach-comfort score above.",
    spfAdvice: "Sun protection is recommended around midday.",
    "verdict.excellent": "Excellent",
    "verdict.great": "Great",
    "verdict.good": "Good",
    "verdict.fair": "Fair",
    "verdict.poor": "Poor",
    "todayLabel": "Today",
    "limiting": "Holding today back: {part}.",
    "scoreName": "Beach score",
    "outlookTodayNote": "The first column is today and carries the live score from the top of the page.",
    "tideRising": "Rising",
    "tideFalling": "Falling",
  },
  de: {
    metaTitle: "Strandwetter {name} – Wassertemperatur, UV & Wellen",
    metaDesc: "Live-Strandwetter für {name}, {country}: Wassertemperatur, Lufttemperatur, UV-Index, Wellenhöhe und Bedingungen für einen Tag am Strand.",
    blurbLead: "{name} ({country}) ist ein beliebtes Strandziel – {blurb}.",
    season: "Die verlässlichsten Strandmonate an {name} liegen zwischen {from} und {to}.",
    seasonYear: "{name} eignet sich das ganze Jahr über als Strandziel.",
    crumbHome: "Startseite",
    crumb: "Strand · {name}",
    h1: "Strandwetter {name}",
    unavailableBody: "Live-Daten sind vorübergehend nicht verfügbar. Bitte in einem Moment neu laden.",
    heroSea: "{water} °C Wasser",
    summary: "Strandwetter für {name}, {country}: Luft {air} °C (gefühlt {feels} °C), UV {uv} ({uvlabel}). Strand-Score {score}/100 – {cond}.",
    seaTemperature: "Wassertemperatur",
    "sea.cold": "Kalt – Neoprenwasser",
    "sea.bracing": "Frisch – für ein kurzes Bad",
    "sea.pleasant": "Angenehm zum Schwimmen",
    "sea.warm": "Warm",
    feelsLike: "Gefühlt",
    uvIndex: "UV-Index",
    waves: "Wellen",
    wind: "Wind",
    humidity: "Luftfeuchte",
    sunrise: "Sonnenaufgang",
    sunset: "Sonnenuntergang",
    tipSea: "Wasseroberflächentemperatur – etwa 24–28 °C sind angenehm für langes Schwimmen; unter ~20 °C fühlt es sich ohne Neoprenanzug kalt an.",
    tipFeels: "Gefühlte Temperatur – wie warm sich die Luft mit Luftfeuchte, Wind und Sonne tatsächlich anfühlt.",
    tipUv: "Höchster UV-Wert des Tages. 3–5 mäßig, 6–7 hoch, 8–10 sehr hoch, 11+ extrem – das Sonnenbrandrisiko steigt stark, also mittags bedecken.",
    tipWaves: "Signifikante Wellenhöhe und die Periode zwischen den Wellenkämmen. Unter ~0,5 m ist ruhig zum Schwimmen; längere Perioden bedeuten sauberere, kraftvollere Wellen zum Surfen.",
    tipWind: "Aktuelle Windgeschwindigkeit und -richtung (woher der Wind weht). Ablandiger Wind glättet das Meer; starker auflandiger Wind erzeugt Kabbelwellen und Gischt.",
    noMarineNote: "Wassertemperatur- und Wellendaten decken Küstenpunkte ab; manche Orte haben kein Meeresgitter – der Score nutzt dann die Lufttemperatur als Näherung.",
    tideTitle: "Wassertemperatur & Gezeiten – nächste 24 h",
    hourly: "stündlich",
    tideTip: "Die Gezeiten sind das Steigen und Fallen des Meeresspiegels durch die Anziehungskraft des Mondes. Grüne Punkte sind Hochwasser (größte Wassertiefe), gelbe Niedrigwasser – praktisch zum Schwimmen, Schnorcheln und für Gezeitentümpel.",
    tideNoteHigh: "Grüne Punkte markieren Hochwasser, gelbe Niedrigwasser.",
    tideNoteNone: "Kein Gezeitenmodell an dieser Küste – nur Wassertemperatur-Kurve.",
    sunTitle: "Sonne & beste Strandzeiten",
    daylightLen: "{h} Std. {m} Min. Tageslicht",
    spfNote: "Der UV-Wert ist um die Mittagszeit {uvlabel} – nutze LSF 30+, einen Hut und Schatten zwischen etwa 11:00 und 15:00 Uhr.",
    outlookTitle: "5-Tage-Strand-Ausblick",
    outlookNote: "Der tägliche Strand-Score verbindet die Nachmittagswärme mit der Regenwahrscheinlichkeit.",
    scoreTitle: "Wie der heutige Score {score}/100 zustande kommt",
    bdAir: "Luftwärme",
    bdWater: "Wasserwärme",
    bdWaterEst: "Wasser (geschätzt)",
    bdSun: "Sonnenschein",
    bdWaves: "Ruhige See",
    suggestionsHeading: "Weitere Strände in der Nähe",
    chartTide: "Gezeiten",
    chartRange: "Spanne {x} m",
    chartHigh: "Hoch",
    chartLow: "Niedrig",
    faqQ1: "Wie warm ist das Wasser an {name}?",
    faqA1: "Das Wasser an {name} hat aktuell {water} °C, die Luft {air} °C. Ab etwa 24 °C fühlt sich das Meer für längeres Schwimmen angenehm an; unter rund 18 °C halten die meisten ohne Neoprenanzug nur wenige Minuten durch. Die Stundenkurve oben zeigt, wie stark die Wassertemperatur im Tagesverlauf schwankt.",
    faqA1none: "Für {name} liegen derzeit keine Wassertemperatur-Daten vor; der Badekomfort-Wert stützt sich deshalb auf die Lufttemperatur von {air} °C und die Wellenhöhe. Die Stundenkurve oben füllt sich wieder, sobald das Meeresmodell für diesen Küstenabschnitt neue Werte liefert.",
    faqQ2: "Ist heute ein guter Strandtag an {name}?",
    faqQ3: "Wie hoch ist der UV-Index an {name} heute?",
    faqA3: "Der UV-Index an {name} erreicht heute etwa {uv} und gilt damit als {uvlabel}. Am stärksten ist die UV-Strahlung in den zwei Stunden um den Sonnenhöchststand; zusätzlich wird sie von Wasser und hellem Sand reflektiert, sodass die Belastung am Strand höher ausfällt, als derselbe Indexwert im Landesinneren vermuten lässt.",
    faqQ4: "Wann ist die beste Zeit für den Strand an {name}?",
    faqA4: "Die angenehmsten Stunden an {name} sind meist der späte Vormittag und der späte Nachmittag, jeweils rund um das UV-Mittagsmaximum. Prüfe oben die Wassertemperatur und den heutigen UV-Wert, um dein Zeitfenster zu wählen.",
    faqA2: "{name} erreicht heute {score} von 100 für einen Strandtag, bei {air} °C Luft und {cond}. Der Wert gewichtet Luft- und Wassertemperatur am stärksten, danach Sonne und Wellenhöhe – die vier Dinge, die darüber entscheiden, ob sich der Weg ans Meer lohnt. Der Fünf-Tage-Ausblick oben zeigt, ob morgen die bessere Wahl ist.",
    faqQ5: "Wie hoch sind die Wellen an {name}?",
    faqA5: "Die Wellen an {name} laufen aktuell mit etwa {wave} m. Bis rund einen halben Meter schwimmt es sich bequem; um einen Meter wird es kabbelig, für geübte Schwimmer aber machbar; darüber schaut man dem Wasser besser zu, und die Strömung nimmt deutlich zu. Die Wellenhöhe ist einer der vier Bestandteile des Badekomfort-Werts oben.",
    spfAdvice: "Um die Mittagszeit wird Sonnenschutz empfohlen.",
    "verdict.excellent": "Ausgezeichnet",
    "verdict.great": "Sehr gut",
    "verdict.good": "Gut",
    "verdict.fair": "Mäßig",
    "verdict.poor": "Schlecht",
    "todayLabel": "Heute",
    "limiting": "Was heute bremst: {part}.",
    "scoreName": "Strand-Score",
    "outlookTodayNote": "Die erste Spalte ist heute und trägt den Live-Wert vom Seitenkopf.",
    "tideRising": "Steigend",
    "tideFalling": "Fallend",
  },
};

const T: Record<string, Record<string, string>> = { ...BASE, ...EXTRA_LOCALES };

/**
 * Der englische Schluesselsatz — alles, was die Strandansicht anfordern kann.
 *
 * Exportiert fuer den Deckungs-Waechter (beach-locales.coverage.test.ts). Der muss gegen die
 * QUELLE pruefen und nicht gegen die Vereinigung der Uebersetzungen: ein Schluessel, den en
 * fuehrt und KEINE andere Sprache, faellt sonst durch jede Pruefung, die sich ihre Erwartung
 * aus den Uebersetzungen selbst zusammensucht.
 */
export const BEACH_KEYS_EN: readonly string[] = Object.keys(BASE.en);

export function hasBeachLocale(lang: string): boolean {
  return Object.prototype.hasOwnProperty.call(T, lang);
}

const sub = (t: string, v: Record<string, string | number>) => (t ?? "").replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

export function beachStrings(lang: string) {
  const M = T[hasBeachLocale(lang) ? lang : "en"];
  const EN = T.en;
  return (key: string, vars?: Record<string, string | number>): string => {
    const tpl = M[key] ?? EN[key] ?? key;
    const filled = !vars ? tpl : lang === "fr" ? frInterpolate(tpl, vars, false) : sub(tpl, vars);
    return maybeClampTitle(key, filled, entityOf(vars));
  };
}
