// Localized strings for the multi-language SEO city pages (/<lang>/weather/...).
// SEPARATE from the app's UI i18n (i18n-strings/extra) — these are the SEO
// sentence templates (title, description, H1, headings, summary, FAQ). Kept to a
// curated set of major languages we can render to a native quality; English is
// the x-default served at the un-prefixed /weather/... route.
//
// The machine-first SEO languages (ja/zh/ko/vi) are assembled in seo-locales-extra
// (agent-translated templates + per-language computational builders) and spread
// into DICTS below — keeping their large literals out of this file.
import { EXTRA_SEO_DICTS } from "./seo-locales-extra";

// TRANSLATION_LANGS is the full set of published SEO languages. SEO_LANGS is an alias kept
// for the many call sites that import it; both list every language the site renders natively.
export const TRANSLATION_LANGS = ["de", "es", "fr", "it", "pt", "nl", "pl", "ru", "uk", "ro", "el", "sk", "sv", "fi", "nb", "bg", "hr", "lv", "et", "ca", "is", "tr", "ar", "cs", "hu", "da", "sl", "lt", "fa", "ja", "zh", "ko", "vi"] as const;
export type SeoLang = (typeof TRANSLATION_LANGS)[number];

export const SEO_LANGS: readonly SeoLang[] = TRANSLATION_LANGS;
export type PageLang = "en" | SeoLang;

/** Total UI/SEO languages = English (x-default) + every SEO language. Single source of
 *  truth for the "N languages" claim in metadata/LD/OG so it can never drift (was a mix
 *  of hard-coded 30 / 33 across layout, org-LD, OG images and llms.txt). */
export const LANG_COUNT = SEO_LANGS.length + 1;
export const LANGUAGE_CLAIM = LANG_COUNT === 1 ? "English" : `${LANG_COUNT} languages`;

export function isSeoLang(v: string): v is SeoLang {
  return (SEO_LANGS as readonly string[]).includes(v);
}

export function isTranslationLang(v: string): v is SeoLang {
  return (TRANSLATION_LANGS as readonly string[]).includes(v);
}

/** Right-to-left SEO languages — drive the server-rendered `dir` so Arabic/Persian
 *  pages read correctly for crawlers and no-JS clients (the client LocaleProvider
 *  also sets <html dir> after hydration). Mirrors the RTL set in lib/i18n.tsx. */
export const RTL_LANGS = new Set<PageLang>(["ar", "fa"]);
export function isRtlLang(v: string): boolean {
  return RTL_LANGS.has(v as PageLang);
}

/** BCP-47 tag for Intl formatting / the <html lang> + og:locale. */
export const BCP47: Record<PageLang, string> = {
  en: "en",
  de: "de-DE",
  es: "es-ES",
  fr: "fr-FR",
  it: "it-IT",
  pt: "pt-PT",
  nl: "nl-NL",
  pl: "pl-PL",
  ru: "ru-RU",
  uk: "uk-UA",
  ro: "ro-RO",
  el: "el-GR",
  sk: "sk-SK",
  sv: "sv-SE",
  fi: "fi-FI",
  nb: "nb-NO",
  bg: "bg-BG",
  hr: "hr-HR",
  lv: "lv-LV",
  et: "et-EE",
  ca: "ca-ES",
  is: "is-IS",
  tr: "tr-TR",
  ar: "ar-SA",
  cs: "cs-CZ",
  hu: "hu-HU",
  da: "da-DK",
  sl: "sl-SI",
  lt: "lt-LT",
  fa: "fa-IR",
  ja: "ja-JP",
  zh: "zh-CN",
  ko: "ko-KR",
  vi: "vi-VN",
};

// OpenGraph's og:locale spec uses the UNDERSCORE form (language_TERRITORY), NOT the
// hyphenated BCP-47 tag that <html lang>/Intl/hreflang use. Keep them separate.
export const OG_LOCALE: Record<PageLang, string> = {
  en: "en_US",
  de: "de_DE",
  es: "es_ES",
  fr: "fr_FR",
  it: "it_IT",
  pt: "pt_PT",
  nl: "nl_NL",
  pl: "pl_PL",
  ru: "ru_RU",
  uk: "uk_UA",
  ro: "ro_RO",
  el: "el_GR",
  sk: "sk_SK",
  sv: "sv_SE",
  fi: "fi_FI",
  nb: "nb_NO",
  bg: "bg_BG",
  hr: "hr_HR",
  lv: "lv_LV",
  et: "et_EE",
  ca: "ca_ES",
  is: "is_IS",
  tr: "tr_TR",
  ar: "ar_SA",
  cs: "cs_CZ",
  hu: "hu_HU",
  da: "da_DK",
  sl: "sl_SI",
  lt: "lt_LT",
  fa: "fa_IR",
  ja: "ja_JP",
  zh: "zh_CN",
  ko: "ko_KR",
  vi: "vi_VN",
};

export interface SummaryParts {
  city: string;
  country: string;
  temp: number;
  cond: string; // already localized via conditionLabel(kind, lang)
  feels: number | null;
  humidity: number;
  wind: number;
  compass: string;
  tMin: number | null;
  tMax: number | null;
  precipProb: number | null;
}

export interface SeoDict {
  home: string;
  freshness: string;
  feelsLike: string;
  next24h: (city: string) => string;
  peakRain: (p: number) => string;
  hourlyAria: (city: string) => string;
  airPollen: string;
  forecast16: string;
  nearbyCities: string;
  /** Heading over the links to the same-named place in another region — see place-disambiguation.ts. */
  sameNameElsewhere: string;
  moreFor: (city: string) => string;
  airQuality: string;
  pollenForecast: string;
  bestWeatherIn: (country: string) => string;
  details: string;
  usAqi: string;
  breadcrumb: string;
  forecastRanges: string;
  currentConditions: string;
  hourlyForecast: string;
  h1: (city: string, country: string) => string;
  metaTitle: (city: string) => string;
  metaDesc: (city: string, country: string) => string;
  facts: {
    temperature: string;
    feelsLike: string;
    humidity: string;
    pressure: string;
    wind: string;
    cloud: string;
    uv: string;
    visibility: string;
  };
  summary: (p: SummaryParts) => string;
  faqWeatherToday: (city: string) => string;
  faqTempNow: (city: string) => string;
  faqRain: (city: string) => string;
  /** Fuller, nicely-phrased ANSWERS (the matching questions above are short). */
  faqTempA: (city: string, temp: number, cond: string, feels: number | null) => string;
  faqRainA: (city: string, prob: number) => string;
}

const r = (n: number) => Math.round(n);

const DICTS: Record<PageLang, SeoDict> = {
  en: {
    home: "Home",
    freshness: "Live forecast, updated continuously. Data: Open-Meteo & MET Norway.",
    feelsLike: "Feels like",
    next24h: (c) => `Next 24 Hours in ${c}`,
    peakRain: (p) => `Peak rain chance in the next 24 h: ${p}%.`,
    hourlyAria: (c) => `Hourly temperature forecast for ${c}`,
    airPollen: "Air Quality & Pollen",
    forecast16: "16-Day Forecast",
    nearbyCities: "Nearby Cities",
    sameNameElsewhere: "Same Name, Different Place",
    moreFor: (c) => `More for ${c}`,
    airQuality: "Air quality",
    pollenForecast: "Pollen forecast",
    bestWeatherIn: (c) => `Best weather in ${c}`,
    details: "Details →",
    usAqi: "US AQI",
    breadcrumb: "Breadcrumb",
    forecastRanges: "Forecast ranges",
    currentConditions: "Current conditions",
    hourlyForecast: "Hourly forecast",
    h1: (c, co) => `Weather in ${c}, ${co}`,
    metaTitle: (c) => `${c} Weather — Today, Hourly & 16-Day Forecast`,
    metaDesc: (c, co) =>
      `Live weather for ${c}, ${co}: current temperature, feels-like, humidity, wind, the hourly and 16-day forecast, air quality, pollen and UV.`,
    facts: { temperature: "Temperature", feelsLike: "Feels like", humidity: "Humidity", pressure: "Pressure", wind: "Wind", cloud: "Cloud cover", uv: "UV index", visibility: "Visibility" },
    summary: (p) =>
      `Current weather in ${p.city}, ${p.country}: ${r(p.temp)}°C and ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, feels like ${r(p.feels)}°C` : "") +
      `. Humidity ${r(p.humidity)}%, wind ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Today's range is ${r(p.tMin)}–${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` with a ${r(p.precipProb)}% chance of precipitation.` : `, with little precipitation expected.`)
        : ""),
    faqWeatherToday: (c) => `What is the weather in ${c} today?`,
    faqTempNow: (c) => `What is the temperature in ${c} right now?`,
    faqRain: (c) => `Will it rain in ${c} today?`,
    faqTempA: (c, t, cond, f) => `It is currently ${t}°C in ${c} — ${cond}${f != null ? `, and it feels like ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `There is a ${p}% chance of rain in ${c} today, so it is worth keeping an umbrella handy.` : `Rain is unlikely in ${c} today — the chance of precipitation is only ${p}%, so it should stay dry.`),
  },
  de: {
    home: "Startseite",
    freshness: "Live-Vorhersage, laufend aktualisiert. Daten: Open-Meteo & MET Norway.",
    feelsLike: "Gefühlt",
    next24h: (c) => `Nächste 24 Stunden in ${c}`,
    peakRain: (p) => `Höchste Regenwahrscheinlichkeit in den nächsten 24 Std.: ${p} %.`,
    hourlyAria: (c) => `Stündliche Temperaturvorhersage für ${c}`,
    airPollen: "Luftqualität & Pollen",
    forecast16: "16-Tage-Vorhersage",
    nearbyCities: "Städte in der Nähe",
    sameNameElsewhere: "Gleicher Name, anderer Ort",
    moreFor: (c) => `Mehr für ${c}`,
    airQuality: "Luftqualität",
    pollenForecast: "Pollenflug",
    bestWeatherIn: (c) => `Schönstes Wetter in ${c}`,
    details: "Details →",
    usAqi: "US-AQI",
    breadcrumb: "Navigation",
    forecastRanges: "Vorhersagezeiträume",
    currentConditions: "Aktuelle Bedingungen",
    hourlyForecast: "Stündliche Vorhersage",
    h1: (c, co) => `Wetter in ${c}, ${co}`,
    metaTitle: (c) => `Wetter ${c} heute — stündlich & 16-Tage-Vorhersage`,
    metaDesc: (c, co) =>
      `Aktuelles Wetter für ${c}, ${co}: Temperatur, gefühlte Temperatur, Luftfeuchtigkeit und Wind, dazu die stündliche und die 16-Tage-Vorhersage sowie Luftqualität, Pollen und UV.`,
    facts: { temperature: "Temperatur", feelsLike: "Gefühlt", humidity: "Luftfeuchtigkeit", pressure: "Luftdruck", wind: "Wind", cloud: "Bewölkung", uv: "UV-Index", visibility: "Sichtweite" },
    summary: (p) =>
      `Das aktuelle Wetter in ${p.city}, ${p.country}: ${r(p.temp)} °C und ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, gefühlt ${r(p.feels)} °C` : "") +
      `. Luftfeuchtigkeit ${r(p.humidity)} %, Wind ${r(p.wind)} km/h aus ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Die Temperaturen bewegen sich heute zwischen ${r(p.tMin)} und ${r(p.tMax)} °C` + (p.precipProb && p.precipProb > 0 ? ` bei einer Niederschlagswahrscheinlichkeit von ${r(p.precipProb)} %.` : `, dabei ist kaum Niederschlag zu erwarten.`)
        : ""),
    faqWeatherToday: (c) => `Wie ist das Wetter heute in ${c}?`,
    faqTempNow: (c) => `Wie warm ist es gerade in ${c}?`,
    faqRain: (c) => `Regnet es heute in ${c}?`,
    faqTempA: (c, t, cond, f) => `In ${c} sind es derzeit ${t} °C — ${cond}${f != null ? `, gefühlt ${f} °C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Die Regenwahrscheinlichkeit in ${c} liegt heute bei ${p} % — ein Regenschirm kann sich also lohnen.` : `In ${c} ist heute kaum mit Regen zu rechnen — die Regenwahrscheinlichkeit beträgt lediglich ${p} %.`),
  },
  es: {
    home: "Inicio",
    freshness: "Pronóstico en directo, actualizado continuamente. Datos: Open-Meteo y MET Norway.",
    feelsLike: "Sensación",
    next24h: (c) => `Próximas 24 horas en ${c}`,
    peakRain: (p) => `Probabilidad máxima de lluvia en las próximas 24 h: ${p} %.`,
    hourlyAria: (c) => `Pronóstico de temperatura por horas para ${c}`,
    airPollen: "Calidad del aire y polen",
    forecast16: "Predicción a 16 días",
    nearbyCities: "Ciudades cercanas",
    sameNameElsewhere: "Mismo nombre, otro lugar",
    moreFor: (c) => `Más sobre ${c}`,
    airQuality: "Calidad del aire",
    pollenForecast: "Polen",
    bestWeatherIn: (c) => `Mejor tiempo en ${c}`,
    details: "Detalles →",
    usAqi: "AQI (EE. UU.)",
    breadcrumb: "Ruta de navegación",
    forecastRanges: "Rangos del pronóstico",
    currentConditions: "Condiciones actuales",
    hourlyForecast: "Pronóstico por horas",
    h1: (c, co) => `El tiempo en ${c}, ${co}`,
    metaTitle: (c) => `El tiempo en ${c}: hoy, por horas y a 16 días`,
    metaDesc: (c, co) =>
      `El tiempo en directo en ${c}, ${co}: temperatura actual, sensación térmica, humedad y viento, con el pronóstico por horas y a 16 días, calidad del aire, polen y UV.`,
    facts: { temperature: "Temperatura", feelsLike: "Sensación", humidity: "Humedad", pressure: "Presión", wind: "Viento", cloud: "Nubosidad", uv: "Índice UV", visibility: "Visibilidad" },
    summary: (p) =>
      `El tiempo ahora en ${p.city}, ${p.country}: ${r(p.temp)} °C y ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, sensación de ${r(p.feels)} °C` : "") +
      `. Humedad ${r(p.humidity)} %, viento ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Hoy oscila entre ${r(p.tMin)} y ${r(p.tMax)} °C` + (p.precipProb && p.precipProb > 0 ? ` con un ${r(p.precipProb)} % de probabilidad de precipitación.` : `, con pocas precipitaciones previstas.`)
        : ""),
    faqWeatherToday: (c) => `¿Qué tiempo hace hoy en ${c}?`,
    faqTempNow: (c) => `¿Qué temperatura hace ahora en ${c}?`,
    faqRain: (c) => `¿Lloverá hoy en ${c}?`,
    faqTempA: (c, t, cond, f) => `Ahora mismo en ${c} hace ${t} °C — ${cond}${f != null ? `, con una sensación de ${f} °C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Hoy hay un ${p} % de probabilidad de lluvia en ${c}, así que conviene llevar paraguas.` : `Hoy es poco probable que llueva en ${c}: la probabilidad de precipitación es de solo ${p} %, así que el tiempo debería mantenerse seco.`),
  },
  fr: {
    home: "Accueil",
    freshness: "Prévisions en direct, mises à jour en continu. Données : Open-Meteo et MET Norway.",
    feelsLike: "Ressenti",
    next24h: (c) => `Prochaines 24 heures à ${c}`,
    peakRain: (p) => `Probabilité de pluie maximale sur 24 h : ${p} %.`,
    hourlyAria: (c) => `Prévisions horaires de température pour ${c}`,
    airPollen: "Qualité de l’air et pollen",
    forecast16: "Prévisions sur 16 jours",
    nearbyCities: "Villes à proximité",
    sameNameElsewhere: "Même nom, autre commune",
    moreFor: (c) => `Plus pour ${c}`,
    airQuality: "Qualité de l’air",
    pollenForecast: "Pollens",
    bestWeatherIn: (c) => `Meilleure météo à ${c}`,
    details: "Détails →",
    usAqi: "AQI (É.-U.)",
    breadcrumb: "Fil d'Ariane",
    forecastRanges: "Plages de prévision",
    currentConditions: "Conditions actuelles",
    hourlyForecast: "Prévisions horaires",
    h1: (c, co) => `Météo à ${c}, ${co}`,
    metaTitle: (c) => `Météo ${c} — Aujourd’hui, par heure et sur 16 jours`,
    metaDesc: (c, co) =>
      `Météo en direct pour ${c}, ${co} : température actuelle, ressenti, humidité, vent, les prévisions horaires et sur 16 jours, qualité de l’air, pollens et UV.`,
    facts: { temperature: "Température", feelsLike: "Ressenti", humidity: "Humidité", pressure: "Pression", wind: "Vent", cloud: "Nébulosité", uv: "Indice UV", visibility: "Visibilité" },
    summary: (p) =>
      `Météo actuelle à ${p.city}, ${p.country} : ${r(p.temp)} °C et ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, ressenti ${r(p.feels)} °C` : "") +
      `. Humidité ${r(p.humidity)} %, vent ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Aujourd’hui de ${r(p.tMin)} à ${r(p.tMax)} °C` + (p.precipProb && p.precipProb > 0 ? ` avec ${r(p.precipProb)} % de probabilité de précipitations.` : `, avec peu de précipitations prévues.`)
        : ""),
    faqWeatherToday: (c) => `Quel temps fait-il aujourd’hui à ${c} ?`,
    faqTempNow: (c) => `Quelle température fait-il à ${c} en ce moment ?`,
    faqRain: (c) => `Va-t-il pleuvoir aujourd’hui à ${c} ?`,
    faqTempA: (c, t, cond, f) => `Il fait actuellement ${t} °C à ${c} — ${cond}${f != null ? `, ressenti ${f} °C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Il y a aujourd’hui ${p} % de risque de pluie à ${c} — mieux vaut prévoir un parapluie.` : `La pluie est peu probable à ${c} aujourd’hui : la probabilité de précipitations n’est que de ${p} %, le temps devrait rester sec.`),
  },
  it: {
    home: "Home",
    freshness: "Previsioni in tempo reale, aggiornate di continuo. Dati: Open-Meteo e MET Norway.",
    feelsLike: "Percepita",
    next24h: (c) => `Prossime 24 ore a ${c}`,
    peakRain: (p) => `Probabilità massima di pioggia nelle prossime 24 h: ${p} %.`,
    hourlyAria: (c) => `Previsioni orarie della temperatura per ${c}`,
    airPollen: "Qualità dell’aria e polline",
    forecast16: "Previsioni a 16 giorni",
    nearbyCities: "Città vicine",
    sameNameElsewhere: "Stesso nome, altro comune",
    moreFor: (c) => `Altro per ${c}`,
    airQuality: "Qualità dell’aria",
    pollenForecast: "Polline",
    bestWeatherIn: (c) => `Miglior meteo in ${c}`,
    details: "Dettagli →",
    usAqi: "AQI (USA)",
    breadcrumb: "Percorso di navigazione",
    forecastRanges: "Intervalli di previsione",
    currentConditions: "Condizioni attuali",
    hourlyForecast: "Previsioni orarie",
    h1: (c, co) => `Meteo a ${c}, ${co}`,
    metaTitle: (c) => `Meteo ${c}: oggi, ora per ora e a 16 giorni`,
    metaDesc: (c, co) =>
      `Meteo in tempo reale per ${c}, ${co}: temperatura attuale, percepita, umidità, vento, le previsioni orarie e a 16 giorni, qualità dell’aria, polline e UV.`,
    facts: { temperature: "Temperatura", feelsLike: "Percepita", humidity: "Umidità", pressure: "Pressione", wind: "Vento", cloud: "Nuvolosità", uv: "Indice UV", visibility: "Visibilità" },
    summary: (p) =>
      `Meteo attuale a ${p.city}, ${p.country}: ${r(p.temp)} °C e ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, percepiti ${r(p.feels)} °C` : "") +
      `. Umidità ${r(p.humidity)} %, vento ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Oggi la temperatura oscilla tra ${r(p.tMin)} e ${r(p.tMax)} °C` + (p.precipProb && p.precipProb > 0 ? ` con il ${r(p.precipProb)} % di probabilità di precipitazioni.` : `, con precipitazioni scarse o assenti.`)
        : ""),
    faqWeatherToday: (c) => `Che tempo fa oggi a ${c}?`,
    faqTempNow: (c) => `Quanti gradi ci sono adesso a ${c}?`,
    faqRain: (c) => `Pioverà oggi a ${c}?`,
    faqTempA: (c, t, cond, f) => `A ${c} ci sono attualmente ${t} °C — ${cond}${f != null ? `, percepiti ${f} °C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Oggi a ${c} c’è il ${p} % di probabilità di pioggia, meglio tenere un ombrello a portata di mano.` : `Oggi a ${c} è improbabile che piova: la probabilità di precipitazioni è solo del ${p} %, quindi dovrebbe restare asciutto.`),
  },
  pt: {
    home: "Início",
    freshness: "Previsão ao vivo, atualizada continuamente. Dados: Open-Meteo e MET Norway.",
    feelsLike: "Sensação",
    next24h: (c) => `Próximas 24 horas em ${c}`,
    peakRain: (p) => `Probabilidade máxima de chuva nas próximas 24 h: ${p} %.`,
    hourlyAria: (c) => `Previsão de temperatura por hora para ${c}`,
    airPollen: "Qualidade do ar e pólen",
    forecast16: "Previsão de 16 dias",
    nearbyCities: "Cidades próximas",
    sameNameElsewhere: "Mesmo nome, outro lugar",
    moreFor: (c) => `Mais sobre ${c}`,
    airQuality: "Qualidade do ar",
    pollenForecast: "Pólen",
    bestWeatherIn: (c) => `Melhor tempo em ${c}`,
    details: "Detalhes →",
    usAqi: "AQI (EUA)",
    breadcrumb: "Caminho de navegação",
    forecastRanges: "Intervalos de previsão",
    currentConditions: "Condições atuais",
    hourlyForecast: "Previsão por hora",
    h1: (c, co) => `Tempo em ${c}, ${co}`,
    metaTitle: (c) => `Tempo em ${c} — hoje, por hora e a 16 dias`,
    metaDesc: (c, co) =>
      `Tempo em direto para ${c}, ${co}: temperatura atual, sensação térmica, humidade, vento, a previsão horária e de 16 dias, qualidade do ar, pólen e UV.`,
    facts: { temperature: "Temperatura", feelsLike: "Sensação", humidity: "Humidade", pressure: "Pressão", wind: "Vento", cloud: "Nebulosidade", uv: "Índice UV", visibility: "Visibilidade" },
    summary: (p) =>
      `Tempo atual em ${p.city}, ${p.country}: ${r(p.temp)} °C e ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, sensação térmica de ${r(p.feels)} °C` : "") +
      `. Humidade ${r(p.humidity)} %, vento ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Hoje a temperatura varia entre ${r(p.tMin)} e ${r(p.tMax)} °C` + (p.precipProb && p.precipProb > 0 ? ` com ${r(p.precipProb)} % de probabilidade de precipitação.` : `, com pouca precipitação prevista.`)
        : ""),
    faqWeatherToday: (c) => `Como está o tempo hoje em ${c}?`,
    faqTempNow: (c) => `Qual é a temperatura agora em ${c}?`,
    faqRain: (c) => `Vai chover hoje em ${c}?`,
    faqTempA: (c, t, cond, f) => `Neste momento estão ${t} °C em ${c} — ${cond}${f != null ? `, com sensação térmica de ${f} °C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Hoje há ${p} % de probabilidade de chuva em ${c}, pelo que convém levar guarda-chuva.` : `Hoje é pouco provável que chova em ${c} — a probabilidade de precipitação é de apenas ${p} %, pelo que deverá manter-se seco.`),
  },
  nl: {
    home: "Home",
    freshness: "Live verwachting, doorlopend bijgewerkt. Bron: Open-Meteo & MET Norway.",
    feelsLike: "Gevoelstemperatuur",
    next24h: (c) => `Komende 24 uur in ${c}`,
    peakRain: (p) => `Hoogste regenkans in de komende 24 uur: ${p}%.`,
    hourlyAria: (c) => `Uurverwachting van de temperatuur voor ${c}`,
    airPollen: "Luchtkwaliteit & pollen",
    forecast16: "16-daagse verwachting",
    nearbyCities: "Steden in de buurt",
    sameNameElsewhere: "Zelfde naam, andere plaats",
    moreFor: (c) => `Meer voor ${c}`,
    airQuality: "Luchtkwaliteit",
    pollenForecast: "Pollen",
    bestWeatherIn: (c) => `Beste weer in ${c}`,
    details: "Details →",
    usAqi: "US AQI",
    breadcrumb: "Broodkruimelpad",
    forecastRanges: "Verwachtingsperiodes",
    currentConditions: "Huidige omstandigheden",
    hourlyForecast: "Verwachting per uur",
    h1: (c, co) => `Weer in ${c}, ${co}`,
    metaTitle: (c) => `Weer ${c} — vandaag, per uur en 16-daagse verwachting`,
    metaDesc: (c, co) =>
      `Actueel weer voor ${c}, ${co}: huidige temperatuur, gevoelstemperatuur, luchtvochtigheid, wind, de verwachting per uur en 16-daags, luchtkwaliteit, pollen en UV.`,
    facts: { temperature: "Temperatuur", feelsLike: "Gevoelstemp.", humidity: "Luchtvochtigheid", pressure: "Luchtdruk", wind: "Wind", cloud: "Bewolking", uv: "UV-index", visibility: "Zicht" },
    summary: (p) =>
      `Huidig weer in ${p.city}, ${p.country}: ${r(p.temp)} °C en ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, voelt aan als ${r(p.feels)} °C` : "") +
      `. Luchtvochtigheid ${r(p.humidity)} %, wind ${r(p.wind)} km/u ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Vandaag ligt de temperatuur tussen ${r(p.tMin)} en ${r(p.tMax)} °C` + (p.precipProb && p.precipProb > 0 ? ` met ${r(p.precipProb)} % kans op neerslag.` : `, met weinig neerslag verwacht.`)
        : ""),
    faqWeatherToday: (c) => `Wat voor weer is het vandaag in ${c}?`,
    faqTempNow: (c) => `Hoe warm is het nu in ${c}?`,
    faqRain: (c) => `Gaat het vandaag regenen in ${c}?`,
    faqTempA: (c, t, cond, f) => `In ${c} is het nu ${t} °C — ${cond}${f != null ? `, gevoelstemperatuur ${f} °C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Vandaag is er ${p} % kans op regen in ${c}, dus een paraplu is aan te raden.` : `Regen is vandaag onwaarschijnlijk in ${c} — de kans op neerslag is slechts ${p} %, dus het blijft waarschijnlijk droog.`),
  },
  pl: {
    home: "Strona główna",
    freshness: "Prognoza na żywo, aktualizowana na bieżąco. Dane: Open-Meteo & MET Norway.",
    feelsLike: "Temperatura odczuwalna",
    next24h: (c) => `Najbliższe 24 godziny — ${c}`,
    peakRain: (p) => `Największe prawdopodobieństwo deszczu w ciągu najbliższych 24 h: ${p}%.`,
    hourlyAria: (c) => `Godzinowa prognoza temperatury dla ${c}`,
    airPollen: "Jakość powietrza i pyłki",
    forecast16: "Prognoza 16-dniowa",
    nearbyCities: "Pobliskie miasta",
    sameNameElsewhere: "Ta sama nazwa, inna miejscowość",
    moreFor: (c) => `Więcej o ${c}`,
    airQuality: "Jakość powietrza",
    pollenForecast: "Prognoza pyłkowa",
    bestWeatherIn: (c) => `Najlepsza pogoda w ${c}`,
    details: "Szczegóły →",
    usAqi: "US AQI",
    breadcrumb: "Ścieżka nawigacyjna",
    forecastRanges: "Zakresy prognozy",
    currentConditions: "Aktualne warunki",
    hourlyForecast: "Prognoza godzinowa",
    h1: (c, co) => `Pogoda w ${c}, ${co}`,
    metaTitle: (c) => `Pogoda ${c} — dziś, godzinowa i 16-dniowa prognoza`,
    metaDesc: (c, co) =>
      `Pogoda na żywo dla ${c}, ${co}: aktualna temperatura, odczuwalna, wilgotność, wiatr, prognoza godzinowa i 16-dniowa, jakość powietrza, pyłki i UV.`,
    facts: { temperature: "Temperatura", feelsLike: "Temperatura odczuwalna", humidity: "Wilgotność", pressure: "Ciśnienie", wind: "Wiatr", cloud: "Zachmurzenie", uv: "Indeks UV", visibility: "Widoczność" },
    summary: (p) =>
      `Aktualna pogoda w ${p.city}, ${p.country}: ${r(p.temp)}°C i ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, odczuwalna ${r(p.feels)}°C` : "") +
      `. Wilgotność ${r(p.humidity)}%, wiatr ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Dzisiejszy zakres temperatur to ${r(p.tMin)}–${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` z ${r(p.precipProb)}% szansą na opady.` : `, przy niewielkich spodziewanych opadach.`)
        : ""),
    faqWeatherToday: (c) => `Jaka jest dziś pogoda w ${c}?`,
    faqTempNow: (c) => `Jaka jest teraz temperatura w ${c}?`,
    faqRain: (c) => `Czy będzie dziś padać w ${c}?`,
    faqTempA: (c, t, cond, f) => `Obecnie w ${c} jest ${t}°C — ${cond}${f != null ? `, a temperatura odczuwalna wynosi ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Dziś w ${c} szansa na deszcz wynosi ${p}%, więc warto mieć parasol pod ręką.` : `Deszcz w ${c} jest dziś mało prawdopodobny — szansa na opady wynosi zaledwie ${p}%, więc powinno być sucho.`),
  },
  ru: {
    home: "Главная",
    freshness: "Прогноз в реальном времени, обновляется непрерывно. Данные: Open-Meteo & MET Norway.",
    feelsLike: "Ощущается как",
    next24h: (c) => `Ближайшие 24 часа: ${c}`,
    peakRain: (p) => `Максимальная вероятность дождя в ближайшие 24 ч: ${p}%.`,
    hourlyAria: (c) => `Почасовой прогноз температуры для города ${c}`,
    airPollen: "Качество воздуха и пыльца",
    forecast16: "Прогноз на 16 дней",
    nearbyCities: "Города поблизости",
    sameNameElsewhere: "То же название, другой город",
    moreFor: (c) => `Ещё о погоде в ${c}`,
    airQuality: "Качество воздуха",
    pollenForecast: "Прогноз по пыльце",
    bestWeatherIn: (c) => `Лучшая погода в ${c}`,
    details: "Подробнее →",
    usAqi: "US AQI",
    breadcrumb: "Хлебные крошки",
    forecastRanges: "Диапазоны прогноза",
    currentConditions: "Текущие условия",
    hourlyForecast: "Почасовой прогноз",
    h1: (c, co) => `Погода в ${c}, ${co}`,
    metaTitle: (c) => `Погода в ${c} — сегодня, почасовой прогноз и на 16 дней`,
    metaDesc: (c, co) =>
      `Погода в ${c}, ${co} в реальном времени: температура сейчас, ощущается как, влажность, ветер, почасовой прогноз и прогноз на 16 дней, качество воздуха, пыльца и УФ-индекс.`,
    facts: { temperature: "Температура", feelsLike: "Ощущается как", humidity: "Влажность", pressure: "Давление", wind: "Ветер", cloud: "Облачность", uv: "УФ-индекс", visibility: "Видимость" },
    summary: (p) =>
      `Текущая погода в городе ${p.city}, ${p.country}: ${r(p.temp)}°C, ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, ощущается как ${r(p.feels)}°C` : "") +
      `. Влажность ${r(p.humidity)}%, ветер ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? `  Сегодня температура в пределах ${r(p.tMin)}–${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? `  с вероятностью осадков ${r(p.precipProb)}%.` : `, осадков почти не ожидается.`)
        : ""),
    faqWeatherToday: (c) => `Какая погода в ${c} сегодня?`,
    faqTempNow: (c) => `Какая температура в ${c} сейчас?`,
    faqRain: (c) => `Будет ли в ${c} дождь сегодня?`,
    faqTempA: (c, t, cond, f) => `Сейчас в городе ${c} ${t}°C — ${cond}${f != null ? `, ощущается как ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Сегодня в городе ${c} вероятность дождя составляет ${p}%, поэтому зонт лучше держать под рукой.` : `Сегодня в городе ${c} дождь маловероятен — вероятность осадков всего ${p}%, так что, скорее всего, будет сухо.`),
  },
  uk: {
    home: "Головна",
    freshness: "Прогноз у реальному часі, оновлюється безперервно. Дані: Open-Meteo & MET Norway.",
    feelsLike: "Відчувається як",
    next24h: (c) => `Наступні 24 години у ${c}`,
    peakRain: (p) => `Найбільша ймовірність дощу в найближчі 24 год: ${p}%.`,
    hourlyAria: (c) => `Погодинний прогноз температури для ${c}`,
    airPollen: "Якість повітря та пилок",
    forecast16: "Прогноз на 16 днів",
    nearbyCities: "Міста поблизу",
    sameNameElsewhere: "Та сама назва, інше місто",
    moreFor: (c) => `Більше про ${c}`,
    airQuality: "Якість повітря",
    pollenForecast: "Прогноз пилку",
    bestWeatherIn: (c) => `Найкраща погода у ${c}`,
    details: "Докладніше →",
    usAqi: "US AQI",
    breadcrumb: "Навігаційний ланцюжок",
    forecastRanges: "Діапазони прогнозу",
    currentConditions: "Поточні умови",
    hourlyForecast: "Погодинний прогноз",
    h1: (c, co) => `Погода у ${c}, ${co}`,
    metaTitle: (c) => `Погода в ${c} — сьогодні, погодинний і 16-денний прогноз`,
    metaDesc: (c, co) =>
      `Погода в реальному часі для ${c}, ${co}: поточна температура, відчутна температура, вологість, вітер, погодинний і 16-денний прогноз, якість повітря, пилок та УФ.`,
    facts: { temperature: "Температура", feelsLike: "Відчувається як", humidity: "Вологість", pressure: "Тиск", wind: "Вітер", cloud: "Хмарність", uv: "УФ-індекс", visibility: "Видимість" },
    summary: (p) =>
      `Поточна погода в місті ${p.city}, ${p.country}: ${r(p.temp)}°C, ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, відчувається як ${r(p.feels)}°C` : "") +
      `. Вологість ${r(p.humidity)}%, вітер ${r(p.wind)} км/год ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Сьогоднішній діапазон температур ${r(p.tMin)}–${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` з ймовірністю опадів ${r(p.precipProb)}%.` : `, опадів майже не очікується.`)
        : ""),
    faqWeatherToday: (c) => `Яка погода у ${c} сьогодні?`,
    faqTempNow: (c) => `Яка зараз температура у ${c}?`,
    faqRain: (c) => `Чи буде сьогодні дощ у ${c}?`,
    faqTempA: (c, t, cond, f) => `Зараз у місті ${c} ${t}°C — ${cond}${f != null ? `, відчувається як ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Сьогодні ймовірність дощу в місті ${c} становить ${p}%, тож варто мати парасольку напоготові.` : `Дощ сьогодні в місті ${c} малоймовірний — ймовірність опадів лише ${p}%, тож має бути сухо.`),
  },
  ro: {
    home: "Acasă",
    freshness: "Prognoză live, actualizată continuu. Date: Open-Meteo & MET Norway.",
    feelsLike: "Temperatură resimțită",
    next24h: (c) => `Următoarele 24 de ore în ${c}`,
    peakRain: (p) => `Probabilitatea maximă de ploaie în următoarele 24 h: ${p}%.`,
    hourlyAria: (c) => `Prognoza orară a temperaturii pentru ${c}`,
    airPollen: "Calitatea aerului și polenul",
    forecast16: "Prognoză pe 16 zile",
    nearbyCities: "Orașe din apropiere",
    sameNameElsewhere: "Același nume, altă localitate",
    moreFor: (c) => `Mai multe pentru ${c}`,
    airQuality: "Calitatea aerului",
    pollenForecast: "Prognoza polenului",
    bestWeatherIn: (c) => `Cea mai bună vreme în ${c}`,
    details: "Detalii →",
    usAqi: "US AQI",
    breadcrumb: "Fir de navigare",
    forecastRanges: "Intervale de prognoză",
    currentConditions: "Condiții actuale",
    hourlyForecast: "Prognoză orară",
    h1: (c, co) => `Vremea în ${c}, ${co}`,
    metaTitle: (c) => `Vremea în ${c} — azi, orară și pe 16 zile`,
    metaDesc: (c, co) =>
      `Vremea la zi în ${c}, ${co}: temperatura actuală și resimțită, umiditatea, vântul, prognoza orară și pe 16 zile, calitatea aerului, polenul și UV.`,
    facts: { temperature: "Temperatură", feelsLike: "Temperatură resimțită", humidity: "Umiditate", pressure: "Presiune", wind: "Vânt", cloud: "Nebulozitate", uv: "Indice UV", visibility: "Vizibilitate" },
    summary: (p) =>
      `Vremea actuală în ${p.city}, ${p.country}: ${r(p.temp)}°C și ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, se resimt ${r(p.feels)}°C` : "") +
      `. Umiditate ${r(p.humidity)}%, vânt ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Intervalul de astăzi este ${r(p.tMin)}–${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` cu o probabilitate de precipitații de ${r(p.precipProb)}%.` : `, fără precipitații semnificative așteptate.`)
        : ""),
    faqWeatherToday: (c) => `Cum este vremea în ${c} astăzi?`,
    faqTempNow: (c) => `Cât este temperatura în ${c} acum?`,
    faqRain: (c) => `Va ploua în ${c} astăzi?`,
    faqTempA: (c, t, cond, f) => `În acest moment sunt ${t}°C în ${c} — ${cond}${f != null ? `, iar temperatura resimțită este de ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Există o probabilitate de ${p}% de ploaie astăzi în ${c}, așa că merită să ai o umbrelă la îndemână.` : `Ploaia este puțin probabilă astăzi în ${c} — probabilitatea de precipitații este de doar ${p}%, așa că ar trebui să rămână uscat.`),
  },
  el: {
    home: "Αρχική",
    freshness: "Ζωντανή πρόγνωση, ενημερώνεται διαρκώς. Δεδομένα: Open-Meteo & MET Norway.",
    feelsLike: "Αίσθηση",
    next24h: (c) => `Επόμενες 24 ώρες — ${c}`,
    peakRain: (p) => `Μεγαλύτερη πιθανότητα βροχής το επόμενο 24ωρο: ${p}%.`,
    hourlyAria: (c) => `Ωριαία πρόγνωση θερμοκρασίας για ${c}`,
    airPollen: "Ποιότητα αέρα & γύρη",
    forecast16: "Πρόγνωση 16 ημερών",
    nearbyCities: "Κοντινές πόλεις",
    sameNameElsewhere: "Ίδιο όνομα, άλλος τόπος",
    moreFor: (c) => `Περισσότερα για ${c}`,
    airQuality: "Ποιότητα αέρα",
    pollenForecast: "Πρόγνωση γύρης",
    bestWeatherIn: (c) => `Καλύτερος καιρός — ${c}`,
    details: "Λεπτομέρειες →",
    usAqi: "US AQI",
    breadcrumb: "Διαδρομή πλοήγησης",
    forecastRanges: "Διαστήματα πρόγνωσης",
    currentConditions: "Τρέχουσες συνθήκες",
    hourlyForecast: "Ωριαία πρόγνωση",
    h1: (c, co) => `Καιρός σε ${c}, ${co}`,
    metaTitle: (c) => `Καιρός ${c} — Σήμερα, ωριαία και πρόγνωση 16 ημερών`,
    metaDesc: (c, co) =>
      `Καιρός σε πραγματικό χρόνο για ${c}, ${co}: θερμοκρασία τώρα, αίσθηση, υγρασία, άνεμος, ωριαία πρόγνωση και πρόγνωση 16 ημερών, ποιότητα αέρα, γύρη και UV.`,
    facts: { temperature: "Θερμοκρασία", feelsLike: "Αίσθηση", humidity: "Υγρασία", pressure: "Πίεση", wind: "Άνεμος", cloud: "Νέφωση", uv: "Δείκτης UV", visibility: "Ορατότητα" },
    summary: (p) =>
      `Τρέχων καιρός στην πόλη ${p.city}, ${p.country}: ${r(p.temp)}°C και ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, με θερμική αίσθηση ${r(p.feels)}°C` : "") +
      `. Υγρασία ${r(p.humidity)}%, άνεμος ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Το σημερινό εύρος θερμοκρασίας είναι ${r(p.tMin)}–${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` με ${r(p.precipProb)}% πιθανότητα βροχόπτωσης.` : `, με ελάχιστη βροχόπτωση να αναμένεται.`)
        : ""),
    faqWeatherToday: (c) => `Τι καιρό κάνει σήμερα στην περιοχή ${c};`,
    faqTempNow: (c) => `Πόσους βαθμούς έχει τώρα η ${c};`,
    faqRain: (c) => `Θα βρέξει σήμερα στην ${c};`,
    faqTempA: (c, t, cond, f) => `Αυτή τη στιγμή η θερμοκρασία στην πόλη ${c} είναι ${t}°C — ${cond}${f != null ? `, ενώ η θερμική αίσθηση είναι ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Υπάρχει ${p}% πιθανότητα βροχής στην πόλη ${c} σήμερα, οπότε αξίζει να έχετε μια ομπρέλα πρόχειρη.` : `Η βροχή είναι απίθανη στην πόλη ${c} σήμερα — η πιθανότητα βροχόπτωσης είναι μόλις ${p}%, οπότε ο καιρός αναμένεται να παραμείνει στεγνός.`),
  },
  sk: {
    home: "Domov",
    freshness: "Živá predpoveď, priebežne aktualizovaná. Údaje: Open-Meteo & MET Norway.",
    feelsLike: "Pocitová teplota",
    next24h: (c) => `Najbližších 24 hodín – ${c}`,
    peakRain: (p) => `Najvyššia pravdepodobnosť dažďa počas najbližších 24 h: ${p} %.`,
    hourlyAria: (c) => `Hodinová predpoveď teploty pre ${c}`,
    airPollen: "Kvalita ovzdušia a peľ",
    forecast16: "16-dňová predpoveď",
    nearbyCities: "Mestá v okolí",
    sameNameElsewhere: "Rovnaký názov, iná obec",
    moreFor: (c) => `Viac o počasí – ${c}`,
    airQuality: "Kvalita ovzdušia",
    pollenForecast: "Peľová predpoveď",
    bestWeatherIn: (c) => `Najlepšie počasie v ${c}`,
    details: "Podrobnosti →",
    usAqi: "US AQI",
    breadcrumb: "Navigačná cesta",
    forecastRanges: "Obdobia predpovede",
    currentConditions: "Aktuálne podmienky",
    hourlyForecast: "Hodinová predpoveď",
    h1: (c, co) => `Počasie ${c}, ${co}`,
    metaTitle: (c) => `Počasie ${c} — dnes, po hodinách a na 16 dní`,
    metaDesc: (c, co) =>
      `Aktuálne počasie pre ${c}, ${co}: teplota, pocitová teplota, vlhkosť a vietor, hodinová aj 16-dňová predpoveď, kvalita ovzdušia, peľ a UV.`,
    facts: { temperature: "Teplota", feelsLike: "Pocitová teplota", humidity: "Vlhkosť", pressure: "Tlak", wind: "Vietor", cloud: "Oblačnosť", uv: "UV index", visibility: "Viditeľnosť" },
    summary: (p) =>
      `Aktuálne počasie v meste ${p.city}, ${p.country}: ${r(p.temp)}°C a ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, pocitovo ${r(p.feels)}°C` : "") +
      `. Vlhkosť ${r(p.humidity)}%, vietor ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Dnešné rozpätie teplôt je ${r(p.tMin)}–${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` s ${r(p.precipProb)}% pravdepodobnosťou zrážok.` : `, pričom sa očakáva málo zrážok.`)
        : ""),
    faqWeatherToday: (c) => `Aké je dnes počasie v ${c}?`,
    faqTempNow: (c) => `Aká je momentálne teplota v ${c}?`,
    faqRain: (c) => `Bude dnes v ${c} pršať?`,
    faqTempA: (c, t, cond, f) => `V meste ${c} je aktuálne ${t}°C — ${cond}${f != null ? `, pocitovo ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Pravdepodobnosť dažďa je dnes v meste ${c} ${p}%, takže sa oplatí mať dáždnik poruke.` : `Dážď je dnes v meste ${c} nepravdepodobný — pravdepodobnosť zrážok je len ${p}%, takže by malo zostať sucho.`),
  },
  sv: {
    home: "Hem",
    freshness: "Liveprognos som uppdateras löpande. Data: Open-Meteo & MET Norway.",
    feelsLike: "Känns som",
    next24h: (c) => `De närmaste 24 timmarna i ${c}`,
    peakRain: (p) => `Störst risk för regn de närmaste 24 h: ${p}%.`,
    hourlyAria: (c) => `Temperaturprognos timme för timme för ${c}`,
    airPollen: "Luftkvalitet & pollen",
    forecast16: "16-dygnsprognos",
    nearbyCities: "Närliggande städer",
    sameNameElsewhere: "Samma namn, annan ort",
    moreFor: (c) => `Mer om ${c}`,
    airQuality: "Luftkvalitet",
    pollenForecast: "Pollenprognos",
    bestWeatherIn: (c) => `Bäst väder i ${c}`,
    details: "Detaljer →",
    usAqi: "US AQI",
    breadcrumb: "Sökväg",
    forecastRanges: "Prognosintervall",
    currentConditions: "Aktuella förhållanden",
    hourlyForecast: "Timprognos",
    h1: (c, co) => `Väder i ${c}, ${co}`,
    metaTitle: (c) => `Väder i ${c} — idag, timme för timme och 16-dygnsprognos`,
    metaDesc: (c, co) =>
      `Liveväder för ${c}, ${co}: aktuell temperatur, känns som, luftfuktighet och vind, prognos timme för timme och för 16 dygn, luftkvalitet, pollen och UV.`,
    facts: { temperature: "Temperatur", feelsLike: "Känns som", humidity: "Luftfuktighet", pressure: "Lufttryck", wind: "Vind", cloud: "Molntäcke", uv: "UV-index", visibility: "Sikt" },
    summary: (p) =>
      `Aktuellt väder i ${p.city}, ${p.country}: ${r(p.temp)}°C och ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, känns som ${r(p.feels)}°C` : "") +
      `. Luftfuktighet ${r(p.humidity)}%, vind ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Dagens intervall är ${r(p.tMin)}–${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` med ${r(p.precipProb)}% risk för nederbörd.` : `, med lite nederbörd att vänta.`)
        : ""),
    faqWeatherToday: (c) => `Hur är vädret i ${c} idag?`,
    faqTempNow: (c) => `Vad är temperaturen i ${c} just nu?`,
    faqRain: (c) => `Regnar det i ${c} idag?`,
    faqTempA: (c, t, cond, f) => `Det är just nu ${t}°C i ${c} — ${cond}${f != null ? `, och det känns som ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Det är ${p}% risk för regn i ${c} idag, så det kan vara värt att ha ett paraply till hands.` : `Regn är osannolikt i ${c} idag — risken för nederbörd är bara ${p}%, så det bör hållas torrt.`),
  },
  fi: {
    home: "Etusivu",
    freshness: "Reaaliaikainen ennuste, päivittyy jatkuvasti. Tiedot: Open-Meteo & MET Norway.",
    feelsLike: "Tuntuu kuin",
    next24h: (c) => `Seuraavat 24 tuntia kohteessa ${c}`,
    peakRain: (p) => `Sateen suurin todennäköisyys seuraavan 24 tunnin aikana: ${p} %.`,
    hourlyAria: (c) => `Tuntikohtainen lämpötilaennuste kohteelle ${c}`,
    airPollen: "Ilmanlaatu ja siitepöly",
    forecast16: "16 päivän ennuste",
    nearbyCities: "Lähikaupungit",
    sameNameElsewhere: "Sama nimi, eri paikkakunta",
    moreFor: (c) => `Lisää kohteesta ${c}`,
    airQuality: "Ilmanlaatu",
    pollenForecast: "Siitepölyennuste",
    bestWeatherIn: (c) => `Paras sää kohteessa ${c}`,
    details: "Lisätiedot →",
    usAqi: "US AQI",
    breadcrumb: "Navigointipolku",
    forecastRanges: "Ennusteen vaihteluvälit",
    currentConditions: "Vallitseva sää",
    hourlyForecast: "Tuntiennuste",
    h1: (c, co) => `Sää kohteessa ${c}, ${co}`,
    metaTitle: (c) => `${c} sää — tänään, tunneittain ja 16 päivän ennuste`,
    metaDesc: (c, co) =>
      `Reaaliaikainen sää kohteessa ${c}, ${co}: nykyinen lämpötila, tuntuu kuin -arvo, ilmankosteus, tuuli sekä tunti- ja 16 päivän ennuste, ilmanlaatu, siitepöly ja UV.`,
    facts: { temperature: "Lämpötila", feelsLike: "Tuntuu kuin", humidity: "Ilmankosteus", pressure: "Ilmanpaine", wind: "Tuuli", cloud: "Pilvisyys", uv: "UV-indeksi", visibility: "Näkyvyys" },
    summary: (p) =>
      `Sää tällä hetkellä kohteessa ${p.city}, ${p.country}: ${r(p.temp)}°C ja ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, tuntuu kuin ${r(p.feels)}°C` : "") +
      `. Ilmankosteus ${r(p.humidity)}%, tuuli ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Päivän lämpötila vaihtelee välillä ${r(p.tMin)}–${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` ja sateen todennäköisyys on ${r(p.precipProb)}%.` : `, ja sadetta on odotettavissa vain vähän.`)
        : ""),
    faqWeatherToday: (c) => `Millainen sää on kohteessa ${c} tänään?`,
    faqTempNow: (c) => `Mikä on lämpötila kohteessa ${c} juuri nyt?`,
    faqRain: (c) => `Sataako kohteessa ${c} tänään?`,
    faqTempA: (c, t, cond, f) => `Kohteessa ${c} on tällä hetkellä ${t}°C — ${cond}${f != null ? `, ja tuntuu kuin ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Sateen todennäköisyys kohteessa ${c} on tänään ${p} %, joten sateenvarjo kannattaa pitää mukana.` : `Sade on epätodennäköistä kohteessa ${c} tänään — sateen todennäköisyys on vain ${p} %, joten sään pitäisi pysyä poutaisena.`),
  },
  nb: {
    home: "Hjem",
    freshness: "Sanntidsvarsel, oppdateres fortløpende. Data: Open-Meteo & MET Norway.",
    feelsLike: "Føles som",
    next24h: (c) => `Neste 24 timer i ${c}`,
    peakRain: (p) => `Størst sjanse for nedbør de neste 24 t: ${p}%.`,
    hourlyAria: (c) => `Temperaturvarsel time for time for ${c}`,
    airPollen: "Luftkvalitet og pollen",
    forecast16: "16-dagersvarsel",
    nearbyCities: "Byer i nærheten",
    sameNameElsewhere: "Samme navn, annet sted",
    moreFor: (c) => `Mer for ${c}`,
    airQuality: "Luftkvalitet",
    pollenForecast: "Pollenvarsel",
    bestWeatherIn: (c) => `Best vær i ${c}`,
    details: "Detaljer →",
    usAqi: "US AQI",
    breadcrumb: "Brødsmuler",
    forecastRanges: "Varselperioder",
    currentConditions: "Forhold nå",
    hourlyForecast: "Værvarsel per time",
    h1: (c, co) => `Vær i ${c}, ${co}`,
    metaTitle: (c) => `${c} vær — i dag, time for time og 16-dagersvarsel`,
    metaDesc: (c, co) =>
      `Sanntidsvær for ${c}, ${co}: aktuell temperatur, følt temperatur, luftfuktighet, vind, varsel time for time og 16-dagersvarsel, luftkvalitet, pollen og UV.`,
    facts: { temperature: "Temperatur", feelsLike: "Føles som", humidity: "Luftfuktighet", pressure: "Lufttrykk", wind: "Vind", cloud: "Skydekke", uv: "UV-indeks", visibility: "Sikt" },
    summary: (p) =>
      `Aktuelt vær i ${p.city}, ${p.country}: ${r(p.temp)}°C og ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, føles som ${r(p.feels)}°C` : "") +
      `. Luftfuktighet ${r(p.humidity)}%, vind ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Dagens temperaturer ligger mellom ${r(p.tMin)} og ${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` med ${r(p.precipProb)}% sjanse for nedbør.` : `, og det ventes lite nedbør.`)
        : ""),
    faqWeatherToday: (c) => `Hvordan er været i ${c} i dag?`,
    faqTempNow: (c) => `Hva er temperaturen i ${c} akkurat nå?`,
    faqRain: (c) => `Blir det regn i ${c} i dag?`,
    faqTempA: (c, t, cond, f) => `Det er for øyeblikket ${t}°C i ${c} — ${cond}${f != null ? `, og det føles som ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Det er ${p}% sjanse for regn i ${c} i dag, så det kan være lurt å ha paraplyen for hånden.` : `Det er lite sannsynlig med regn i ${c} i dag — nedbørsjansen er bare ${p}%, så det bør holde seg tørt.`),
  },
  bg: {
    home: "Начало",
    freshness: "Прогноза на живо, с постоянно обновяване. Данни: Open-Meteo и MET Norway.",
    feelsLike: "Усеща се като",
    next24h: (c) => `Следващите 24 часа в ${c}`,
    peakRain: (p) => `Най-висока вероятност за дъжд в следващите 24 ч: ${p}%.`,
    hourlyAria: (c) => `Почасова прогноза за температурата в ${c}`,
    airPollen: "Качество на въздуха и полен",
    forecast16: "16-дневна прогноза",
    nearbyCities: "Близки градове",
    sameNameElsewhere: "Същото име, друго място",
    moreFor: (c) => `Още за ${c}`,
    airQuality: "Качество на въздуха",
    pollenForecast: "Прогноза за полена",
    bestWeatherIn: (c) => `Най-хубавото време в ${c}`,
    details: "Подробности →",
    usAqi: "US AQI",
    breadcrumb: "Навигационна пътека",
    forecastRanges: "Интервали на прогнозата",
    currentConditions: "Текущи условия",
    hourlyForecast: "Почасова прогноза",
    h1: (c, co) => `Времето в ${c}, ${co}`,
    metaTitle: (c) => `Времето в ${c} — днес, почасова и 16-дневна прогноза`,
    metaDesc: (c, co) =>
      `Времето на живо за ${c}, ${co}: текуща температура, усещане, влажност, вятър, почасова и 16-дневна прогноза, качество на въздуха, полен и UV.`,
    facts: { temperature: "Температура", feelsLike: "Усеща се като", humidity: "Влажност", pressure: "Налягане", wind: "Вятър", cloud: "Облачност", uv: "UV индекс", visibility: "Видимост" },
    summary: (p) =>
      `Текущо време в ${p.city}, ${p.country}: ${r(p.temp)}°C и ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, усеща се като ${r(p.feels)}°C` : "") +
      `. Влажност ${r(p.humidity)}%, вятър ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Днешните стойности са между ${r(p.tMin)} и ${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` с ${r(p.precipProb)}% вероятност за валежи.` : `, като се очакват слаби валежи.`)
        : ""),
    faqWeatherToday: (c) => `Какво е времето в ${c} днес?`,
    faqTempNow: (c) => `Каква е температурата в ${c} сега?`,
    faqRain: (c) => `Ще вали ли дъжд в ${c} днес?`,
    faqTempA: (c, t, cond, f) => `В момента в ${c} е ${t}°C — ${cond}${f != null ? `, а усещането е за ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Вероятността за дъжд в ${c} днес е ${p}%, така че е добре да носите чадър.` : `Дъжд в ${c} днес е малко вероятен — вероятността за валежи е едва ${p}%, така че времето би трябвало да остане сухо.`),
  },
  hr: {
    home: "Početna",
    freshness: "Prognoza uživo, neprekidno ažurirana. Podaci: Open-Meteo & MET Norway.",
    feelsLike: "Osjeća se kao",
    next24h: (c) => `Sljedeća 24 sata u ${c}`,
    peakRain: (p) => `Najveća vjerojatnost kiše u sljedeća 24 h: ${p}%.`,
    hourlyAria: (c) => `Prognoza temperature po satima za ${c}`,
    airPollen: "Kvaliteta zraka i pelud",
    forecast16: "16-dnevna prognoza",
    nearbyCities: "Obližnji gradovi",
    sameNameElsewhere: "Isto ime, drugo mjesto",
    moreFor: (c) => `Više o ${c}`,
    airQuality: "Kvaliteta zraka",
    pollenForecast: "Prognoza peludi",
    bestWeatherIn: (c) => `Najbolje vrijeme u ${c}`,
    details: "Pojedinosti →",
    usAqi: "US AQI",
    breadcrumb: "Navigacijska putanja",
    forecastRanges: "Rasponi prognoze",
    currentConditions: "Trenutačni uvjeti",
    hourlyForecast: "Satna prognoza",
    h1: (c, co) => `Vrijeme u ${c}, ${co}`,
    metaTitle: (c) => `Vrijeme ${c} — danas, po satima i 16-dnevna prognoza`,
    metaDesc: (c, co) =>
      `Vrijeme uživo za ${c}, ${co}: trenutna temperatura, osjet topline, vlažnost, vjetar, prognoza po satima i za 16 dana, kvaliteta zraka, pelud i UV.`,
    facts: { temperature: "Temperatura", feelsLike: "Osjeća se kao", humidity: "Vlažnost", pressure: "Tlak", wind: "Vjetar", cloud: "Naoblaka", uv: "UV indeks", visibility: "Vidljivost" },
    summary: (p) =>
      `Trenutačno vrijeme u gradu ${p.city}, ${p.country}: ${r(p.temp)}°C i ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, osjeća se kao ${r(p.feels)}°C` : "") +
      `. Vlažnost ${r(p.humidity)}%, vjetar ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Današnji raspon temperature je ${r(p.tMin)}–${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` uz ${r(p.precipProb)}% vjerojatnosti oborina.` : `, uz malo očekivanih oborina.`)
        : ""),
    faqWeatherToday: (c) => `Kakvo je vrijeme danas u ${c}?`,
    faqTempNow: (c) => `Kolika je trenutna temperatura u ${c}?`,
    faqRain: (c) => `Hoće li danas padati kiša u ${c}?`,
    faqTempA: (c, t, cond, f) => `U gradu ${c} trenutačno je ${t}°C — ${cond}${f != null ? `, a osjeća se kao ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Vjerojatnost kiše danas u gradu ${c} iznosi ${p}%, pa je dobro imati kišobran pri ruci.` : `Kiša je danas u gradu ${c} malo vjerojatna — vjerojatnost oborina iznosi tek ${p}%, pa bi trebalo ostati suho.`),
  },
  lv: {
    home: "Sākums",
    freshness: "Tiešraides prognoze, tiek atjaunināta nepārtraukti. Dati: Open-Meteo un MET Norway.",
    feelsLike: "Sajūtas temperatūra",
    next24h: (c) => `Nākamās 24 stundas ${c}`,
    peakRain: (p) => `Maksimālā lietus iespējamība nākamajās 24 h: ${p}%.`,
    hourlyAria: (c) => `${c} stundu temperatūras prognoze`,
    airPollen: "Gaisa kvalitāte un ziedputekšņi",
    forecast16: "16 dienu prognoze",
    nearbyCities: "Tuvākās pilsētas",
    sameNameElsewhere: "Tāds pats nosaukums, cita vieta",
    moreFor: (c) => `Vairāk par ${c}`,
    airQuality: "Gaisa kvalitāte",
    pollenForecast: "Ziedputekšņu prognoze",
    bestWeatherIn: (c) => `Labākais laiks ${c}`,
    details: "Sīkāk →",
    usAqi: "ASV AQI",
    breadcrumb: "Navigācijas ceļš",
    forecastRanges: "Prognozes diapazoni",
    currentConditions: "Pašreizējie apstākļi",
    hourlyForecast: "Stundas prognoze",
    h1: (c, co) => `Laika prognoze ${c}, ${co}`,
    metaTitle: (c) => `${c} laikapstākļi — šodien, stundu un 16 dienu prognoze`,
    metaDesc: (c, co) =>
      `Aktuālais laiks ${c}, ${co}: pašreizējā un sajūtu temperatūra, mitrums, vējš, stundu un 16 dienu prognoze, gaisa kvalitāte, ziedputekšņi un UV.`,
    facts: { temperature: "Temperatūra", feelsLike: "Sajūtas temperatūra", humidity: "Mitrums", pressure: "Spiediens", wind: "Vējš", cloud: "Mākoņainība", uv: "UV indekss", visibility: "Redzamība" },
    summary: (p) =>
      `Pašreizējie laikapstākļi pilsētā ${p.city}, ${p.country}: ${r(p.temp)}°C, ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, sajūtu temperatūra ${r(p.feels)}°C` : "") +
      `. Mitrums ${r(p.humidity)}%, vējš ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Šodienas temperatūra svārstās no ${r(p.tMin)} līdz ${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` ar ${r(p.precipProb)}% nokrišņu iespējamību.` : `, gaidāmi nelieli nokrišņi vai to nebūs.`)
        : ""),
    faqWeatherToday: (c) => `Kādi laikapstākļi šodien ir ${c}?`,
    faqTempNow: (c) => `Kāda šobrīd ir temperatūra ${c}?`,
    faqRain: (c) => `Vai ${c} šodien līs?`,
    faqTempA: (c, t, cond, f) => `Šobrīd pilsētā ${c} ir ${t}°C — ${cond}${f != null ? `, un sajūtu temperatūra ir ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Šodien pilsētā ${c} lietus iespējamība ir ${p}%, tāpēc ir vērts paņemt līdzi lietussargu.` : `Šodien pilsētā ${c} lietus ir maz ticams — nokrišņu iespējamība ir tikai ${p}%, tāpēc laikam vajadzētu palikt sausam.`),

  },
  et: {
    home: "Avaleht",
    freshness: "Reaalajas prognoos, pidevalt uuendatav. Andmed: Open-Meteo & MET Norway.",
    feelsLike: "Tundub nagu",
    next24h: (c) => `Järgmised 24 tundi: ${c}`,
    peakRain: (p) => `Suurim vihmatõenäosus järgmise 24 tunni jooksul: ${p}%.`,
    hourlyAria: (c) => `Tunnipõhine temperatuuriprognoos: ${c}`,
    airPollen: "Õhukvaliteet ja õietolm",
    forecast16: "16 päeva prognoos",
    nearbyCities: "Lähedased linnad",
    sameNameElsewhere: "Sama nimi, teine koht",
    moreFor: (c) => `Rohkem ${c} kohta`,
    airQuality: "Õhukvaliteet",
    pollenForecast: "Õietolmuprognoos",
    bestWeatherIn: (c) => `Parim ilm: ${c}`,
    details: "Üksikasjad →",
    usAqi: "US AQI",
    breadcrumb: "Navigeerimisrada",
    forecastRanges: "Prognoosi vahemikud",
    currentConditions: "Praegused tingimused",
    hourlyForecast: "Tunniprognoos",
    h1: (c, co) => `Ilm: ${c}, ${co}`,
    metaTitle: (c) => `${c} ilm — täna, tunnipõhine ja 16 päeva prognoos`,
    metaDesc: (c, co) =>
      `Reaalajas ilm asukohas ${c}, ${co}: praegune temperatuur, tunnetuslik temperatuur, õhuniiskus, tuul, tunni- ja 16 päeva prognoos, õhukvaliteet, õietolm ja UV.`,
    facts: { temperature: "Temperatuur", feelsLike: "Tundub nagu", humidity: "Õhuniiskus", pressure: "Õhurõhk", wind: "Tuul", cloud: "Pilvisus", uv: "UV-indeks", visibility: "Nähtavus" },
    summary: (p) =>
      `Praegune ilm linnas ${p.city}, ${p.country}: ${r(p.temp)}°C ja ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, tundub nagu ${r(p.feels)}°C` : "") +
      `. Õhuniiskus ${r(p.humidity)}%, tuul ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Tänane temperatuurivahemik on ${r(p.tMin)}–${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` ja sademete tõenäosus on ${r(p.precipProb)}%.` : `, sademeid on oodata vähe.`)
        : ""),
    faqWeatherToday: (c) => `Milline on täna ilm asukohas ${c}?`,
    faqTempNow: (c) => `Milline on praegu temperatuur asukohas ${c}?`,
    faqRain: (c) => `Kas täna sajab ${c}-s?`,
    faqTempA: (c, t, cond, f) => `Praegu on linnas ${c} ${t}°C — ${cond}${f != null ? `, ja tundub nagu ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Täna on linnas ${c} vihma tõenäosus ${p}%, seega tasub vihmavari kaasa võtta.` : `Täna on vihm linnas ${c} ebatõenäoline — sademete tõenäosus on vaid ${p}%, seega peaks ilm kuivaks jääma.`),
  },
  ca: {
    home: "Inici",
    freshness: "Previsió en directe, actualitzada contínuament. Dades: Open-Meteo & MET Norway.",
    feelsLike: "Sensació tèrmica",
    next24h: (c) => `Pròximes 24 hores a ${c}`,
    peakRain: (p) => `Probabilitat màxima de pluja en les pròximes 24 h: ${p}%.`,
    hourlyAria: (c) => `Previsió de temperatura horària per a ${c}`,
    airPollen: "Qualitat de l'aire i pol·len",
    forecast16: "Previsió a 16 dies",
    nearbyCities: "Ciutats properes",
    sameNameElsewhere: "Mateix nom, un altre lloc",
    moreFor: (c) => `Més sobre ${c}`,
    airQuality: "Qualitat de l'aire",
    pollenForecast: "Previsió de pol·len",
    bestWeatherIn: (c) => `El millor temps a ${c}`,
    details: "Detalls →",
    usAqi: "US AQI",
    breadcrumb: "Ruta de navegació",
    forecastRanges: "Rangs de previsió",
    currentConditions: "Condicions actuals",
    hourlyForecast: "Previsió per hores",
    h1: (c, co) => `El temps a ${c}, ${co}`,
    metaTitle: (c) => `El temps a ${c} — Avui, per hores i a 16 dies`,
    metaDesc: (c, co) =>
      `El temps en directe a ${c}, ${co}: temperatura actual, sensació tèrmica, humitat, vent i la previsió horària i a 16 dies, amb qualitat de l'aire, pol·len i UV.`,
    facts: { temperature: "Temperatura", feelsLike: "Sensació tèrmica", humidity: "Humitat", pressure: "Pressió", wind: "Vent", cloud: "Nuvolositat", uv: "Índex UV", visibility: "Visibilitat" },
    summary: (p) =>
      `El temps actual a ${p.city}, ${p.country}: ${r(p.temp)}°C i ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, amb una sensació de ${r(p.feels)}°C` : "") +
      `. Humitat ${r(p.humidity)}%, vent de ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Avui les temperatures oscil·len entre els ${r(p.tMin)} i els ${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` amb un ${r(p.precipProb)}% de probabilitat de precipitació.` : `, amb poca precipitació prevista.`)
        : ""),
    faqWeatherToday: (c) => `Quin temps fa a ${c} avui?`,
    faqTempNow: (c) => `Quina temperatura fa a ${c} ara mateix?`,
    faqRain: (c) => `Plourà a ${c} avui?`,
    faqTempA: (c, t, cond, f) => `Actualment fa ${t}°C a ${c} — ${cond}${f != null ? `, i la sensació tèrmica és de ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Avui hi ha un ${p}% de probabilitat de pluja a ${c}, així que val la pena portar un paraigua a mà.` : `Avui és poc probable que plogui a ${c} — la probabilitat de precipitació és de només el ${p}%, així que el temps hauria de mantenir-se sec.`),
  },
  is: {
    home: "Heim",
    freshness: "Rauntímaspá í sífelldri uppfærslu. Gögn frá Open-Meteo og MET Norway.",
    feelsLike: "Upplifun",
    next24h: (c) => `Næstu sólarhringur í ${c}`,
    peakRain: (p) => `Mestar rigningarlíkur næsta sólarhring: ${p}%.`,
    hourlyAria: (c) => `Klukkustundarspá um hita fyrir ${c}`,
    airPollen: "Loftgæði og frjókorn",
    forecast16: "16 daga spá",
    nearbyCities: "Nálægar borgir",
    sameNameElsewhere: "Sama nafn, annar staður",
    moreFor: (c) => `Meira fyrir ${c}`,
    airQuality: "Loftgæði",
    pollenForecast: "Frjókornaspá",
    bestWeatherIn: (c) => `Besta veðrið í ${c}`,
    details: "Nánar →",
    usAqi: "US AQI",
    breadcrumb: "Slóð",
    forecastRanges: "Spátímabil",
    currentConditions: "Núverandi aðstæður",
    hourlyForecast: "Klukkustundarspá",
    h1: (c, co) => `Veður í ${c}, ${co}`,
    metaTitle: (c) => `Veður í ${c} — í dag, klukkustundar- og 16 daga spá`,
    metaDesc: (c, co) =>
      `Veður í ${c}, ${co} í rauntíma: hiti núna, upplifun, raki, vindur, klukkustundar- og 16 daga spá, loftgæði, frjókorn og UV.`,
    facts: { temperature: "Hitastig", feelsLike: "Upplifað hitastig", humidity: "Raki", pressure: "Loftþrýstingur", wind: "Vindur", cloud: "Skýjahula", uv: "UV-stuðull", visibility: "Skyggni" },
    summary: (p) =>
      `Veðrið núna í ${p.city}, ${p.country}: ${r(p.temp)}°C og ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, upplifað sem ${r(p.feels)}°C` : "") +
      `. Raki ${r(p.humidity)}%, vindur ${r(p.wind)} km/klst ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Hitabilið í dag er ${r(p.tMin)}–${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` með ${r(p.precipProb)}% líkur á úrkomu.` : `, en lítil úrkoma er væntanleg.`)
        : ""),
    faqWeatherToday: (c) => `Hvernig er veðrið í ${c} í dag?`,
    faqTempNow: (c) => `Hvert er hitastigið í ${c} núna?`,
    faqRain: (c) => `Rignir í ${c} í dag?`,
    faqTempA: (c, t, cond, f) => `Núna eru ${t}°C í ${c} — ${cond}${f != null ? `, og það upplifast sem ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Það eru ${p}% líkur á rigningu í ${c} í dag, svo það borgar sig að hafa regnhlíf við höndina.` : `Ólíklegt er að rigni í ${c} í dag — líkurnar á úrkomu eru aðeins ${p}%, svo það ætti að haldast þurrt.`),
  },
  tr: {
    home: "Ana Sayfa",
    freshness: "Canlı hava tahmini, sürekli güncellenir. Veri: Open-Meteo & MET Norway.",
    feelsLike: "Hissedilen",
    next24h: (c) => `${c} için Önümüzdeki 24 Saat`,
    peakRain: (p) => `Önümüzdeki 24 saatteki en yüksek yağmur olasılığı: %${p}.`,
    hourlyAria: (c) => `${c} için saatlik sıcaklık tahmini`,
    airPollen: "Hava Kalitesi ve Polen",
    forecast16: "16 Günlük Tahmin",
    nearbyCities: "Yakındaki Şehirler",
    sameNameElsewhere: "Aynı ad, başka bir yer",
    moreFor: (c) => `${c} için daha fazlası`,
    airQuality: "Hava kalitesi",
    pollenForecast: "Polen tahmini",
    bestWeatherIn: (c) => `${c} için en iyi hava koşulları`,
    details: "Ayrıntılar →",
    usAqi: "US AQI",
    breadcrumb: "Gezinme yolu",
    forecastRanges: "Tahmin aralıkları",
    currentConditions: "Güncel koşullar",
    hourlyForecast: "Saatlik tahmin",
    h1: (c, co) => `${c}, ${co} Hava Durumu`,
    metaTitle: (c) => `${c} Hava Durumu — Bugün, Saatlik ve 16 Günlük Tahmin`,
    metaDesc: (c, co) =>
      `${c}, ${co} için güncel hava durumu: anlık sıcaklık, hissedilen sıcaklık, nem, rüzgâr, saatlik ve 16 günlük tahmin, hava kalitesi, polen ve UV.`,
    facts: { temperature: "Sıcaklık", feelsLike: "Hissedilen", humidity: "Nem", pressure: "Basınç", wind: "Rüzgâr", cloud: "Bulutluluk", uv: "UV indeksi", visibility: "Görüş mesafesi" },
    summary: (p) =>
      `${p.city}, ${p.country} için güncel hava durumu: ${r(p.temp)}°C ve ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, hissedilen ${r(p.feels)}°C` : "") +
      `. Nem %${r(p.humidity)}, rüzgâr ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Bugünün sıcaklık aralığı ${r(p.tMin)}–${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` ve %${r(p.precipProb)} yağış olasılığı var.` : `, çok az yağış bekleniyor.`)
        : ""),
    faqWeatherToday: (c) => `${c} şehrinde bugün hava nasıl?`,
    faqTempNow: (c) => `${c} şehrinde sıcaklık şu anda kaç derece?`,
    faqRain: (c) => `${c} şehrinde bugün yağmur yağacak mı?`,
    faqTempA: (c, t, cond, f) => `${c} şehrinde şu anda hava ${t}°C — ${cond}${f != null ? `, hissedilen ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `${c} şehrinde bugün %${p} yağmur olasılığı var, bu nedenle yanınızda bir şemsiye bulundurmanızda fayda var.` : `${c} şehrinde bugün yağmur ihtimali düşük — yağış olasılığı yalnızca %${p}, dolayısıyla havanın kuru geçmesi bekleniyor.`),
  },
  ar: {
    home: "الرئيسية",
    freshness: "توقعات حية، تُحدَّث باستمرار. البيانات: Open-Meteo & MET Norway.",
    feelsLike: "الإحساس الحراري",
    next24h: (c) => `الساعات الـ 24 القادمة في ${c}`,
    peakRain: (p) => `أعلى احتمال للمطر خلال الـ 24 ساعة القادمة: ${p}%.`,
    hourlyAria: (c) => `توقعات درجة الحرارة بالساعة في ${c}`,
    airPollen: "جودة الهواء وحبوب اللقاح",
    forecast16: "توقعات 16 يومًا",
    nearbyCities: "المدن القريبة",
    sameNameElsewhere: "الاسم نفسه، مكان آخر",
    moreFor: (c) => `المزيد عن ${c}`,
    airQuality: "جودة الهواء",
    pollenForecast: "توقعات حبوب اللقاح",
    bestWeatherIn: (c) => `أفضل طقس في ${c}`,
    details: "التفاصيل ←",
    usAqi: "US AQI",
    breadcrumb: "شريط التنقل",
    forecastRanges: "نطاقات التوقعات",
    currentConditions: "الأحوال الحالية",
    hourlyForecast: "التوقعات الساعية",
    h1: (c, co) => `الطقس في ${c}، ${co}`,
    metaTitle: (c) => `طقس ${c} — اليوم وبالساعة وتوقعات 16 يومًا`,
    metaDesc: (c, co) =>
      `طقس ${c}، ${co} مباشرةً: درجة الحرارة الحالية والإحساس الحراري والرطوبة والرياح، مع التوقعات بالساعة ولـ 16 يومًا وجودة الهواء وحبوب اللقاح والأشعة فوق البنفسجية.`,
    facts: { temperature: "درجة الحرارة", feelsLike: "تبدو وكأنها", humidity: "الرطوبة", pressure: "الضغط الجوي", wind: "الرياح", cloud: "الغطاء السحابي", uv: "مؤشر الأشعة فوق البنفسجية", visibility: "مدى الرؤية" },
    summary: (p) =>
      `الطقس الحالي في ${p.city}، ${p.country}: ${r(p.temp)}°C و${p.cond.toLowerCase()}` +
      (p.feels != null ? `، مع إحساس حراري يعادل ${r(p.feels)}°C` : "") +
      `. الرطوبة ${r(p.humidity)}%، والرياح ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` تتراوح درجات الحرارة اليوم بين ${r(p.tMin)} و${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` مع احتمال هطول بنسبة ${r(p.precipProb)}%.` : `، مع توقّع هطول ضئيل.`)
        : ""),
    faqWeatherToday: (c) => `ما حالة الطقس في ${c} اليوم؟`,
    faqTempNow: (c) => `كم درجة الحرارة في ${c} الآن؟`,
    faqRain: (c) => `هل ستمطر في ${c} اليوم؟`,
    faqTempA: (c, t, cond, f) => `تبلغ درجة الحرارة حاليًا ${t}°C في ${c} — ${cond}${f != null ? `، مع إحساس حراري يعادل ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `تبلغ احتمالية هطول المطر في ${c} اليوم ${p}%، لذا يُستحسن اصطحاب مظلة تحسّبًا.` : `هطول المطر غير مرجَّح في ${c} اليوم، إذ لا تتجاوز احتمالية الهطول ${p}%، ومن المتوقّع أن يظلّ الجو جافًا.`),
  },
  cs: {
    home: "Domů",
    freshness: "Živá předpověď, průběžně aktualizovaná. Data: Open-Meteo & MET Norway.",
    feelsLike: "Pocitová teplota",
    next24h: (c) => `Příštích 24 hodin v ${c}`,
    peakRain: (p) => `Nejvyšší pravděpodobnost deště v příštích 24 h: ${p} %.`,
    hourlyAria: (c) => `Hodinová předpověď teploty pro ${c}`,
    airPollen: "Kvalita ovzduší a pyl",
    forecast16: "16denní předpověď",
    nearbyCities: "Města v okolí",
    sameNameElsewhere: "Stejný název, jiná obec",
    moreFor: (c) => `Více o počasí v ${c}`,
    airQuality: "Kvalita ovzduší",
    pollenForecast: "Pylová předpověď",
    bestWeatherIn: (c) => `Nejlepší počasí v ${c}`,
    details: "Podrobnosti →",
    usAqi: "US AQI",
    breadcrumb: "Drobečková navigace",
    forecastRanges: "Rozsahy předpovědi",
    currentConditions: "Aktuální podmínky",
    hourlyForecast: "Hodinová předpověď",
    h1: (c, co) => `Počasí v ${c}, ${co}`,
    metaTitle: (c) => `Počasí ${c} — dnes, po hodinách a na 16 dní`,
    metaDesc: (c, co) =>
      `Živé počasí pro ${c}, ${co}: aktuální i pocitová teplota, vlhkost, vítr, hodinová a 16denní předpověď, kvalita ovzduší, pyl a UV.`,
    facts: { temperature: "Teplota", feelsLike: "Pocitová teplota", humidity: "Vlhkost", pressure: "Tlak", wind: "Vítr", cloud: "Oblačnost", uv: "UV index", visibility: "Viditelnost" },
    summary: (p) =>
      `Aktuální počasí v ${p.city}, ${p.country}: ${r(p.temp)} °C a ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, pocitově ${r(p.feels)} °C` : "") +
      `. Vlhkost ${r(p.humidity)} %, vítr ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Dnešní rozmezí je ${r(p.tMin)}–${r(p.tMax)} °C` + (p.precipProb && p.precipProb > 0 ? ` s ${r(p.precipProb)}% pravděpodobností srážek.` : `, přičemž se očekává jen málo srážek.`)
        : ""),
    faqWeatherToday: (c) => `Jaké je dnes počasí v ${c}?`,
    faqTempNow: (c) => `Jaká je právě teď teplota v ${c}?`,
    faqRain: (c) => `Bude v ${c} dnes pršet?`,
    faqTempA: (c, t, cond, f) => `V ${c} je momentálně ${t} °C — ${cond}${f != null ? `, pocitově ${f} °C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Dnes je v ${c} ${p}% pravděpodobnost deště, takže se vyplatí mít deštník po ruce.` : `Déšť je dnes v ${c} nepravděpodobný — pravděpodobnost srážek je jen ${p} %, takže by mělo zůstat sucho.`),
  },
  hu: {
    home: "Főoldal",
    freshness: "Élő előrejelzés, folyamatosan frissül. Adatok: Open-Meteo & MET Norway.",
    feelsLike: "Hőérzet",
    next24h: (c) => `A következő 24 óra – ${c}`,
    peakRain: (p) => `Legnagyobb esőesély a következő 24 órában: ${p}%.`,
    hourlyAria: (c) => `${c} óránkénti hőmérséklet-előrejelzése`,
    airPollen: "Levegőminőség és pollen",
    forecast16: "16 napos előrejelzés",
    nearbyCities: "Közeli városok",
    sameNameElsewhere: "Ugyanaz a név, másik település",
    moreFor: (c) => `Továbbiak – ${c}`,
    airQuality: "Levegőminőség",
    pollenForecast: "Pollenelőrejelzés",
    bestWeatherIn: (c) => `Mikor a legjobb az idő ${c} városában`,
    details: "Részletek →",
    usAqi: "US AQI",
    breadcrumb: "Morzsamenü",
    forecastRanges: "Előrejelzési időtávok",
    currentConditions: "Jelenlegi időjárás",
    hourlyForecast: "Órás előrejelzés",
    h1: (c, co) => `Időjárás – ${c}, ${co}`,
    metaTitle: (c) => `${c} időjárása — mai, óránkénti és 16 napos előrejelzés`,
    metaDesc: (c, co) =>
      `${c} (${co}) élő időjárása: aktuális hőmérséklet, hőérzet, páratartalom és szél, óránkénti és 16 napos előrejelzés, levegőminőség, pollen és UV.`,
    facts: { temperature: "Hőmérséklet", feelsLike: "Hőérzet", humidity: "Páratartalom", pressure: "Légnyomás", wind: "Szél", cloud: "Felhőzet", uv: "UV-index", visibility: "Látótávolság" },
    summary: (p) =>
      `Jelenlegi időjárás itt: ${p.city}, ${p.country}: ${r(p.temp)}°C, ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, hőérzet ${r(p.feels)}°C` : "") +
      `. Páratartalom ${r(p.humidity)}%, szél ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` A mai hőmérséklet ${r(p.tMin)}–${r(p.tMax)}°C között alakul` + (p.precipProb && p.precipProb > 0 ? `, ${r(p.precipProb)}%-os csapadékeséllyel.` : `, alig várható csapadékkal.`)
        : ""),
    faqWeatherToday: (c) => `Milyen idő van ma ${c} városában?`,
    faqTempNow: (c) => `Mennyi most a hőmérséklet ${c} városában?`,
    faqRain: (c) => `Esni fog ma ${c} városában?`,
    faqTempA: (c, t, cond, f) => `Jelenleg ${t}°C van itt: ${c} — ${cond}${f != null ? `, a hőérzet pedig ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Ma ${p}% az eső esélye itt: ${c}, ezért érdemes esernyőt tartani magunknál.` : `Ma valószínűleg nem lesz eső itt: ${c} — a csapadék esélye mindössze ${p}%, így várhatóan száraz marad az idő.`),
  },
  da: {
    home: "Hjem",
    freshness: "Live-prognose, opdateres løbende. Data: Open-Meteo & MET Norway.",
    feelsLike: "Føles som",
    next24h: (c) => `De næste 24 timer i ${c}`,
    peakRain: (p) => `Højeste regnsandsynlighed de næste 24 t: ${p}%.`,
    hourlyAria: (c) => `Time-for-time temperaturprognose for ${c}`,
    airPollen: "Luftkvalitet & pollen",
    forecast16: "16-dages prognose",
    nearbyCities: "Byer i nærheden",
    sameNameElsewhere: "Samme navn, et andet sted",
    moreFor: (c) => `Mere for ${c}`,
    airQuality: "Luftkvalitet",
    pollenForecast: "Pollenprognose",
    bestWeatherIn: (c) => `Bedste vejr i ${c}`,
    details: "Detaljer →",
    usAqi: "US AQI",
    breadcrumb: "Brødkrummesti",
    forecastRanges: "Prognoseintervaller",
    currentConditions: "Aktuelle forhold",
    hourlyForecast: "Time-for-time-prognose",
    h1: (c, co) => `Vejret i ${c}, ${co}`,
    metaTitle: (c) => `Vejret i ${c} — i dag, time for time & 16-dages prognose`,
    metaDesc: (c, co) =>
      `Live-vejr for ${c}, ${co}: aktuel temperatur, følt temperatur, luftfugtighed, vind samt time-for-time- og 16-dages prognose, luftkvalitet, pollen og UV.`,
    facts: { temperature: "Temperatur", feelsLike: "Føles som", humidity: "Luftfugtighed", pressure: "Lufttryk", wind: "Vind", cloud: "Skydække", uv: "UV-indeks", visibility: "Sigtbarhed" },
    summary: (p) =>
      `Aktuelt vejr i ${p.city}, ${p.country}: ${r(p.temp)}°C og ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, føles som ${r(p.feels)}°C` : "") +
      `. Luftfugtighed ${r(p.humidity)}%, vind ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Dagens temperaturinterval er ${r(p.tMin)}–${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` med ${r(p.precipProb)}% risiko for nedbør.` : `, og der ventes kun lidt nedbør.`)
        : ""),
    faqWeatherToday: (c) => `Hvordan er vejret i ${c} i dag?`,
    faqTempNow: (c) => `Hvad er temperaturen i ${c} lige nu?`,
    faqRain: (c) => `Kommer det til at regne i ${c} i dag?`,
    faqTempA: (c, t, cond, f) => `Det er i øjeblikket ${t}°C i ${c} — ${cond}${f != null ? `, og det føles som ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Der er ${p}% risiko for regn i ${c} i dag, så det kan betale sig at have en paraply med.` : `Regn er usandsynligt i ${c} i dag — risikoen for nedbør er kun ${p}%, så det bør holde tørt.`),
  },
  sl: {
    home: "Domov",
    freshness: "Napoved v živo, posodobljena sproti. Podatki: Open-Meteo & MET Norway.",
    feelsLike: "Občutek kot",
    next24h: (c) => `Naslednjih 24 ur v ${c}`,
    peakRain: (p) => `Največja verjetnost dežja v naslednjih 24 h: ${p}%.`,
    hourlyAria: (c) => `Urna napoved temperature za ${c}`,
    airPollen: "Kakovost zraka in cvetni prah",
    forecast16: "16-dnevna napoved",
    nearbyCities: "Bližnja mesta",
    sameNameElsewhere: "Isto ime, drug kraj",
    moreFor: (c) => `Več za ${c}`,
    airQuality: "Kakovost zraka",
    pollenForecast: "Napoved cvetnega prahu",
    bestWeatherIn: (c) => `Najlepše vreme v ${c}`,
    details: "Podrobnosti →",
    usAqi: "US AQI",
    breadcrumb: "Drobtinična pot",
    forecastRanges: "Razponi napovedi",
    currentConditions: "Trenutne razmere",
    hourlyForecast: "Urna napoved",
    h1: (c, co) => `Vreme v ${c}, ${co}`,
    metaTitle: (c) => `Vreme ${c} — danes, urna in 16-dnevna napoved`,
    metaDesc: (c, co) =>
      `Vreme v živo za ${c}, ${co}: trenutna temperatura, občutek, vlažnost, veter, urna in 16-dnevna napoved, kakovost zraka, cvetni prah in UV.`,
    facts: { temperature: "Temperatura", feelsLike: "Občutek kot", humidity: "Vlažnost", pressure: "Zračni tlak", wind: "Veter", cloud: "Oblačnost", uv: "UV-indeks", visibility: "Vidljivost" },
    summary: (p) =>
      `Trenutno vreme v mestu ${p.city}, ${p.country}: ${r(p.temp)}°C in ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, občutek kot ${r(p.feels)}°C` : "") +
      `. Vlažnost ${r(p.humidity)}%, veter ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Današnji razpon je ${r(p.tMin)}–${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? ` z ${r(p.precipProb)}% verjetnostjo padavin.` : `, pri čemer je padavin pričakovati malo.`)
        : ""),
    faqWeatherToday: (c) => `Kakšno je danes vreme v ${c}?`,
    faqTempNow: (c) => `Kakšna je trenutno temperatura v ${c}?`,
    faqRain: (c) => `Bo danes v ${c} deževalo?`,
    faqTempA: (c, t, cond, f) => `Trenutno je v mestu ${c} ${t}°C — ${cond}${f != null ? `, občutek kot ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Danes je v mestu ${c} ${p}% verjetnost dežja, zato je priporočljivo imeti dežnik pri roki.` : `Dež je danes v mestu ${c} malo verjeten — verjetnost padavin je le ${p}%, zato bo najverjetneje ostalo suho.`),
  },
  lt: {
    home: "Pradžia",
    freshness: "Tiesioginė prognozė, nuolat atnaujinama. Duomenys: Open-Meteo & MET Norway.",
    feelsLike: "Juntama temperatūra",
    next24h: (c) => `Artimiausios 24 valandos mieste ${c}`,
    peakRain: (p) => `Didžiausia lietaus tikimybė per artimiausias 24 val.: ${p}%.`,
    hourlyAria: (c) => `Valandinė temperatūros prognozė miestui ${c}`,
    airPollen: "Oro kokybė ir žiedadulkės",
    forecast16: "16 dienų prognozė",
    nearbyCities: "Miestai netoliese",
    sameNameElsewhere: "Tas pats pavadinimas, kita vietovė",
    moreFor: (c) => `Daugiau apie ${c}`,
    airQuality: "Oro kokybė",
    pollenForecast: "Žiedadulkių prognozė",
    bestWeatherIn: (c) => `Geriausias oras mieste ${c}`,
    details: "Išsamiau →",
    usAqi: "US AQI",
    breadcrumb: "Naršymo kelias",
    forecastRanges: "Prognozės laikotarpiai",
    currentConditions: "Dabartinės sąlygos",
    hourlyForecast: "Valandinė prognozė",
    h1: (c, co) => `Oras mieste ${c}, ${co}`,
    metaTitle: (c) => `Oras mieste ${c} — šiandien, valandinė ir 16 dienų prognozė`,
    metaDesc: (c, co) =>
      `Tiesioginė oro prognozė mieste ${c}, ${co}: dabartinė ir juntama temperatūra, drėgmė, vėjas, valandinė bei 16 dienų prognozė, oro kokybė, žiedadulkės ir UV.`,
    facts: { temperature: "Temperatūra", feelsLike: "Juntama temperatūra", humidity: "Drėgmė", pressure: "Slėgis", wind: "Vėjas", cloud: "Debesuotumas", uv: "UV indeksas", visibility: "Matomumas" },
    summary: (p) =>
      `Dabartinis oras mieste ${p.city}, ${p.country}: ${r(p.temp)}°C, ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, juntama kaip ${r(p.feels)}°C` : "") +
      `. Drėgmė ${r(p.humidity)}%, vėjas ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Šiandienos temperatūra svyruoja nuo ${r(p.tMin)} iki ${r(p.tMax)}°C` + (p.precipProb && p.precipProb > 0 ? `, kritulių tikimybė ${r(p.precipProb)}%.` : `, kritulių beveik nesitikima.`)
        : ""),
    faqWeatherToday: (c) => `Koks oras mieste ${c} šiandien?`,
    faqTempNow: (c) => `Kokia dabar temperatūra mieste ${c}?`,
    faqRain: (c) => `Ar mieste ${c} šiandien lis?`,
    faqTempA: (c, t, cond, f) => `Šiuo metu mieste ${c} yra ${t}°C — ${cond}${f != null ? `, o juntama kaip ${f}°C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Šiandien mieste ${c} lietaus tikimybė siekia ${p}%, todėl verta turėti skėtį po ranka.` : `Šiandien mieste ${c} lietus mažai tikėtinas — kritulių tikimybė tesiekia ${p}%, tad turėtų likti sausa.`),
  },
  fa: {
    home: "خانه",
    freshness: "پیش‌بینی زنده که پیوسته به‌روز می‌شود. منبع داده‌ها: Open-Meteo و MET Norway.",
    feelsLike: "دمای محسوس",
    next24h: (c) => `24 ساعت آینده در ${c}`,
    peakRain: (p) => `بیشترین احتمال بارش در 24 ساعت آینده: ${p}%.`,
    hourlyAria: (c) => `پیش‌بینی ساعتی دما برای ${c}`,
    airPollen: "کیفیت هوا و گرده",
    forecast16: "پیش‌بینی 16 روزه",
    nearbyCities: "شهرهای نزدیک",
    sameNameElsewhere: "همین نام، جای دیگر",
    moreFor: (c) => `بیشتر درباره ${c}`,
    airQuality: "کیفیت هوا",
    pollenForecast: "پیش‌بینی گرده",
    bestWeatherIn: (c) => `بهترین آب‌وهوا در ${c}`,
    details: "جزئیات ←",
    usAqi: "US AQI",
    breadcrumb: "مسیر صفحه",
    forecastRanges: "بازه‌های پیش‌بینی",
    currentConditions: "شرایط کنونی",
    hourlyForecast: "پیش‌بینی ساعتی",
    h1: (c, co) => `آب‌وهوای ${c}، ${co}`,
    metaTitle: (c) => `آب‌وهوای ${c} — امروز، ساعتی و پیش‌بینی 16 روزه`,
    metaDesc: (c, co) =>
      `آب‌وهوای زنده ${c}، ${co}: دمای کنونی، محسوس، رطوبت، باد، پیش‌بینی ساعتی و 16 روزه، کیفیت هوا، گرده و UV.`,
    facts: { temperature: "دما", feelsLike: "دمای محسوس", humidity: "رطوبت", pressure: "فشار", wind: "باد", cloud: "پوشش ابر", uv: "شاخص UV", visibility: "میدان دید" },
    summary: (p) =>
      `آب‌وهوای کنونی در ${p.city}، ${p.country}: ${r(p.temp)}°C و ${p.cond.toLowerCase()}` +
      (p.feels != null ? `، با دمای محسوس ${r(p.feels)}°C` : "") +
      `. رطوبت ${r(p.humidity)}%، باد ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` بازهٔ دمایی امروز ${r(p.tMin)}–${r(p.tMax)}°C است` + (p.precipProb && p.precipProb > 0 ? ` با ${r(p.precipProb)}% احتمال بارش.` : `، و بارش اندکی پیش‌بینی می‌شود.`)
        : ""),
    faqWeatherToday: (c) => `آب‌وهوای ${c} امروز چگونه است؟`,
    faqTempNow: (c) => `دمای ${c} همین حالا چقدر است؟`,
    faqRain: (c) => `آیا امروز در ${c} باران می‌بارد؟`,
    faqTempA: (c, t, cond, f) => `دمای کنونی در ${c} برابر ${t}°C است — ${cond}${f != null ? `، و دمای محسوس ${f}°C است` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `امروز ${p}% احتمال بارش در ${c} وجود دارد، بنابراین بهتر است چتری همراه داشته باشید.` : `بارش امروز در ${c} بعید است — احتمال بارش تنها ${p}% است، بنابراین هوا احتمالاً خشک می‌ماند.`),
  },
  // Machine-first SEO languages assembled in seo-locales-extra.ts.
  ...EXTRA_SEO_DICTS,
};

export function seoDict(lang: PageLang): SeoDict {
  return DICTS[lang];
}

/** hreflang alternates for a city weather page across every supported language
 *  (+ x-default → the un-prefixed English URL). For generateMetadata's
 *  alternates.languages. */
/** og:locale:alternate set — the OG underscore-form locales of the OTHER languages in
 *  the cluster (en + the SEO langs, minus the current one), for openGraph.alternateLocale. */
export function altLocales(lang: PageLang): string[] {
  const all: PageLang[] = ["en", ...SEO_LANGS];
  return all.filter((l) => l !== lang).map((l) => OG_LOCALE[l]);
}

export function pathHreflang(pathEn: string, siteUrl: string): Record<string, string> {
  const langs: Record<string, string> = { "x-default": `${siteUrl}${pathEn}`, en: `${siteUrl}${pathEn}` };
  for (const l of SEO_LANGS) langs[l] = `${siteUrl}/${l}${pathEn}`;
  return langs;
}

/**
 * Self-referential hreflang for an EN-ONLY page (no /<lang>/ variant exists). Emits
 * `en` + `x-default` pointing at the page's own canonical URL — the correct, valid
 * annotation for a single-language page (do NOT use pathHreflang here, which would
 * advertise 29 /<lang>/ URLs that 404). Accepts a full URL or a site-relative path.
 */
export function selfHreflang(canonical: string, siteUrl: string): Record<string, string> {
  const url = canonical.startsWith("http") ? canonical : `${siteUrl}${canonical}`;
  return { "x-default": url, en: url };
}

/**
 * hreflang cluster for a page localized to a SUBSET of the SEO languages (a curated
 * vertical — beach / ski / best-time / activity / maps). Emits `x-default` + `en`
 * pointing at the bare EN path, plus one `/<lang>/` alternate for every language
 * that HAS a translation (per the passed predicate). Untranslated languages are
 * omitted — their `/<lang>/` route canonicalizes to EN, so advertising them would be
 * non-reciprocal. Every page in the cluster (the EN page AND each `/<lang>/` page)
 * emits this IDENTICAL map, which is what makes the annotation reciprocal & valid.
 * Use this — never `selfHreflang` — for a page that genuinely has localized variants.
 */
export function localizedHreflang(pathEn: string, siteUrl: string, hasLocale: (l: string) => boolean): Record<string, string> {
  const langs: Record<string, string> = { "x-default": `${siteUrl}${pathEn}`, en: `${siteUrl}${pathEn}` };
  for (const l of SEO_LANGS) if (hasLocale(l)) langs[l] = `${siteUrl}/${l}${pathEn}`;
  return langs;
}
