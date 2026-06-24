// Localized strings for the multi-language SEO city pages (/<lang>/weather/...).
// SEPARATE from the app's UI i18n (i18n-strings/extra) — these are the SEO
// sentence templates (title, description, H1, headings, summary, FAQ). Kept to a
// curated set of major languages we can render to a native quality; English is
// the x-default served at the un-prefixed /weather/... route.

export const SEO_LANGS = ["de", "es", "fr", "it", "pt", "nl"] as const;
export type SeoLang = (typeof SEO_LANGS)[number];
export type PageLang = "en" | SeoLang;

export function isSeoLang(v: string): v is SeoLang {
  return (SEO_LANGS as readonly string[]).includes(v);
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
  moreFor: (city: string) => string;
  airQuality: string;
  pollenForecast: string;
  bestWeatherIn: (country: string) => string;
  details: string;
  usAqi: string;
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
    moreFor: (c) => `More for ${c}`,
    airQuality: "Air quality",
    pollenForecast: "Pollen forecast",
    bestWeatherIn: (c) => `Best weather in ${c}`,
    details: "Details →",
    usAqi: "US AQI",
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
    moreFor: (c) => `Mehr für ${c}`,
    airQuality: "Luftqualität",
    pollenForecast: "Pollenflug",
    bestWeatherIn: (c) => `Bestes Wetter in ${c}`,
    details: "Details →",
    usAqi: "US-AQI",
    h1: (c, co) => `Wetter in ${c}, ${co}`,
    metaTitle: (c) => `Wetter ${c} — Heute, stündlich & 16-Tage-Vorhersage`,
    metaDesc: (c, co) =>
      `Aktuelles Wetter für ${c}, ${co}: Temperatur, gefühlte Temperatur, Luftfeuchtigkeit, Wind, die stündliche und 16-Tage-Vorhersage, Luftqualität, Pollen und UV.`,
    facts: { temperature: "Temperatur", feelsLike: "Gefühlt", humidity: "Luftfeuchtigkeit", pressure: "Luftdruck", wind: "Wind", cloud: "Bewölkung", uv: "UV-Index", visibility: "Sichtweite" },
    summary: (p) =>
      `Aktuelles Wetter in ${p.city}, ${p.country}: ${r(p.temp)} °C und ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, gefühlt ${r(p.feels)} °C` : "") +
      `. Luftfeuchtigkeit ${r(p.humidity)} %, Wind ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Die heutige Spanne liegt bei ${r(p.tMin)}–${r(p.tMax)} °C` + (p.precipProb && p.precipProb > 0 ? ` mit ${r(p.precipProb)} % Niederschlagswahrscheinlichkeit.` : `, dabei kaum Niederschlag.`)
        : ""),
    faqWeatherToday: (c) => `Wie ist das Wetter heute in ${c}?`,
    faqTempNow: (c) => `Wie warm ist es gerade in ${c}?`,
    faqRain: (c) => `Regnet es heute in ${c}?`,
    faqTempA: (c, t, cond, f) => `In ${c} sind es derzeit ${t} °C — ${cond}${f != null ? `, gefühlt ${f} °C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Heute liegt die Regenwahrscheinlichkeit in ${c} bei ${p} % — ein Schirm kann sich lohnen.` : `In ${c} ist heute kaum Regen zu erwarten — die Regenwahrscheinlichkeit liegt bei nur ${p} %.`),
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
    moreFor: (c) => `Más sobre ${c}`,
    airQuality: "Calidad del aire",
    pollenForecast: "Polen",
    bestWeatherIn: (c) => `Mejor tiempo en ${c}`,
    details: "Detalles →",
    usAqi: "AQI (EE. UU.)",
    h1: (c, co) => `El tiempo en ${c}, ${co}`,
    metaTitle: (c) => `El tiempo en ${c} — Hoy, por horas y predicción a 16 días`,
    metaDesc: (c, co) =>
      `El tiempo en directo para ${c}, ${co}: temperatura actual, sensación térmica, humedad, viento, el pronóstico por horas y a 16 días, calidad del aire, polen y UV.`,
    facts: { temperature: "Temperatura", feelsLike: "Sensación", humidity: "Humedad", pressure: "Presión", wind: "Viento", cloud: "Nubosidad", uv: "Índice UV", visibility: "Visibilidad" },
    summary: (p) =>
      `El tiempo ahora en ${p.city}, ${p.country}: ${r(p.temp)} °C y ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, sensación de ${r(p.feels)} °C` : "") +
      `. Humedad ${r(p.humidity)} %, viento ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Hoy oscila entre ${r(p.tMin)} y ${r(p.tMax)} °C` + (p.precipProb && p.precipProb > 0 ? ` con un ${r(p.precipProb)} % de probabilidad de precipitación.` : `, con poca precipitación prevista.`)
        : ""),
    faqWeatherToday: (c) => `¿Qué tiempo hace hoy en ${c}?`,
    faqTempNow: (c) => `¿Qué temperatura hace ahora en ${c}?`,
    faqRain: (c) => `¿Lloverá hoy en ${c}?`,
    faqTempA: (c, t, cond, f) => `Ahora mismo en ${c} hace ${t} °C — ${cond}${f != null ? `, con una sensación de ${f} °C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Hoy hay un ${p} % de probabilidad de lluvia en ${c}, así que conviene llevar paraguas.` : `Hoy es poco probable que llueva en ${c}: la probabilidad de precipitación es de solo ${p} %, así que debería permanecer seco.`),
  },
  fr: {
    home: "Accueil",
    freshness: "Prévisions en direct, mises à jour en continu. Données : Open-Meteo et MET Norway.",
    feelsLike: "Ressenti",
    next24h: (c) => `Prochaines 24 heures à ${c}`,
    peakRain: (p) => `Probabilité de pluie maximale sur 24 h : ${p} %.`,
    hourlyAria: (c) => `Prévisions de température horaires pour ${c}`,
    airPollen: "Qualité de l’air et pollen",
    forecast16: "Prévisions sur 16 jours",
    nearbyCities: "Villes à proximité",
    moreFor: (c) => `Plus pour ${c}`,
    airQuality: "Qualité de l’air",
    pollenForecast: "Pollens",
    bestWeatherIn: (c) => `Meilleure météo en ${c}`,
    details: "Détails →",
    usAqi: "AQI (É.-U.)",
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
    moreFor: (c) => `Altro per ${c}`,
    airQuality: "Qualità dell’aria",
    pollenForecast: "Polline",
    bestWeatherIn: (c) => `Miglior meteo in ${c}`,
    details: "Dettagli →",
    usAqi: "AQI (USA)",
    h1: (c, co) => `Meteo a ${c}, ${co}`,
    metaTitle: (c) => `Meteo ${c} — Oggi, ora per ora e a 16 giorni`,
    metaDesc: (c, co) =>
      `Meteo in tempo reale per ${c}, ${co}: temperatura attuale, percepita, umidità, vento, le previsioni orarie e a 16 giorni, qualità dell’aria, polline e UV.`,
    facts: { temperature: "Temperatura", feelsLike: "Percepita", humidity: "Umidità", pressure: "Pressione", wind: "Vento", cloud: "Nuvolosità", uv: "Indice UV", visibility: "Visibilità" },
    summary: (p) =>
      `Meteo attuale a ${p.city}, ${p.country}: ${r(p.temp)} °C e ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, percepiti ${r(p.feels)} °C` : "") +
      `. Umidità ${r(p.humidity)} %, vento ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Oggi tra ${r(p.tMin)} e ${r(p.tMax)} °C` + (p.precipProb && p.precipProb > 0 ? ` con il ${r(p.precipProb)} % di probabilità di precipitazioni.` : `, con poche precipitazioni previste.`)
        : ""),
    faqWeatherToday: (c) => `Che tempo fa oggi a ${c}?`,
    faqTempNow: (c) => `Che temperatura c’è ora a ${c}?`,
    faqRain: (c) => `Pioverà oggi a ${c}?`,
    faqTempA: (c, t, cond, f) => `A ${c} ci sono attualmente ${t} °C — ${cond}${f != null ? `, percepiti ${f} °C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Oggi a ${c} c’è il ${p} % di probabilità di pioggia, meglio tenere a portata un ombrello.` : `Oggi a ${c} è improbabile che piova: la probabilità di precipitazioni è solo del ${p} %, quindi dovrebbe restare asciutto.`),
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
    moreFor: (c) => `Mais sobre ${c}`,
    airQuality: "Qualidade do ar",
    pollenForecast: "Pólen",
    bestWeatherIn: (c) => `Melhor tempo em ${c}`,
    details: "Detalhes →",
    usAqi: "AQI (EUA)",
    h1: (c, co) => `Tempo em ${c}, ${co}`,
    metaTitle: (c) => `Tempo ${c} — Hoje, por hora e 16 dias`,
    metaDesc: (c, co) =>
      `Tempo em direto para ${c}, ${co}: temperatura atual, sensação térmica, humidade, vento, a previsão horária e de 16 dias, qualidade do ar, pólen e UV.`,
    facts: { temperature: "Temperatura", feelsLike: "Sensação", humidity: "Humidade", pressure: "Pressão", wind: "Vento", cloud: "Nebulosidade", uv: "Índice UV", visibility: "Visibilidade" },
    summary: (p) =>
      `Tempo atual em ${p.city}, ${p.country}: ${r(p.temp)} °C e ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, sensação de ${r(p.feels)} °C` : "") +
      `. Humidade ${r(p.humidity)} %, vento ${r(p.wind)} km/h ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Hoje entre ${r(p.tMin)} e ${r(p.tMax)} °C` + (p.precipProb && p.precipProb > 0 ? ` com ${r(p.precipProb)} % de probabilidade de precipitação.` : `, com pouca precipitação prevista.`)
        : ""),
    faqWeatherToday: (c) => `Como está o tempo hoje em ${c}?`,
    faqTempNow: (c) => `Qual é a temperatura agora em ${c}?`,
    faqRain: (c) => `Vai chover hoje em ${c}?`,
    faqTempA: (c, t, cond, f) => `Neste momento estão ${t} °C em ${c} — ${cond}${f != null ? `, com sensação de ${f} °C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Hoje há ${p} % de probabilidade de chuva em ${c}, por isso convém levar guarda-chuva.` : `Hoje é pouco provável que chova em ${c} — a probabilidade de precipitação é de apenas ${p} %, por isso deve permanecer seco.`),
  },
  nl: {
    home: "Home",
    freshness: "Live verwachting, doorlopend bijgewerkt. Bron: Open-Meteo & MET Norway.",
    feelsLike: "Gevoelstemperatuur",
    next24h: (c) => `Komende 24 uur in ${c}`,
    peakRain: (p) => `Hoogste regenkans in de komende 24 uur: ${p}%.`,
    hourlyAria: (c) => `Uurlijkse temperatuurvoorspelling voor ${c}`,
    airPollen: "Luchtkwaliteit & pollen",
    forecast16: "16-daagse verwachting",
    nearbyCities: "Steden in de buurt",
    moreFor: (c) => `Meer voor ${c}`,
    airQuality: "Luchtkwaliteit",
    pollenForecast: "Pollen",
    bestWeatherIn: (c) => `Beste weer in ${c}`,
    details: "Details →",
    usAqi: "US AQI",
    h1: (c, co) => `Weer in ${c}, ${co}`,
    metaTitle: (c) => `Weer ${c} — Vandaag, per uur en 16-daags`,
    metaDesc: (c, co) =>
      `Live weer voor ${c}, ${co}: huidige temperatuur, gevoelstemperatuur, luchtvochtigheid, wind, de verwachting per uur en 16-daags, luchtkwaliteit, pollen en UV.`,
    facts: { temperature: "Temperatuur", feelsLike: "Gevoelstemp.", humidity: "Luchtvochtigheid", pressure: "Luchtdruk", wind: "Wind", cloud: "Bewolking", uv: "UV-index", visibility: "Zicht" },
    summary: (p) =>
      `Huidig weer in ${p.city}, ${p.country}: ${r(p.temp)} °C en ${p.cond.toLowerCase()}` +
      (p.feels != null ? `, voelt als ${r(p.feels)} °C` : "") +
      `. Luchtvochtigheid ${r(p.humidity)} %, wind ${r(p.wind)} km/u ${p.compass}.` +
      (p.tMin != null && p.tMax != null
        ? ` Vandaag tussen ${r(p.tMin)} en ${r(p.tMax)} °C` + (p.precipProb && p.precipProb > 0 ? ` met ${r(p.precipProb)} % kans op neerslag.` : `, met weinig neerslag verwacht.`)
        : ""),
    faqWeatherToday: (c) => `Wat voor weer is het vandaag in ${c}?`,
    faqTempNow: (c) => `Hoe warm is het nu in ${c}?`,
    faqRain: (c) => `Gaat het vandaag regenen in ${c}?`,
    faqTempA: (c, t, cond, f) => `In ${c} is het nu ${t} °C — ${cond}${f != null ? `, gevoelstemperatuur ${f} °C` : ""}.`,
    faqRainA: (c, p) => (p >= 30 ? `Vandaag is er ${p} % kans op regen in ${c}, dus een paraplu is aan te raden.` : `Regen is vandaag onwaarschijnlijk in ${c} — de kans op neerslag is slechts ${p} %, dus het blijft waarschijnlijk droog.`),
  },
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
