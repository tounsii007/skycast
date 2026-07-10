// Localized copy for the /maps/<layer> weather-map landing pages (rain, wind,
// clouds, temperature, lightning). EN is served on the un-prefixed route as the
// x-default; SEO languages get native /<lang>/maps/<layer> pages. Mirrors the
// best-time-i18n pattern: a flat {key → template} map per language with {name}
// interpolation, wrapped in a typed accessor. Languages without a table fall
// back to EN (hasMapsLocale gates hreflang/routes).
//
// STRUCTURAL data (overlay key, icon, accent colour) stays in the page — this
// module carries only human copy so it can be translated to native quality.
import { EXTRA_LOCALES } from "./maps-locales";

export const MAP_LAYERS = ["rain", "wind", "clouds", "temperature", "lightning"] as const;
export type MapLayer = (typeof MAP_LAYERS)[number];

const BASE: Record<string, Record<string, string>> = {
  en: {
    // rain
    "rain.name": "rain",
    "rain.title": "Rain Radar Map — Live Precipitation",
    "rain.h1": "Live Rain Radar Map",
    "rain.desc": "See where it is raining right now on an interactive rain radar — live precipitation intensity for anywhere in the world.",
    "rain.blurb": "Track rain bands as they move with a smooth, animated precipitation overlay on a clean world map.",
    "rain.f1": "Live precipitation intensity",
    "rain.f2": "Animated, scrubbable timeline",
    "rain.f3": "Zoom to any city or region",
    // wind
    "wind.name": "wind",
    "wind.title": "Wind Map — Live Wind Speed & Direction",
    "wind.h1": "Live Wind Map",
    "wind.desc": "An interactive wind map showing live wind speed and direction across the globe, with flowing streamlines.",
    "wind.blurb": "Watch the wind flow with animated streamlines coloured by speed — from calm to storm-force.",
    "wind.f1": "Wind speed & direction",
    "wind.f2": "Animated flow streamlines",
    "wind.f3": "Great for sailing, flying & kiting",
    // clouds
    "clouds.name": "cloud",
    "clouds.title": "Cloud Cover Map — Live Satellite-style Clouds",
    "clouds.h1": "Live Cloud Cover Map",
    "clouds.desc": "See current cloud cover across the world on an interactive map — where skies are clear and where they are overcast.",
    "clouds.blurb": "A live cloud-cover overlay so you can spot the clear gaps and the overcast zones at a glance.",
    "clouds.f1": "Live cloud cover %",
    "clouds.f2": "Clear-sky gaps highlighted",
    "clouds.f3": "Pairs with the rain layer",
    // temperature
    "temperature.name": "temperature",
    "temperature.title": "Temperature Map — Live Heat Map",
    "temperature.h1": "Live Temperature Map",
    "temperature.desc": "An interactive temperature heat map of the world right now — from freezing blues to scorching reds.",
    "temperature.blurb": "A vivid temperature heat-map overlay so warm and cold air masses read at a glance.",
    "temperature.f1": "Live air temperature",
    "temperature.f2": "Colour-graded heat map",
    "temperature.f3": "Compare regions instantly",
    // lightning
    "lightning.name": "storm",
    "lightning.title": "Lightning & Storm Map — Live Thunderstorms",
    "lightning.h1": "Live Lightning & Storm Map",
    "lightning.desc": "Track thunderstorms and heavy precipitation on an interactive storm map — see where the most active weather is right now.",
    "lightning.blurb": "Spot active storm cells via the live precipitation-intensity overlay; the heaviest cells are where lightning is most likely.",
    "lightning.f1": "Heavy-precipitation storm cells",
    "lightning.f2": "Animated radar timeline",
    "lightning.f3": "Zoom to active storms",
    // shared chrome — kept name-free so every language reads natively (the H1
    // already names the layer); the "other maps" chips use each layer's .name.
    "openLive": "Open the live map",
    "otherMaps": "Other weather maps",
    "home": "Home",
    "maps": "Maps",
    "faqTitle": "FAQ",
    "faqShowsQ": "What does this map show?",
    "faqLiveQ": "Is this map live?",
    "faqLiveA": "Yes — open the live map to see the latest worldwide layer, animated and updated continuously.",
  },
  de: {
    // rain
    "rain.name": "Regen",
    "rain.title": "Regenradar-Karte — Live-Niederschlag",
    "rain.h1": "Live-Regenradar-Karte",
    "rain.desc": "Sieh auf einem interaktiven Regenradar, wo es gerade regnet — Live-Niederschlagsintensität für jeden Ort der Welt.",
    "rain.blurb": "Verfolge Regenbänder in Bewegung mit einem sanft animierten Niederschlags-Overlay auf einer klaren Weltkarte.",
    "rain.f1": "Live-Niederschlagsintensität",
    "rain.f2": "Animierte, scrubbare Zeitleiste",
    "rain.f3": "Zoom auf jede Stadt oder Region",
    // wind
    "wind.name": "Wind",
    "wind.title": "Windkarte — Live-Windgeschwindigkeit & -richtung",
    "wind.h1": "Live-Windkarte",
    "wind.desc": "Eine interaktive Windkarte, die Windgeschwindigkeit und -richtung weltweit in Echtzeit mit fließenden Stromlinien zeigt.",
    "wind.blurb": "Beobachte den Windfluss mit animierten Stromlinien, eingefärbt nach Geschwindigkeit — von windstill bis Sturmstärke.",
    "wind.f1": "Windgeschwindigkeit & -richtung",
    "wind.f2": "Animierte Strömungslinien",
    "wind.f3": "Ideal für Segeln, Fliegen & Kiten",
    // clouds
    "clouds.name": "Wolken",
    "clouds.title": "Wolkenkarte — Live-Bewölkung",
    "clouds.h1": "Live-Wolkenkarte",
    "clouds.desc": "Sieh die aktuelle Bewölkung weltweit auf einer interaktiven Karte — wo der Himmel klar und wo er bedeckt ist.",
    "clouds.blurb": "Ein Live-Bewölkungs-Overlay, mit dem du klare Lücken und bedeckte Zonen auf einen Blick erkennst.",
    "clouds.f1": "Live-Bewölkung in %",
    "clouds.f2": "Klare Himmelslücken hervorgehoben",
    "clouds.f3": "Kombinierbar mit der Regenebene",
    // temperature
    "temperature.name": "Temperatur",
    "temperature.title": "Temperaturkarte — Live-Hitzekarte",
    "temperature.h1": "Live-Temperaturkarte",
    "temperature.desc": "Eine interaktive Temperatur-Hitzekarte der Welt in Echtzeit — von eisigem Blau bis glühendem Rot.",
    "temperature.blurb": "Ein lebendiges Temperatur-Overlay, damit warme und kalte Luftmassen auf einen Blick erkennbar sind.",
    "temperature.f1": "Live-Lufttemperatur",
    "temperature.f2": "Farbabgestufte Hitzekarte",
    "temperature.f3": "Regionen sofort vergleichen",
    // lightning
    "lightning.name": "Sturm",
    "lightning.title": "Blitz- & Sturmkarte — Live-Gewitter",
    "lightning.h1": "Live-Blitz- & Sturmkarte",
    "lightning.desc": "Verfolge Gewitter und Starkniederschlag auf einer interaktiven Sturmkarte — sieh, wo das Wetter gerade am aktivsten ist.",
    "lightning.blurb": "Erkenne aktive Gewitterzellen am Live-Niederschlags-Overlay; die stärksten Zellen sind dort, wo Blitze am wahrscheinlichsten sind.",
    "lightning.f1": "Gewitterzellen mit Starkregen",
    "lightning.f2": "Animierte Radar-Zeitleiste",
    "lightning.f3": "Zoom auf aktive Stürme",
    // shared chrome
    "openLive": "Live-Karte öffnen",
    "otherMaps": "Weitere Wetterkarten",
    "home": "Startseite",
    "maps": "Karten",
    "faqTitle": "Häufige Fragen",
    "faqShowsQ": "Was zeigt diese Karte?",
    "faqLiveQ": "Ist diese Karte live?",
    "faqLiveA": "Ja — öffne die Live-Karte, um die aktuellste weltweite Ebene zu sehen, animiert und laufend aktualisiert.",
  },
};

// EN + DE are the hand-authored source; the remaining SEO languages are merged in
// from the generated locales module (empty until translations land).
const T: Record<string, Record<string, string>> = { ...BASE, ...EXTRA_LOCALES };

export function hasMapsLocale(lang: string): boolean {
  return Object.prototype.hasOwnProperty.call(T, lang);
}

const sub = (t: string, v: Record<string, string | number>) => (t ?? "").replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

/** Callable localized-string accessor for the maps pages. `t("key")` returns the
 *  raw string; `t("key", {name})` interpolates {placeholders}. Unknown languages
 *  fall back to EN. */
export function mapsStrings(lang: string) {
  const M = T[hasMapsLocale(lang) ? lang : "en"];
  const EN = T.en;
  return (key: string, vars?: Record<string, string | number>): string => {
    const tpl = M[key] ?? EN[key] ?? key;
    return vars ? sub(tpl, vars) : tpl;
  };
}
