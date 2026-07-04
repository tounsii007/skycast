import type { Locale } from "./config";
import { es } from "./dicts/es";
import { it } from "./dicts/it";
import { nl } from "./dicts/nl";
import { tr } from "./dicts/tr";
import { ru } from "./dicts/ru";
import { el } from "./dicts/el";
import { sv } from "./dicts/sv";
import { nb } from "./dicts/nb";
import { fi } from "./dicts/fi";
import { pl } from "./dicts/pl";
import { pt } from "./dicts/pt";

export interface Dict {
  brand: string;
  nav: {
    overview: string;
    forecast14: string;
    hourly: string;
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
  nowcast: {
    title: string;
    sub: string;
    dry: string;
    ongoing: string;
    /** {time} placeholder → the HH:MM when rain begins. */
    startsAt: string;
    /** {time} placeholder → the HH:MM when rain stops. */
    stopsAt: string;
  };
  feedback: {
    /** {city} placeholder → the city name. */
    question: string;
    yes: string;
    no: string;
    thanks: string;
    /** {pct} placeholder → percent of visitors who found it accurate. */
    score: string;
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
  premiumPage: { faq1q: string; faq1a: string; faq2q: string; faq2a: string; faq3q: string; faq3a: string; currentWeather: string; forecastLabel: string; freeDays: string; proDays: string; radarHistory: string; radarMin: string; hiresMaps: string; realtimeAlerts: string; adFree: string; premiumSupport: string; cancelAnytime: string; securePayment: string; instantActive: string; featureCol: string };
  forecastPage: { avgRain: string; maxWind: string; ensembleTitle: string; ensembleSub: string };
  radarPage: { precip: string; scale: string; source: string };
  airPage: { yesterday: string; days7: string; days30: string; scaleTitle: string; activitiesTitle: string; walking: string; outdoorSport: string; camping: string; suitVeryGood: string; suitGood: string; suitModerate: string; suitPoor: string; mapTitle: string; openFullMap: string; influencesTitle: string; traffic: string; industry: string; weatherFactor: string; ventilationT: string; ventilationD: string; outdoorD: string; morePollutants: string; healthImpact: string; bestAir: string; worstAir: string; descPm25: string; descPm10: string; descO3: string; descNo2: string; descSo2: string; descCo: string; adviceGood: string; adviceSensitive: string; general: string; sensitive: string; athletes: string; children: string; mainPollutant: string; hoverDetails: string; pollenLink: string };
  pollenPage: { currentIndex: string; ofTwelve: string; adviceHigh: string; adviceModerate: string; adviceLow: string; badgeHigh: string; badgeModerate: string; badgeLow: string; lastUpdate: string; share: string; calendar: string; mainSeason: string; seasonNote: string; bestWorst: string; bestTime: string; worstTime: string; lowLoad: string; highLoad: string; show7: string; history7: string; veryHigh: string; tipWindowT: string; tipWindowD: string; tipClothesT: string; tipClothesD: string; tipFilterT: string; tipFilterD: string; tipGlassesT: string; tipGlassesD: string; tipMedsT: string; tipMedsD: string; moreTips: string; disclaimer: string; tipsTitle: string; tip1: string; tip2: string; tip3: string; grass: string; birch: string; mugwort: string; ragweed: string; alder: string; olive: string; none: string; low: string; moderate: string; high: string; forecast5: string };
  widgetsPage: { copy: string; copied: string; size: string; small: string; medium: string; large: string; show: string; currentTemp: string; condition: string; background: string };
  uvLevels: { low: string; moderate: string; high: string; veryHigh: string; extreme: string };
  aqiLevels: { good: string; moderate: string; usg: string; unhealthy: string; veryUnhealthy: string; hazardous: string };
  alerts: { stormTitle: string; stormDetail: string; rainTitle: string; rainDetail: string; gustsTitle: string; gustsDetail: string; uvTitle: string; uvDetail: string; heatTitle: string; heatDetail: string };
  severePage: { sevExtreme: string; sevWarning: string; sevWatch: string; sevAdvisory: string; noActive: string; noActiveDesc: string; levelWord: string; official: string; level1: string; level1d: string; level2: string; level2d: string; level3: string; level3d: string; level4: string; level4d: string; thunder: string; thunderTip: string; heat: string; heatTip: string; storm: string; stormTip: string; rain: string; rainTip: string; warnLevels: string; safetyTips: string };
  mapsPage: { liveHint: string; source: string };
  travelPage: { riskElevated: string; riskLow: string; excellent: string; good: string; fair: string; poor: string; bestDay: string; bestDaysTitle: string };
  sunmoonPage: { nextFullMoon: string; nextNewMoon: string; moonrise: string; moonset: string; goldenBlue: string; blueAM: string; goldenAM: string; goldenPM: string; bluePM: string; phases7: string };
  dashboard: { noWarn: string; moreAlerts: string; rain: string; waterBody: string; seaSurface: string; estimated: string };
  ui: { localTime: string; more: string; recentSearches: string; myPlaces: string; noPlaces: string; manageLocations: string; cloudsSat: string };
  dayparts: { morning: string; afternoon: string; evening: string; night: string };
  faq: string;
}

const de: Dict = {
  brand: "WetterGetter",
  nav: {
    overview: "Übersicht",
    forecast14: "16-Tage Prognose",
    hourly: "Stündlich",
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
  nowcast: {
    title: "Regen-Nowcast",
    sub: "Nächste 2 Stunden",
    dry: "In den nächsten 2 Stunden bleibt es trocken.",
    ongoing: "Es regnet — und der Regen hält an.",
    startsAt: "Regen ab {time}.",
    stopsAt: "Regen lässt bis {time} nach.",
  },
  feedback: {
    question: "Stimmt die Vorhersage für {city}?",
    yes: "Passt",
    no: "Daneben",
    thanks: "Danke für dein Feedback!",
    score: "{pct}% finden sie zutreffend",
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
    faq1q: "Kann ich jederzeit kündigen?",
    faq1a: "Ja — mit einem Klick, ohne Kündigungsfrist. Premium bleibt bis zum Ende des bezahlten Zeitraums aktiv.",
    faq2q: "Welche Geräte sind enthalten?",
    faq2a: "Ein Abo gilt für Web, iOS und Android — synchronisiert über alle deine Geräte.",
    faq3q: "Gibt es eine kostenlose Testphase?",
    faq3a: "Die Kern-Wetterfunktionen sind für immer kostenlos. Premium schaltet die oben genannten Profi-Tools frei.",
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
    yesterday: "Gestern",
    days7: "7 Tage",
    days30: "30 Tage",
    scaleTitle: "AQI-Skala (US)",
    activitiesTitle: "Beste Zeit für Aktivitäten",
    walking: "Spazieren gehen",
    outdoorSport: "Sport im Freien",
    camping: "Camping",
    suitVeryGood: "Sehr gut geeignet",
    suitGood: "Gut geeignet",
    suitModerate: "Mittelmäßig geeignet",
    suitPoor: "Ungeeignet",
    mapTitle: "Luftqualitätskarte",
    openFullMap: "Vollbildkarte öffnen",
    influencesTitle: "Was beeinflusst die Luftqualität?",
    traffic: "Verkehr",
    industry: "Industrie",
    weatherFactor: "Wetter",
    ventilationT: "Lüften",
    ventilationD: "Gute Bedingungen zum Lüften in Innenräumen.",
    outdoorD: "Ideale Bedingungen für Aktivitäten im Freien.",
    morePollutants: "Mehr über Schadstoffe",
    healthImpact: "Gesundheitsauswirkung",
    bestAir: "Sauberste Luft",
    worstAir: "Höchste Belastung",
    descPm25: "Feinstaub ≤ 2,5 µm — dringt tief in die Lunge ein. WHO-Tagesgrenzwert: 15 µg/m³.",
    descPm10: "Feinstaub ≤ 10 µm — reizt die Atemwege. WHO-Tagesgrenzwert: 45 µg/m³.",
    descO3: "Bodennahes Ozon — entsteht bei Sonne aus Abgasen. WHO: 100 µg/m³ (8 h).",
    descNo2: "Stickstoffdioxid — vor allem aus dem Straßenverkehr. WHO: 25 µg/m³ (Tag).",
    descSo2: "Schwefeldioxid — aus Industrie und Verbrennung. WHO: 40 µg/m³ (Tag).",
    descCo: "Kohlenmonoxid — aus unvollständiger Verbrennung. WHO: 4 mg/m³ (Tag).",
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
    currentIndex: "Aktueller Pollenindex",
    ofTwelve: "von 12",
    adviceHigh: "Die Pollenbelastung ist hoch. Allergiker sollten heute vorsichtig sein und die Pollenflugzeiten meiden.",
    adviceModerate: "Die Pollenbelastung ist mäßig. Empfindliche Allergiker sollten Belastungsspitzen meiden.",
    adviceLow: "Die Pollenbelastung ist gering. Ein guter Tag für Aktivitäten im Freien.",
    badgeHigh: "Hohe Belastung",
    badgeModerate: "Mäßige Belastung",
    badgeLow: "Geringe Belastung",
    lastUpdate: "Letztes Update",
    share: "Teilen",
    calendar: "Pollenflug-Kalender",
    mainSeason: "Hauptsaison",
    seasonNote: "Die Hauptbelastung durch Pollen liegt in der Regel zwischen März und Juli.",
    bestWorst: "Beste & schlechteste Zeiten",
    bestTime: "Beste Zeit",
    worstTime: "Schlechteste Zeit",
    lowLoad: "Niedrige Pollenbelastung",
    highLoad: "Hohe Pollenbelastung",
    show7: "7-Tage Prognose anzeigen",
    history7: "Pollenflug-Verlauf (7 Tage)",
    veryHigh: "Sehr hoch",
    tipWindowT: "Fenster",
    tipWindowD: "Fenster morgens und abends geschlossen halten.",
    tipClothesT: "Kleidung",
    tipClothesD: "Kleidung wechseln und nach dem Aufenthalt draußen duschen.",
    tipFilterT: "Pollenfilter",
    tipFilterD: "Pollenfilter im Auto und in der Wohnung nutzen.",
    tipGlassesT: "Sonnenbrille",
    tipGlassesD: "Im Freien eine Sonnenbrille tragen.",
    tipMedsT: "Medikamente",
    tipMedsD: "Medikamente rechtzeitig einnehmen.",
    moreTips: "Weitere Tipps & Empfehlungen",
    disclaimer: "Hinweis: Pollenflugwerte sind Schätzwerte und können je nach Standort variieren.",
    tipsTitle: "Tipps für Allergiker",
    tip1: "In der Stadt früh morgens lüften, auf dem Land spät abends.",
    tip2: "Fenster zu den Stoßzeiten geschlossen halten.",
    tip3: "Haare vor dem Schlafen ausspülen.",
    grass: "Gräser",
    birch: "Birke",
    mugwort: "Beifuß",
    ragweed: "Ambrosia",
    alder: "Erle",
    olive: "Olive",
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
    sevExtreme: "Extremwarnung",
    sevWarning: "Warnung",
    sevWatch: "Vorwarnung",
    sevAdvisory: "Hinweis",
    noActive: "Keine aktiven Warnungen",
    noActiveDesc: "Aktuell liegen keine Unwetterwarnungen für diese Region vor.",
    levelWord: "Stufe",
    official: "Amtlich · ",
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
    riskElevated: "Erhöht (Niederschlag)",
    riskLow: "Gering",
    excellent: "Ausgezeichnet",
    good: "Gut",
    fair: "Mäßig",
    poor: "Ungünstig",
    bestDay: "Bester Tag",
    bestDaysTitle: "Beste Tage für draußen",
  },
  sunmoonPage: {
    nextFullMoon: "Nächster Vollmond",
    nextNewMoon: "Nächster Neumond",
    moonrise: "Mondaufgang",
    moonset: "Monduntergang",
    goldenBlue: "Goldene & Blaue Stunde",
    blueAM: "Blaue Stunde (früh)",
    goldenAM: "Goldene Stunde (früh)",
    goldenPM: "Goldene Stunde (spät)",
    bluePM: "Blaue Stunde (spät)",
    phases7: "Mondphasen — 7 Tage",
  },
  dashboard: {
    noWarn: "Aktuell keine Unwetterwarnungen in deiner Region.",
    moreAlerts: "weitere Warnungen",
    rain: "Regen",
    waterBody: "Gewässer",
    seaSurface: "Meeresoberfläche",
    estimated: "geschätzt",
  },
  ui: {
    localTime: "Ortszeit",
    more: "Mehr",
    recentSearches: "Zuletzt gesucht",
    myPlaces: "Meine Orte",
    noPlaces: "Noch keine Orte — füge unten einen hinzu.",
    manageLocations: "Orte verwalten",
    cloudsSat: "Wolken (Sat)",
  },
  dayparts: {
    morning: "Morgens",
    afternoon: "Mittags",
    evening: "Abends",
    night: "Nachts",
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
    hourly: "Hourly",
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
  nowcast: {
    title: "Rain nowcast",
    sub: "Next 2 hours",
    dry: "No rain expected in the next 2 hours.",
    ongoing: "It's raining — and the rain keeps up.",
    startsAt: "Rain starting at {time}.",
    stopsAt: "Rain easing off by {time}.",
  },
  feedback: {
    question: "Is the forecast for {city} accurate?",
    yes: "Spot on",
    no: "Off",
    thanks: "Thanks for your feedback!",
    score: "{pct}% find it accurate",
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
    faq1q: "Can I cancel anytime?",
    faq1a: "Yes — cancel with one click, no notice period. Your Premium stays active until the end of the paid period.",
    faq2q: "Which devices are included?",
    faq2a: "One subscription covers web, iOS and Android — synced across all your devices.",
    faq3q: "Is there a free trial?",
    faq3a: "The core weather features are free forever. Premium unlocks the advanced tools listed above.",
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
    yesterday: "Yesterday",
    days7: "7 days",
    days30: "30 days",
    scaleTitle: "AQI scale (US)",
    activitiesTitle: "Best time for activities",
    walking: "Walking",
    outdoorSport: "Outdoor sports",
    camping: "Camping",
    suitVeryGood: "Very suitable",
    suitGood: "Suitable",
    suitModerate: "Moderately suitable",
    suitPoor: "Not suitable",
    mapTitle: "Air quality map",
    openFullMap: "Open full-screen map",
    influencesTitle: "What affects air quality?",
    traffic: "Traffic",
    industry: "Industry",
    weatherFactor: "Weather",
    ventilationT: "Ventilation",
    ventilationD: "Good conditions for airing indoor spaces.",
    outdoorD: "Ideal conditions for outdoor activities.",
    morePollutants: "More about pollutants",
    healthImpact: "Health impact",
    bestAir: "Cleanest air",
    worstAir: "Highest load",
    descPm25: "Fine particles ≤ 2.5 µm — penetrate deep into the lungs. WHO daily limit: 15 µg/m³.",
    descPm10: "Fine particles ≤ 10 µm — irritate the airways. WHO daily limit: 45 µg/m³.",
    descO3: "Ground-level ozone — forms from exhaust gases in sunlight. WHO: 100 µg/m³ (8 h).",
    descNo2: "Nitrogen dioxide — mainly from road traffic. WHO: 25 µg/m³ (day).",
    descSo2: "Sulphur dioxide — from industry and combustion. WHO: 40 µg/m³ (day).",
    descCo: "Carbon monoxide — from incomplete combustion. WHO: 4 mg/m³ (day).",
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
    currentIndex: "Current pollen index",
    ofTwelve: "of 12",
    adviceHigh: "Pollen levels are high. Allergy sufferers should take care today and avoid peak pollen hours.",
    adviceModerate: "Pollen levels are moderate. Sensitive allergy sufferers should avoid peak times.",
    adviceLow: "Pollen levels are low. A good day for outdoor activities.",
    badgeHigh: "High load",
    badgeModerate: "Moderate load",
    badgeLow: "Low load",
    lastUpdate: "Last update",
    share: "Share",
    calendar: "Pollen calendar",
    mainSeason: "Main season",
    seasonNote: "Peak pollen season usually runs from March to July.",
    bestWorst: "Best & worst times",
    bestTime: "Best time",
    worstTime: "Worst time",
    lowLoad: "Low pollen levels",
    highLoad: "High pollen levels",
    show7: "Show 7-day forecast",
    history7: "Pollen history (7 days)",
    veryHigh: "Very high",
    tipWindowT: "Windows",
    tipWindowD: "Keep windows closed in the morning and evening.",
    tipClothesT: "Clothing",
    tipClothesD: "Change clothes and shower after spending time outdoors.",
    tipFilterT: "Pollen filter",
    tipFilterD: "Use pollen filters in your car and home.",
    tipGlassesT: "Sunglasses",
    tipGlassesD: "Wear sunglasses outdoors.",
    tipMedsT: "Medication",
    tipMedsD: "Take your medication in good time.",
    moreTips: "More tips & recommendations",
    disclaimer: "Note: pollen values are estimates and can vary by location.",
    tipsTitle: "Tips for allergy sufferers",
    tip1: "Ventilate in the early morning in the city, late evening in the countryside.",
    tip2: "Keep windows closed during peak hours.",
    tip3: "Rinse hair before bed to remove pollen.",
    grass: "Grass",
    birch: "Birch",
    mugwort: "Mugwort",
    ragweed: "Ragweed",
    alder: "Alder",
    olive: "Olive",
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
    sevExtreme: "Extreme",
    sevWarning: "Warning",
    sevWatch: "Watch",
    sevAdvisory: "Advisory",
    noActive: "No active warnings",
    noActiveDesc: "There are currently no severe weather warnings for this region.",
    levelWord: "level",
    official: "Official · ",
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
    riskElevated: "Elevated (precipitation)",
    riskLow: "Low",
    excellent: "Excellent",
    good: "Good",
    fair: "Fair",
    poor: "Poor",
    bestDay: "Best day",
    bestDaysTitle: "Best days for the outdoors",
  },
  sunmoonPage: {
    nextFullMoon: "Next full moon",
    nextNewMoon: "Next new moon",
    moonrise: "Moonrise",
    moonset: "Moonset",
    goldenBlue: "Golden & blue hour",
    blueAM: "Blue hour (AM)",
    goldenAM: "Golden hour (AM)",
    goldenPM: "Golden hour (PM)",
    bluePM: "Blue hour (PM)",
    phases7: "Moon phases — 7 days",
  },
  dashboard: {
    noWarn: "No active warnings in your region.",
    moreAlerts: "more alerts",
    rain: "Rain",
    waterBody: "Surface",
    seaSurface: "sea surface",
    estimated: "est.",
  },
  ui: {
    localTime: "Local time",
    more: "More",
    recentSearches: "Recent",
    myPlaces: "My places",
    noPlaces: "No saved places yet — add one below.",
    manageLocations: "Manage locations",
    cloudsSat: "Clouds (sat)",
  },
  dayparts: {
    morning: "Morning",
    afternoon: "Afternoon",
    evening: "Evening",
    night: "Night",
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
    hourly: "Par heure",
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
  nowcast: {
    title: "Nowcast pluie",
    sub: "2 prochaines heures",
    dry: "Pas de pluie prévue dans les 2 prochaines heures.",
    ongoing: "Il pleut — et la pluie persiste.",
    startsAt: "Pluie à partir de {time}.",
    stopsAt: "La pluie faiblit d’ici {time}.",
  },
  feedback: {
    question: "La prévision pour {city} est-elle juste ?",
    yes: "Exacte",
    no: "À côté",
    thanks: "Merci pour votre retour !",
    score: "{pct}% la trouvent juste",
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
    faq1q: "Puis-je annuler à tout moment ?",
    faq1a: "Oui — en un clic, sans préavis. Premium reste actif jusqu'à la fin de la période payée.",
    faq2q: "Quels appareils sont inclus ?",
    faq2a: "Un abonnement couvre web, iOS et Android — synchronisé sur tous vos appareils.",
    faq3q: "Y a-t-il un essai gratuit ?",
    faq3a: "Les fonctions météo de base sont gratuites à vie. Premium débloque les outils avancés ci-dessus.",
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
    yesterday: "Hier",
    days7: "7 jours",
    days30: "30 jours",
    scaleTitle: "Échelle AQI (US)",
    activitiesTitle: "Meilleur moment pour les activités",
    walking: "Marche",
    outdoorSport: "Sport en plein air",
    camping: "Camping",
    suitVeryGood: "Très adapté",
    suitGood: "Adapté",
    suitModerate: "Moyennement adapté",
    suitPoor: "Déconseillé",
    mapTitle: "Carte de la qualité de l'air",
    openFullMap: "Ouvrir la carte plein écran",
    influencesTitle: "Qu'est-ce qui influence la qualité de l'air ?",
    traffic: "Trafic",
    industry: "Industrie",
    weatherFactor: "Météo",
    ventilationT: "Aération",
    ventilationD: "Bonnes conditions pour aérer les espaces intérieurs.",
    outdoorD: "Conditions idéales pour les activités en plein air.",
    morePollutants: "En savoir plus sur les polluants",
    healthImpact: "Impact sur la santé",
    bestAir: "Air le plus pur",
    worstAir: "Charge la plus élevée",
    descPm25: "Particules fines ≤ 2,5 µm — pénètrent profondément dans les poumons. Limite OMS : 15 µg/m³/jour.",
    descPm10: "Particules fines ≤ 10 µm — irritent les voies respiratoires. Limite OMS : 45 µg/m³/jour.",
    descO3: "Ozone troposphérique — se forme au soleil à partir des gaz d'échappement. OMS : 100 µg/m³ (8 h).",
    descNo2: "Dioxyde d'azote — principalement issu du trafic routier. OMS : 25 µg/m³ (jour).",
    descSo2: "Dioxyde de soufre — issu de l'industrie et de la combustion. OMS : 40 µg/m³ (jour).",
    descCo: "Monoxyde de carbone — issu d'une combustion incomplète. OMS : 4 mg/m³ (jour).",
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
    currentIndex: "Indice pollinique actuel",
    ofTwelve: "sur 12",
    adviceHigh: "La concentration de pollens est élevée. Les personnes allergiques devraient être prudentes aujourd'hui et éviter les pics polliniques.",
    adviceModerate: "La concentration de pollens est modérée. Les personnes allergiques sensibles devraient éviter les pics.",
    adviceLow: "La concentration de pollens est faible. Une bonne journée pour les activités en plein air.",
    badgeHigh: "Concentration élevée",
    badgeModerate: "Concentration modérée",
    badgeLow: "Concentration faible",
    lastUpdate: "Dernière mise à jour",
    share: "Partager",
    calendar: "Calendrier pollinique",
    mainSeason: "Saison principale",
    seasonNote: "Le pic pollinique s'étend généralement de mars à juillet.",
    bestWorst: "Meilleurs et pires moments",
    bestTime: "Meilleur moment",
    worstTime: "Pire moment",
    lowLoad: "Faible concentration de pollens",
    highLoad: "Forte concentration de pollens",
    show7: "Afficher les prévisions sur 7 jours",
    history7: "Évolution des pollens (7 jours)",
    veryHigh: "Très élevé",
    tipWindowT: "Fenêtres",
    tipWindowD: "Gardez les fenêtres fermées le matin et le soir.",
    tipClothesT: "Vêtements",
    tipClothesD: "Changez de vêtements et douchez-vous après être resté dehors.",
    tipFilterT: "Filtre à pollen",
    tipFilterD: "Utilisez des filtres à pollen en voiture et à la maison.",
    tipGlassesT: "Lunettes de soleil",
    tipGlassesD: "Portez des lunettes de soleil à l'extérieur.",
    tipMedsT: "Médicaments",
    tipMedsD: "Prenez vos médicaments à temps.",
    moreTips: "Plus de conseils et recommandations",
    disclaimer: "Remarque : les valeurs polliniques sont des estimations et peuvent varier selon le lieu.",
    tipsTitle: "Conseils pour les allergiques",
    tip1: "Aérez tôt le matin en ville, tard le soir à la campagne.",
    tip2: "Gardez les fenêtres fermées aux heures de pointe.",
    tip3: "Rincez-vous les cheveux avant le coucher.",
    grass: "Graminées",
    birch: "Bouleau",
    mugwort: "Armoise",
    ragweed: "Ambroisie",
    alder: "Aulne",
    olive: "Olivier",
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
    sevExtreme: "Extrême",
    sevWarning: "Alerte",
    sevWatch: "Vigilance",
    sevAdvisory: "Avis",
    noActive: "Aucune alerte active",
    noActiveDesc: "Aucune alerte météo pour cette région actuellement.",
    levelWord: "niveau",
    official: "Officiel · ",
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
    riskElevated: "Élevé (précipitations)",
    riskLow: "Faible",
    excellent: "Excellent",
    good: "Bon",
    fair: "Moyen",
    poor: "Défavorable",
    bestDay: "Meilleur jour",
    bestDaysTitle: "Meilleurs jours en plein air",
  },
  sunmoonPage: {
    nextFullMoon: "Prochaine pleine lune",
    nextNewMoon: "Prochaine nouvelle lune",
    moonrise: "Lever de lune",
    moonset: "Coucher de lune",
    goldenBlue: "Heure dorée & bleue",
    blueAM: "Heure bleue (matin)",
    goldenAM: "Heure dorée (matin)",
    goldenPM: "Heure dorée (soir)",
    bluePM: "Heure bleue (soir)",
    phases7: "Phases lunaires — 7 jours",
  },
  dashboard: {
    noWarn: "Aucune alerte active dans votre région.",
    moreAlerts: "autres alertes",
    rain: "Pluie",
    waterBody: "Surface",
    seaSurface: "surface mer",
    estimated: "est.",
  },
  ui: {
    localTime: "Heure locale",
    more: "Plus",
    recentSearches: "Récent",
    myPlaces: "Mes lieux",
    noPlaces: "Aucun lieu enregistré — ajoutez-en un ci-dessous.",
    manageLocations: "Gérer les lieux",
    cloudsSat: "Nuages (sat)",
  },
  dayparts: {
    morning: "Matin",
    afternoon: "Après-midi",
    evening: "Soir",
    night: "Nuit",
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

const DICTS: Record<Locale, Dict> = { de, en, fr, es, it, nl, tr, ru, el, "en-us": enUS, sv, nb, fi, pl, pt };

export function getDict(locale: Locale): Dict {
  return DICTS[locale] ?? DICTS.de;
}
