// Sentence templates for the derived per-city site facts (city-site-facts.ts).
//
// A language missing here does not get the paragraph — one English paragraph inside a localized
// page is worse than none.
//
// PLACEHOLDERS, per kind:
//   pressureDeepLow / pressureStrongHigh   {city} {lo} {hi} {range}
//   pressureFlat                           {city} {lo} {hi} {range}
//   airMuggy                               {city} {dew}
//   airDry                                 {city} {depression}
//   arcWarming / arcCooling                {city} {shift} {days}
//   cloudPersistent                        {city} {closed}
//   cloudBright                            {city} {clear}
//   visMurky                               {city} {near} {far}
//
// THE `vis` FAMILY IS ONE-SIDED ON PURPOSE. A `visFar` kind was removed before it ever shipped: it
// fired above 25 km, and Open-Meteo caps visibility at about 24 km, so it could not fire at all —
// and its sentence inferred a real sight line from what is only the top of the model's scale. A LOW
// reading is measured rather than clipped, so only that end is reported. See city-site-facts.ts.
//
// WHAT NO SENTENCE MAY SAY, because the page prints it: the current temperature, the apparent
// temperature, the condition, the humidity, the cloud cover, the wind speed, its direction, the
// gusts, the UV index, the visibility and the pressure — all of those are tiles carrying the value
// for THIS hour. Today's maximum, minimum and precipitation probability, the hourly table and the
// sixteen daily rows are on the page too, as is the evergreen intro's latitude band, hemisphere,
// season months and coordinate. Only the SHAPE of a series over the coming days is new here, plus
// the dew point, which exists nowhere else in the app.
//
// {dew}, {shift}, {closed} AND {clear} ARRIVE FINISHED. The first two carry the degree sign and its
// protected space; the last two carry the per-cent sign, set tight or spaced according to the
// language. A template that adds one of its own produces "18.4 °C °C" or "60 % %". {lo}, {hi},
// {range}, {depression}, {far} and {near} are bare numbers and DO need their unit written out —
// hPa, kelvin, kilometres — in whatever form the language uses in prose.
//
// House typography (seo/typography.guard.test.ts): the EN-dash languages break with " – ", the
// rest with " — ", Japanese and Chinese with "——" and no spaces. English is British throughout.
// The per-cent sign is tight in en/ja/ko/zh/ar/fa and takes a protected space in the other 28.
import type { CitySiteFactDict } from "./city-site-facts";
import type { PageLang } from "./i18n-seo";

export const CITY_SITE_FACT_DATA: Partial<Record<PageLang, CitySiteFactDict>> = {
  en: {
    pressureDeepLow:
      "The barometer over {city} drops to {lo} hPa in the coming week, {range} hPa below its own high for the period. A fall that deep is a depression passing more or less overhead rather than brushing by, and it is the reason the wind and the rain in the forecast below arrive together rather than separately.",
    pressureStrongHigh:
      "Pressure builds to {hi} hPa over the week — a ridge rather than a passing fine spell. Highs of that strength steer the Atlantic depressions around a place instead of over it, and they tend to outlast the two or three days a forecast can commit to, so the settled part of the outlook below is the part to trust.",
    pressureFlat:
      "The barometer barely moves: {range} hPa across the whole week, between {lo} and {hi} hPa. A flat trace like this means no front is scheduled to cross {city} at all, and what the daily rows below show is the local cycle of heating and cooling working on unchanged air rather than one air mass replacing another.",
    airMuggy:
      "The dew point climbs to {dew} this week, and the dew point is the number that decides whether warmth feels pleasant or oppressive. Above about eighteen degrees, sweat stops evaporating efficiently — which is why an afternoon in {city} can feel heavier than its temperature alone would suggest, and why the nights give back so little.",
    airDry:
      "The air over {city} runs dry: at its widest the temperature stands {depression} kelvin above the dew point this week. That gap is what lets the heat leave after sunset, so the difference between the afternoon and the small hours is larger here than the daily maxima on their own would lead you to expect.",
    arcCooling:
      "Taken as a whole, the {days}-day outlook bends downwards: its second half averages {shift} colder than its first. That is a change of air mass rather than a run of cool days, and it is the kind of shift the individual rows below make hard to see, because each one differs from its neighbour by very little.",
    arcWarming:
      "Read end to end, the {days}-day outlook climbs: the second half averages {shift} warmer than the first. Sixteen rows read one at a time hide a drift like that, since no single day departs much from the one before it — but the fortnight in {city} finishes in noticeably different air from the one it starts in.",
    cloudPersistent:
      "{closed} of the coming week sits under an effectively closed sky. Cloud that persistent does more than dim the light: it puts a floor under the night-time minimum and a ceiling on the afternoon maximum, so the daily range in {city} compresses and the forecast rows below sit closer together than usual.",
    cloudBright:
      "{clear} of the week's hours pass under a sky that is essentially clear. That matters beyond the light: without cloud to trap it, the ground in {city} loses its heat freely after sunset, so clear spells widen the gap between afternoon and dawn rather than simply making the days pleasanter.",
    visMurky:
      "Visibility closes to {near} km at its worst this week, against {far} km at its best. That range is the week's real story: the same location alternating between clear air and something holding moisture or particles near the ground — mist, haze or the still air under an inversion.",
  },
  de: {
    pressureDeepLow:
      "Der Luftdruck über {city} fällt in der kommenden Woche auf {lo} hPa und damit {range} hPa unter seinen eigenen Höchstwert im Zeitraum. Ein so tiefer Rückgang bedeutet, dass ein Tief mehr oder weniger direkt hinwegzieht und nicht nur streift – und genau deshalb kommen Wind und Regen in der Vorhersage unten gemeinsam und nicht nacheinander.",
    pressureStrongHigh:
      "Der Druck steigt im Wochenverlauf auf {hi} hPa – ein Hochdruckrücken und keine vorübergehend schöne Phase. Hochs dieser Stärke lenken die atlantischen Tiefs um einen Ort herum statt über ihn hinweg, und sie überdauern in der Regel die zwei bis drei Tage, auf die sich eine Vorhersage festlegen kann; der ruhige Teil des Ausblicks unten ist deshalb der belastbare.",
    pressureFlat:
      "Das Barometer rührt sich kaum: {range} hPa über die ganze Woche, zwischen {lo} und {hi} hPa. Eine derart flache Kurve heißt, dass überhaupt keine Front {city} überqueren wird. Was die Tageszeilen unten zeigen, ist der örtliche Rhythmus aus Erwärmung und Auskühlung in unveränderter Luft – und nicht der Austausch einer Luftmasse gegen eine andere.",
    airMuggy:
      "Der Taupunkt steigt in dieser Woche auf {dew}, und der Taupunkt ist die Größe, die darüber entscheidet, ob Wärme angenehm oder drückend wirkt. Oberhalb von etwa achtzehn Grad verdunstet Schweiß nicht mehr wirksam – deshalb kann sich ein Nachmittag in {city} schwerer anfühlen, als es die Temperatur allein nahelegt, und deshalb geben die Nächte so wenig zurück.",
    airDry:
      "Die Luft über {city} ist trocken: Im Tagesmaximum liegt die Temperatur in dieser Woche {depression} Kelvin über dem Taupunkt. Dieser Abstand ist es, der die Wärme nach Sonnenuntergang entweichen lässt – der Unterschied zwischen Nachmittag und früher Nacht fällt hier deshalb größer aus, als die Tageshöchstwerte für sich genommen erwarten ließen.",
    arcCooling:
      "Als Ganzes gelesen neigt sich der {days}-Tage-Ausblick nach unten: Seine zweite Hälfte liegt im Mittel {shift} unter der ersten. Das ist ein Luftmassenwechsel und keine Reihe kühler Tage – und es ist genau die Art von Verschiebung, die die einzelnen Zeilen unten schwer erkennbar machen, weil sich jede nur wenig von ihrer Nachbarin unterscheidet.",
    arcWarming:
      "Von vorn bis hinten gelesen steigt der {days}-Tage-Ausblick an: Die zweite Hälfte liegt im Mittel {shift} über der ersten. Sechzehn einzeln gelesene Zeilen verbergen eine solche Drift, denn kein Tag weicht stark vom vorherigen ab – doch die zwei Wochen enden in {city} in merklich anderer Luft, als sie begonnen haben.",
    cloudPersistent:
      "{closed} der kommenden Woche liegen unter einem faktisch geschlossenen Himmel. So beständige Bewölkung dämpft nicht nur das Licht: Sie legt einen Boden unter das nächtliche Minimum und einen Deckel auf das Nachmittagsmaximum. Der Tagesgang in {city} schrumpft dadurch, und die Vorhersagezeilen unten rücken enger zusammen als sonst.",
    cloudBright:
      "{clear} der Wochenstunden verlaufen unter einem im Wesentlichen klaren Himmel. Das ist mehr als eine Frage des Lichts: Ohne Wolken, die sie festhalten, gibt der Boden in {city} seine Wärme nach Sonnenuntergang ungehindert ab. Klare Abschnitte vergrößern deshalb den Abstand zwischen Nachmittag und Morgengrauen, statt die Tage bloß angenehmer zu machen.",
    visMurky:
      "Die Sichtweite sinkt in dieser Woche im ungünstigsten Fall auf {near} km, gegenüber {far} km im besten. Diese Spanne ist die eigentliche Geschichte der Woche: derselbe Ort im Wechsel zwischen klarer Luft und etwas, das Feuchte oder Partikel bodennah hält – Nebel, Dunst oder die ruhige Luft unter einer Inversion.",
  },
};
