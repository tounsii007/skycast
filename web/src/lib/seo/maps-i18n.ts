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
import { frInterpolate } from "./fr-liaison";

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
    // Per-layer reading guide (unique, non-duplicative on-page depth) + a standalone
    // "what does it show" answer so the FAQ never repeats the intro text verbatim.
    "rain.read1": "Colour is intensity — faint blue is light drizzle, green is steady rain, and yellow through red marks heavy downpours and cloudbursts.",
    "rain.read2": "Scrub the timeline to watch bands approach; the way they drift is roughly where the rain heads next.",
    "rain.read3": "The gaps between cells are your dry windows — handy for timing a walk, ride or commute.",
    "rain.faqShowsA": "It plots live precipitation intensity worldwide, so you can see exactly where rain, showers and heavier downpours are falling right now and which way they are moving.",
    "wind.read1": "Streamlines trace the wind's direction, and their colour ramps from calm greens through brisk yellows to storm-force reds.",
    "wind.read2": "Tightly packed, fast-moving lines mean gusty, exposed conditions — think open coasts, ridgelines and gaps between hills.",
    "wind.read3": "Follow a line upstream to see where your air is coming from: mild sea air feels very different from cold continental flow.",
    "wind.faqShowsA": "It shows live wind speed and direction as flowing streamlines across the globe, so you can read at a glance where it is calm, breezy or storm-force.",
    "clouds.read1": "Darker shading means more cloud; the pale gaps are where sun by day, or stars by night, break through.",
    "clouds.read2": "Cross-check the rain layer — thick cloud with no rain is usually just a dry, overcast grey.",
    "clouds.read3": "Watch the edges of the cloud sheets move to judge whether your sky is clearing or closing in.",
    "clouds.faqShowsA": "It shows how much of the sky is covered by cloud everywhere on Earth right now, so you can find the clear gaps and the overcast zones.",
    "temperature.read1": "Blues are cold, greens mild, and oranges through reds hot — the sharper the colour change, the sharper the boundary between air masses.",
    "temperature.read2": "A tight band of colour crossing a region is a temperature front; expect wind shifts and cloud along it.",
    "temperature.read3": "Compare a coast with the land just inland to see the sea's moderating effect on the heat.",
    "temperature.faqShowsA": "It shows the live air temperature across the world as a colour-graded heat map, so warm and cold air masses stand out instantly.",
    "lightning.read1": "The map highlights heavy-precipitation cells — the deep yellows and reds are where strong updrafts, and therefore lightning, are most likely.",
    "lightning.read2": "Compact, intense cells that flare up quickly are the classic afternoon-thunderstorm signature.",
    "lightning.read3": "Give the reddest cells a wide berth outdoors, and use the timeline to see which way they are tracking.",
    "lightning.faqShowsA": "It highlights active storm cells and heavy precipitation worldwide, marking where thunderstorms — and the lightning risk that comes with them — are most likely right now.",
    // shared chrome — kept name-free so every language reads natively (the H1
    // already names the layer); the "other maps" chips use each layer's .name.
    "openLive": "Open the live map",
    "otherMaps": "Other weather maps",
    "home": "Home",
    "maps": "Maps",
    "readTitle": "How to read this map",
    "readIntro": "A quick guide to reading the colours and motion at a glance:",
    "dataTitle": "Data & how often it updates",
    "dataNote": "The {name} layer is built from leading global weather models (Open-Meteo and MET Norway), refreshed hourly and available for anywhere on Earth — not only big cities. Because it is model-based rather than a single ground station, coverage is genuinely worldwide and consistent from country to country.",
    "faqTitle": "FAQ",
    "faqShowsQ": "What does the {name} map show?",
    "faqLiveQ": "Is the {name} map live?",
    "faqLiveA": "Yes. The {name} layer is rebuilt from the latest global model run and animated forward, so what you see is the current field rather than a saved image. Open the interactive map to pan anywhere on Earth, step through the frames and read the value under the cursor.",
    "faqAccuracyQ": "How accurate is the {name} map?",
    "faqAccuracyA": "It reflects the latest run of global weather models, which are reliable for the overall picture and the short-term trend. For pinpoint, minute-by-minute local detail, open the live map right before you head out and cross-check nearby stations.",
    "faqUpdateQ": "How often does the {name} map update?",
    "faqUpdateA": "The data behind the {name} layer refreshes hourly as new model runs land, and the live map animates the most recent frames continuously. Short-range layers move fastest, so it is worth reloading right before you set off rather than relying on a view you opened an hour ago.",
  },
  de: {
    // rain
    "rain.name": "Regen",
    "rain.title": "Regenradar-Karte – Live-Niederschlag",
    "rain.h1": "Live-Regenradar-Karte",
    "rain.desc": "Sieh auf einem interaktiven Regenradar, wo es gerade regnet – Live-Niederschlagsintensität für jeden Ort der Welt.",
    "rain.blurb": "Verfolge Regenbänder in Bewegung mit einem sanft animierten Niederschlags-Overlay auf einer klaren Weltkarte.",
    "rain.f1": "Live-Niederschlagsintensität",
    "rain.f2": "Animierte, scrubbare Zeitleiste",
    "rain.f3": "Zoom auf jede Stadt oder Region",
    // wind
    "wind.name": "Wind",
    "wind.title": "Windkarte – Live-Windgeschwindigkeit & -richtung",
    "wind.h1": "Live-Windkarte",
    "wind.desc": "Eine interaktive Windkarte, die Windgeschwindigkeit und -richtung weltweit in Echtzeit mit fließenden Stromlinien zeigt.",
    "wind.blurb": "Beobachte den Windfluss mit animierten Stromlinien, eingefärbt nach Geschwindigkeit – von windstill bis Sturmstärke.",
    "wind.f1": "Windgeschwindigkeit & -richtung",
    "wind.f2": "Animierte Strömungslinien",
    "wind.f3": "Ideal für Segeln, Fliegen & Kiten",
    // clouds
    "clouds.name": "Wolken",
    "clouds.title": "Wolkenkarte – Live-Bewölkung",
    "clouds.h1": "Live-Wolkenkarte",
    "clouds.desc": "Sieh die aktuelle Bewölkung weltweit auf einer interaktiven Karte – wo der Himmel klar und wo er bedeckt ist.",
    "clouds.blurb": "Ein Live-Bewölkungs-Overlay, mit dem du klare Lücken und bedeckte Zonen auf einen Blick erkennst.",
    "clouds.f1": "Live-Bewölkung in %",
    "clouds.f2": "Klare Himmelslücken hervorgehoben",
    "clouds.f3": "Kombinierbar mit der Regenebene",
    // temperature
    "temperature.name": "Temperatur",
    "temperature.title": "Temperaturkarte – Live-Hitzekarte",
    "temperature.h1": "Live-Temperaturkarte",
    "temperature.desc": "Eine interaktive Temperatur-Hitzekarte der Welt in Echtzeit – von eisigem Blau bis glühendem Rot.",
    "temperature.blurb": "Ein lebendiges Temperatur-Overlay, damit warme und kalte Luftmassen auf einen Blick erkennbar sind.",
    "temperature.f1": "Live-Lufttemperatur",
    "temperature.f2": "Farbabgestufte Hitzekarte",
    "temperature.f3": "Regionen sofort vergleichen",
    // lightning
    "lightning.name": "Sturm",
    "lightning.title": "Blitz- & Sturmkarte – Live-Gewitter",
    "lightning.h1": "Live-Blitz- & Sturmkarte",
    "lightning.desc": "Verfolge Gewitter und Starkniederschlag auf einer interaktiven Sturmkarte – sieh, wo das Wetter gerade am aktivsten ist.",
    "lightning.blurb": "Erkenne aktive Gewitterzellen am Live-Niederschlags-Overlay; die stärksten Zellen sind dort, wo Blitze am wahrscheinlichsten sind.",
    "lightning.f1": "Gewitterzellen mit Starkregen",
    "lightning.f2": "Animierte Radar-Zeitleiste",
    "lightning.f3": "Zoom auf aktive Stürme",
    // Leitfaden zum Lesen der Karte + eigenständige "Was zeigt sie?"-Antwort
    "rain.read1": "Die Farbe zeigt die Intensität – zartes Blau ist leichter Nieselregen, Grün steht für anhaltenden Regen, Gelb bis Rot für kräftige Schauer und Wolkenbrüche.",
    "rain.read2": "Zieh die Zeitleiste, um heranziehende Bänder zu beobachten; ihre Zugrichtung zeigt grob, wohin der Regen als Nächstes zieht.",
    "rain.read3": "Die Lücken zwischen den Zellen sind deine trockenen Zeitfenster – praktisch, um Spaziergang, Fahrt oder Arbeitsweg zu timen.",
    "rain.faqShowsA": "Sie zeigt die Live-Niederschlagsintensität weltweit, sodass du genau siehst, wo es gerade regnet, schauert oder stark schüttet – und in welche Richtung es zieht.",
    "wind.read1": "Stromlinien zeichnen die Windrichtung nach; ihre Farbe reicht von ruhigem Grün über frisches Gelb bis zu sturmstarkem Rot.",
    "wind.read2": "Dicht gedrängte, schnelle Linien bedeuten böige, exponierte Bedingungen – offene Küsten, Bergkämme und Lücken zwischen Hügeln.",
    "wind.read3": "Folge einer Linie stromaufwärts, um zu sehen, woher deine Luft kommt: milde Meeresluft fühlt sich ganz anders an als kalte Kontinentalluft.",
    "wind.faqShowsA": "Sie zeigt Live-Windgeschwindigkeit und -richtung als fließende Stromlinien rund um den Globus, sodass du auf einen Blick erkennst, wo es windstill, frisch oder stürmisch ist.",
    "clouds.read1": "Dunklere Schattierung bedeutet mehr Wolken; die hellen Lücken sind dort, wo tagsüber die Sonne und nachts die Sterne durchkommen.",
    "clouds.read2": "Gleiche mit der Regenebene ab – dichte Wolken ohne Regen sind meist nur ein trockenes, bedecktes Grau.",
    "clouds.read3": "Beobachte die Ränder der Wolkenfelder, um einzuschätzen, ob dein Himmel aufklart oder zuzieht.",
    "clouds.faqShowsA": "Sie zeigt, wie stark der Himmel weltweit gerade von Wolken bedeckt ist, sodass du klare Lücken und bedeckte Zonen findest.",
    "temperature.read1": "Blau ist kalt, Grün mild, Orange bis Rot heiß – je schärfer der Farbwechsel, desto schärfer die Grenze zwischen Luftmassen.",
    "temperature.read2": "Ein schmales Farbband quer über eine Region ist eine Temperaturfront; entlang davon sind Winddrehungen und Wolken zu erwarten.",
    "temperature.read3": "Vergleiche eine Küste mit dem Land kurz dahinter, um die ausgleichende Wirkung des Meeres auf die Hitze zu sehen.",
    "temperature.faqShowsA": "Sie zeigt die Live-Lufttemperatur weltweit als farbabgestufte Hitzekarte, sodass warme und kalte Luftmassen sofort auffallen.",
    "lightning.read1": "Die Karte hebt Zellen mit Starkniederschlag hervor – die tiefen Gelb- und Rottöne sind dort, wo starke Aufwinde und damit Blitze am wahrscheinlichsten sind.",
    "lightning.read2": "Kompakte, intensive Zellen, die schnell aufflammen, sind die klassische Signatur des Nachmittagsgewitters.",
    "lightning.read3": "Meide die rötesten Zellen im Freien großräumig und nutze die Zeitleiste, um ihre Zugrichtung zu erkennen.",
    "lightning.faqShowsA": "Sie hebt aktive Gewitterzellen und Starkniederschlag weltweit hervor und markiert, wo Gewitter – und das damit verbundene Blitzrisiko – gerade am wahrscheinlichsten sind.",
    // shared chrome
    "openLive": "Live-Karte öffnen",
    "otherMaps": "Weitere Wetterkarten",
    "home": "Startseite",
    "maps": "Karten",
    "readTitle": "So liest du diese Karte",
    "readIntro": "Ein kurzer Leitfaden, um Farben und Bewegung auf einen Blick zu deuten:",
    "dataTitle": "Daten & Aktualisierung",
    "dataNote": "Die {name}-Ebene basiert auf führenden globalen Wettermodellen (Open-Meteo und MET Norway), wird stündlich aktualisiert und ist für jeden Ort der Welt verfügbar – nicht nur für große Städte. Da sie modellbasiert ist und nicht auf einer einzelnen Bodenstation beruht, ist die Abdeckung wirklich weltweit und von Land zu Land konsistent.",
    "faqTitle": "Häufige Fragen",
    "faqShowsQ": "Was zeigt die Karte {name}?",
    "faqLiveQ": "Ist die {name}-Karte live?",
    "faqLiveA": "Ja. Die {name}-Ebene wird aus dem jeweils neuesten globalen Modelllauf aufgebaut und vorwärts animiert – du siehst also das aktuelle Feld und kein gespeichertes Bild. Öffne die interaktive Karte, um überall auf der Erde zu navigieren, durch die Einzelbilder zu gehen und den Wert unter dem Mauszeiger abzulesen.",
    "faqAccuracyQ": "Wie genau ist die {name}-Karte?",
    "faqAccuracyA": "Sie gibt den neuesten Lauf globaler Wettermodelle wieder, die für das Gesamtbild und den kurzfristigen Trend zuverlässig sind. Für punktgenaue, minütliche Details vor Ort öffne die Live-Karte kurz, bevor du losgehst, und gleiche nahe Stationen ab.",
    "faqUpdateQ": "Wie oft wird die {name}-Karte aktualisiert?",
    "faqUpdateA": "Die Daten hinter der {name}-Ebene werden stündlich erneuert, sobald neue Modellläufe eintreffen, und die Live-Karte animiert die jüngsten Einzelbilder fortlaufend. Kurzfrist-Ebenen bewegen sich am schnellsten – es lohnt sich also, direkt vor dem Aufbruch neu zu laden, statt sich auf eine vor einer Stunde geöffnete Ansicht zu verlassen.",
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
    if (!vars) return tpl;
    return lang === "fr" ? frInterpolate(tpl, vars, false) : sub(tpl, vars);
  };
}
