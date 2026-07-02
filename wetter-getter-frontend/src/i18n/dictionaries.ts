import type { Locale } from "./config";
import { es } from "./dicts/es";
import { it } from "./dicts/it";
import { nl } from "./dicts/nl";
import { tr } from "./dicts/tr";
import { ru } from "./dicts/ru";
import { el } from "./dicts/el";
import { sv } from "./dicts/sv";

export interface Dict {
  brand: string;
  nav: {
    overview: string;
    forecast14: string;
    maps: string;
    radar: string;
    air: string;
    pollen: string;
    severe: string;
    sunmoon: string;
    travel: string;
    widgets: string;
    settings: string;
  };
  common: {
    search: string;
    searchPlaceholder: string;
    premium: string;
    myLocation: string;
    feelsLike: string;
    darkMode: string;
    language: string;
    addCity: string;
    editLocation: string;
    showMore: string;
    toMap: string;
    live: string;
    now: string;
    today: string;
    tomorrow: string;
    worldwide: string;
    edit: string;
    learnMore: string;
    upgradeCta: string;
    premiumBlurb: string;
  };
  metrics: {
    wind: string;
    humidity: string;
    uv: string;
    pressure: string;
    visibility: string;
    sunrise: string;
    sunset: string;
    daylight: string;
    precip: string;
    precipToday: string;
    precipChance: string;
    moonPhase: string;
    illuminated: string;
    dewPoint: string;
    gusts: string;
    cloudCover: string;
    waterTemp: string;
  };
  cards: {
    sunPath: string;
    severeTitle: string;
    airQuality: string;
    radarTitle: string;
    hourly: string;
    forecast14Title: string;
    uvAdvice: string;
    aqiHistory: string;
    healthAdvice: string;
    pollutants: string;
    mainAllergens: string;
    pollenForecast: string;
    conditions: string;
    recommendation: string;
    risk: string;
    tempRange: string;
  };
  pages: {
    forecast14Sub: string;
    mapsSub: string;
    radarSub: string;
    airSub: string;
    pollenSub: string;
    severeSub: string;
    sunmoonSub: string;
    travelSub: string;
    widgetsSub: string;
    settingsSub: string;
    locationsSub: string;
  };
  activities: {
    hiking: string;
    cycling: string;
    running: string;
    flying: string;
    fishing: string;
  };
  aqiPollutants: { pm25: string; pm10: string; ozone: string; no2: string; so2: string; co: string };
  settings: {
    general: string;
    unit: string;
    windUnit: string;
    theme: string;
    notifications: string;
    warnings: string;
    dailyForecast: string;
    pollenAlerts: string;
    dataUpdate: string;
    autoUpdate: string;
    wifiPreferred: string;
    about: string;
    version: string;
    dark: string;
    light: string;
    system: string;
  };
  premium: {
    title: string;
    subtitle: string;
    features: string[];
    monthly: string;
    yearly: string;
    save: string;
    cta: string;
    already: string;
    signin: string;
    perMonth: string;
    perYear: string;
  };
  seo: {
    homeTitle: string;
    homeDesc: string;
  };
  footer: { forecasts: string; cities: string; countries: string; data: string };
  models: { title: string; subtitle: string; day: string; agreement: string; tight: string; moderate: string; diverging: string };
  cityPage: { districts: string; nearby: string };
  premiumPage: { currentWeather: string; forecastLabel: string; freeDays: string; proDays: string; radarHistory: string; radarMin: string; hiresMaps: string; realtimeAlerts: string; adFree: string; premiumSupport: string; cancelAnytime: string; securePayment: string; instantActive: string; featureCol: string };
  forecastPage: { avgRain: string; maxWind: string; ensembleTitle: string; ensembleSub: string };
  radarPage: { precip: string; scale: string; source: string };
  airPage: { adviceGood: string; adviceSensitive: string; general: string; sensitive: string; athletes: string; children: string; mainPollutant: string; hoverDetails: string; pollenLink: string };
  pollenPage: { none: string; low: string; moderate: string; high: string; forecast5: string };
  widgetsPage: { copy: string; copied: string; size: string; small: string; medium: string; large: string; show: string; currentTemp: string; condition: string; background: string };
  uvLevels: { low: string; moderate: string; high: string; veryHigh: string; extreme: string };
  aqiLevels: { good: string; moderate: string; usg: string; unhealthy: string; veryUnhealthy: string; hazardous: string };
  alerts: { stormTitle: string; stormDetail: string; rainTitle: string; rainDetail: string; gustsTitle: string; gustsDetail: string; uvTitle: string; uvDetail: string; heatTitle: string; heatDetail: string };
  severePage: { level1: string; level1d: string; level2: string; level2d: string; level3: string; level3d: string; level4: string; level4d: string; thunder: string; thunderTip: string; heat: string; heatTip: string; storm: string; stormTip: string; rain: string; rainTip: string; warnLevels: string; safetyTips: string };
  mapsPage: { liveHint: string; source: string };
  travelPage: { excellent: string; good: string; fair: string; poor: string; bestDay: string; bestDaysTitle: string };
  sunmoonPage: { moonrise: string; moonset: string; goldenBlue: string; blueAM: string; goldenAM: string; goldenPM: string; bluePM: string; phases7: string };
  faq: string;
}

const de: Dict = {
  brand: "WetterGetter",
  nav: {
    overview: "Übersicht",
    forecast14: "16-Tage Prognose",
    maps: "Wetterkarten",
    radar: "Regenradar",
    air: "Luftqualität",
    pollen: "Pollenflug",
    severe: "Unwetterwarnungen",
    sunmoon: "Sonnen & Mond",
    travel: "Reise & Freizeit",
    widgets: "Widget Builder",
    settings: "Einstellungen",
  },
  common: {
    search: "Suchen",
    searchPlaceholder: "Ort, Stadt oder Land suchen…",
    premium: "Premium",
    myLocation: "Mein Standort",
    feelsLike: "Gefühlt wie",
    darkMode: "Dark Mode",
    language: "Sprache",
    addCity: "Stadt hinzufügen",
    editLocation: "Standort bearbeiten",
    showMore: "Mehr anzeigen",
    toMap: "Zur Karte",
    live: "Live",
    now: "Jetzt",
    today: "Heute",
    tomorrow: "Morgen",
    worldwide: "Wetter weltweit",
    edit: "Bearbeiten",
    learnMore: "Mehr erfahren",
    upgradeCta: "Premium werden",
    premiumBlurb: "Mehr Funktionen, keine Werbung und noch präzisere Daten.",
  },
  metrics: {
    wind: "Wind",
    humidity: "Luftfeuchtigkeit",
    uv: "UV-Index",
    pressure: "Luftdruck",
    visibility: "Sichtweite",
    sunrise: "Sonnenaufgang",
    sunset: "Sonnenuntergang",
    daylight: "Tageslicht",
    precip: "Niederschlag",
    precipToday: "Niederschlag heute",
    precipChance: "Regenwahrscheinlichkeit",
    moonPhase: "Mondphase",
    illuminated: "Beleuchtet zu",
    dewPoint: "Taupunkt",
    gusts: "Böen",
    cloudCover: "Bewölkung",
    waterTemp: "Wassertemperatur",
  },
  cards: {
    sunPath: "Sonnenverlauf",
    severeTitle: "Unwetterwarnungen",
    airQuality: "Luftqualität",
    radarTitle: "Wetterradar",
    hourly: "Stündliche Prognose",
    forecast14Title: "16-Tage Prognose",
    uvAdvice: "Sonnenschutz empfohlen",
    aqiHistory: "Verlauf (AQI)",
    healthAdvice: "Gesundheitsempfehlung",
    pollutants: "Schadstoffe",
    mainAllergens: "Hauptallergene",
    pollenForecast: "Pollen Prognose",
    conditions: "Bedingungen",
    recommendation: "Empfehlung",
    risk: "Wetterrisiko",
    tempRange: "Temperaturbereich",
  },
  pages: {
    forecast14Sub: "Detaillierte Vorhersage für die nächsten 16 Tage",
    mapsSub: "Interaktive Karten für Temperatur, Niederschlag, Wind und Luftdruck",
    radarSub: "Live-Niederschlagsradar der letzten 90 Minuten",
    airSub: "Aktuelle Luftqualität, Schadstoffe und Gesundheitsempfehlungen",
    pollenSub: "Pollenbelastung und Prognose für Allergiker",
    severeSub: "Aktuelle amtliche Warnungen vor Unwetter",
    sunmoonSub: "Sonnen- und Mondzeiten, Mondphasen und Tageslicht",
    travelSub: "Wetterbewertung für Outdoor-Aktivitäten",
    widgetsSub: "Erstelle dein persönliches Wetter-Widget",
    settingsSub: "Einheiten, Sprache, Benachrichtigungen und mehr",
    locationsSub: "Verwalte deine gespeicherten Orte",
  },
  activities: { hiking: "Wandern", cycling: "Radfahren", running: "Laufen", flying: "Fliegen", fishing: "Angeln" },
  aqiPollutants: { pm25: "PM2.5", pm10: "PM10", ozone: "Ozon (O₃)", no2: "Stickstoffdioxid (NO₂)", so2: "Schwefeldioxid (SO₂)", co: "Kohlenmonoxid (CO)" },
  settings: {
    general: "Allgemein",
    unit: "Einheit",
    windUnit: "Windgeschwindigkeit",
    theme: "Thema",
    notifications: "Benachrichtigungen",
    warnings: "Wetterwarnungen",
    dailyForecast: "Tägliche Prognose",
    pollenAlerts: "Pollenflug Benachrichtigung",
    dataUpdate: "Daten & Aktualisierung",
    autoUpdate: "Automatisches Update",
    wifiPreferred: "WLAN bevorzugen",
    about: "Info",
    version: "Version",
    dark: "Dunkel",
    light: "Hell",
    system: "System",
  },
  premium: {
    title: "WetterGetter Premium",
    subtitle: "Mehr Funktionen, keine Werbung und noch präzisere Daten.",
    features: [
      "16-Tage Prognose im Detail",
      "Unwetterwarnungen in Echtzeit",
      "Hochauflösende Wetterkarten",
      "Radarverlauf (90 Min.)",
      "Werbefrei",
      "Premium Support",
    ],
    monthly: "Monatlich",
    yearly: "Jährlich",
    save: "Spare 33%",
    cta: "Premium werden",
    already: "Bereits Premium?",
    signin: "Anmelden",
    perMonth: "/ Monat",
    perYear: "/ Jahr",
  },
  footer: {
    forecasts: "Wetter & Prognosen",
    cities: "Beliebte Städte",
    countries: "Länder",
    data: "Daten: Open-Meteo",
  },
  models: {
    title: "Modellvergleich: Tageshöchstwerte",
    subtitle: "ICON (DWD) · GFS (NOAA) · IFS (ECMWF) — je näher die Modelle beieinander liegen, desto sicherer die Prognose.",
    day: "Tag",
    agreement: "Einigkeit",
    tight: "einig",
    moderate: "moderat",
    diverging: "uneinig",
  },
  cityPage: {
    districts: "Stadtteile von {city}",
    nearby: "Wetter in der Umgebung von {city}",
  },
  premiumPage: {
    currentWeather: "Aktuelles Wetter",
    forecastLabel: "16-Tage Prognose",
    freeDays: "7 Tage",
    proDays: "16 Tage",
    radarHistory: "Radarverlauf",
    radarMin: "90 Min.",
    hiresMaps: "Hochauflösende Karten",
    realtimeAlerts: "Echtzeit-Warnungen",
    adFree: "Werbefrei",
    premiumSupport: "Premium Support",
    cancelAnytime: "Jederzeit kündbar",
    securePayment: "Sichere Zahlung",
    instantActive: "Sofort aktiv",
    featureCol: "Funktion",
  },
  forecastPage: {
    avgRain: "Ø Regen",
    maxWind: "Max Wind",
    ensembleTitle: "Ensemble-Trend: Unsicherheitsband",
    ensembleSub: "Spannweite der Tageshöchstwerte über ~31 ICON-Ensemble-Läufe — je schmaler das Band, desto verlässlicher der Trend.",
  },
  radarPage: {
    precip: "Niederschlag",
    scale: "leicht → stark",
    source: "Quelle: RainViewer",
  },
  airPage: {
    adviceGood: "Die Luftqualität ist gut und birgt kaum Risiken.",
    adviceSensitive: "Empfindliche Personen sollten längere Anstrengung im Freien begrenzen.",
    general: "Allgemein",
    sensitive: "Empfindliche",
    athletes: "Sportler",
    children: "Kinder",
    mainPollutant: "Hauptschadstoff",
    hoverDetails: "Zeiger für Details",
    pollenLink: "Pollenbelastung für diese Stadt ansehen",
  },
  pollenPage: {
    none: "Keine",
    low: "Niedrig",
    moderate: "Mittel",
    high: "Hoch",
    forecast5: "Pollen-Prognose (5 Tage)",
  },
  widgetsPage: {
    copy: "Kopieren",
    copied: "Kopiert",
    size: "Widget-Größe",
    small: "Klein",
    medium: "Mittel",
    large: "Groß",
    show: "Anzeigen",
    currentTemp: "Aktuelle Temperatur",
    condition: "Wetterzustand",
    background: "Hintergrund",
  },
  uvLevels: {
    low: "Niedrig",
    moderate: "Mittel",
    high: "Hoch",
    veryHigh: "Sehr hoch",
    extreme: "Extrem",
  },
  aqiLevels: {
    good: "Gut",
    moderate: "Mäßig",
    usg: "Ungesund f. Empfindliche",
    unhealthy: "Ungesund",
    veryUnhealthy: "Sehr ungesund",
    hazardous: "Gefährlich",
  },
  alerts: {
    stormTitle: "Starkes Gewitter",
    stormDetail: "Gewitter mit Starkregen, Hagel und stürmischen Böen möglich.",
    rainTitle: "Starker Regen",
    rainDetail: "Ergiebiger Dauerregen mit erhöhtem Überflutungsrisiko.",
    gustsTitle: "Sturmböen",
    gustsDetail: "Kräftige Böen — lose Gegenstände sichern.",
    uvTitle: "Sehr hohe UV-Strahlung",
    uvDetail: "Intensiver Sonnenschutz wird empfohlen.",
    heatTitle: "Hitzewarnung",
    heatDetail: "Hohe Temperaturen — ausreichend trinken und Schatten suchen.",
  },
  severePage: {
    level1: "Stufe 1 · Hinweis",
    level1d: "Wetterbedingte Beeinträchtigungen möglich.",
    level2: "Stufe 2 · Vorwarnung",
    level2d: "Gefährliches Wetter wahrscheinlich.",
    level3: "Stufe 3 · Warnung",
    level3d: "Erhebliche Gefahr — Vorsicht geboten.",
    level4: "Stufe 4 · Extrem",
    level4d: "Extreme Gefahr für Leib und Leben.",
    thunder: "Gewitter",
    thunderTip: "Im Gebäude bleiben, Bäume und offene Flächen meiden.",
    heat: "Hitze",
    heatTip: "Viel trinken, Mittagssonne meiden, kühl bleiben.",
    storm: "Sturm",
    stormTip: "Lose Gegenstände sichern, Fenster schließen.",
    rain: "Starkregen",
    rainTip: "Überflutete Straßen und Unterführungen meiden.",
    warnLevels: "Warnstufen",
    safetyTips: "Verhaltenstipps",
  },
  mapsPage: {
    liveHint: "Live-Niederschlagsradar auf realer Karte — Städte in der Nähe eingeblendet.",
    source: "Radar: RainViewer",
  },
  travelPage: {
    excellent: "Ausgezeichnet",
    good: "Gut",
    fair: "Mäßig",
    poor: "Ungünstig",
    bestDay: "Bester Tag",
    bestDaysTitle: "Beste Tage für draußen",
  },
  sunmoonPage: {
    moonrise: "Mondaufgang",
    moonset: "Monduntergang",
    goldenBlue: "Goldene & Blaue Stunde",
    blueAM: "Blaue Stunde (früh)",
    goldenAM: "Goldene Stunde (früh)",
    goldenPM: "Goldene Stunde (spät)",
    bluePM: "Blaue Stunde (spät)",
    phases7: "Mondphasen — 7 Tage",
  },
  seo: {
    homeTitle: "WetterGetter.de – Präzises Wetter, Regenradar & 16-Tage Prognose",
    homeDesc: "Aktuelles Wetter weltweit mit Temperatur, Regenradar, Luftqualität, UV-Index, Wind und 16-Tage-Prognose. Präzise Wetterdaten auf WetterGetter.de.",
  },
  faq: "Häufige Fragen",
};

const en: Dict = {
  brand: "WetterGetter",
  nav: {
    overview: "Overview",
    forecast14: "16-Day Forecast",
    maps: "Weather Maps",
    radar: "Rain Radar",
    air: "Air Quality",
    pollen: "Pollen",
    severe: "Severe Alerts",
    sunmoon: "Sun & Moon",
    travel: "Travel & Leisure",
    widgets: "Widget Builder",
    settings: "Settings",
  },
  common: {
    search: "Search",
    searchPlaceholder: "Search place, city or country…",
    premium: "Premium",
    myLocation: "My Location",
    feelsLike: "Feels like",
    darkMode: "Dark Mode",
    language: "Language",
    addCity: "Add city",
    editLocation: "Edit location",
    showMore: "Show more",
    toMap: "Open map",
    live: "Live",
    now: "Now",
    today: "Today",
    tomorrow: "Tomorrow",
    worldwide: "Weather worldwide",
    edit: "Edit",
    learnMore: "Learn more",
    upgradeCta: "Go Premium",
    premiumBlurb: "More features, no ads and even more precise data.",
  },
  metrics: {
    wind: "Wind",
    humidity: "Humidity",
    uv: "UV Index",
    pressure: "Pressure",
    visibility: "Visibility",
    sunrise: "Sunrise",
    sunset: "Sunset",
    daylight: "Daylight",
    precip: "Precipitation",
    precipToday: "Precipitation today",
    precipChance: "Chance of rain",
    moonPhase: "Moon phase",
    illuminated: "Illuminated",
    dewPoint: "Dew point",
    gusts: "Gusts",
    cloudCover: "Cloud cover",
    waterTemp: "Water temp.",
  },
  cards: {
    sunPath: "Sun path",
    severeTitle: "Severe weather alerts",
    airQuality: "Air quality",
    radarTitle: "Weather radar",
    hourly: "Hourly forecast",
    forecast14Title: "16-Day forecast",
    uvAdvice: "Sun protection advised",
    aqiHistory: "Trend (AQI)",
    healthAdvice: "Health recommendation",
    pollutants: "Pollutants",
    mainAllergens: "Main allergens",
    pollenForecast: "Pollen forecast",
    conditions: "Conditions",
    recommendation: "Recommendation",
    risk: "Weather risk",
    tempRange: "Temperature range",
  },
  pages: {
    forecast14Sub: "Detailed forecast for the next 16 days",
    mapsSub: "Interactive maps for temperature, precipitation, wind and pressure",
    radarSub: "Live precipitation radar of the last 90 minutes",
    airSub: "Current air quality, pollutants and health advice",
    pollenSub: "Pollen load and forecast for allergy sufferers",
    severeSub: "Current official severe-weather warnings",
    sunmoonSub: "Sun and moon times, moon phases and daylight",
    travelSub: "Weather rating for outdoor activities",
    widgetsSub: "Build your personal weather widget",
    settingsSub: "Units, language, notifications and more",
    locationsSub: "Manage your saved locations",
  },
  activities: { hiking: "Hiking", cycling: "Cycling", running: "Running", flying: "Flying", fishing: "Fishing" },
  aqiPollutants: { pm25: "PM2.5", pm10: "PM10", ozone: "Ozone (O₃)", no2: "Nitrogen dioxide (NO₂)", so2: "Sulphur dioxide (SO₂)", co: "Carbon monoxide (CO)" },
  settings: {
    general: "General",
    unit: "Unit",
    windUnit: "Wind speed",
    theme: "Theme",
    notifications: "Notifications",
    warnings: "Weather alerts",
    dailyForecast: "Daily forecast",
    pollenAlerts: "Pollen notification",
    dataUpdate: "Data & updates",
    autoUpdate: "Automatic update",
    wifiPreferred: "Prefer Wi-Fi",
    about: "About",
    version: "Version",
    dark: "Dark",
    light: "Light",
    system: "System",
  },
  premium: {
    title: "WetterGetter Premium",
    subtitle: "More features, no ads and even more precise data.",
    features: [
      "Detailed 16-day forecast",
      "Real-time severe weather alerts",
      "High-resolution weather maps",
      "Radar history (90 min)",
      "Ad-free",
      "Premium support",
    ],
    monthly: "Monthly",
    yearly: "Yearly",
    save: "Save 33%",
    cta: "Go Premium",
    already: "Already Premium?",
    signin: "Sign in",
    perMonth: "/ month",
    perYear: "/ year",
  },
  footer: {
    forecasts: "Weather & forecasts",
    cities: "Popular cities",
    countries: "Countries",
    data: "Data: Open-Meteo",
  },
  models: {
    title: "Model comparison: daily highs",
    subtitle: "ICON (DWD) · GFS (NOAA) · IFS (ECMWF) — the closer the models agree, the more reliable the forecast.",
    day: "Day",
    agreement: "Agreement",
    tight: "tight",
    moderate: "moderate",
    diverging: "diverging",
  },
  cityPage: {
    districts: "Districts of {city}",
    nearby: "Weather near {city}",
  },
  premiumPage: {
    currentWeather: "Current weather",
    forecastLabel: "16-day forecast",
    freeDays: "7 days",
    proDays: "16 days",
    radarHistory: "Radar history",
    radarMin: "90 min",
    hiresMaps: "High-res maps",
    realtimeAlerts: "Real-time alerts",
    adFree: "Ad-free",
    premiumSupport: "Premium support",
    cancelAnytime: "Cancel anytime",
    securePayment: "Secure payment",
    instantActive: "Instant activation",
    featureCol: "Feature",
  },
  forecastPage: {
    avgRain: "Ø Rain",
    maxWind: "Max wind",
    ensembleTitle: "Ensemble trend: uncertainty band",
    ensembleSub: "Daily-high spread across ~31 ICON ensemble members — the narrower the band, the more reliable the trend.",
  },
  radarPage: {
    precip: "Precipitation",
    scale: "light → heavy",
    source: "Source: RainViewer",
  },
  airPage: {
    adviceGood: "Air quality is good and poses little to no risk.",
    adviceSensitive: "Sensitive groups should limit prolonged outdoor exertion.",
    general: "General",
    sensitive: "Sensitive",
    athletes: "Athletes",
    children: "Children",
    mainPollutant: "Main pollutant",
    hoverDetails: "hover for details",
    pollenLink: "See pollen levels for this city",
  },
  pollenPage: {
    none: "None",
    low: "Low",
    moderate: "Moderate",
    high: "High",
    forecast5: "Pollen forecast (5 days)",
  },
  widgetsPage: {
    copy: "Copy",
    copied: "Copied",
    size: "Widget size",
    small: "Small",
    medium: "Medium",
    large: "Large",
    show: "Show",
    currentTemp: "Current temperature",
    condition: "Condition",
    background: "Background",
  },
  uvLevels: {
    low: "Low",
    moderate: "Moderate",
    high: "High",
    veryHigh: "Very high",
    extreme: "Extreme",
  },
  aqiLevels: {
    good: "Good",
    moderate: "Moderate",
    usg: "Unhealthy (sensitive)",
    unhealthy: "Unhealthy",
    veryUnhealthy: "Very unhealthy",
    hazardous: "Hazardous",
  },
  alerts: {
    stormTitle: "Severe thunderstorm",
    stormDetail: "Thunderstorms with heavy rain, hail and stormy gusts possible.",
    rainTitle: "Heavy rain",
    rainDetail: "Persistent heavy rain with elevated flooding risk.",
    gustsTitle: "Storm gusts",
    gustsDetail: "Strong gusts — secure loose objects.",
    uvTitle: "Very high UV",
    uvDetail: "Intensive sun protection is recommended.",
    heatTitle: "Heat warning",
    heatDetail: "High temperatures — drink enough and seek shade.",
  },
  severePage: {
    level1: "Level 1 · Advisory",
    level1d: "Weather-related disruption possible.",
    level2: "Level 2 · Watch",
    level2d: "Dangerous weather likely.",
    level3: "Level 3 · Warning",
    level3d: "Significant danger — take care.",
    level4: "Level 4 · Extreme",
    level4d: "Extreme threat to life.",
    thunder: "Thunderstorm",
    thunderTip: "Stay indoors, avoid trees and open areas.",
    heat: "Heat",
    heatTip: "Drink plenty, avoid midday sun, stay cool.",
    storm: "Storm",
    stormTip: "Secure loose objects, close windows.",
    rain: "Heavy rain",
    rainTip: "Avoid flooded roads and underpasses.",
    warnLevels: "Warning levels",
    safetyTips: "Safety tips",
  },
  mapsPage: {
    liveHint: "Live precipitation radar on a real map — nearby cities shown.",
    source: "Radar: RainViewer",
  },
  travelPage: {
    excellent: "Excellent",
    good: "Good",
    fair: "Fair",
    poor: "Poor",
    bestDay: "Best day",
    bestDaysTitle: "Best days for the outdoors",
  },
  sunmoonPage: {
    moonrise: "Moonrise",
    moonset: "Moonset",
    goldenBlue: "Golden & blue hour",
    blueAM: "Blue hour (AM)",
    goldenAM: "Golden hour (AM)",
    goldenPM: "Golden hour (PM)",
    bluePM: "Blue hour (PM)",
    phases7: "Moon phases — 7 days",
  },
  seo: {
    homeTitle: "WetterGetter.de – Accurate weather, rain radar & 16-day forecast",
    homeDesc: "Current weather worldwide with temperature, rain radar, air quality, UV index, wind and 16-day forecast. Precise weather data on WetterGetter.de.",
  },
  faq: "Frequently asked questions",
};

const fr: Dict = {
  brand: "WetterGetter",
  nav: {
    overview: "Aperçu",
    forecast14: "Prévisions 16 jours",
    maps: "Cartes météo",
    radar: "Radar de pluie",
    air: "Qualité de l’air",
    pollen: "Pollens",
    severe: "Alertes météo",
    sunmoon: "Soleil & Lune",
    travel: "Voyage & Loisirs",
    widgets: "Créateur de widget",
    settings: "Paramètres",
  },
  common: {
    search: "Rechercher",
    searchPlaceholder: "Rechercher un lieu, une ville ou un pays…",
    premium: "Premium",
    myLocation: "Ma position",
    feelsLike: "Ressenti",
    darkMode: "Mode sombre",
    language: "Langue",
    addCity: "Ajouter une ville",
    editLocation: "Modifier la position",
    showMore: "Voir plus",
    toMap: "Ouvrir la carte",
    live: "En direct",
    now: "Maint.",
    today: "Aujourd’hui",
    tomorrow: "Demain",
    worldwide: "Météo dans le monde",
    edit: "Modifier",
    learnMore: "En savoir plus",
    upgradeCta: "Passer à Premium",
    premiumBlurb: "Plus de fonctions, sans publicité et des données encore plus précises.",
  },
  metrics: {
    wind: "Vent",
    humidity: "Humidité",
    uv: "Indice UV",
    pressure: "Pression",
    visibility: "Visibilité",
    sunrise: "Lever du soleil",
    sunset: "Coucher du soleil",
    daylight: "Ensoleillement",
    precip: "Précipitations",
    precipToday: "Précipitations aujourd’hui",
    precipChance: "Probabilité de pluie",
    moonPhase: "Phase lunaire",
    illuminated: "Éclairée à",
    dewPoint: "Point de rosée",
    gusts: "Rafales",
    cloudCover: "Nébulosité",
    waterTemp: "Temp. de l’eau",
  },
  cards: {
    sunPath: "Course du soleil",
    severeTitle: "Alertes météo",
    airQuality: "Qualité de l’air",
    radarTitle: "Radar météo",
    hourly: "Prévisions horaires",
    forecast14Title: "Prévisions 16 jours",
    uvAdvice: "Protection solaire conseillée",
    aqiHistory: "Évolution (IQA)",
    healthAdvice: "Conseil santé",
    pollutants: "Polluants",
    mainAllergens: "Principaux allergènes",
    pollenForecast: "Prévisions pollens",
    conditions: "Conditions",
    recommendation: "Recommandation",
    risk: "Risque météo",
    tempRange: "Plage de température",
  },
  pages: {
    forecast14Sub: "Prévisions détaillées pour les 14 prochains jours",
    mapsSub: "Cartes interactives : température, précipitations, vent et pression",
    radarSub: "Radar de précipitations en direct des 90 dernières minutes",
    airSub: "Qualité de l’air, polluants et conseils santé",
    pollenSub: "Charge pollinique et prévisions pour les allergiques",
    severeSub: "Alertes météo officielles en cours",
    sunmoonSub: "Heures du soleil et de la lune, phases lunaires et ensoleillement",
    travelSub: "Évaluation météo pour les activités de plein air",
    widgetsSub: "Créez votre widget météo personnel",
    settingsSub: "Unités, langue, notifications et plus",
    locationsSub: "Gérez vos lieux enregistrés",
  },
  activities: { hiking: "Randonnée", cycling: "Vélo", running: "Course", flying: "Aviation", fishing: "Pêche" },
  aqiPollutants: { pm25: "PM2.5", pm10: "PM10", ozone: "Ozone (O₃)", no2: "Dioxyde d’azote (NO₂)", so2: "Dioxyde de soufre (SO₂)", co: "Monoxyde de carbone (CO)" },
  settings: {
    general: "Général",
    unit: "Unité",
    windUnit: "Vitesse du vent",
    theme: "Thème",
    notifications: "Notifications",
    warnings: "Alertes météo",
    dailyForecast: "Prévision quotidienne",
    pollenAlerts: "Notification pollens",
    dataUpdate: "Données & mises à jour",
    autoUpdate: "Mise à jour automatique",
    wifiPreferred: "Préférer le Wi-Fi",
    about: "À propos",
    version: "Version",
    dark: "Sombre",
    light: "Clair",
    system: "Système",
  },
  premium: {
    title: "WetterGetter Premium",
    subtitle: "Plus de fonctions, sans publicité et des données encore plus précises.",
    features: [
      "Prévisions 16 jours détaillées",
      "Alertes météo en temps réel",
      "Cartes météo haute résolution",
      "Historique radar (90 min)",
      "Sans publicité",
      "Support Premium",
    ],
    monthly: "Mensuel",
    yearly: "Annuel",
    save: "Économisez 33%",
    cta: "Passer à Premium",
    already: "Déjà Premium ?",
    signin: "Se connecter",
    perMonth: "/ mois",
    perYear: "/ an",
  },
  footer: {
    forecasts: "Météo & prévisions",
    cities: "Villes populaires",
    countries: "Pays",
    data: "Données : Open-Meteo",
  },
  models: {
    title: "Comparaison des modèles : maximales journalières",
    subtitle: "ICON (DWD) · GFS (NOAA) · IFS (ECMWF) — plus les modèles convergent, plus la prévision est fiable.",
    day: "Jour",
    agreement: "Accord",
    tight: "convergent",
    moderate: "modéré",
    diverging: "divergent",
  },
  cityPage: {
    districts: "Quartiers de {city}",
    nearby: "Météo autour de {city}",
  },
  premiumPage: {
    currentWeather: "Météo actuelle",
    forecastLabel: "Prévisions 16 jours",
    freeDays: "7 jours",
    proDays: "16 jours",
    radarHistory: "Historique radar",
    radarMin: "90 min",
    hiresMaps: "Cartes HD",
    realtimeAlerts: "Alertes temps réel",
    adFree: "Sans publicité",
    premiumSupport: "Support Premium",
    cancelAnytime: "Annulable à tout moment",
    securePayment: "Paiement sécurisé",
    instantActive: "Activation immédiate",
    featureCol: "Fonction",
  },
  forecastPage: {
    avgRain: "Ø Pluie",
    maxWind: "Vent max",
    ensembleTitle: "Tendance d'ensemble : incertitude",
    ensembleSub: "Amplitude des maximales sur ~31 membres de l'ensemble ICON — plus la bande est étroite, plus la tendance est fiable.",
  },
  radarPage: {
    precip: "Précipitations",
    scale: "faible → fort",
    source: "Source : RainViewer",
  },
  airPage: {
    adviceGood: "La qualité de l'air est bonne et présente peu de risques.",
    adviceSensitive: "Les personnes sensibles devraient limiter les efforts prolongés en extérieur.",
    general: "Général",
    sensitive: "Sensibles",
    athletes: "Sportifs",
    children: "Enfants",
    mainPollutant: "Polluant principal",
    hoverDetails: "survolez pour détails",
    pollenLink: "Voir les pollens pour cette ville",
  },
  pollenPage: {
    none: "Nulle",
    low: "Faible",
    moderate: "Modéré",
    high: "Élevé",
    forecast5: "Prévisions pollens (5 jours)",
  },
  widgetsPage: {
    copy: "Copier",
    copied: "Copié",
    size: "Taille du widget",
    small: "Petit",
    medium: "Moyen",
    large: "Grand",
    show: "Afficher",
    currentTemp: "Température actuelle",
    condition: "Conditions",
    background: "Arrière-plan",
  },
  uvLevels: {
    low: "Faible",
    moderate: "Modéré",
    high: "Élevé",
    veryHigh: "Très élevé",
    extreme: "Extrême",
  },
  aqiLevels: {
    good: "Bon",
    moderate: "Modéré",
    usg: "Mauvais (sensibles)",
    unhealthy: "Mauvais",
    veryUnhealthy: "Très mauvais",
    hazardous: "Dangereux",
  },
  alerts: {
    stormTitle: "Fort orage",
    stormDetail: "Orages avec fortes pluies, grêle et rafales possibles.",
    rainTitle: "Fortes pluies",
    rainDetail: "Pluies persistantes avec risque d'inondation accru.",
    gustsTitle: "Rafales tempétueuses",
    gustsDetail: "Fortes rafales — fixez les objets mobiles.",
    uvTitle: "UV très élevé",
    uvDetail: "Une protection solaire renforcée est recommandée.",
    heatTitle: "Alerte canicule",
    heatDetail: "Températures élevées — buvez suffisamment et restez à l'ombre.",
  },
  severePage: {
    level1: "Niveau 1 · Avis",
    level1d: "Perturbations possibles.",
    level2: "Niveau 2 · Vigilance",
    level2d: "Météo dangereuse probable.",
    level3: "Niveau 3 · Alerte",
    level3d: "Danger important — prudence.",
    level4: "Niveau 4 · Extrême",
    level4d: "Danger extrême pour la vie.",
    thunder: "Orage",
    thunderTip: "Restez à l'intérieur, évitez les arbres.",
    heat: "Chaleur",
    heatTip: "Buvez beaucoup, évitez le soleil de midi.",
    storm: "Tempête",
    stormTip: "Sécurisez les objets, fermez les fenêtres.",
    rain: "Fortes pluies",
    rainTip: "Évitez les routes inondées.",
    warnLevels: "Niveaux d'alerte",
    safetyTips: "Conseils de sécurité",
  },
  mapsPage: {
    liveHint: "Radar de précipitations en direct sur une vraie carte — villes proches affichées.",
    source: "Radar : RainViewer",
  },
  travelPage: {
    excellent: "Excellent",
    good: "Bon",
    fair: "Moyen",
    poor: "Défavorable",
    bestDay: "Meilleur jour",
    bestDaysTitle: "Meilleurs jours en plein air",
  },
  sunmoonPage: {
    moonrise: "Lever de lune",
    moonset: "Coucher de lune",
    goldenBlue: "Heure dorée & bleue",
    blueAM: "Heure bleue (matin)",
    goldenAM: "Heure dorée (matin)",
    goldenPM: "Heure dorée (soir)",
    bluePM: "Heure bleue (soir)",
    phases7: "Phases lunaires — 7 jours",
  },
  seo: {
    homeTitle: "WetterGetter.de – Météo précise, radar de pluie & prévisions 16 jours",
    homeDesc: "Météo actuelle dans le monde entier : température, radar de pluie, qualité de l’air, indice UV, vent et prévisions 16 jours. Données précises sur WetterGetter.de.",
  },
  faq: "Questions fréquentes",
};

// English (US): the UK dictionary with genuine US adjustments — derived here (NOT in a
// separate file) because a dicts/en-us.ts importing getDict() would be a circular import
// that crashes every page at module init.
const enUS: Dict = {
  ...en,
  seo: {
    homeTitle: "WetterGetter.de – Precise Weather, Rain Radar & 16-Day Forecast",
    homeDesc: "Current weather worldwide with temperature, rain radar, air quality, UV index, wind and 16-day forecast. Precise weather data on WetterGetter.de.",
  },
};

const DICTS: Record<Locale, Dict> = { de, en, fr, es, it, nl, tr, ru, el, "en-us": enUS, sv };

export function getDict(locale: Locale): Dict {
  return DICTS[locale] ?? DICTS.de;
}
