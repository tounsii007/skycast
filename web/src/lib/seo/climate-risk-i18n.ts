// All localizable strings for the /climate-risk view — chrome, indicator labels, trend
// phrases, prose templates and the FAQ. Kept free of server-only imports so the SSR page and
// any client component share one source. English is canonical; each other language is a full
// native translation added in batches. `{placeholders}` are filled by fillCr() at render time.
//
// A language counts as TRANSLATED (→ self-canonical + reciprocal hreflang on its /<lang> route)
// only when it has its own entry here; missing languages fall back to English via crt().
import type { MetricKey, TrendClass } from "@/lib/climate-projection";
import { CR_L10N } from "@/lib/seo/climate-risk-i18n-locales";
import { frInterpolate } from "./fr-liaison";

export interface CrStrings {
  crumb: string;
  /** Hub (index) page */
  hubTitle: string;
  hubLead: string;
  hubCities: string;
  hubMetaTitle: string;
  hubMetaDesc: string;
  h1: string; // {city} {country}
  metaTitle: string; // {city}
  metaDesc: string; // {city}{country}
  /** Lead sentence. {warming}{city}{country}{b1}{b2}{f1}{f2}{model} */
  summaryLead: string;
  /** Appended when there are notable movers. {movers} */
  summaryShifts: string;
  /** Dynamic assessment block — a data-driven synthesis of the sharpest shifts. */
  assessTitle: string; // {city}
  assessBody: string; // {city}{hazards}{easing}
  assessEasing: string; // {easing} — clause inserted into assessBody's {easing}, else ""
  /** Hero */
  heroEyebrow: string; // {year}
  heroSub: string; // {b1}{b2}{f1}{f2}
  consensusInline: string; // {n}
  stripesCaption: string;
  stripesAria: string; // {city}{y1}{y2}
  hazardsChip: string; // used as "{n} {hazardsChip}"
  easingChip: string; // used as "{n} {easingChip}"
  /** Group section titles */
  groupHeat: string;
  groupWater: string;
  groupFrost: string;
  /** Indicator labels + sub-captions */
  metrics: Record<MetricKey, { label: string; sub: string }>;
  /** Trend phrasing: phrase = of the bar ("strongly rising"), word = for prose ("strongly increasing") */
  trend: Record<TrendClass, { phrase: string; word: string }>;
  /** Risk-sense badge labels */
  senseAdverse: string;
  senseBenign: string;
  senseNeutral: string;
  fromLabel: string; // {v}
  /**
   * NICHT MEHR GERENDERT (27.09.2026). Der Satz "{n} of {m} models agree" wird bei n = 1
   * in jeder Sprache mit Numerus-Kongruenz falsch, und n = 1 ist erreichbar. Die Kachel
   * zeigt stattdessen die Etikettform aus forecast-confidence-copy (`agreement`), die
   * keinen Numerus kennt — siehe ClimateRiskProfile.MetricCard.
   * Die Werte bleiben stehen: sie sind geprueftes Sprachgut und die einzige Stelle, an der
   * die Formulierung je Sprache dokumentiert ist. Wer sie loeschen will, loescht sie in
   * allen 34 Tabellen auf einmal.
   */
  agreeLabel: string; // {n}{m}
  howTitle: string;
  howBody: string; // {city}{models}{b1}{b2}{f1}{f2}{consensus}
  howConsensus: string; // clause inserted into {consensus} for multi-model, else ""
  moreTitle: string; // {city}
  linkForecast: string;
  linkClimate: string;
  linkBestTime: string;
  footer: string;
  fallbackLead: string; // {city}
  /** {model} phrasing for prose */
  modelSingle: string; // {model}
  modelMulti: string; // {n}
  /** FAQ (kept in sync with the rendered FAQ). Templated with the same placeholders. */
  faqWarmQ: string; // {city}
  faqWarmA: string; // {city}{warming}{b1}{b2}{f1}{f2}{model}
  faqHeatQ: string; // {city}
  faqHeatA: string; // {city}{base}{fut}{word}
  faqTropQ: string; // {city}
  faqTropA: string; // {city}{base}{fut}{word}
  faqCoolQ: string; // {city}
  faqCoolA: string; // {city}{base}{fut}{word}
  faqSrcQ: string;
  faqSrcA: string; // {model}{b1}{b2}{f1}{f2}
}

const TREND_KEYS: TrendClass[] = [
  "very-strong-increase", "strong-increase", "increase", "slight-increase", "stable",
  "slight-decrease", "decrease", "strong-decrease", "very-strong-decrease",
];

export const CR_I18N: Record<string, CrStrings> = {
  en: {
    crumb: "Climate risk",
    hubTitle: "Climate risk profiles to 2050",
    hubLead: "A forward-looking climate profile for any city in the world: how heat, tropical nights, drought, heavy rain, frost, cooling and heating demand, the growing season and soil moisture are projected to shift by mid-century — from downscaled CMIP6 climate models. Pick a city to see its risk profile.",
    hubCities: "Major cities",
    hubMetaTitle: "Climate Risk Profiles — How Any City's Climate Shifts to 2050",
    hubMetaDesc: "City-by-city climate-change risk: projected heat, tropical nights, drought, heavy rain, cooling and heating demand, growing season and soil moisture to 2050, from downscaled CMIP6 climate models.",
    h1: "Climate risk profile — {city}, {country}",
    metaTitle: "{city} Climate Risk to 2050 — Heat, Drought & Rainfall Outlook",
    metaDesc: "How the climate of {city}, {country} is projected to change by 2050: heat and tropical-night trends, drought and heavy-rain risk, cooling and heating demand, growing season and soil moisture — from downscaled CMIP6 climate models.",
    summaryLead: "By 2050, the climate of {city}, {country} is projected to warm by about {warming} °C in the annual mean, comparing a {b1}–{b2} baseline with a {f1}–{f2} projection from {model}.",
    summaryShifts: " The clearest shifts: {movers}.",
    assessTitle: "What this means for {city}",
    assessBody: "By mid-century, the sharpest projected pressures for {city} are {hazards}.{easing}",
    assessEasing: " Some pressures ease over the same period: {easing}.",
    heroEyebrow: "Projected warming by {year}",
    heroSub: "annual mean, {b1}–{b2} → {f1}–{f2}",
    consensusInline: "{n}-model consensus",
    stripesCaption: "Annual mean temperature · warming stripes",
    stripesAria: "Annual mean temperature for {city}, {y1} to {y2}, cool blue to warm red",
    hazardsChip: "rising hazards",
    easingChip: "easing",
    groupHeat: "Heat & comfort",
    groupWater: "Water & drought",
    groupFrost: "Frost & growing season",
    metrics: {
      meanTemp: { label: "Annual mean temperature", sub: "yearly average" },
      heat: { label: "Hot days", sub: "daily max ≥ 30 °C" },
      veryHot: { label: "Extreme-heat days", sub: "daily max ≥ 35 °C" },
      tropicalNights: { label: "Tropical nights", sub: "daily min ≥ 20 °C" },
      humidHeat: { label: "Heat-stress days", sub: "≥ 30 °C with ≥ 60% humidity" },
      frost: { label: "Frost days", sub: "daily min < 0 °C" },
      precip: { label: "Annual precipitation", sub: "total rainfall" },
      drought: { label: "Longest dry spell", sub: "consecutive days < 1 mm" },
      aridity: { label: "Water balance", sub: "annual rainfall − evaporation" },
      fireRisk: { label: "Fire-weather days", sub: "hot, dry & windy" },
      heavyRain: { label: "Heavy-rain days", sub: "daily total ≥ 20 mm" },
      cooling: { label: "Cooling demand", sub: "degree-days above 18 °C" },
      heating: { label: "Heating demand", sub: "degree-days below 18 °C" },
      growingSeason: { label: "Growing season", sub: "days above 5 °C" },
      snow: { label: "Annual snowfall", sub: "total snow" },
      soilMoisture: { label: "Topsoil moisture", sub: "0–10 cm volumetric mean" },
    },
    trend: {
      "very-strong-increase": { phrase: "very strongly rising", word: "very strongly increasing" },
      "strong-increase": { phrase: "strongly rising", word: "strongly increasing" },
      increase: { phrase: "rising", word: "increasing" },
      "slight-increase": { phrase: "slightly rising", word: "slightly increasing" },
      stable: { phrase: "little change", word: "stable" },
      "slight-decrease": { phrase: "slightly falling", word: "slightly decreasing" },
      decrease: { phrase: "falling", word: "decreasing" },
      "strong-decrease": { phrase: "strongly falling", word: "strongly decreasing" },
      "very-strong-decrease": { phrase: "very strongly falling", word: "very strongly decreasing" },
    },
    senseAdverse: "Rising hazard",
    senseBenign: "Easing",
    senseNeutral: "Shifting",
    fromLabel: "from {v}",
    agreeLabel: "{n} of {m} models agree on the direction",
    howTitle: "How these figures are calculated",
    howBody: "Two 30-year windows are pulled for {city} from Open-Meteo's downscaled CMIP6 climate models ({models}), at about 20 km resolution: a {b1}–{b2} baseline and a {f1}–{f2} projection. Each indicator is computed per year and averaged over its window{consensus} — the threshold-day counts follow the standard ETCCDI definitions (a “hot day” is a daily maximum of 30 °C or more; a “tropical night” a daily minimum of 20 °C or more), and cooling and heating demand use degree-days relative to an 18 °C base. A climate projection is a plausible scenario, not a forecast: treat the direction and relative strength of each shift as the signal, not the exact figure.",
    howConsensus: ", then averaged across the models to a consensus",
    moreTitle: "More for {city}",
    linkForecast: "Weather forecast",
    linkClimate: "Climate averages",
    linkBestTime: "Best time to visit",
    footer: "Climate-change indicators from downscaled CMIP6 models · Data: Open-Meteo climate API.",
    fallbackLead: "The 2050 climate projection for {city} is being prepared — meanwhile, explore the live forecast and long-term climate averages.",
    modelSingle: "the {model} climate model",
    modelMulti: "a {n}-model CMIP6 consensus",
    faqWarmQ: "How much will {city} warm by 2050?",
    faqWarmA: "Downscaled CMIP6 projections put the annual-mean warming of {city} at about {warming} °C between the {b1}–{b2} baseline and the {f1}–{f2} period, from {model}.",
    faqHeatQ: "Will {city} get more hot days?",
    faqHeatA: "Hot days (daily maximum of 30 °C or more) are projected to go from about {base} a year in the baseline to {fut} by mid-century — {word}.",
    faqTropQ: "Are tropical nights increasing in {city}?",
    faqTropA: "Tropical nights (when the temperature stays at 20 °C or above) shift from about {base} to {fut} a year — {word} — which matters for sleep, health and night-time cooling.",
    faqCoolQ: "How does cooling energy demand change in {city}?",
    faqCoolA: "Cooling degree-days (a proxy for air-conditioning demand) move from about {base} to {fut} — {word} — while heating demand falls.",
    faqSrcQ: "Where does this climate-risk data come from?",
    faqSrcA: "It compares two 30-year windows from Open-Meteo's downscaled CMIP6 climate API ({model}, ~20 km resolution): a {b1}–{b2} baseline and a {f1}–{f2} projection. Indicators follow standard ETCCDI threshold-day and WMO degree-day definitions.",
  },
  de: {
    crumb: "Klimarisiko",
    hubTitle: "Klimarisiko-Profile bis 2050",
    hubLead: "Ein vorausschauendes Klimaprofil für jede Stadt der Welt: wie sich Hitze, Tropennächte, Trockenheit, Starkregen, Frost, Kühl- und Heizbedarf, die Vegetationsperiode und die Bodenfeuchte bis zur Jahrhundertmitte voraussichtlich verschieben – aus herunterskalierten CMIP6-Klimamodellen. Wähle eine Stadt, um ihr Risikoprofil zu sehen.",
    hubCities: "Große Städte",
    hubMetaTitle: "Klimarisiko-Profile – Wie sich das Klima jeder Stadt bis 2050 verändert",
    hubMetaDesc: "Klimawandel-Risiko Stadt für Stadt: projizierte Hitze, Tropennächte, Trockenheit, Starkregen, Kühl- und Heizbedarf, Vegetationsperiode und Bodenfeuchte bis 2050 – aus herunterskalierten CMIP6-Klimamodellen.",
    h1: "Klimarisiko-Profil – {city}, {country}",
    metaTitle: "Klimarisiko {city} bis 2050 – Hitze, Trockenheit & Niederschlag",
    metaDesc: "Wie sich das Klima von {city}, {country} bis 2050 verändert: Trends bei Hitze und Tropennächten, Trockenheits- und Starkregenrisiko, Kühl- und Heizbedarf, Vegetationsperiode und Bodenfeuchte – aus herunterskalierten CMIP6-Klimamodellen.",
    summaryLead: "Bis 2050 wird sich das Klima von {city}, {country} im Jahresmittel um etwa {warming} °C erwärmen – verglichen wird eine Referenzperiode {b1}–{b2} mit einer Projektion {f1}–{f2} aus {model}.",
    summaryShifts: " Die deutlichsten Verschiebungen: {movers}.",
    assessTitle: "Was das für {city} bedeutet",
    assessBody: "Bis zur Jahrhundertmitte sind die stärksten projizierten Belastungen für {city}: {hazards}.{easing}",
    assessEasing: " Einige Belastungen lassen im selben Zeitraum nach: {easing}.",
    heroEyebrow: "Projizierte Erwärmung bis {year}",
    heroSub: "Jahresmittel, {b1}–{b2} → {f1}–{f2}",
    consensusInline: "{n}-Modell-Konsens",
    stripesCaption: "Jahresmitteltemperatur · Klimastreifen",
    stripesAria: "Jahresmitteltemperatur für {city}, {y1} bis {y2}, kühles Blau bis warmes Rot",
    hazardsChip: "steigende Risiken",
    easingChip: "nachlassend",
    groupHeat: "Hitze & Komfort",
    groupWater: "Wasser & Trockenheit",
    groupFrost: "Frost & Vegetationsperiode",
    metrics: {
      meanTemp: { label: "Jahresmitteltemperatur", sub: "Jahresdurchschnitt" },
      heat: { label: "Hitzetage", sub: "Tagesmax. ≥ 30 °C" },
      veryHot: { label: "Extreme Hitzetage", sub: "Tagesmax. ≥ 35 °C" },
      tropicalNights: { label: "Tropennächte", sub: "Tagesmin. ≥ 20 °C" },
      humidHeat: { label: "Hitzestress-Tage", sub: "≥ 30 °C bei ≥ 60 % Luftfeuchte" },
      frost: { label: "Frosttage", sub: "Tagesmin. < 0 °C" },
      precip: { label: "Jahresniederschlag", sub: "Gesamtniederschlag" },
      drought: { label: "Längste Trockenperiode", sub: "aufeinanderfolgende Tage < 1 mm" },
      aridity: { label: "Wasserbilanz", sub: "Jahresniederschlag − Verdunstung" },
      fireRisk: { label: "Feuerwetter-Tage", sub: "heiß, trocken & windig" },
      heavyRain: { label: "Starkregentage", sub: "Tagessumme ≥ 20 mm" },
      cooling: { label: "Kühlbedarf", sub: "Gradtage über 18 °C" },
      heating: { label: "Heizbedarf", sub: "Gradtage unter 18 °C" },
      growingSeason: { label: "Vegetationsperiode", sub: "Tage über 5 °C" },
      snow: { label: "Jahresschneefall", sub: "Gesamtschnee" },
      soilMoisture: { label: "Bodenfeuchte (oben)", sub: "0–10 cm, volumetrisches Mittel" },
    },
    trend: {
      "very-strong-increase": { phrase: "sehr stark steigend", word: "sehr stark zunehmend" },
      "strong-increase": { phrase: "stark steigend", word: "stark zunehmend" },
      increase: { phrase: "steigend", word: "zunehmend" },
      "slight-increase": { phrase: "leicht steigend", word: "leicht zunehmend" },
      stable: { phrase: "kaum verändert", word: "stabil" },
      "slight-decrease": { phrase: "leicht fallend", word: "leicht abnehmend" },
      decrease: { phrase: "fallend", word: "abnehmend" },
      "strong-decrease": { phrase: "stark fallend", word: "stark abnehmend" },
      "very-strong-decrease": { phrase: "sehr stark fallend", word: "sehr stark abnehmend" },
    },
    senseAdverse: "Steigendes Risiko",
    senseBenign: "Nachlassend",
    senseNeutral: "Verschiebung",
    fromLabel: "von {v}",
    agreeLabel: "{n} von {m} Modellen stimmen in der Richtung überein",
    howTitle: "Wie diese Werte berechnet werden",
    howBody: "Für {city} werden zwei 30-Jahres-Fenster aus den herunterskalierten CMIP6-Klimamodellen von Open-Meteo ({models}) mit etwa 20 km Auflösung abgerufen: eine Referenzperiode {b1}–{b2} und eine Projektion {f1}–{f2}. Jeder Indikator wird pro Jahr berechnet und über sein Fenster gemittelt{consensus} – die Schwellentag-Zählungen folgen den etablierten ETCCDI-Definitionen (ein „Hitzetag“ ist ein Tagesmaximum von 30 °C oder mehr, eine „Tropennacht“ ein Tagesminimum von 20 °C oder mehr), und Kühl- bzw. Heizbedarf nutzen Gradtage um eine Basis von 18 °C. Eine Klimaprojektion ist ein plausibles Szenario, keine Vorhersage: Werte Richtung und relative Stärke jeder Verschiebung als Signal, nicht die exakte Zahl.",
    howConsensus: ", dann über die Modelle zu einem Konsens gemittelt",
    moreTitle: "Mehr zu {city}",
    linkForecast: "Wettervorhersage",
    linkClimate: "Klima-Mittelwerte",
    linkBestTime: "Beste Reisezeit",
    footer: "Klimawandel-Indikatoren aus herunterskalierten CMIP6-Modellen · Daten: Open-Meteo Klima-API.",
    fallbackLead: "Die 2050-Klimaprojektion für {city} wird vorbereitet – erkunde derweil die Live-Vorhersage und die langjährigen Klima-Mittelwerte.",
    modelSingle: "dem Klimamodell {model}",
    modelMulti: "einem {n}-Modell-CMIP6-Konsens",
    faqWarmQ: "Wie stark erwärmt sich {city} bis 2050?",
    faqWarmA: "Herunterskalierte CMIP6-Projektionen beziffern die Erwärmung im Jahresmittel für {city} auf etwa {warming} °C zwischen der Referenzperiode {b1}–{b2} und dem Zeitraum {f1}–{f2}, aus {model}.",
    faqHeatQ: "Bekommt {city} mehr Hitzetage?",
    faqHeatA: "Hitzetage (Tagesmaximum von 30 °C oder mehr) steigen voraussichtlich von etwa {base} pro Jahr in der Referenzperiode auf {fut} bis zur Jahrhundertmitte – {word}.",
    faqTropQ: "Nehmen die Tropennächte in {city} zu?",
    faqTropA: "Tropennächte (wenn die Temperatur bei 20 °C oder darüber bleibt) verschieben sich von etwa {base} auf {fut} pro Jahr – {word} – was für Schlaf, Gesundheit und nächtliche Abkühlung wichtig ist.",
    faqCoolQ: "Wie verändert sich der Kühlenergiebedarf in {city}?",
    faqCoolA: "Kühlgradtage (ein Näherungswert für den Klimatisierungsbedarf) steigen von etwa {base} auf {fut} – {word} – während der Heizbedarf sinkt.",
    faqSrcQ: "Woher stammen diese Klimarisiko-Daten?",
    faqSrcA: "Verglichen werden zwei 30-Jahres-Fenster aus der herunterskalierten CMIP6-Klima-API von Open-Meteo ({model}, ~20 km Auflösung): eine Referenzperiode {b1}–{b2} und eine Projektion {f1}–{f2}. Die Indikatoren folgen den etablierten ETCCDI-Schwellentag- und WMO-Gradtag-Definitionen.",
  },
  // Native translations for every other SEO language (generated file).
  ...CR_L10N,
};

/** Languages with a full native dict here (→ indexable self-canonical twin). */
export function crTranslatedLangs(): string[] {
  return Object.keys(CR_I18N).filter((l) => l !== "en");
}
export function isCrTranslated(lang: string): boolean {
  return lang in CR_I18N && lang !== "en";
}

/** Resolve the strings for a language, falling back to the base subtag then English. */
export function crt(lang: string | undefined): CrStrings {
  if (!lang) return CR_I18N.en;
  return CR_I18N[lang] ?? CR_I18N[lang.split("-")[0]] ?? CR_I18N.en;
}

/** Fill `{placeholder}`s in a template. Unknown placeholders are left untouched.
 *
 *  `lang` is optional only because 27 call sites predate it; pass it. French contracts the word
 *  in front of the slot with the name that lands in it — without it the title of every
 *  vowel-initial city reads "Risque climatique de Amsterdam". See fr-liaison. */
export function fillCr(tpl: string, vars: Record<string, string | number>, lang?: string): string {
  if (lang === "fr") return frInterpolate(tpl, vars);
  return tpl.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

// Guard: every dict must cover all trend keys (compile-time via the Record type; this is a
// runtime belt-and-braces used by the coverage test).
export const CR_TREND_KEYS = TREND_KEYS;
