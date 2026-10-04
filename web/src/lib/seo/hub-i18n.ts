// Localized copy for the vertical INDEX HUBS (/beach, /ski, /best-time-to-visit) —
// the crawlable directory pages that list every curated destination and give the
// verticals a real hub-and-spoke architecture (they previously existed only as
// /<slug> leaf routes, an orphan-page risk). Mirrors the maps-i18n pattern: a flat
// {key → string} map per language, EN+DE authored inline, the rest merged from the
// generated hub-locales module. Languages without a table fall back to EN.
import { EXTRA_LOCALES } from "./hub-locales";
import { HUB_FAQ_LOCALES } from "./hub-faq-locales";
import { maybeClampTitle, entityOf } from "./title-clamp";
import { frInterpolate } from "./fr-liaison";

const BASE: Record<string, Record<string, string>> = {
  en: {
    "beach.metaTitle": "Beach Weather — Sea Temperature, Waves & Surf Forecast",
    "beach.metaDesc": "Live beach weather for the world's top beaches and islands: sea temperature, waves, wind, UV and a swim-comfort score. Pick your destination.",
    "beach.h1": "Beach Weather Forecasts",
    "beach.intro": "Live conditions for the world's most-loved beaches and islands — sea temperature, wave height, wind, UV and a daily swim-comfort score.",
    "beach.crumb": "Beaches",
    "beach.nearby": "Beaches near you",
    "beach.search": "Search beaches or countries…",
    "beach.none": "No beaches match your search.",
    "beach.all": "All",
    "beach.countCountries": "{countries} countries · {beaches} beaches",
    "beach.regionMetaTitle": "Top Beaches in {region} — Sea Temperature, Waves & Surf",
    "beach.regionMetaDesc": "The best beaches and islands in {region}: live sea temperature, wave height, wind, UV and a daily swim-comfort score. {count} beaches.",
    "beach.regionH1": "Top Beaches in {region}",
    "beach.regionLead": "The most-loved beaches and islands in {region} — each with live sea temperature, wave height, wind, UV and a daily swim-comfort score. {count} beaches.",
    "beach.regionExplore": "Explore beaches by region",
    "beach.byContinent": "By continent",
    "beach.byCountry": "By country",
    "beach.neighborHubs": "Beaches in neighbouring countries",
    "beach.europeHubs": "Beaches in European countries",
    "beach.continent.europe": "Europe",
    "beach.continent.asia": "Asia",
    "beach.continent.africa": "Africa",
    "beach.continent.americas": "Americas",
    "beach.continent.oceania": "Oceania",
    "beach.faqTitle": "Frequently asked questions",
    "beach.faqQ1": "Which beach has the best weather right now?",
    "beach.faqA1": "Every beach page carries a live swim-comfort score built from sea temperature, waves, wind and UV. The row at the top of this page samples beaches worldwide and lists them warmest water first, so you can see at a glance where the sea is most inviting today.",
    "beach.faqQ2": "What does the swim-comfort score mean?",
    "beach.faqA2": "It blends air and sea temperature, cloud cover and wave height into a single 0–100 rating for how pleasant a beach day is right now — higher means warmer, calmer and sunnier.",
    "beach.faqQ3": "How often is the beach weather updated?",
    "beach.faqA3": "Conditions refresh continuously from the latest weather and marine model runs (Open-Meteo & MET Norway), so sea temperature, waves and UV reflect the current situation rather than seasonal averages.",
    "ski.metaTitle": "Ski Weather — Snow Report, Snow Depth & Piste Forecast",
    "ski.metaDesc": "Live ski weather for the world's top resorts: snow depth, fresh snowfall, wind, temperature and the snow line. Plan your ski trip.",
    "ski.h1": "Ski Resort Weather & Snow Reports",
    "ski.intro": "Live mountain weather for the world's top ski resorts — snow depth, fresh snowfall, wind, temperature and the snow line.",
    "ski.crumb": "Ski resorts",
    "ski.nearby": "Ski resorts near you",
    "ski.search": "Search resorts or countries…",
    "ski.none": "No resorts match your search.",
    "ski.countCountries": "{countries} countries · {resorts} resorts",
    "ski.faqTitle": "Frequently asked questions",
    "ski.faqQ1": "Which ski resort has the best snow right now?",
    "ski.faqA1": "Each resort shows live snow depth, fresh snowfall, wind and temperature, so you can compare the world's top resorts at a glance and open any one for the full mountain forecast and snow line.",
    "ski.faqQ2": "What snow information do the resort pages show?",
    "ski.faqA2": "Every resort page reports snow depth, recent and forecast snowfall, wind, temperature and the altitude of the snow line, so you can judge piste and off-piste conditions before you travel.",
    "ski.faqQ3": "How current is the ski weather?",
    "ski.faqA3": "Snow and mountain conditions refresh continuously from the latest weather-model runs, reflecting the current situation rather than long-term averages.",
    "ski.regionMetaTitle": "Ski Weather in {region} — Snow Depth, Snowfall & Piste Forecast",
    "ski.regionMetaDesc": "The best ski resorts in {region}: live snow depth, fresh snowfall, wind, temperature and the snow line. {count} resorts.",
    "ski.regionH1": "Ski Resorts in {region}",
    "ski.regionLead": "The top ski resorts in {region} — each with live snow depth, fresh snowfall, wind, temperature and the snow line. {count} resorts.",
    "ski.regionExplore": "Explore ski resorts by region",
    "ski.neighborHubs": "Ski resorts in neighbouring countries",
    "ski.europeHubs": "Ski resorts in European countries",
    "bt.metaTitle": "Best Time to Visit — Month-by-Month Weather Guide",
    "bt.metaDesc": "When is the best time to visit? Month-by-month weather and the ideal travel months for the world's most popular cities, islands and beaches.",
    "bt.h1": "Best Time to Visit — Popular Destinations",
    "bt.intro": "Find the best time to visit the world's most popular destinations — a month-by-month climate guide with the ideal travel window for each.",
    "bt.crumb": "Best time to visit",
    "bt.regionMetaTitle": "Best Time to Visit {region} — Month-by-Month Climate",
    "bt.regionMetaDesc": "When to visit the best destinations in {region}: month-by-month temperature, rainfall and the ideal travel window for each. {count} destinations.",
    "bt.regionH1": "Best Time to Visit {region}",
    "bt.regionLead": "When to go to the most popular destinations in {region} — each with a month-by-month climate profile and its ideal travel window. {count} destinations.",
    "bt.regionExplore": "Explore destinations by region",
    "bt.neighborHubs": "Destinations in neighbouring countries",
    "bt.europeHubs": "Destinations in European countries",
    "bt.faqTitle": "Frequently asked questions",
    "bt.faqQ1": "How do you determine the best time to visit a destination?",
    "bt.faqA1": "Each destination guide is built from about a decade of climate data — monthly temperature, rainfall and sunshine — to surface the months that are warmest, driest and most comfortable for a trip.",
    "bt.faqQ2": "Is the best time to visit based on weather only?",
    "bt.faqA2": "The ranking is weather- and climate-based: it highlights the months with the most pleasant conditions. Local events, crowds and prices matter too, so treat it as the climate half of your planning.",
    "bt.faqQ3": "Can I see a month-by-month breakdown?",
    "bt.faqA3": "Yes — open any destination for a full month-by-month climate profile with average highs, lows and rainfall, and the ideal travel window highlighted.",
    "bt.methodTitle": "How the ideal months are worked out",
    "bt.method": "Every destination guide is built the same way, from the same archive, so two places can be compared honestly. Each month of the year is scored from the local climate record — the last ten complete years of ERA5 reanalysis, averaged month by month — and the months that come out best become the recommended travel window.",
    "bt.f1L": "Temperature comes first",
    "bt.f1": "Typical daytime highs between 20 and 28 °C score full marks; every degree above or below that band costs points. Temperature carries roughly 60% of the score, because it is what most travellers notice first.",
    "bt.f2L": "Then rainfall",
    "bt.f2": "The month's average rainfall total makes up the remaining 40%: a dry month keeps its score, a monsoon month loses most of it. That is what separates two equally warm months in the tropics.",
    "bt.f3L": "Sorted into four bands",
    "bt.f3": "Each month lands in ideal, good, fair or off-season, so a year is readable at a glance instead of as twelve numbers — and the ideal months are the ones we recommend.",
    "bt.limits": "What the score does not include: crowds, prices, school holidays or local events, and — because monthly normals cannot capture them — humidity, wind and short-lived extremes. Treat it as the climate half of your planning, and check the live forecast before you book.",
    "bt.faqQ4": "Is the ideal window the same every year?",
    "bt.faqA4": "The recommendation moves only slowly, because it comes from a ten-year average rather than a single season. Individual years still differ — a wet June or an early heatwave is normal — so the live forecast is the one to check close to your trip.",
    "bt.faqQ5": "Why does a hot destination sometimes score badly in summer?",
    "bt.faqA5": "Because the score peaks in the low-to-mid twenties, not at maximum heat. A place with 38 °C highs is scored as harder to enjoy than the same place at 25 °C, which is why many tropical and desert destinations recommend their winter months.",
    "cmp.metaTitle": "Compare Weather — Two Cities Side by Side",
    "cmp.metaDesc": "Compare the weather of any two cities side by side: temperature, rain, sunshine, humidity and the best time to visit — live now and month by month.",
    "cmp.h1": "Compare the Weather of Two Cities",
    "cmp.intro": "Put any two cities side by side and see which has the better weather — live conditions now, plus a month-by-month climate comparison for temperature and rain.",
    "cmp.crumb": "Compare",
    "cmp.ctaTitle": "Compare your location",
    "cmp.ctaText": "Start from where you are — compare your current city against a popular destination.",
    "cmp.ctaBtn": "Compare my city",
    "cmp.whatTitle": "What you can compare",
    "cmp.dimTemp": "Temperature",
    "cmp.dimTempD": "Day and night temperatures and how they feel, side by side.",
    "cmp.dimPrecip": "Rainfall",
    "cmp.dimPrecipD": "Rain chance and monthly precipitation totals for each city.",
    "cmp.dimSun": "Sunshine",
    "cmp.dimSunD": "Cloud cover and sunshine, so you can chase the clearer skies.",
    "cmp.dimHumidity": "Humidity",
    "cmp.dimHumidityD": "How muggy or dry each place feels, via humidity.",
    "cmp.dimBestTime": "Best time to visit",
    "cmp.dimBestTimeD": "The ideal travel months for each city, compared at a glance.",
    "cmp.dimMonthly": "Month by month",
    "cmp.dimMonthlyD": "A full-year climate comparison built from 10 years of data.",
    "cmp.popularTitle": "Popular comparisons",
    "cmp.catRivals": "City rivalries",
    "cmp.catHoliday": "Holiday destinations",
    "cmp.catCapitals": "Capitals & classics",
    "cmp.faqTitle": "FAQ",
    "cmp.faqQ1": "How do I compare the weather of two cities?",
    "cmp.faqA1": "Open any comparison below, or use “Compare my city” to start from your location, then swap in any second city. You'll see live conditions and a month-by-month climate breakdown side by side.",
    "cmp.faqQ2": "Which city has better weather?",
    "cmp.faqA2": "It depends on when you go. Each comparison scores both cities on today's conditions and shows the month-by-month climate, so you can pick the better fit for your travel dates.",
    "cmp.faqQ3": "Can I compare the best time to visit?",
    "cmp.faqA3": "Yes — every comparison highlights each city's warmest, driest and most comfortable months, so you can line up the ideal travel window for both.",
    "dir.metaTitle": "Weather by City — City Directory for Every Country",
    "dir.metaDesc": "Browse live weather and forecasts by city: major cities grouped by country, with search, nearby cities and your recently viewed places. Find any city fast.",
    "dir.h1": "Weather by City",
    "dir.intro": "Find the weather for any city — major cities grouped by country, plus your nearby and recently viewed places. Search, or jump straight to a country.",
    "dir.crumb": "Cities",
    "dir.search": "Search for a city…",
    "dir.nearby": "Cities near you",
    "dir.recent": "Recently viewed",
    "dir.popular": "Popular cities",
    "dir.byCountry": "Browse by country",
    "dir.none": "No cities match your search.",
    "dir.viewAll": "All cities",
    "dir.faqTitle": "FAQ",
    "dir.faqQ1": "How do I find the weather for my city?",
    "dir.faqA1": "Search by name above, pick your country below, or use “Cities near you” to jump to the closest places. Every city opens a full live forecast with a 16-day outlook.",
    "dir.faqQ2": "Which cities are included?",
    "dir.faqA2": "The major cities of every country are listed here, and millions more are reachable by search — every town and city worldwide has its own live weather page.",
    "dir.faqQ3": "Can I see cities near my location?",
    "dir.faqA3": "Yes — allow location access and the “Cities near you” section lists the closest cities, sorted by distance. Your recently viewed cities appear too, stored only in your browser.",
    "dir.aboutTitle": "What this directory covers",
    "dir.about": "This page is the browse layer: a curated shortlist per country that gets you to a real forecast in two clicks. It is not the full catalogue — the search box reaches every town and village we hold, most of which are far too small to list here.",
    "dir.pick1L": "How cities are picked",
    "dir.pick1": "Each country shows its most populous places first, plus its administrative seats — so a small provincial capital is listed even when a dozen larger suburbs are not.",
    "dir.pick2L": "Beyond the list",
    "dir.pick2": "Millions more places have their own weather page and are reachable by search or by opening the country hub; nothing is missing just because it is not printed here.",
    "dir.pick3L": "What each city page gives you",
    "dir.pick3": "A live forecast, hour by hour and out to 16 days, plus climate averages, air quality and pollen where the data exists for that location.",
    "dir.statCountries": "Countries listed",
    "dir.statCities": "Cities in the shortlist",
    "dir.statSearch": "Reachable by search",
    "dir.faqQ4": "Why is my town not listed here?",
    "dir.faqA4": "Because this page shows only a shortlist per country. Type the name into the search box — nearly every populated place on Earth has its own page, including villages of a few hundred people.",
    "dir.faqQ5": "What if two places share a name?",
    "dir.faqA5": "Search results show the region and country next to each name, and every URL carries its country, so /weather/united-states/springfield and /weather/germany/springe never collide.",
    "home": "Home",
  },
  de: {
    "beach.metaTitle": "Strandwetter – Wassertemperatur, Wellen & Surf-Vorhersage",
    "beach.metaDesc": "Live-Strandwetter für die schönsten Strände und Inseln weltweit: Wassertemperatur, Wellen, Wind, UV und ein Badekomfort-Score. Wähle dein Ziel.",
    "beach.h1": "Strandwetter-Vorhersagen",
    "beach.intro": "Live-Bedingungen für die beliebtesten Strände und Inseln der Welt – Wassertemperatur, Wellenhöhe, Wind, UV und ein täglicher Badekomfort-Score.",
    "beach.crumb": "Strände",
    "beach.nearby": "Strände in deiner Nähe",
    "beach.search": "Strände oder Länder suchen…",
    "beach.none": "Keine Strände passen zu deiner Suche.",
    "beach.all": "Alle",
    "beach.countCountries": "{countries} Länder · {beaches} Strände",
    "beach.regionMetaTitle": "Top-Strände in {region} – Wassertemperatur, Wellen & Surf",
    "beach.regionMetaDesc": "Die besten Strände und Inseln in {region}: Live-Wassertemperatur, Wellenhöhe, Wind, UV und ein täglicher Badekomfort-Score. {count} Strände.",
    "beach.regionH1": "Top-Strände in {region}",
    "beach.regionLead": "Die beliebtesten Strände und Inseln in {region} – jeder mit Live-Wassertemperatur, Wellenhöhe, Wind, UV und einem täglichen Badekomfort-Score. {count} Strände.",
    "beach.regionExplore": "Strände nach Region entdecken",
    "beach.byContinent": "Nach Kontinent",
    "beach.byCountry": "Nach Land",
    "beach.neighborHubs": "Strände in Nachbarländern",
    "beach.europeHubs": "Strände in europäischen Ländern",
    "beach.continent.europe": "Europa",
    "beach.continent.asia": "Asien",
    "beach.continent.africa": "Afrika",
    "beach.continent.americas": "Amerika",
    "beach.continent.oceania": "Ozeanien",
    "beach.faqTitle": "Häufige Fragen",
    "beach.faqQ1": "Welcher Strand hat gerade das beste Wetter?",
    "beach.faqA1": "Jede Strandseite trägt einen Live-Badekomfort-Score aus Wassertemperatur, Wellen, Wind und UV. Die Reihe oben auf dieser Seite greift Strände aus aller Welt heraus und sortiert sie nach der wärmsten Wassertemperatur – so siehst du auf einen Blick, wo das Meer heute am einladendsten ist.",
    "beach.faqQ2": "Was bedeutet der Badekomfort-Score?",
    "beach.faqA2": "Er verbindet Luft- und Wassertemperatur, Bewölkung und Wellenhöhe zu einer einzigen 0–100-Bewertung dafür, wie angenehm ein Strandtag gerade ist – höher heißt wärmer, ruhiger und sonniger.",
    "beach.faqQ3": "Wie oft wird das Strandwetter aktualisiert?",
    "beach.faqA3": "Die Bedingungen aktualisieren sich laufend aus den neuesten Wetter- und Meeresmodell-Läufen (Open-Meteo & MET Norway), sodass Wassertemperatur, Wellen und UV die aktuelle Lage widerspiegeln, nicht saisonale Mittelwerte.",
    "ski.metaTitle": "Skiwetter – Schneebericht, Schneehöhe & Pisten-Vorhersage",
    "ski.metaDesc": "Live-Skiwetter für die Top-Skigebiete der Welt: Schneehöhe, Neuschnee, Wind, Temperatur und Schneefallgrenze. Plane deinen Skiurlaub.",
    "ski.h1": "Skigebiets-Wetter & Schneeberichte",
    "ski.intro": "Live-Bergwetter für die besten Skigebiete der Welt – Schneehöhe, Neuschnee, Wind, Temperatur und Schneefallgrenze.",
    "ski.crumb": "Skigebiete",
    "ski.nearby": "Skigebiete in deiner Nähe",
    "ski.search": "Skigebiete oder Länder suchen…",
    "ski.none": "Keine Skigebiete passen zu deiner Suche.",
    "ski.countCountries": "{countries} Länder · {resorts} Skigebiete",
    "ski.faqTitle": "Häufige Fragen",
    "ski.faqQ1": "Welches Skigebiet hat gerade den besten Schnee?",
    "ski.faqA1": "Jedes Skigebiet zeigt Live-Schneehöhe, Neuschnee, Wind und Temperatur – so vergleichst du die Top-Skigebiete der Welt auf einen Blick und öffnest jedes für die vollständige Bergvorhersage und die Schneefallgrenze.",
    "ski.faqQ2": "Welche Schnee-Informationen zeigen die Skigebiets-Seiten?",
    "ski.faqA2": "Jede Skigebiets-Seite nennt Schneehöhe, jüngsten und vorhergesagten Neuschnee, Wind, Temperatur und die Höhe der Schneefallgrenze, sodass du Pisten- und Tiefschnee-Bedingungen schon vor der Anreise einschätzen kannst.",
    "ski.faqQ3": "Wie aktuell ist das Skiwetter?",
    "ski.faqA3": "Schnee- und Bergbedingungen aktualisieren sich laufend aus den neuesten Wettermodell-Läufen und spiegeln die aktuelle Lage wider, nicht langjährige Mittelwerte.",
    "ski.regionMetaTitle": "Skiwetter in {region} – Schneehöhe, Neuschnee & Pisten-Vorhersage",
    "ski.regionMetaDesc": "Die besten Skigebiete in {region}: Live-Schneehöhe, Neuschnee, Wind, Temperatur und Schneefallgrenze. {count} Skigebiete.",
    "ski.regionH1": "Skigebiete in {region}",
    "ski.regionLead": "Die Top-Skigebiete in {region} – jedes mit Live-Schneehöhe, Neuschnee, Wind, Temperatur und Schneefallgrenze. {count} Skigebiete.",
    "ski.regionExplore": "Skigebiete nach Region entdecken",
    "ski.neighborHubs": "Skigebiete in Nachbarländern",
    "ski.europeHubs": "Skigebiete in europäischen Ländern",
    "bt.metaTitle": "Beste Reisezeit – Wetter Monat für Monat für Top-Reiseziele",
    "bt.metaDesc": "Wann ist die beste Reisezeit? Monat-für-Monat-Wetter und die idealen Reisemonate für die beliebtesten Städte, Inseln und Strände der Welt.",
    "bt.h1": "Beste Reisezeit – beliebte Reiseziele",
    "bt.intro": "Finde die beste Reisezeit für die beliebtesten Ziele der Welt – ein Monat-für-Monat-Klimaüberblick mit dem idealen Reisefenster für jedes Ziel.",
    "bt.crumb": "Beste Reisezeit",
    "bt.regionMetaTitle": "Beste Reisezeit für {region} – Klima Monat für Monat",
    "bt.regionMetaDesc": "Wann die besten Ziele in {region} bereisen: Temperatur und Niederschlag Monat für Monat und das ideale Reisefenster für jedes. {count} Ziele.",
    "bt.regionH1": "Beste Reisezeit für {region}",
    "bt.regionLead": "Wann die beliebtesten Ziele in {region} bereisen – jedes mit Monat-für-Monat-Klimaprofil und idealem Reisefenster. {count} Ziele.",
    "bt.regionExplore": "Ziele nach Region entdecken",
    "bt.neighborHubs": "Ziele in Nachbarländern",
    "bt.europeHubs": "Ziele in europäischen Ländern",
    "bt.faqTitle": "Häufige Fragen",
    "bt.faqQ1": "Wie wird die beste Reisezeit für ein Ziel bestimmt?",
    "bt.faqA1": "Jeder Reiseziel-Leitfaden beruht auf rund zehn Jahren Klimadaten – monatliche Temperatur, Niederschlag und Sonne – und hebt die wärmsten, trockensten und angenehmsten Monate für eine Reise hervor.",
    "bt.faqQ2": "Beruht die beste Reisezeit nur auf dem Wetter?",
    "bt.faqA2": "Das Ranking ist wetter- und klimabasiert: Es hebt die Monate mit den angenehmsten Bedingungen hervor. Lokale Ereignisse, Andrang und Preise spielen ebenfalls eine Rolle – sieh es als die Klima-Hälfte deiner Planung.",
    "bt.faqQ3": "Kann ich eine Monat-für-Monat-Aufschlüsselung sehen?",
    "bt.faqA3": "Ja – öffne ein beliebiges Ziel für ein vollständiges Monat-für-Monat-Klimaprofil mit durchschnittlichen Höchst- und Tiefstwerten und Niederschlag sowie dem hervorgehobenen idealen Reisefenster.",
    "bt.methodTitle": "Wie die idealen Monate ermittelt werden",
    "bt.method": "Jeder Reiseziel-Leitfaden entsteht auf dieselbe Weise aus derselben Datenbasis, sodass sich zwei Orte fair vergleichen lassen. Jeder Monat des Jahres wird aus dem örtlichen Klimaarchiv bewertet – den letzten zehn vollständigen Jahren der ERA5-Reanalyse, Monat für Monat gemittelt – und die bestbewerteten Monate ergeben das empfohlene Reisefenster.",
    "bt.f1L": "Die Temperatur zuerst",
    "bt.f1": "Typische Tageshöchstwerte zwischen 20 und 28 °C erhalten die volle Punktzahl; jedes Grad darüber oder darunter kostet Punkte. Die Temperatur macht rund 60 % der Bewertung aus, weil sie den meisten Reisenden zuerst auffällt.",
    "bt.f2L": "Dann der Niederschlag",
    "bt.f2": "Die durchschnittliche Regenmenge des Monats bildet die restlichen 40 %: Ein trockener Monat behält seine Punktzahl, ein Monsunmonat verliert den Großteil. Genau das unterscheidet zwei gleich warme Monate in den Tropen.",
    "bt.f3L": "In vier Stufen eingeordnet",
    "bt.f3": "Jeder Monat landet in „ideal“, „gut“, „mittel“ oder „eher meiden“ – so ist ein ganzes Jahr auf einen Blick lesbar statt als zwölf Zahlen, und die idealen Monate sind unsere Empfehlung.",
    "bt.limits": "Was die Bewertung nicht enthält: Menschenmengen, Preise, Schulferien oder örtliche Veranstaltungen – und, weil Monatsmittel sie nicht abbilden können, Schwüle, Wind und kurzlebige Extreme. Sieh sie als die klimatische Hälfte deiner Planung und prüfe vor der Buchung die aktuelle Vorhersage.",
    "bt.faqQ4": "Ist das ideale Reisefenster jedes Jahr dasselbe?",
    "bt.faqA4": "Die Empfehlung verschiebt sich nur langsam, denn sie beruht auf einem Zehnjahresmittel und nicht auf einer einzelnen Saison. Einzelne Jahre weichen trotzdem ab – ein verregneter Juni oder eine frühe Hitzewelle sind normal –, deshalb ist kurz vor der Reise die aktuelle Vorhersage maßgeblich.",
    "bt.faqQ5": "Warum schneidet ein heißes Reiseziel im Sommer manchmal schlecht ab?",
    "bt.faqA5": "Weil die Bewertung bei gut 20 bis 25 °C ihr Maximum hat und nicht bei größter Hitze. Ein Ort mit 38 °C Höchstwerten gilt als anstrengender als derselbe Ort bei 25 °C – deshalb empfehlen viele tropische Ziele und Wüstenregionen ihre Wintermonate.",
    "cmp.metaTitle": "Wetter vergleichen – zwei Städte nebeneinander, Monat für Monat",
    "cmp.metaDesc": "Vergleiche das Wetter zweier Städte direkt nebeneinander: Temperatur, Regen, Sonne, Luftfeuchtigkeit und beste Reisezeit – live und Monat für Monat.",
    "cmp.h1": "Das Wetter zweier Städte vergleichen",
    "cmp.intro": "Stelle zwei beliebige Städte nebeneinander und sieh, welche das bessere Wetter hat – aktuelle Bedingungen plus ein Monat-für-Monat-Klimavergleich für Temperatur und Regen.",
    "cmp.crumb": "Vergleich",
    "cmp.ctaTitle": "Deinen Standort vergleichen",
    "cmp.ctaText": "Starte von deinem Standort – vergleiche deine aktuelle Stadt mit einem beliebten Reiseziel.",
    "cmp.ctaBtn": "Meine Stadt vergleichen",
    "cmp.whatTitle": "Was du vergleichen kannst",
    "cmp.dimTemp": "Temperatur",
    "cmp.dimTempD": "Tag- und Nachttemperaturen und wie sie sich anfühlen, nebeneinander.",
    "cmp.dimPrecip": "Niederschlag",
    "cmp.dimPrecipD": "Regenwahrscheinlichkeit und monatliche Niederschlagssummen je Stadt.",
    "cmp.dimSun": "Sonnenschein",
    "cmp.dimSunD": "Bewölkung und Sonne – so findest du den klareren Himmel.",
    "cmp.dimHumidity": "Luftfeuchtigkeit",
    "cmp.dimHumidityD": "Wie schwül oder trocken sich jeder Ort anfühlt – über Feuchte.",
    "cmp.dimBestTime": "Beste Reisezeit",
    "cmp.dimBestTimeD": "Die idealen Reisemonate beider Städte auf einen Blick verglichen.",
    "cmp.dimMonthly": "Monat für Monat",
    "cmp.dimMonthlyD": "Ein Ganzjahres-Klimavergleich aus 10 Jahren Daten.",
    "cmp.popularTitle": "Top-Vergleiche",
    "cmp.catRivals": "Städte-Duelle",
    "cmp.catHoliday": "Urlaubsziele",
    "cmp.catCapitals": "Hauptstädte & Klassiker",
    "cmp.faqTitle": "Häufige Fragen",
    "cmp.faqQ1": "Wie vergleiche ich das Wetter zweier Städte?",
    "cmp.faqA1": "Öffne unten einen Vergleich oder nutze „Meine Stadt vergleichen“, um von deinem Standort zu starten – und tausche dann die zweite Stadt beliebig aus. Du siehst Live-Bedingungen und einen Monat-für-Monat-Klimavergleich nebeneinander.",
    "cmp.faqQ2": "Welche Stadt hat das bessere Wetter?",
    "cmp.faqA2": "Das hängt vom Reisezeitraum ab. Jeder Vergleich bewertet beide Städte anhand der heutigen Bedingungen und zeigt das Monat-für-Monat-Klima – so findest du die bessere Wahl für deine Reisedaten.",
    "cmp.faqQ3": "Kann ich die beste Reisezeit vergleichen?",
    "cmp.faqA3": "Ja – jeder Vergleich hebt die wärmsten, trockensten und angenehmsten Monate beider Städte hervor, sodass du das ideale Reisefenster für beide abstimmen kannst.",
    "dir.metaTitle": "Wetter nach Stadt – Städteverzeichnis für jedes Land",
    "dir.metaDesc": "Wetter und Vorhersage nach Stadt: die wichtigsten Städte nach Land gruppiert, mit Suche, Städten in der Nähe und deinen zuletzt angesehenen Orten. Jede Stadt schnell finden.",
    "dir.h1": "Wetter nach Stadt",
    "dir.intro": "Finde das Wetter für jede Stadt – die wichtigsten Städte nach Land gruppiert, dazu Orte in deiner Nähe und deine zuletzt angesehenen. Suche oder springe direkt zu einem Land.",
    "dir.crumb": "Städte",
    "dir.search": "Nach einer Stadt suchen…",
    "dir.nearby": "Städte in deiner Nähe",
    "dir.recent": "Zuletzt angesehen",
    "dir.popular": "Beliebte Städte",
    "dir.byCountry": "Nach Land durchsuchen",
    "dir.none": "Keine Stadt passt zu deiner Suche.",
    "dir.viewAll": "Alle Städte",
    "dir.faqTitle": "Häufige Fragen",
    "dir.faqQ1": "Wie finde ich das Wetter für meine Stadt?",
    "dir.faqA1": "Suche oben nach dem Namen, wähle unten dein Land oder nutze „Städte in deiner Nähe“, um zu den nächstgelegenen Orten zu springen. Jede Stadt öffnet eine vollständige Live-Vorhersage mit 16-Tage-Ausblick.",
    "dir.faqQ2": "Welche Städte sind enthalten?",
    "dir.faqA2": "Die wichtigsten Städte jedes Landes sind hier aufgelistet, Millionen weitere sind über die Suche erreichbar – jede Stadt und jeder Ort weltweit hat eine eigene Live-Wetterseite.",
    "dir.faqQ3": "Kann ich Städte in meiner Nähe sehen?",
    "dir.faqA3": "Ja – erlaube den Standortzugriff und der Abschnitt „Städte in deiner Nähe“ listet die nächstgelegenen Städte nach Entfernung sortiert. Deine zuletzt angesehenen Städte erscheinen ebenfalls – nur in deinem Browser gespeichert.",
    "dir.aboutTitle": "Was dieses Verzeichnis abdeckt",
    "dir.about": "Diese Seite ist die Browse-Ebene: eine kuratierte Auswahl je Land, die dich in zwei Klicks zu einer echten Vorhersage bringt. Sie ist nicht der vollständige Katalog – die Suche erreicht jeden Ort, den wir führen, und die meisten davon sind viel zu klein, um hier zu stehen.",
    "dir.pick1L": "Wie Städte ausgewählt werden",
    "dir.pick1": "Jedes Land zeigt zuerst seine bevölkerungsreichsten Orte, dazu seine Verwaltungssitze – so steht auch eine kleine Provinzhauptstadt in der Liste, während ein Dutzend größerer Vororte fehlt.",
    "dir.pick2L": "Über die Liste hinaus",
    "dir.pick2": "Millionen weitere Orte haben eine eigene Wetterseite und sind über die Suche oder den Länder-Hub erreichbar; nichts fehlt nur deshalb, weil es hier nicht abgedruckt ist.",
    "dir.pick3L": "Was jede Stadtseite bietet",
    "dir.pick3": "Eine Live-Vorhersage, stündlich und bis 16 Tage, dazu Klimamittelwerte, Luftqualität und Pollenflug, sofern für den Ort Daten vorliegen.",
    "dir.statCountries": "Länder gelistet",
    "dir.statCities": "Städte in der Auswahl",
    "dir.statSearch": "Über die Suche erreichbar",
    "dir.faqQ4": "Warum steht mein Ort hier nicht?",
    "dir.faqA4": "Weil diese Seite nur eine Auswahl je Land zeigt. Gib den Namen in die Suche ein – nahezu jeder bewohnte Ort der Erde hat eine eigene Seite, auch Dörfer mit wenigen hundert Einwohnern.",
    "dir.faqQ5": "Was ist, wenn zwei Orte gleich heißen?",
    "dir.faqA5": "Die Suchergebnisse zeigen Region und Land neben jedem Namen, und jede URL trägt ihr Land – /weather/united-states/springfield und /weather/germany/springe kollidieren also nie.",
    "home": "Startseite",
  },
};

const T: Record<string, Record<string, string>> = { ...BASE, ...EXTRA_LOCALES };
// Merge the hand-reviewed vertical-hub FAQ translations over the generated hub-locales,
// per language (EN + DE keep their inline BASE copy). Any language still missing a FAQ key
// falls back to EN per key via hubStrings() below.
for (const [lang, m] of Object.entries(HUB_FAQ_LOCALES)) {
  T[lang] = { ...(T[lang] ?? {}), ...m };
}

// Hero subtitle for the /weather-records hub (records.hubIntro). One string, 33 languages;
// unlisted languages fall back to EN per key via hubStrings().
const RECORDS_HUB_INTRO: Record<string, string> = {
  en: "The hottest, coldest, windiest and wettest cities right now — pick a country for its live weather records.",
  de: "Die heißesten, kältesten, windigsten und regenreichsten Städte – gerade jetzt. Wähle ein Land für seine Live-Wetterrekorde.",
  es: "Las ciudades más calurosas, frías, ventosas y lluviosas ahora mismo: elige un país para ver sus récords meteorológicos en directo.",
  fr: "Les villes les plus chaudes, froides, venteuses et pluvieuses en ce moment — choisissez un pays pour ses records météo en direct.",
  it: "Le città più calde, fredde, ventose e piovose in questo momento — scegli un paese per i suoi record meteo in tempo reale.",
  pt: "As cidades mais quentes, frias, ventosas e chuvosas agora mesmo — escolha um país para ver os seus recordes meteorológicos ao vivo.",
  nl: "De heetste, koudste, winderigste en natste steden op dit moment – kies een land voor zijn actuele weerrecords.",
  pl: "Najcieplejsze, najzimniejsze, najbardziej wietrzne i najbardziej deszczowe miasta w tej chwili – wybierz kraj i poznaj jego rekordy pogodowe na żywo.",
  ru: "Самые жаркие, холодные, ветреные и дождливые города прямо сейчас — выберите страну и узнайте её погодные рекорды в реальном времени.",
  uk: "Найспекотніші, найхолодніші, найвітряніші та найдощовіші міста просто зараз — оберіть країну, щоб побачити її погодні рекорди в реальному часі.",
  ro: "Cele mai calde, mai reci, mai vântoase și mai ploioase orașe chiar acum — alege o țară pentru recordurile ei meteo în timp real.",
  el: "Οι πιο ζεστές, κρύες, ανεμώδεις και βροχερές πόλεις αυτή τη στιγμή — διαλέξτε μια χώρα για τα καιρικά της ρεκόρ σε πραγματικό χρόνο.",
  sk: "Najteplejšie, najchladnejšie, najveternejšie a najdaždivejšie mestá práve teraz – vyberte si krajinu a pozrite si jej aktuálne poveternostné rekordy.",
  sv: "De hetaste, kallaste, blåsigaste och blötaste städerna just nu – välj ett land för att se dess väderrekord i realtid.",
  fi: "Kuumimmat, kylmimmät, tuulisimmat ja sateisimmat kaupungit juuri nyt – valitse maa ja katso sen reaaliaikaiset sääennätykset.",
  nb: "De varmeste, kaldeste, mest vindfulle og våteste byene akkurat nå – velg et land for værrekordene i sanntid.",
  bg: "Най-горещите, най-студените, най-ветровитите и най-дъждовните градове точно сега – изберете държава за нейните метеорологични рекорди на живо.",
  hr: "Najtopliji, najhladniji, najvjetrovitiji i najkišovitiji gradovi upravo sada – odaberite državu i pogledajte njezine vremenske rekorde uživo.",
  lv: "Karstākās, aukstākās, vējainākās un lietainākās pilsētas tieši tagad – izvēlieties valsti, lai redzētu tās laikapstākļu rekordus tiešraidē.",
  et: "Kuumimad, külmimad, tuulisimad ja vihmasemad linnad just praegu – vali riik ja vaata selle ilmarekordeid reaalajas.",
  ca: "Les ciutats més caloroses, fredes, ventoses i plujoses ara mateix — tria un país per veure els seus rècords meteorològics en directe.",
  is: "Heitustu, köldustu, vindasömustu og votustu borgirnar núna – veldu land til að sjá veðurmet þess í rauntíma.",
  tr: "Şu anda en sıcak, en soğuk, en rüzgârlı ve en yağışlı şehirler – bir ülke seçin, canlı hava rekorlarını görün.",
  ar: "أكثر المدن حرارةً وبرودةً ورياحًا وأمطارًا الآن — اختر دولة لتطّلع على أرقامها القياسية الجوية المباشرة.",
  cs: "Nejteplejší, nejchladnější, největrnější a nejdeštivější města právě teď – vyberte zemi a prohlédněte si její aktuální rekordy počasí.",
  hu: "A legmelegebb, leghidegebb, legszelesebb és legesősebb városok éppen most – válassz egy országot az élő időjárási rekordjaiért.",
  da: "De varmeste, koldeste, mest blæsende og vådeste byer lige nu – vælg et land for at se dets vejrrekorder i realtid.",
  sl: "Najtoplejša, najhladnejša, najvetrovnejša in najbolj deževna mesta prav zdaj – izberite državo za njene vremenske rekorde v živo.",
  lt: "Karščiausi, šalčiausi, vėjuočiausi ir lietingiausi miestai kaip tik dabar – pasirinkite šalį ir pamatykite jos orų rekordus tiesiogiai.",
  fa: "گرم‌ترین، سردترین، بادخیزترین و پرباران‌ترین شهرها همین حالا — کشوری را انتخاب کنید تا رکوردهای آب‌وهوایی زندهٔ آن را ببینید.",
  ja: "いま最も暑い・寒い・風が強い・雨が多い都市。国を選んで、リアルタイムの気象記録をチェック。",
  zh: "此刻最热、最冷、风最大、雨最多的城市——选择一个国家，查看它的实时天气纪录。",
  ko: "지금 가장 덥고 춥고 바람 세고 비 많은 도시들 — 국가를 선택해 실시간 날씨 기록을 확인하세요.",
  vi: "Những thành phố nóng nhất, lạnh nhất, nhiều gió nhất và mưa nhiều nhất ngay lúc này — chọn một quốc gia để xem kỷ lục thời tiết trực tiếp.",
};
for (const [lang, intro] of Object.entries(RECORDS_HUB_INTRO)) {
  T[lang] = { ...(T[lang] ?? {}), "records.hubIntro": intro };
}

export function hasHubLocale(lang: string): boolean {
  return Object.prototype.hasOwnProperty.call(T, lang);
}

/** Callable localized-string accessor for the vertical hubs. Unknown languages fall to EN. */
/**
 * Localized hub copy. Pass `vars` for any key with a {placeholder} — the clamp must run AFTER
 * the value is in, not before.
 *
 * Without them this clamped the RAW TEMPLATE and the caller interpolated into the result, so a
 * template whose placeholder sat behind a separator lost it before it was ever filled:
 *
 *   bg ski.regionMetaTitle  "Времето в ски курортите – {region}: снежна покривка, …"
 *                        →  "Времето в ски курортите"      for EVERY region and country
 *
 * which is also where the duplicate ski-hub titles came from — a hub that drops its region is
 * byte-identical to its sibling. `ps()` in i18n-seo-pages.ts documents the same ordering rule and
 * has followed it all along.
 *
 * `vars` is optional, so the 35 call sites that pass a plain key are unaffected.
 */
/**
 * Derselbe Nachschlag OHNE die Klammer — fuer Aufrufer, die den Titel selbst budgetieren.
 *
 * `hubStrings` klammert jeden Titelschluessel auf das Koerperbudget von 49 Spalten, weil die
 * Titelvorlage " — Weathervio" anfuegt. Das ist fuer die meisten Seiten richtig und fuer die
 * Verzeichnis-Hubs falsch: deren uebersetzter Titel traegt den Suchbegriff im SCHWANZ, und die
 * Klammer wirft genau den weg.
 *
 * Gemessen an der Produktion am 02.10.2026: `dir.metaTitle` steht in 34 Sprachen als
 * „Weather by City — City Directory for Every Country" (49 Spalten) in der Tabelle — ausgeliefert
 * wurde „Weather by City — Weathervio", also 30 Zeichen, der halbe Platz leer und kein einziger
 * Begriff aus dem Schwanz. Nicht die Uebersetzung fehlte, die Klammer hat sie abgeschnitten.
 *
 * Der Aufrufer nimmt dann `absoluteTitle`: das budgetiert den eigenen Text auf die volle
 * SERP-Breite und haengt die Marke nur an, wenn sie noch passt. Dieselbe Entscheidung wie in
 * components/seo/ActivityRanking, dort steht die Messung dahinter.
 */
export function hubStringRaw(lang: string, key: string): string {
  const M = T[hasHubLocale(lang) ? lang : "en"];
  return M[key] ?? T.en[key] ?? key;
}

export function hubStrings(lang: string) {
  const M = T[hasHubLocale(lang) ? lang : "en"];
  const EN = T.en;
  return (key: string, vars?: Record<string, string | number>): string => {
    let s = M[key] ?? EN[key] ?? key;
    if (vars && lang === "fr") s = frInterpolate(s, vars);
    else if (vars) for (const k in vars) s = s.split(`{${k}}`).join(String(vars[k]));
    return maybeClampTitle(key, s, entityOf(vars));
  };
}

/**
 * „25 Straende" in der Seitensprache — die ZAHL ALLEIN hat keinen Gegenstand.
 *
 * Befund vom 04.10.2026 auf /de/beach-weather: jede der 178 Laenderkarten traegt oben rechts
 * ein Wellensymbol und eine Zahl, sonst nichts. Ein Screenreader liest dort „Ägypten 25" — 25
 * was? Das Symbol ist `aria-hidden`, wie es sich fuer ein Symbol gehoert, und damit ist die
 * Zahl nackt (SC 1.3.1: was das Bild sagt, muss auch im Text stehen).
 *
 * KEINE NEUE UEBERSETZUNG. Dieselbe Seite schreibt zwei Bildschirme weiter oben
 * `beach.countCountries` — „{countries} Länder · {beaches} Strände" —, und in allen 34
 * Sprachen trennt derselbe Mittelpunkt zwei fuer sich stehende Haelften: „الشواطئ: {beaches}",
 * „pláže: {beaches}", 「{beaches}ビーチ」, „{beaches} 个海滩". Also wird die Haelfte mit
 * `{beaches}` genommen statt ein 35. Wort erfunden. `hub-i18n.beach-count.test.ts` prueft
 * Sprache fuer Sprache, dass die Teilung genau eine solche Haelfte ergibt.
 */
export function beachCountLabel(lang: string, n: number): string {
  const raw = hubStrings(lang)("beach.countCountries");
  const half = raw.split("·").map((s) => s.trim()).find((s) => s.includes("{beaches}"));
  // Ohne Mittelpunkt (oder ohne Platzhalter) lieber die Zahl allein als ein halber Satz.
  return half ? half.split("{beaches}").join(String(n)) : String(n);
}
