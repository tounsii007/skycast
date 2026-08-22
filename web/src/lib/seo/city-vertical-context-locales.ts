// Native copy for the sun-geometry paragraph on /uv-index and /solar-weather — see
// city-vertical-context.ts for what it is for and why it is built from latitude.
//
// Three variants per view per language. Placeholders:
//   {city}  {lat}  {maxElev}  {eqElev}  {maxDay}  {minDay}  {solsticeMonth}
// Every variant deliberately avoids the WINTER midday elevation: inside the polar circles that
// value is negative, and no wording of "the sun reaches −3°" reads as anything but a bug.
import type { PageLang } from "./i18n-seo";
import type { VerticalContextDict } from "./city-vertical-context";

export const VERTICAL_CONTEXT_DATA: Partial<Record<PageLang, VerticalContextDict>> = {
  en: {
    uv: [
      "{city} lies at {lat}. The midday sun climbs to {maxElev}° above the horizon at the {solsticeMonth} solstice and stands {eqElev}° high at the equinox — it is sun angle, not air temperature, that sets how high the UV index can go.",
      "How high UV can get here follows from geometry: at {lat} the sun reaches {maxElev}° at its highest and {eqElev}° at the equinoxes, and the longest day runs {maxDay} hours.",
      "At its highest the sun stands {maxElev}° over {city}, around the {solsticeMonth} solstice, when daylight lasts {maxDay} hours — that angle is the ceiling on the UV index here.",
    ],
    solar: [
      "A rooftop array in {city} works with {maxDay} hours of daylight at midsummer and {minDay} at midwinter, under a midday sun that reaches {maxElev}°.",
      "The geometry behind these yield figures: at {lat} the sun peaks at {maxElev}°, and the day swings between {maxDay} and {minDay} hours across the year.",
      "Panel output in {city} tracks the sun's angle — up to {maxElev}° at the {solsticeMonth} solstice, {eqElev}° at the equinox — across a daylight span of {minDay} to {maxDay} hours.",
    ],
    wind: [
      "{city} sits at {lat}, and the wind system it actually works in is {belt} — the background a turbine here operates against, whatever a single day's forecast shows.",
      "At {lat} the prevailing circulation is {belt}; the hub-height figures above vary around that background rather than around a random one.",
      "Over {city} the governing wind regime is {belt}, which is what its latitude puts it in — seasonal shifts move the boundary, not the character.",
    ],
    belts: ["the equatorial calm belt", "the trade-wind belt", "the mid-latitude westerly belt", "the polar easterly belt"],
    farming: [
      "Photoperiod is the other half of a growing season: at {lat}, {city} gets {maxDay} hours of daylight at the {solsticeMonth} solstice and {minDay} at the opposite end of the year.",
      "{city} lies at {lat}, where day length runs from {minDay} to {maxDay} hours across the year — the light budget a crop has to work with, whatever the soil does.",
      "Daylight in {city} swings between {maxDay} hours at midsummer and {minDay} at midwinter, and that swing decides which long-day and short-day crops can flower here at all.",
    ],
    heat: [
      "The heat season in {city} runs {summerMonths}, when the midday sun stands {maxElev}° high — the same geometry that loads the humid-heat indices above.",
      "At {lat} the warm half of the year falls in {summerMonths} and the sun peaks at {maxElev}°; heat stress is what that sun does to a body once humidity is added to it.",
      "{city} accumulates its heat from {summerMonths}, with up to {maxDay} hours of daylight to do it in — and it is the nights that decide whether the body gets to recover.",
    ],
    fire: [
      "The dry, fire-prone half of the year in {city} centres on {summerMonths}, when the sun reaches {maxElev}° and up to {maxDay} hours of daylight work on the fuel.",
      "At {lat}, {city} gets its longest days ({maxDay} hours) and its highest sun ({maxElev}°) in {summerMonths} — the window in which fine fuels lose moisture fastest.",
      "Fire weather is a fuel-drying problem before it is a wind problem: in {city} the drying season runs {summerMonths}, with the sun as high as {maxElev}°.",
    ],
    rain: [
      "{city} sits in {belt}, and that is what decides how rain usually arrives here — the radar above shows the next two hours, the belt shows the pattern behind them.",
      "At {lat} the prevailing circulation is {belt}; showers and fronts here are organised by that system, whatever a single cell on the radar happens to do.",
      "The rain regime over {city} belongs to {belt}. Seasonal shifts move that belt's boundary, but not the way precipitation is generated here.",
    ],
    mountain: [
      "{city} lies at {lat}, where a summer day gives {maxDay} hours of light for an early start and a winter day {minDay} — the planning constraint that sits above any freezing level.",
      "At {lat} the midday sun reaches {maxElev}°, which warms a sun-facing slope far more than the air temperature suggests; daylight runs {minDay} to {maxDay} hours across the year.",
      "Altitude does the cooling — roughly 6.5 °C per 1,000 m — but day length does the planning: {maxDay} hours at midsummer over {city}, {minDay} at midwinter.",
    ],
    ski: [
      "{city} lies at {lat}: at midwinter the day gives {minDay} hours of daylight there, against {maxDay} at midsummer — the frame around lift hours and any long descent.",
      "At {lat} the midday sun reaches {eqElev}° at the equinox over {city}, and the shortest day runs {minDay} hours, which is why shaded slopes hold their snow long after the sun-facing ones have gone soft.",
      "Snow is the headline and daylight is the constraint: {minDay} hours of light at midwinter at {lat}, {maxDay} at the height of summer.",
    ],
    beach: [
      "{city} lies at {lat}, where the midday sun climbs to {maxElev}° at the {solsticeMonth} solstice — the angle behind both the burn risk and the water's seasonal warmth.",
      "At {lat} a beach day runs on {maxDay} hours of daylight at midsummer and {minDay} at midwinter, with the sun as high as {maxElev}°.",
      "The sun over {city} peaks at {maxElev}° and stands {eqElev}° at the equinox; how warm the water gets follows that same angle, a month or two behind it.",
    ],
    surf: [
      "{city} sits at {lat}, inside {belt} — the wind system that makes the swell reaching this coast, whatever today's local wind is doing.",
      "At {lat} the prevailing circulation is {belt}; groundswell here is generated far offshore by that system and arrives days later.",
      "The swell window at {city} is set by {belt}, the belt its latitude puts it in — the local wind decides how clean the surf arrives, not whether it arrives.",
    ],
    soaring: [
      "A thermal is a sun engine: at {lat} the midday sun over {city} reaches {maxElev}° at the {solsticeMonth} solstice, and the day runs {maxDay} hours — the ceiling on how much heating a soaring day can get.",
      "{city} lies at {lat}. What a thermal day can reach here is bounded by how high the sun gets — {maxElev}° at best, {eqElev}° at the equinox — and by the {maxDay} hours of daylight it has to work in.",
      "At {lat} the soaring season follows the sun: {maxDay} hours of daylight at midsummer against {minDay} at midwinter, with the midday sun climbing to {maxElev}° at its highest.",
    ],
    confidence: [
      "{city} sits in {belt}, and which belt a place lies in is one of the reasons a forecast stays reliable further ahead in some parts of the world than in others.",
      "At {lat} the prevailing circulation is {belt}; the spread shown above is what the models make of that system a few days out.",
      "How far ahead a forecast holds depends on what generates the weather in the first place. Over {city} that is {belt}.",
    ],
    besttime: [
      "{city} lies at {lat}, where the day swings by {swing} hours between its longest and its shortest — the plainest measure of how sharply the year here divides into seasons.",
      "At {lat} the midday sun reaches {maxElev}° at the {solsticeMonth} solstice and {eqElev}° at the equinox over {city}; that range is the frame the month-by-month figures below sit in.",
      "The year in {city} runs between {maxDay} hours of daylight and {minDay} — a swing of {swing} hours, and the wider that gap, the more the choice of month matters.",
    ],
    flood: [
      "{city} sits in {belt}. What a river here carries is set by that system first — the rainfall regime feeding it — and only then by the last few days of weather.",
      "At {lat} the prevailing circulation is {belt}; the discharge figures above are this week's reading of a river fed by that pattern.",
      "River levels at {city} are a slow answer to a fast question: {belt}, the belt its latitude sits in, decides how the water arrives across a year.",
    ],
    longrange: [
      "At {lat} the year swings by {swing} hours of daylight, and over a 35-day window that seasonal drift is part of what any long-range signal is measuring.",
      "{city} lies at {lat}. A 35-day outlook there sits on top of a seasonal march — {maxDay} hours of daylight at midsummer, {minDay} at midwinter — that the models know exactly.",
      "The further out a forecast goes, the more of it is season rather than weather: {city} runs between {minDay} and {maxDay} hours of daylight, and that curve is the part nobody has to predict.",
    ],
    air: [
      "Air quality is a ventilation question as much as an emissions one. At {lat}, the circulation that flushes {city} is {belt} — it sets how quickly what a city puts into the air is carried out of it again.",
      "Two fixed facts sit behind every reading here: the prevailing circulation over {city} is {belt}, and its midday sun climbs to {maxElev}° around {solsticeMonth}. The first governs how the air is flushed, the second how quickly sunlight turns exhaust into ozone.",
      "The sun reaches {maxElev}° over {city} in {solsticeMonth} and {eqElev}° at the equinoxes, and that angle is the engine of photochemical smog. What disperses it is the regime {city} sits in at {lat}, which is {belt}.",
    ],
    outdoor: [
      "Outdoor time in {city} is bounded by daylight before it is bounded by weather. At {lat} the longest day runs {maxDay} hours and the shortest {minDay} — a spread of {swing} hours that repeats every year whatever the forecast does.",
      "The frame every plan here sits inside is fixed: {city} lies at {lat}, so usable light runs from {minDay} hours on the year's shortest day to {maxDay} on its longest. Around {solsticeMonth} the window is at its widest, and it is the forecast rather than the clock that decides the day.",
      "At {lat}, daylight in {city} swings {swing} hours between the two ends of the year — {minDay} at one, {maxDay} at the other. That is the part of an outdoor plan nobody has to predict; everything else is the weather laid on top of it.",
    ],
    tomorrow: [
      "How far tomorrow climbs between night and afternoon is set by sun angle before it is set by the air mass: at {lat} the midday sun reaches {maxElev}° around {solsticeMonth} and {eqElev}° at the equinoxes. A clear day near the top of that range heats far harder than a clear day near the bottom.",
      "One day out is the horizon a forecast handles best, so what is left to explain is the frame: {city} sits at {lat}, its day runs between {minDay} and {maxDay} hours, and its midday sun tops out at {maxElev}°. Those three fix how much heating a single day can pick up here.",
      "The ceiling on tomorrow is geometric. Over {city} the sun stands at most {maxElev}° high, and daylight lasts between {minDay} and {maxDay} hours depending on where in the year tomorrow falls — the weather decides where inside those limits the day lands, not the limits themselves.",
    ],
    weekend: [
      "Two days side by side sit at essentially the same point in the year, so what separates Saturday from Sunday in {city} is passing weather rather than season. The frame around both: {lat}, with daylight running between {minDay} and {maxDay} hours across the year.",
      "A weekend is the shortest span over which the season is effectively constant. At {lat}, daylight in {city} swings {swing} hours between the year's two ends, but across a single pair of days that curve barely moves — the difference between the two is weather, full stop.",
      "Both days share one seasonal setting. {city} lies at {lat}, where the day is {maxDay} hours long at its longest and {minDay} at its shortest, and around {solsticeMonth} a weekend gets the widest window of light it will get all year.",
    ],
    faq: [
      "Most of what people ask about the weather in {city} comes back to where it sits. At {lat} the day runs from {minDay} hours at midwinter to {maxDay} at midsummer, and that swing is the frame every answer below fills in.",
      "{city} lies at {lat}, inside {belt}. That circulation is what the answers below are describing: it sets how fast weather moves through, and with it how far ahead any of it can be predicted.",
      "The questions below change with the day; the frame around them does not. Over {city} the midday sun reaches {maxElev}° at its highest and {eqElev}° at the equinoxes, with daylight running between {minDay} and {maxDay} hours.",
    ],
  },
  de: {
    uv: [
      "{city} liegt bei {lat}. Zur Sonnenwende im {solsticeMonth} steigt die Mittagssonne auf {maxElev}° über den Horizont, zur Tagundnachtgleiche steht sie {eqElev}° hoch – nicht die Lufttemperatur, sondern der Sonnenstand bestimmt, wie hoch der UV-Index klettern kann.",
      "Wie hoch der UV-Index hier reichen kann, ergibt sich aus der Geometrie: Bei {lat} erreicht die Sonne im Höchststand {maxElev}° und zu den Tagundnachtgleichen {eqElev}°, und der längste Tag dauert {maxDay} Stunden.",
      "Im Höchststand steht die Sonne {maxElev}° über {city} – um die Sonnenwende im {solsticeMonth}, wenn der Tag {maxDay} Stunden hell bleibt. Dieser Winkel ist die Obergrenze für den UV-Index hier.",
    ],
    solar: [
      "Eine Dachanlage in {city} arbeitet mit {maxDay} Stunden Tageslicht zur Sommersonnenwende und {minDay} Stunden zur Wintersonnenwende, unter einer Mittagssonne, die bis {maxElev}° steigt.",
      "Die Geometrie hinter diesen Ertragswerten: Bei {lat} kulminiert die Sonne bei {maxElev}°, und die Tageslänge schwankt im Jahresverlauf zwischen {maxDay} und {minDay} Stunden.",
      "Der Ertrag in {city} folgt dem Sonnenstand – bis {maxElev}° zur Sonnenwende im {solsticeMonth}, {eqElev}° zur Tagundnachtgleiche – über eine Tageslichtspanne von {minDay} bis {maxDay} Stunden.",
    ],
    wind: [
      "{city} liegt bei {lat}, und das Windsystem, in dem eine Turbine hier tatsächlich arbeitet, ist {belt} – der Hintergrund, gegen den sie läuft, ganz gleich, was die Vorhersage eines einzelnen Tages zeigt.",
      "Bei {lat} ist die vorherrschende Zirkulation {belt}; die Werte auf Nabenhöhe oben schwanken um genau diesen Hintergrund und nicht um einen beliebigen.",
      "Über {city} herrscht {belt}, in die der Breitengrad den Ort stellt – saisonale Verschiebungen bewegen die Grenze, nicht den Charakter.",
    ],
    belts: ["die äquatoriale Kalmenzone", "die Passatwindzone", "die Westwindzone der mittleren Breiten", "die polare Ostwindzone"],
    farming: [
      "Die Tageslänge ist die andere Hälfte einer Vegetationsperiode: Bei {lat} hat {city} zur Sonnenwende im {solsticeMonth} {maxDay} Stunden Tageslicht und am anderen Ende des Jahres {minDay}.",
      "{city} liegt bei {lat}, wo die Tageslänge im Jahresverlauf zwischen {minDay} und {maxDay} Stunden liegt – das Lichtbudget, mit dem eine Kultur auskommen muss, unabhängig vom Boden.",
      "Das Tageslicht in {city} schwankt zwischen {maxDay} Stunden zur Sommersonnenwende und {minDay} Stunden zur Wintersonnenwende; diese Schwankung entscheidet, welche Lang- und Kurztagpflanzen hier überhaupt blühen.",
    ],
    heat: [
      "Die Hitzesaison in {city} umfasst die Monate {summerMonths}, wenn die Mittagssonne {maxElev}° hoch steht – dieselbe Geometrie, die auch die Schwülewerte oben in die Höhe treibt.",
      "Bei {lat} liegt die warme Jahreshälfte in den Monaten {summerMonths}, und die Sonne kulminiert bei {maxElev}°; Hitzestress ist das, was diese Sonne mit einem Körper macht, sobald Feuchte dazukommt.",
      "In {city} staut sich die Wärme über die Monate {summerMonths} auf, bei bis zu {maxDay} Stunden Tageslicht – und ob sich der Körper erholen kann, entscheiden die Nächte.",
    ],
    fire: [
      "Die trockene, brandanfällige Jahreshälfte in {city} liegt in den Monaten {summerMonths}, wenn die Sonne {maxElev}° erreicht und bis zu {maxDay} Stunden Tageslicht auf das Brennmaterial wirken.",
      "Bei {lat} hat {city} in den Monaten {summerMonths} die längsten Tage ({maxDay} Stunden) und den höchsten Sonnenstand ({maxElev}°) – das Fenster, in dem feine Brennstoffe am schnellsten Feuchtigkeit verlieren.",
      "Feuerwetter ist zuerst ein Problem der Brennstofftrocknung und erst dann eines des Windes: In {city} umfasst die Trocknungsphase die Monate {summerMonths}, bei einem Sonnenstand von bis zu {maxElev}°.",
    ],
    rain: [
      "Das Windsystem über {city} ist {belt}, und daraus ergibt sich, wie der Regen hier gewöhnlich ankommt – das Radar oben zeigt die nächsten zwei Stunden, die Zone das Muster dahinter.",
      "Bei {lat} ist die vorherrschende Zirkulation {belt}; Schauer und Fronten ordnen sich hier nach diesem System, ganz gleich, was eine einzelne Zelle auf dem Radar gerade tut.",
      "Was das Regenregime über {city} vorgibt, ist {belt}. Saisonale Verschiebungen bewegen deren Grenze, nicht die Art, wie hier Niederschlag entsteht.",
    ],
    mountain: [
      "{city} liegt bei {lat}, wo ein Sommertag {maxDay} Stunden Licht für einen frühen Aufbruch bietet und ein Wintertag {minDay} Stunden – die Planungsgröße, die noch über jeder Nullgradgrenze steht.",
      "Bei {lat} erreicht die Mittagssonne {maxElev}°, was einen sonnenzugewandten Hang weit stärker erwärmt, als die Lufttemperatur vermuten lässt; das Tageslicht reicht im Jahresverlauf von {minDay} bis {maxDay} Stunden.",
      "Die Kühlung besorgt die Höhe – rund 6,5 °C je 1.000 m —, die Planung aber die Tageslänge: {maxDay} Stunden über {city} zur Sommersonnenwende, {minDay} zur Wintersonnenwende.",
    ],
    soaring: [
      "Der Motor der Thermik ist die Sonne: Bei {lat} steigt die Mittagssonne über {city} zur Sonnenwende im {solsticeMonth} auf {maxElev}°, und der Tag dauert {maxDay} Stunden – das ist die Obergrenze dafür, wie viel Wärme ein Thermiktag hier überhaupt bekommen kann.",
      "{city} liegt bei {lat}. Was ein Thermiktag hier erreichen kann, begrenzen zwei Größen: der Sonnenstand – höchstens {maxElev}°, {eqElev}° zur Tagundnachtgleiche – und die {maxDay} Stunden Tageslicht, die dem Tag dafür bleiben.",
      "Bei {lat} folgt die Thermiksaison der Sonne: {maxDay} Stunden Tageslicht zur Sommersonnenwende gegen {minDay} Stunden zur Wintersonnenwende, und im Höchststand klettert die Mittagssonne auf {maxElev}°.",
    ],
    confidence: [
      "Über {city} herrscht {belt}, und in welcher Zone ein Ort liegt, ist einer der Gründe dafür, dass eine Vorhersage in manchen Teilen der Welt weiter im Voraus zuverlässig bleibt als in anderen.",
      "Bei {lat} ist die vorherrschende Zirkulation {belt}; die Streuung oben ist das, was die Modelle einige Tage im Voraus aus diesem System machen.",
      "Wie weit im Voraus eine Vorhersage trägt, hängt davon ab, was das Wetter überhaupt erst erzeugt. Über {city} ist das {belt}.",
    ],
    besttime: [
      "{city} liegt bei {lat}, wo zwischen dem längsten und dem kürzesten Tag {swing} Stunden liegen – das schlichteste Maß dafür, wie scharf sich das Jahr hier in Jahreszeiten teilt.",
      "Bei {lat} steigt die Mittagssonne über {city} zur Sonnenwende im {solsticeMonth} auf {maxElev}° und steht zur Tagundnachtgleiche {eqElev}° hoch; diese Spanne ist der Rahmen für die Monatswerte weiter unten.",
      "Das Jahr in {city} reicht von {maxDay} Stunden Tageslicht bis hinunter zu {minDay} – eine Schwankung von {swing} Stunden, und je größer sie ausfällt, desto mehr hängt an der Wahl des Monats.",
    ],
    flood: [
      "Über {city} liegt {belt}. Was ein Fluss hier führt, ergibt sich zuerst aus diesem System – aus dem Niederschlagsregime, das ihn speist – und erst danach aus dem Wetter der letzten Tage.",
      "Bei {lat} ist die vorherrschende Zirkulation {belt}; die Abflusswerte oben sind die Momentaufnahme dieser Woche von einem Fluss, den genau dieses Muster speist.",
      "Die Pegelstände für {city} sind die langsame Antwort auf eine schnelle Frage: Wie das Wasser über ein Jahr hinweg ankommt, entscheidet {belt}, die der Breitengrad vorgibt.",
    ],
    longrange: [
      "Bei {lat} schwankt die Tageslänge im Jahresverlauf um {swing} Stunden, und in einem Fenster von 35 Tagen misst jedes Langfristsignal diese jahreszeitliche Drift immer mit.",
      "{city} liegt bei {lat}. Eine Vorhersage über 35 Tage setzt dort auf einem jahreszeitlichen Gang auf – {maxDay} Stunden Tageslicht zur Sommersonnenwende, {minDay} zur Wintersonnenwende —, den die Modelle exakt kennen.",
      "Je weiter eine Prognose reicht, desto mehr von ihr ist Jahreszeit und nicht Wetter: In {city} bewegt sich die Tageslänge zwischen {minDay} und {maxDay} Stunden, und diese Kurve ist der Teil, den niemand vorhersagen muss.",
    ],
    ski: [
      "{city} liegt bei {lat}: Zur Wintersonnenwende bleibt es dort {minDay} Stunden hell, zur Sommersonnenwende {maxDay} Stunden – der Rahmen, in dem Liftzeiten und jede längere Abfahrt Platz finden müssen.",
      "Bei {lat} erreicht die Mittagssonne über {city} zur Tagundnachtgleiche {eqElev}°, und der kürzeste Tag dauert {minDay} Stunden – deshalb halten schattige Hänge ihren Schnee noch, wenn die sonnenzugewandten längst weich geworden sind.",
      "Der Schnee ist die Schlagzeile, das Tageslicht die Grenze: {minDay} Stunden Licht zur Wintersonnenwende bei {lat}, {maxDay} Stunden im Hochsommer.",
    ],
    beach: [
      "{city} liegt bei {lat}, wo die Mittagssonne zur Sonnenwende im {solsticeMonth} auf {maxElev}° steigt – derselbe Winkel steht hinter dem Sonnenbrandrisiko und hinter der jahreszeitlichen Wärme des Wassers.",
      "Bei {lat} lebt ein Strandtag von {maxDay} Stunden Tageslicht im Hochsommer und {minDay} Stunden im Hochwinter, mit einer Sonne, die bis auf {maxElev}° steigt.",
      "Die Sonne über {city} kulminiert bei {maxElev}° und steht zur Tagundnachtgleiche {eqElev}° hoch; wie warm das Wasser wird, folgt genau diesem Winkel – nur ein bis zwei Monate später.",
    ],
    surf: [
      "{city} liegt bei {lat}, und das Windsystem, in dem der Swell für diese Küste entsteht, ist {belt} – ganz gleich, was der örtliche Wind heute macht.",
      "Bei {lat} ist die vorherrschende Zirkulation {belt}; der Swell entsteht hier weit draußen vor der Küste in genau diesem System und läuft erst Tage später ein.",
      "Welches Swell-Fenster {city} hat, bestimmt {belt}, in die der Breitengrad den Spot stellt – der örtliche Wind entscheidet, wie sauber die Wellen ankommen, nicht ob sie ankommen.",
    ],
    air: [
      "Luftqualität ist ebenso sehr eine Frage der Durchlüftung wie der Emissionen. Bei {lat} ist die Zirkulation, die {city} durchspült, {belt} – sie bestimmt, wie schnell wieder abtransportiert wird, was eine Stadt in die Luft gibt.",
      "Hinter jedem Messwert stehen zwei feste Größen: Die vorherrschende Zirkulation über {city} ist {belt}, und die Mittagssonne steigt um den {solsticeMonth} herum auf {maxElev}°. Die erste regelt die Durchlüftung, die zweite, wie schnell Sonnenlicht Abgase in Ozon verwandelt.",
      "Die Sonne erreicht über {city} im {solsticeMonth} {maxElev}° und zu den Tagundnachtgleichen {eqElev}° – dieser Winkel ist der Motor des photochemischen Smogs. Was ihn verteilt, ist das Regime, in dem {city} bei {lat} liegt, nämlich {belt}.",
    ],
    outdoor: [
      "Zeit im Freien wird in {city} durch das Tageslicht begrenzt, bevor sie durch das Wetter begrenzt wird. Bei {lat} dauert der längste Tag {maxDay} Stunden und der kürzeste {minDay} – eine Spanne von {swing} Stunden, die sich jedes Jahr wiederholt, was auch immer die Prognose sagt.",
      "Der Rahmen, in dem hier jede Planung steht, liegt fest: {city} liegt bei {lat}, das nutzbare Licht reicht also von {minDay} Stunden am kürzesten Tag des Jahres bis {maxDay} am längsten. Um den {solsticeMonth} herum ist das Fenster am weitesten, und dann entscheidet die Prognose über den Tag, nicht die Uhr.",
      "Bei {lat} schwankt das Tageslicht in {city} um {swing} Stunden zwischen den beiden Enden des Jahres – {minDay} am einen, {maxDay} am anderen. Das ist der Teil einer Outdoor-Planung, den niemand vorhersagen muss; alles Weitere ist das Wetter darüber.",
    ],
    tomorrow: [
      "Wie weit morgen zwischen Nacht und Nachmittag steigt, entscheidet der Sonnenstand, bevor es die Luftmasse tut: Bei {lat} erreicht die Mittagssonne um den {solsticeMonth} herum {maxElev}° und zu den Tagundnachtgleichen {eqElev}°. Ein klarer Tag am oberen Ende dieser Spanne heizt weit stärker auf als einer am unteren.",
      "Einen Tag voraus ist der Horizont, den eine Prognose am besten beherrscht – zu erklären bleibt also der Rahmen: {city} liegt bei {lat}, der Tag dauert zwischen {minDay} und {maxDay} Stunden, und die Mittagssonne kommt höchstens auf {maxElev}°. Diese drei Größen legen fest, wie viel Wärme ein einzelner Tag hier aufnehmen kann.",
      "Die Obergrenze für morgen ist geometrisch. Über {city} steht die Sonne höchstens {maxElev}° hoch, und das Tageslicht dauert je nach Jahreszeit zwischen {minDay} und {maxDay} Stunden – das Wetter entscheidet, wo innerhalb dieser Grenzen der Tag landet, nicht über die Grenzen selbst.",
    ],
    weekend: [
      "Zwei Tage nebeneinander liegen praktisch am selben Punkt des Jahres; was Samstag von Sonntag trennt, ist in {city} also das durchziehende Wetter und nicht die Jahreszeit. Der Rahmen um beide: {lat}, mit Tageslicht zwischen {minDay} und {maxDay} Stunden im Jahresverlauf.",
      "Ein Wochenende ist die kürzeste Spanne, über die die Jahreszeit praktisch konstant bleibt. Bei {lat} schwankt das Tageslicht in {city} um {swing} Stunden zwischen den beiden Enden des Jahres, über ein einzelnes Tagespaar bewegt sich diese Kurve aber kaum – der Unterschied zwischen beiden ist reines Wetter.",
      "Beide Tage teilen sich dieselbe jahreszeitliche Einstellung. {city} liegt bei {lat}, wo der Tag im Maximum {maxDay} Stunden hell ist und im Minimum {minDay}; um den {solsticeMonth} herum bekommt ein Wochenende das breiteste Lichtfenster des ganzen Jahres.",
    ],
    faq: [
      "Die meisten Fragen zum Wetter in {city} laufen auf die Lage des Ortes hinaus. Bei {lat} reicht der Tag von {minDay} Stunden zur Wintersonnenwende bis {maxDay} Stunden zur Sommersonnenwende – diese Spanne ist der Rahmen, den jede Antwort weiter unten ausfüllt.",
      "{city} liegt bei {lat}, und die vorherrschende Zirkulation dort ist {belt}. Genau dieses System beschreiben die Antworten weiter unten: Es bestimmt, wie schnell das Wetter durchzieht, und damit auch, wie weit im Voraus sich davon überhaupt etwas vorhersagen lässt.",
      "Die Fragen weiter unten ändern sich mit dem Tag, der Rahmen um sie herum nicht: Über {city} steigt die Mittagssonne im Höchststand auf {maxElev}° und steht zu den Tagundnachtgleichen {eqElev}° hoch, während das Tageslicht zwischen {minDay} und {maxDay} Stunden schwankt.",
    ],
  },
  es: {
    uv: [
      "{city} se sitúa en {lat}. En el solsticio de {solsticeMonth} el sol del mediodía se eleva hasta {maxElev}° sobre el horizonte y en el equinoccio queda a {eqElev}°: lo que marca hasta dónde puede subir el índice UV es el ángulo solar, no la temperatura del aire.",
      "Hasta dónde puede llegar el UV aquí se deduce de la geometría: en {lat} el sol alcanza {maxElev}° en su punto más alto y {eqElev}° en los equinoccios, y el día más largo dura {maxDay} horas.",
      "En su punto más alto el sol queda a {maxElev}° sobre {city}, cerca del solsticio de {solsticeMonth}, cuando hay {maxDay} horas de luz: ese ángulo es el techo del índice UV aquí.",
    ],
    solar: [
      "Una instalación en un tejado de {city} cuenta con {maxDay} horas de luz en pleno verano y {minDay} en pleno invierno, bajo un sol de mediodía que llega a {maxElev}°.",
      "La geometría detrás de estas cifras de producción: en {lat} el sol culmina a {maxElev}° y la duración del día oscila entre {maxDay} y {minDay} horas a lo largo del año.",
      "La producción de los paneles en {city} sigue el ángulo solar —hasta {maxElev}° en el solsticio de {solsticeMonth} y {eqElev}° en el equinoccio— con una franja de luz de entre {minDay} y {maxDay} horas.",
    ],
    wind: [
      "{city} se sitúa en {lat}, y el sistema de vientos en el que realmente trabaja una turbina aquí es {belt}: ese es el fondo sobre el que opera, más allá de lo que muestre el pronóstico de un solo día.",
      "En {lat} la circulación dominante es {belt}; las cifras a altura de buje de arriba oscilan en torno a ese fondo y no a uno cualquiera.",
      "Sobre {city} el régimen de viento que manda es {belt}, el que le impone su latitud: los desplazamientos estacionales mueven el límite, no el carácter.",
    ],
    belts: ["la zona de calmas ecuatoriales", "la franja de los vientos alisios", "la franja de los oestes de latitudes medias", "la franja de los estes polares"],
    farming: [
      "El fotoperiodo es la otra mitad de una temporada de cultivo: en {lat}, {city} recibe {maxDay} horas de luz en el solsticio de {solsticeMonth} y {minDay} en el extremo opuesto del año.",
      "{city} está en {lat}, donde la duración del día va de {minDay} a {maxDay} horas a lo largo del año: el presupuesto de luz con el que ha de contar un cultivo, haga lo que haga el suelo.",
      "La luz diurna en {city} oscila entre {maxDay} horas en pleno verano y {minDay} en pleno invierno, y esa oscilación decide qué cultivos de día largo y de día corto pueden llegar a florecer aquí.",
    ],
    heat: [
      "La temporada de calor en {city} va {summerMonths}, cuando el sol del mediodía queda a {maxElev}° sobre el horizonte: es esa misma geometría la que alimenta los índices de calor húmedo de arriba.",
      "En {lat} la mitad cálida del año va {summerMonths} y el sol culmina a {maxElev}°; el estrés térmico es lo que ese sol le hace a un cuerpo cuando se le añade la humedad.",
      "{city} acumula su calor {summerMonths}, con hasta {maxDay} horas de luz al día para hacerlo, y son las noches las que deciden si el cuerpo llega a recuperarse.",
    ],
    fire: [
      "La mitad seca del año en {city}, la propensa a los incendios, va {summerMonths}, cuando el sol llega a {maxElev}° y hasta {maxDay} horas de luz actúan sobre el combustible.",
      "En {lat} es {summerMonths} cuando {city} tiene sus días más largos ({maxDay} horas) y su sol más alto ({maxElev}°): la ventana en la que los combustibles finos pierden humedad más deprisa.",
      "La meteorología de incendios es un problema de secado del combustible antes que un problema de viento: en {city} la temporada de secado va {summerMonths}, con el sol subiendo hasta {maxElev}°.",
    ],
    rain: [
      "El sistema en el que se sitúa {city} es {belt}, y de él depende cómo suele llegar aquí la lluvia: el radar de arriba muestra las próximas dos horas; ese sistema, el patrón que hay detrás de ellas.",
      "En {lat} la circulación dominante es {belt}; los chubascos y los frentes de aquí los organiza ese sistema, haga lo que haga una sola celda en el radar.",
      "El régimen de lluvia sobre {city} es {belt}. Los desplazamientos estacionales mueven su límite, pero no la forma en que se genera aquí la precipitación.",
    ],
    mountain: [
      "{city} está en {lat}, donde un día de verano da {maxDay} horas de luz para salir temprano y uno de invierno {minDay}: la restricción de planificación que queda por encima de cualquier isoterma cero.",
      "En {lat} el sol del mediodía llega a {maxElev}°, lo que calienta una ladera orientada al sol mucho más de lo que sugiere la temperatura del aire; la luz diurna va de {minDay} a {maxDay} horas a lo largo del año.",
      "La altitud es la que enfría —unos 6,5 °C por cada 1.000 m—, pero la que manda en la planificación es la duración del día: {maxDay} horas en pleno verano sobre {city} y {minDay} en pleno invierno.",
    ],
    soaring: [
      "Una térmica es un motor solar: en {lat} el sol del mediodía sobre {city} alcanza {maxElev}° en el solsticio de {solsticeMonth} y el día dura {maxDay} horas; ese es el techo del calentamiento al que puede aspirar una jornada de vuelo a vela.",
      "{city} está en {lat}. Hasta dónde puede llegar aquí un día de térmicas lo limitan la altura del sol —{maxElev}° como máximo, {eqElev}° en el equinoccio— y las {maxDay} horas de luz que tiene para desarrollarse.",
      "En {lat} la temporada de vuelo a vela sigue al sol: {maxDay} horas de luz en pleno verano frente a {minDay} en pleno invierno, con un sol de mediodía que en su punto más alto sube hasta {maxElev}°.",
    ],
    confidence: [
      "La circulación en la que se inscribe {city} es {belt}, y en qué franja cae un lugar es una de las razones por las que un pronóstico se sostiene más días en unas partes del mundo que en otras.",
      "En {lat} la circulación dominante es {belt}; la dispersión que se ve arriba es lo que los modelos sacan de ese sistema a unos días vista.",
      "Hasta cuándo aguanta un pronóstico depende, antes que nada, de lo que genera el tiempo. Sobre {city}, lo que lo genera es {belt}.",
    ],
    besttime: [
      "{city} está en {lat}, donde entre el día más largo y el más corto median {swing} horas: la forma más sencilla de medir con cuánta nitidez se divide aquí el año en estaciones.",
      "En {lat} el sol del mediodía alcanza {maxElev}° sobre {city} en el solsticio de {solsticeMonth} y {eqElev}° en el equinoccio; ese recorrido es el marco en el que se encuadran las cifras mes a mes de más abajo.",
      "El año en {city} va de {maxDay} horas de luz a {minDay}: una oscilación de {swing} horas, y cuanto mayor es esa diferencia, más pesa la elección del mes.",
    ],
    flood: [
      "El sistema en el que se inscribe {city} es {belt}. Lo que lleva aquí un río lo decide primero ese sistema —el régimen de lluvias que lo alimenta— y solo después el tiempo de los últimos días.",
      "En {lat} la circulación dominante es {belt}; los caudales de arriba son la lectura de esta semana en un río alimentado por ese patrón.",
      "Los niveles fluviales en {city} son una respuesta lenta a una pregunta rápida: {belt}, el sistema que le impone su latitud, decide cómo llega el agua a lo largo de un año.",
    ],
    longrange: [
      "En {lat} la luz diurna varía en {swing} horas a lo largo del año, y en una ventana de 35 días esa deriva estacional forma parte de lo que mide cualquier señal a largo plazo.",
      "{city} está en {lat}. Una previsión a 35 días se apoya allí sobre la marcha de las estaciones —{maxDay} horas de luz en pleno verano, {minDay} en pleno invierno— que los modelos conocen con exactitud.",
      "Cuanto más lejos llega una previsión, más pesa en ella la estación y menos el tiempo atmosférico: en {city} el día va de {minDay} a {maxDay} horas de luz, y esa curva es la parte que nadie tiene que predecir.",
    ],
    ski: [
      "{city} se sitúa en {lat}: en pleno invierno el día ofrece {minDay} horas de luz, frente a {maxDay} en pleno verano. Ese es el marco del horario de los remontes y de cualquier descenso largo.",
      "En {lat} el sol del mediodía alcanza {eqElev}° sobre {city} en el equinoccio y el día más corto dura {minDay} horas: por eso las laderas en sombra conservan la nieve mucho después de que las orientadas al sol se hayan reblandecido.",
      "La nieve es el titular, pero el límite lo pone la luz: en {lat}, {minDay} horas en pleno invierno y {maxDay} en pleno verano.",
    ],
    beach: [
      "{city} se sitúa en {lat}, donde el sol del mediodía se eleva hasta {maxElev}° en el solsticio de {solsticeMonth}: ese ángulo está detrás tanto del riesgo de quemaduras como del calor estacional del agua.",
      "En {lat} un día de playa cuenta con {maxDay} horas de luz en pleno verano y {minDay} en pleno invierno, con el sol a una altura máxima de {maxElev}°.",
      "El sol sobre {city} culmina a {maxElev}° y en el equinoccio queda a {eqElev}°; la temperatura que alcanza el agua sigue ese mismo ángulo, con uno o dos meses de retraso.",
    ],
    surf: [
      "{city} se sitúa en {lat}, y el sistema de vientos en el que se inscribe es {belt}: de ahí procede el oleaje que llega a esta costa, haga lo que haga hoy el viento local.",
      "En {lat} la circulación dominante es {belt}; el mar de fondo que rompe aquí lo genera ese sistema muy mar adentro y llega días después.",
      "La ventana de oleaje de {city} la marca {belt}, que es el sistema que le corresponde por latitud: el viento local decide con qué limpieza llegan las olas, no si llegan.",
    ],
    air: [
      "La calidad del aire es tanto una cuestión de ventilación como de emisiones. En {lat}, la circulación que barre {city} es {belt}: es la que decide con qué rapidez se lleva de nuevo lo que una ciudad echa al aire.",
      "Detrás de cada lectura hay dos datos fijos: la circulación dominante sobre {city} es {belt}, y su sol de mediodía sube hasta {maxElev}° hacia {solsticeMonth}. La primera gobierna la renovación del aire; el segundo, con qué rapidez la luz convierte los gases de escape en ozono.",
      "El sol alcanza {maxElev}° sobre {city} en {solsticeMonth} y {eqElev}° en los equinoccios, y ese ángulo es el motor del esmog fotoquímico. Lo que lo dispersa es el régimen en el que {city} se encuentra en {lat}, es decir, {belt}.",
    ],
    outdoor: [
      "El tiempo al aire libre en {city} lo limita la luz del día antes que el tiempo meteorológico. En {lat} el día más largo dura {maxDay} horas y el más corto {minDay}: una diferencia de {swing} horas que se repite cada año, diga lo que diga el pronóstico.",
      "El marco en el que cabe cualquier plan aquí es fijo: {city} está en {lat}, así que la luz aprovechable va de {minDay} horas en el día más corto del año a {maxDay} en el más largo. Hacia {solsticeMonth} la ventana es la más amplia, y entonces decide el pronóstico y no el reloj.",
      "En {lat}, la luz del día en {city} oscila {swing} horas entre los dos extremos del año: {minDay} en uno, {maxDay} en el otro. Esa es la parte de un plan al aire libre que nadie tiene que predecir; el resto es el tiempo puesto encima.",
    ],
    tomorrow: [
      "Hasta dónde sube mañana entre la noche y la tarde lo decide la altura del sol antes que la masa de aire: en {lat} el sol de mediodía alcanza {maxElev}° hacia {solsticeMonth} y {eqElev}° en los equinoccios. Un día despejado en la parte alta de ese rango calienta mucho más que uno despejado en la parte baja.",
      "A un día vista la previsión está en su mejor momento; lo que queda por explicar es el marco: {city} está en {lat}, el día dura entre {minDay} y {maxDay} horas y el sol de mediodía se queda en {maxElev}°. Esas tres cifras fijan cuánto calor puede acumular aquí una sola jornada.",
      "El techo de mañana es geométrico. Sobre {city} el sol no pasa de {maxElev}° y la luz dura entre {minDay} y {maxDay} horas según el momento del año: el tiempo decide dónde cae el día dentro de esos límites, no los límites.",
    ],
    weekend: [
      "Dos días seguidos ocupan prácticamente el mismo punto del año, así que lo que separa el sábado del domingo en {city} es el tiempo que pasa, no la estación. El marco de ambos: {lat}, con una duración del día de entre {minDay} y {maxDay} horas a lo largo del año.",
      "Un fin de semana es el intervalo más corto en el que la estación se mantiene prácticamente constante. En {lat}, la luz del día en {city} oscila {swing} horas entre los dos extremos del año, pero sobre un solo par de días esa curva apenas se mueve: la diferencia entre ambos es tiempo meteorológico y nada más.",
      "Los dos días comparten el mismo ajuste estacional. {city} está en {lat}, donde el día dura como mucho {maxDay} horas y como poco {minDay}; hacia {solsticeMonth} un fin de semana recibe la ventana de luz más amplia de todo el año.",
    ],
    faq: [
      "Casi todo lo que se pregunta sobre el tiempo en {city} remite a dónde está. En {lat} el día va de {minDay} horas en pleno invierno a {maxDay} en pleno verano, y esa oscilación es el marco que van rellenando las respuestas de abajo.",
      "{city} se sitúa en {lat}, dentro de {belt}. Esa circulación es la que describen las respuestas de abajo: marca con qué rapidez se mueven aquí los sistemas meteorológicos y, con ella, con cuánta antelación pueden preverse.",
      "Las preguntas de abajo cambian con el día; el marco que las rodea, no. Sobre {city} el sol del mediodía llega a {maxElev}° en su punto más alto y a {eqElev}° en los equinoccios, con una franja de luz de entre {minDay} y {maxDay} horas.",
    ],
  },
  fr: {
    uv: [
      "{city} se trouve à {lat}. Au solstice de {solsticeMonth}, le soleil de midi grimpe à {maxElev}° au-dessus de l'horizon et se tient à {eqElev}° à l'équinoxe\u00a0: c'est l'angle du soleil, et non la température de l'air, qui fixe le plafond de l'indice UV.",
      "Le niveau que l'UV peut atteindre ici découle de la géométrie\u00a0: à {lat}, le soleil culmine à {maxElev}° et se tient à {eqElev}° aux équinoxes, et le jour le plus long dure {maxDay} heures.",
      "Au plus haut, le soleil se tient à {maxElev}° au-dessus de {city}, autour du solstice de {solsticeMonth}, quand le jour dure {maxDay} heures\u00a0: cet angle est le plafond de l'indice UV ici.",
    ],
    solar: [
      "Une installation en toiture à {city} dispose de {maxDay} heures de jour au cœur de l'été et de {minDay} au cœur de l'hiver, sous un soleil de midi qui atteint {maxElev}°.",
      "La géométrie derrière ces chiffres de production\u00a0: à {lat}, le soleil culmine à {maxElev}° et la durée du jour oscille entre {maxDay} et {minDay} heures au fil de l'année.",
      "La production des panneaux à {city} suit l'angle du soleil — jusqu'à {maxElev}° au solstice de {solsticeMonth}, {eqElev}° à l'équinoxe — sur une plage de jour de {minDay} à {maxDay} heures.",
    ],
    wind: [
      "{city} se trouve à {lat}, et le système de vents dans lequel une éolienne travaille réellement ici, c'est {belt} — la toile de fond de son fonctionnement, quoi qu'annonce la prévision d'une seule journée.",
      "À {lat}, la circulation dominante est {belt}\u00a0; les valeurs à hauteur de moyeu ci-dessus oscillent autour de ce fond-là, et non d'un fond quelconque.",
      "Au-dessus de {city}, le régime de vent qui commande est {belt}, celui que lui impose sa latitude\u00a0: les décalages saisonniers déplacent la limite, pas le caractère.",
    ],
    belts: ["la zone des calmes équatoriaux", "la ceinture des alizés", "la ceinture des vents d'ouest des latitudes moyennes", "la ceinture des vents d'est polaires"],
    farming: [
      "La photopériode est l'autre moitié d'une saison de culture\u00a0: à {lat}, {city} reçoit {maxDay} heures de jour au solstice de {solsticeMonth} et {minDay} à l'autre bout de l'année.",
      "{city} se situe à {lat}, où la durée du jour va de {minDay} à {maxDay} heures au fil de l'année — le budget lumière avec lequel une culture doit composer, quoi que fasse le sol.",
      "La lumière du jour à {city} oscille entre {maxDay} heures au cœur de l'été et {minDay} au cœur de l'hiver, et cette oscillation décide quelles cultures de jour long et de jour court peuvent seulement fleurir ici.",
    ],
    heat: [
      "La saison chaude à {city} court {summerMonths}, quand le soleil de midi se tient à {maxElev}° au-dessus de l'horizon\u00a0: c'est cette même géométrie qui alimente les indices de chaleur humide ci-dessus.",
      "À {lat}, la moitié chaude de l'année va {summerMonths} et le soleil culmine à {maxElev}°\u00a0; le stress thermique, c'est ce que ce soleil fait à un corps une fois qu'on y ajoute l'humidité.",
      "{city} accumule sa chaleur {summerMonths}, avec jusqu'à {maxDay} heures de jour pour le faire — et ce sont les nuits qui décident si le corps parvient à récupérer.",
    ],
    fire: [
      "La moitié sèche de l'année à {city}, celle qui porte le risque d'incendie, court {summerMonths}, quand le soleil atteint {maxElev}° et que jusqu'à {maxDay} heures de jour agissent sur le combustible.",
      "À {lat}, c'est {summerMonths} que {city} connaît ses journées les plus longues ({maxDay} heures) et son soleil le plus haut ({maxElev}°)\u00a0: la fenêtre où les combustibles fins perdent leur humidité le plus vite.",
      "La météo des incendies est d'abord un problème de séchage du combustible, et seulement ensuite un problème de vent\u00a0: à {city}, la saison de séchage court {summerMonths}, avec un soleil qui monte jusqu'à {maxElev}°.",
    ],
    rain: [
      "Le système dans lequel se trouve {city}, c'est {belt}, et c'est lui qui décide de la manière dont la pluie arrive ici d'ordinaire\u00a0: le radar ci-dessus donne les deux prochaines heures, ce système donne le schéma qui les sous-tend.",
      "À {lat}, la circulation dominante est {belt}\u00a0; les averses et les fronts d'ici sont organisés par ce système-là, quoi que fasse une cellule isolée sur le radar.",
      "Le régime de pluie au-dessus de {city}, c'est {belt}. Les décalages saisonniers en déplacent la limite, mais pas la manière dont les précipitations se forment ici.",
    ],
    mountain: [
      "{city} se trouve à {lat}, où un jour d'été offre {maxDay} heures de lumière pour partir tôt et un jour d'hiver {minDay} — la contrainte de planification qui se situe au-dessus de toute altitude de l'isotherme 0 °C.",
      "À {lat}, le soleil de midi atteint {maxElev}°, ce qui réchauffe un versant exposé au soleil bien plus que ne le laisse croire la température de l'air\u00a0; la durée du jour va de {minDay} à {maxDay} heures au fil de l'année.",
      "C'est l'altitude qui refroidit — environ 6,5 °C par 1 000 m —, mais c'est la durée du jour qui commande la planification\u00a0: {maxDay} heures au cœur de l'été au-dessus de {city}, {minDay} au cœur de l'hiver.",
    ],
    soaring: [
      "Une thermique est un moteur solaire\u00a0: à {lat}, le soleil de midi au-dessus de {city} atteint {maxElev}° au solstice de {solsticeMonth} et le jour dure {maxDay} heures — voilà le plafond de chauffage dont peut disposer une journée de vol à voile.",
      "{city} se trouve à {lat}. Ce qu'une journée de thermiques peut atteindre ici est borné par la hauteur du soleil — {maxElev}° au mieux, {eqElev}° à l'équinoxe — et par les {maxDay} heures de jour dont elle dispose.",
      "À {lat}, la saison de vol à voile suit le soleil\u00a0: {maxDay} heures de jour au cœur de l'été contre {minDay} au cœur de l'hiver, avec un soleil de midi qui culmine à {maxElev}°.",
    ],
    confidence: [
      "La circulation dans laquelle s'inscrit {city}, c'est {belt} — et la ceinture où se trouve un lieu est l'une des raisons pour lesquelles une prévision reste fiable à plus longue échéance dans certaines parties du monde que dans d'autres.",
      "À {lat}, la circulation dominante est {belt}\u00a0; la dispersion montrée ci-dessus, c'est ce que les modèles font de ce système à quelques jours d'échéance.",
      "L'échéance jusqu'à laquelle une prévision tient dépend d'abord de ce qui fabrique le temps. Au-dessus de {city}, c'est {belt}.",
    ],
    besttime: [
      "{city} se trouve à {lat}, où l'écart entre le jour le plus long et le plus court atteint {swing} heures — la mesure la plus simple de la netteté avec laquelle l'année se découpe ici en saisons.",
      "À {lat}, le soleil de midi atteint {maxElev}° au-dessus de {city} au solstice de {solsticeMonth} et {eqElev}° à l'équinoxe\u00a0; c'est dans cette amplitude que s'inscrivent les chiffres mois par mois ci-dessous.",
      "L'année à {city} va de {maxDay} heures de jour à {minDay} — un écart de {swing} heures — et plus il est large, plus le choix du mois compte.",
    ],
    flood: [
      "Le système dans lequel s'inscrit {city}, c'est {belt}. Ce qu'un cours d'eau transporte ici est déterminé d'abord par ce système — le régime de pluies qui l'alimente — et seulement ensuite par le temps des derniers jours.",
      "À {lat}, la circulation dominante est {belt}\u00a0; les débits ci-dessus sont le relevé de la semaine pour un cours d'eau alimenté par ce régime-là.",
      "Le niveau des eaux à {city} est une réponse lente à une question rapide\u00a0: {belt}, le système que lui impose sa latitude, décide de la façon dont l'eau arrive au fil d'une année.",
    ],
    longrange: [
      "À {lat}, la durée du jour varie de {swing} h au fil de l'année, et sur une fenêtre de 35 jours cette dérive saisonnière fait partie de ce que mesure tout signal à longue échéance.",
      "{city} se trouve à {lat}. Une prévision à 35 jours s'y appuie sur la marche des saisons — {maxDay} heures de jour au cœur de l'été, {minDay} au cœur de l'hiver — que les modèles connaissent exactement.",
      "Plus une prévision porte loin, plus elle relève de la saison que du temps qu'il fait\u00a0: à {city}, le jour oscille entre {minDay} et {maxDay} heures, et cette courbe-là est la part que personne n'a besoin de prévoir.",
    ],
    ski: [
      "{city} se trouve à {lat}\u00a0: la journée y tombe de {maxDay} heures de lumière au plus fort de l'été à {minDay} au cœur de l'hiver — c'est le cadre dans lequel s'inscrivent les horaires des remontées et toute longue descente.",
      "À {lat}, le soleil de midi atteint {eqElev}° à l'équinoxe au-dessus de {city}, et le jour le plus court n'offre que {minDay} h de lumière\u00a0: c'est pourquoi les pentes à l'ombre gardent leur neige bien après que celles exposées au soleil se sont ramollies.",
      "La neige fait la une, la durée du jour fixe la contrainte\u00a0: à {lat}, {maxDay} heures de lumière au plus fort de l'été et {minDay} au cœur de l'hiver.",
    ],
    beach: [
      "{city} se trouve à {lat}, où le soleil de midi grimpe à {maxElev}° au solstice de {solsticeMonth}\u00a0: c'est cet angle qui explique à la fois le risque de coup de soleil et la chaleur saisonnière de l'eau.",
      "À {lat}, une journée de plage compte {maxDay} heures de jour au cœur de l'été et {minDay} au cœur de l'hiver, sous un soleil qui monte jusqu'à {maxElev}°.",
      "Le soleil culmine à {maxElev}° au-dessus de {city} et se tient à {eqElev}° à l'équinoxe\u00a0; la température que l'eau finit par atteindre suit ce même angle, avec un ou deux mois de retard.",
    ],
    surf: [
      "{city} se trouve à {lat}, et le système de vents qui fabrique la houle arrivant sur cette côte, c'est {belt} — quoi que fasse le vent local aujourd'hui.",
      "À {lat}, la circulation dominante est {belt}\u00a0; la houle de fond qui déferle ici est engendrée très au large par cette circulation et n'arrive que plusieurs jours plus tard.",
      "Ce qui ouvre la fenêtre de houle à {city}, c'est {belt}, le système que lui impose sa latitude\u00a0: le vent local décide de la propreté des vagues à l'arrivée, pas de leur présence.",
    ],
    air: [
      "La qualité de l'air est autant une question de ventilation que d'émissions. À {lat}, la circulation qui balaie {city} est {belt} — c'est elle qui décide de la vitesse à laquelle ce qu'une ville rejette est évacué.",
      "Deux données fixes se tiennent derrière chaque relevé\u00a0: la circulation dominante au-dessus de {city} est {belt}, et son soleil de midi monte à {maxElev}° vers {solsticeMonth}. La première gouverne le brassage de l'air, la seconde la vitesse à laquelle la lumière transforme les gaz d'échappement en ozone.",
      "Le soleil atteint {maxElev}° au-dessus de {city} en {solsticeMonth} et {eqElev}° aux équinoxes\u00a0: cet angle est le moteur du smog photochimique. Ce qui le disperse, c'est le régime dans lequel {city} se trouve à {lat}, à savoir {belt}.",
    ],
    outdoor: [
      "Le temps passé dehors à {city} est borné par la lumière du jour avant de l'être par la météo. À {lat}, le jour le plus long dure {maxDay} heures et le plus court {minDay} — un écart de {swing} heures qui revient chaque année, quoi que dise la prévision.",
      "Le cadre dans lequel s'inscrit tout projet ici est fixe\u00a0: {city} se trouve à {lat}, la lumière utile va donc de {minDay} heures au jour le plus court de l'année à {maxDay} au plus long. Vers {solsticeMonth} la fenêtre est à son maximum, et c'est alors la prévision, non l'horloge, qui décide de la journée.",
      "À {lat}, la durée du jour à {city} varie de {swing} heures entre les deux extrémités de l'année — {minDay} à l'une, {maxDay} à l'autre. C'est la part d'un projet en plein air que personne n'a à prévoir\u00a0; tout le reste est la météo posée par-dessus.",
    ],
    tomorrow: [
      "Jusqu'où demain peut monter entre la nuit et l'après-midi tient d'abord à la hauteur du soleil, avant de tenir à la masse d'air\u00a0: à {lat}, le soleil de midi atteint {maxElev}° vers {solsticeMonth} et {eqElev}° aux équinoxes. Une journée claire en haut de cette plage chauffe bien plus fort qu'une journée claire en bas.",
      "À un jour d'échéance, la prévision est à son meilleur\u00a0; ce qu'il reste à expliquer, c'est le cadre\u00a0: {city} se trouve à {lat}, la journée dure entre {minDay} et {maxDay} heures, et le soleil de midi plafonne à {maxElev}°. Ces trois chiffres fixent la quantité de chaleur qu'une seule journée peut accumuler ici.",
      "Le plafond de demain est géométrique. Au-dessus de {city}, le soleil ne dépasse pas {maxElev}° et la lumière du jour dure entre {minDay} et {maxDay} heures selon le moment de l'année — la météo décide où la journée se place à l'intérieur de ces bornes, pas des bornes elles-mêmes.",
    ],
    weekend: [
      "Deux jours côte à côte occupent pratiquement le même point de l'année\u00a0: ce qui sépare samedi de dimanche à {city}, c'est donc la météo qui passe, pas la saison. Le cadre autour des deux\u00a0: {lat}, avec une durée du jour comprise entre {minDay} et {maxDay} heures sur l'année.",
      "Un week-end est le plus court intervalle sur lequel la saison reste pratiquement constante. À {lat}, la durée du jour à {city} varie de {swing} heures entre les deux extrémités de l'année, mais sur une seule paire de jours cette courbe bouge à peine — la différence entre les deux relève du temps qu'il fait, point.",
      "Les deux jours partagent le même réglage saisonnier. {city} se situe à {lat}, où le jour dure au plus {maxDay} heures et au moins {minDay}\u00a0; vers {solsticeMonth}, un week-end bénéficie de la plus large fenêtre de lumière de toute l'année.",
    ],
    faq: [
      "Presque toutes les questions que l'on se pose sur le temps qu'il fait ici tiennent à un seul fait : {city} se trouve à {lat}, où le jour passe de {minDay} heures au cœur de l'hiver à {maxDay} au cœur de l'été. Cette amplitude est le cadre que chaque réponse ci-dessous vient remplir.",
      "{city} se trouve à {lat}, dans {belt}. C'est cette circulation que décrivent les réponses ci-dessous : elle fixe la vitesse à laquelle le temps traverse la région, et avec elle l'échéance jusqu'à laquelle on peut encore le prévoir.",
      "Les questions ci-dessous changent d'un jour à l'autre ; le cadre qui les entoure, non. Le soleil de midi culmine à {maxElev}° sur {city} et se tient à {eqElev}° aux équinoxes, pour une durée du jour comprise entre {minDay} et {maxDay} heures.",
    ],
  },
  it: {
    uv: [
      "{city} si trova a {lat}. Al solstizio di {solsticeMonth} il sole di mezzogiorno sale a {maxElev}° sull'orizzonte e all'equinozio si ferma a {eqElev}°: a stabilire quanto può salire l'indice UV è l'angolo del sole, non la temperatura dell'aria.",
      "Quanto possa salire l'UV qui discende dalla geometria: a {lat} il sole culmina a {maxElev}° e agli equinozi si ferma a {eqElev}°, e il giorno più lungo dura {maxDay} ore.",
      "Al culmine il sole sta {maxElev}° sopra {city}, intorno al solstizio di {solsticeMonth}, quando la luce dura {maxDay} ore: quell'angolo è il tetto dell'indice UV qui.",
    ],
    solar: [
      "Un impianto sul tetto a {city} lavora con {maxDay} ore di luce in piena estate e {minDay} in pieno inverno, sotto un sole di mezzogiorno che arriva a {maxElev}°.",
      "La geometria dietro questi valori di resa: a {lat} il sole culmina a {maxElev}° e la durata del giorno oscilla tra {maxDay} e {minDay} ore nel corso dell'anno.",
      "La resa dei pannelli a {city} segue l'angolo del sole — fino a {maxElev}° al solstizio di {solsticeMonth}, {eqElev}° all'equinozio — su un arco di luce da {minDay} a {maxDay} ore.",
    ],
    wind: [
      "{city} si trova a {lat}, e il sistema di venti in cui una turbina lavora davvero qui è {belt}: è lo sfondo su cui opera, qualunque cosa mostri la previsione di un singolo giorno.",
      "A {lat} la circolazione dominante è {belt}; i valori all'altezza del mozzo qui sopra oscillano attorno a quello sfondo e non a uno qualsiasi.",
      "Sopra {city} il regime di vento che comanda è {belt}, quello in cui la latitudine la colloca: gli spostamenti stagionali muovono il confine, non il carattere.",
    ],
    belts: ["la fascia delle calme equatoriali", "la fascia degli alisei", "la fascia dei venti occidentali delle medie latitudini", "la fascia dei venti orientali polari"],
    farming: [
      "Il fotoperiodo è l'altra metà di una stagione colturale: a {lat}, {city} riceve {maxDay} ore di luce al solstizio di {solsticeMonth} e {minDay} all'estremo opposto dell'anno.",
      "{city} si trova a {lat}, dove la durata del giorno va da {minDay} a {maxDay} ore nel corso dell'anno: il budget di luce con cui una coltura deve fare i conti, qualunque cosa faccia il suolo.",
      "La luce diurna a {city} oscilla tra {maxDay} ore in piena estate e {minDay} in pieno inverno, e quell'oscillazione decide quali colture a giorno lungo e a giorno corto riescano a fiorire qui.",
    ],
    heat: [
      "La stagione del caldo a {city} va {summerMonths}, quando il sole di mezzogiorno sta a {maxElev}° sull'orizzonte: è la stessa geometria che alimenta gli indici di caldo umido qui sopra.",
      "A {lat} la metà calda dell'anno va {summerMonths} e il sole culmina a {maxElev}°; lo stress da calore è ciò che quel sole fa a un corpo una volta aggiunta l'umidità.",
      "{city} accumula il proprio calore {summerMonths}, con giornate lunghe fino a {maxDay} ore per farlo, e sono le notti a decidere se il corpo riesce a recuperare.",
    ],
    fire: [
      "La metà secca dell'anno a {city}, quella esposta agli incendi, va {summerMonths}, quando il sole arriva a {maxElev}° e fino a {maxDay} ore di luce agiscono sul combustibile.",
      "A {lat} è {summerMonths} che {city} ha le giornate più lunghe ({maxDay} ore) e il sole più alto ({maxElev}°): la finestra in cui i combustibili fini perdono umidità più in fretta.",
      "La meteorologia degli incendi è un problema di essiccazione del combustibile prima ancora che di vento: a {city} la stagione dell'essiccazione va {summerMonths}, con il sole che sale fino a {maxElev}°.",
    ],
    rain: [
      "Il sistema in cui si trova {city} è {belt}, ed è questo a decidere come di solito arriva qui la pioggia: il radar qui sopra mostra le prossime due ore, quel sistema mostra lo schema che sta dietro.",
      "A {lat} la circolazione dominante è {belt}; i rovesci e i fronti qui sono organizzati da quel sistema, qualunque cosa faccia una singola cella sul radar.",
      "Il regime delle piogge sopra {city} è {belt}. Gli spostamenti stagionali ne muovono il confine, ma non il modo in cui la precipitazione si genera qui.",
    ],
    mountain: [
      "{city} si trova a {lat}, dove una giornata d'estate offre {maxDay} ore di luce per partire presto e una d'inverno {minDay}: il vincolo di pianificazione che sta sopra qualsiasi quota dello zero termico.",
      "A {lat} il sole di mezzogiorno arriva a {maxElev}°, e questo scalda un versante esposto al sole molto più di quanto suggerisca la temperatura dell'aria; la luce del giorno va da {minDay} a {maxDay} ore nel corso dell'anno.",
      "È la quota a raffreddare — circa 6,5 °C ogni 1.000 m —, ma è la durata del giorno a dettare i programmi: {maxDay} ore in piena estate sopra {city}, {minDay} in pieno inverno.",
    ],
    soaring: [
      "Una termica è un motore solare: a {lat} il sole di mezzogiorno sopra {city} arriva a {maxElev}° al solstizio di {solsticeMonth} e il giorno dura {maxDay} ore; è questo il tetto del riscaldamento su cui può contare una giornata di volo a vela.",
      "{city} si trova a {lat}. Fin dove può arrivare qui una giornata di termiche lo limitano l'altezza del sole — {maxElev}° al massimo, {eqElev}° all'equinozio — e le {maxDay} ore di luce in cui deve svolgersi.",
      "A {lat} la stagione del volo a vela segue il sole: {maxDay} ore di luce in piena estate contro {minDay} in pieno inverno, con il sole di mezzogiorno che al culmine sale a {maxElev}°.",
    ],
    confidence: [
      "La circolazione in cui {city} si inserisce è {belt}, e la fascia in cui ricade un luogo è una delle ragioni per cui una previsione resta attendibile più a lungo in certe parti del mondo che in altre.",
      "A {lat} la circolazione dominante è {belt}; la dispersione mostrata qui sopra è ciò che i modelli ricavano da quel sistema a qualche giorno di distanza.",
      "Quanto a lungo regga una previsione dipende prima di tutto da ciò che genera il tempo. E sopra {city} a generarlo è {belt}.",
    ],
    besttime: [
      "{city} si trova a {lat}, dove tra il giorno più lungo e il più corto lo scarto arriva a {swing} ore: la misura più semplice di quanto nettamente l'anno si divida qui in stagioni.",
      "A {lat} il sole di mezzogiorno arriva a {maxElev}° sopra {city} al solstizio di {solsticeMonth} e a {eqElev}° all'equinozio; è dentro questa escursione che si collocano i valori mese per mese qui sotto.",
      "L'anno a {city} va da {maxDay} ore di luce a {minDay}: uno scarto di {swing} ore, e più quel divario è ampio, più conta la scelta del mese.",
    ],
    flood: [
      "Il sistema in cui si colloca {city} è {belt}. Ciò che un fiume porta qui lo decide anzitutto quel sistema — il regime di piogge che lo alimenta — e solo dopo il tempo degli ultimi giorni.",
      "A {lat} la circolazione dominante è {belt}; le portate qui sopra sono la lettura di questa settimana su un fiume alimentato da quel regime.",
      "Il livello delle acque a {city} è una risposta lenta a una domanda rapida: {belt}, il sistema imposto dalla sua latitudine, decide come arriva l'acqua nell'arco di un anno.",
    ],
    longrange: [
      "A {lat} la luce diurna oscilla di {swing} ore nel corso dell'anno, e su un arco di 35 giorni quella deriva stagionale fa parte di ciò che un qualsiasi segnale a lungo termine sta misurando.",
      "{city} si trova a {lat}. Lì una previsione a 35 giorni poggia su un andamento stagionale — {maxDay} ore di luce in piena estate, {minDay} in pieno inverno — che i modelli conoscono con esattezza.",
      "Più lontano si spinge una previsione, più è fatta di stagione e meno di tempo atmosferico: a {city} la luce del giorno va da {minDay} a {maxDay} ore, e quella curva è la parte che nessuno ha bisogno di prevedere.",
    ],
    ski: [
      "{city} si trova a {lat}: in pieno inverno la giornata offre {minDay} ore di luce, contro {maxDay} in piena estate — è la cornice entro cui rientrano gli orari degli impianti e qualsiasi discesa lunga.",
      "Sopra {city}, a {lat}, il sole di mezzogiorno raggiunge {eqElev}° all'equinozio e il giorno più corto dura {minDay} ore: per questo i pendii in ombra tengono la neve molto dopo che quelli esposti al sole si sono ammorbiditi.",
      "Il titolo lo fa la neve, il limite lo pone la luce: a {lat}, {minDay} ore in pieno inverno e {maxDay} nel cuore dell'estate.",
    ],
    beach: [
      "{city} si trova a {lat}, dove il sole di mezzogiorno sale a {maxElev}° al solstizio di {solsticeMonth}: è quell'angolo a governare tanto il rischio di scottature quanto il calore stagionale dell'acqua.",
      "A {lat} una giornata di mare conta {maxDay} ore di luce in piena estate e {minDay} in pieno inverno, con il sole che arriva fino a {maxElev}°.",
      "Il sole sopra {city} culmina a {maxElev}° e all'equinozio si ferma a {eqElev}°; quanto si scalda l'acqua segue quello stesso angolo, con uno o due mesi di ritardo.",
    ],
    surf: [
      "{city} si trova a {lat}, e il sistema di venti che genera l'onda lunga in arrivo su questa costa è {belt}, qualunque cosa faccia oggi il vento locale.",
      "A {lat} la circolazione dominante è {belt}; il mare lungo che rompe qui viene generato molto al largo da quella circolazione e arriva giorni dopo.",
      "A stabilire la finestra di mareggiate a {city} è {belt}, il sistema imposto dalla sua latitudine: il vento locale decide con quanta pulizia arrivano le onde, non se arrivano.",
    ],
    air: [
      "La qualità dell'aria è una questione di ventilazione quanto di emissioni. A {lat}, la circolazione che lava {city} è {belt}: è lei a stabilire quanto in fretta viene portato via ciò che una città immette nell'aria.",
      "Dietro ogni lettura stanno due dati fissi: la circolazione prevalente su {city} è {belt}, e il sole di mezzogiorno sale a {maxElev}° attorno a {solsticeMonth}. Il primo governa il ricambio d'aria, il secondo la rapidità con cui la luce trasforma i gas di scarico in ozono.",
      "Il sole raggiunge {maxElev}° sopra {city} a {solsticeMonth} e {eqElev}° agli equinozi, e quell'angolo è il motore dello smog fotochimico. A disperderlo è il regime in cui {city} si trova a {lat}, ossia {belt}.",
    ],
    outdoor: [
      "Il tempo all'aperto a {city} è limitato dalla luce del giorno prima ancora che dal meteo. A {lat} il giorno più lungo dura {maxDay} ore e il più corto {minDay}: uno scarto di {swing} ore che si ripete ogni anno, qualunque cosa dica la previsione.",
      "La cornice entro cui sta ogni programma qui è fissa: {city} si trova a {lat}, quindi la luce utile va da {minDay} ore nel giorno più corto dell'anno a {maxDay} nel più lungo. Attorno a {solsticeMonth} la finestra è al massimo, e a decidere la giornata è la previsione, non l'orologio.",
      "A {lat} la luce del giorno a {city} oscilla di {swing} ore fra i due estremi dell'anno — {minDay} da una parte, {maxDay} dall'altra. È la parte di un programma all'aperto che nessuno deve prevedere; tutto il resto è il meteo appoggiato sopra.",
    ],
    tomorrow: [
      "Quanto domani salirà fra notte e pomeriggio lo decide l'altezza del sole prima della massa d'aria: a {lat} il sole di mezzogiorno arriva a {maxElev}° attorno a {solsticeMonth} e a {eqElev}° agli equinozi. Una giornata serena nella parte alta di quell'intervallo scalda molto più di una serena nella parte bassa.",
      "A un giorno di distanza la previsione dà il meglio di sé; quel che resta da spiegare è la cornice: {city} si trova a {lat}, la giornata dura fra {minDay} e {maxDay} ore e il sole di mezzogiorno si ferma a {maxElev}°. Questi tre numeri fissano quanto calore una singola giornata può accumulare qui.",
      "Il tetto di domani è geometrico. Sopra {city} il sole non supera i {maxElev}° e la luce dura fra {minDay} e {maxDay} ore a seconda del punto dell'anno — il meteo decide dove la giornata si colloca entro quei limiti, non i limiti stessi.",
    ],
    weekend: [
      "Due giorni affiancati stanno praticamente nello stesso punto dell'anno: a separare sabato da domenica a {city} è quindi il tempo di passaggio, non la stagione. La cornice attorno a entrambi: {lat}, con una durata del giorno fra {minDay} e {maxDay} ore nel corso dell'anno.",
      "Un fine settimana è l'intervallo più breve su cui la stagione resta di fatto costante. A {lat} la luce del giorno a {city} oscilla di {swing} ore fra i due estremi dell'anno, ma su una singola coppia di giorni quella curva si muove appena: la differenza fra i due è meteo e basta.",
      "Entrambi i giorni condividono la stessa impostazione stagionale. {city} si trova a {lat}, dove il giorno dura al massimo {maxDay} ore e al minimo {minDay}; attorno a {solsticeMonth} un fine settimana riceve la finestra di luce più ampia di tutto l'anno.",
    ],
    faq: [
      "Quasi tutto quello che si chiede sul tempo a {city} riconduce a dove si trova. A {lat} la giornata va da {minDay} ore in pieno inverno a {maxDay} in piena estate, ed è dentro quell'escursione che si inserisce ogni risposta qui sotto.",
      "{city} si trova a {lat}, e la circolazione in cui ricade è {belt}. È quel sistema che le risposte qui sotto descrivono: stabilisce con quanta rapidità il tempo transita e, con essa, quanto in anticipo lo si può prevedere.",
      "Le domande qui sotto cambiano di giorno in giorno; la cornice in cui stanno no. Sopra {city} il sole di mezzogiorno arriva al massimo a {maxElev}° e agli equinozi a {eqElev}°, mentre la luce del giorno va da {minDay} a {maxDay} ore.",
    ],
  },
  pt: {
    uv: [
      "{city} situa-se em {lat}. No solstício de {solsticeMonth} o sol do meio-dia sobe até {maxElev}° acima do horizonte e no equinócio fica a {eqElev}°: o que define até onde o índice UV pode subir é o ângulo solar, não a temperatura do ar.",
      "Até onde o UV pode chegar aqui decorre da geometria: em {lat} o sol atinge {maxElev}° no ponto mais alto e {eqElev}° nos equinócios, e o dia mais longo dura {maxDay} horas.",
      "No ponto mais alto o sol fica a {maxElev}° sobre {city}, perto do solstício de {solsticeMonth}, quando há {maxDay} horas de luz: esse ângulo é o teto do índice UV aqui.",
    ],
    solar: [
      "Uma instalação no telhado em {city} conta com {maxDay} horas de luz em pleno verão e {minDay} em pleno inverno, sob um sol de meio-dia que chega a {maxElev}°.",
      "A geometria por trás destes valores de produção: em {lat} o sol culmina a {maxElev}° e a duração do dia oscila entre {maxDay} e {minDay} horas ao longo do ano.",
      "A produção dos painéis em {city} acompanha o ângulo do sol — até {maxElev}° no solstício de {solsticeMonth} e {eqElev}° no equinócio — numa faixa de luz de {minDay} a {maxDay} horas.",
    ],
    wind: [
      "{city} situa-se em {lat}, e o sistema de ventos em que uma turbina aqui trabalha de facto é {belt} — o pano de fundo em que opera, seja o que for que mostre a previsão de um único dia.",
      "Em {lat} a circulação dominante é {belt}; os valores à altura do cubo acima oscilam em torno desse pano de fundo e não de um qualquer.",
      "Sobre {city} o regime de vento que manda é {belt}, aquele em que a latitude a coloca: os deslocamentos sazonais movem o limite, não o carácter.",
    ],
    belts: ["a zona das calmas equatoriais", "a faixa dos ventos alísios", "a faixa dos ventos de oeste das latitudes médias", "a faixa dos ventos de leste polares"],
    farming: [
      "O fotoperíodo é a outra metade de uma época de cultivo: em {lat}, {city} recebe {maxDay} horas de luz no solstício de {solsticeMonth} e {minDay} no extremo oposto do ano.",
      "{city} fica em {lat}, onde a duração do dia vai de {minDay} a {maxDay} horas ao longo do ano — o orçamento de luz com que uma cultura tem de contar, faça o solo o que fizer.",
      "A luz do dia em {city} oscila entre {maxDay} horas em pleno verão e {minDay} em pleno inverno, e essa oscilação decide que culturas de dia longo e de dia curto conseguem sequer florir aqui.",
    ],
    heat: [
      "A época de calor em {city} vai {summerMonths}, quando o sol do meio-dia fica a {maxElev}° de altura — a mesma geometria que alimenta os índices de calor húmido apresentados acima.",
      "Em {lat} a metade quente do ano vai {summerMonths} e o sol culmina a {maxElev}°; o stress térmico é o que esse sol faz a um corpo assim que se lhe junta a humidade.",
      "{city} acumula o seu calor {summerMonths}, com até {maxDay} horas de luz para o fazer — e são as noites que decidem se o corpo chega a recuperar.",
    ],
    fire: [
      "A metade seca e propensa a incêndios do ano em {city} concentra-se {summerMonths}, quando o sol chega a {maxElev}° e até {maxDay} horas de luz trabalham sobre os combustíveis.",
      "Em {lat}, é {summerMonths} que {city} tem os dias mais longos ({maxDay} horas) e o sol mais alto ({maxElev}°) — a janela em que os combustíveis finos perdem humidade mais depressa.",
      "O perigo de incêndio é primeiro um problema de secagem dos combustíveis e só depois um problema de vento: em {city} a estação seca vai {summerMonths}, com o sol a chegar aos {maxElev}°.",
    ],
    rain: [
      "O que decide como a chuva costuma chegar a {city} é {belt}: o radar acima mostra as próximas duas horas e essa circulação, o padrão que está por trás delas.",
      "Em {lat} a circulação dominante é {belt}; os aguaceiros e as frentes organizam-se aqui segundo esse sistema, faça o que fizer uma célula isolada no radar.",
      "É {belt} que fixa o regime de chuva sobre {city}. As mudanças sazonais deslocam o limite dessa circulação, mas não a maneira como a precipitação se forma aqui.",
    ],
    mountain: [
      "{city} fica em {lat}, onde um dia de verão dá {maxDay} horas de luz para quem começa cedo e um dia de inverno {minDay} — a condicionante de planeamento que vem antes de qualquer nível de congelação.",
      "Em {lat} o sol do meio-dia chega a {maxElev}°, o que aquece uma encosta voltada para o sol muito mais do que a temperatura do ar deixa supor; a luz do dia vai de {minDay} a {maxDay} horas ao longo do ano.",
      "É a altitude que faz o arrefecimento — cerca de 6,5 °C por cada 1000 m —, mas é a duração do dia que manda no planeamento: {maxDay} horas em pleno verão sobre {city} e {minDay} em pleno inverno.",
    ],
    soaring: [
      "Uma térmica é um motor movido a sol: em {lat}, o sol do meio-dia sobre {city} chega a {maxElev}° no solstício de {solsticeMonth} e o dia dura {maxDay} horas — o teto do aquecimento que um dia de voo à vela pode receber.",
      "{city} fica em {lat}. Aquilo que um dia de térmicas pode dar aqui está limitado pela altura a que o sol chega — {maxElev}° no melhor dos casos, {eqElev}° no equinócio — e pelas {maxDay} horas de luz de que dispõe.",
      "Em {lat} a época de voo à vela segue o sol: {maxDay} horas de luz em pleno verão face a {minDay} em pleno inverno, com o sol do meio-dia a subir, no máximo, até {maxElev}°.",
    ],
    confidence: [
      "A circulação em que {city} se insere é {belt}, e a faixa que calha a um lugar é uma das razões pelas quais uma previsão se mantém fiável durante mais dias numas partes do mundo do que noutras.",
      "Em {lat} a circulação dominante é {belt}; a dispersão mostrada acima é a leitura que os modelos fazem desse sistema a alguns dias de distância.",
      "Até onde uma previsão se aguenta depende, antes de mais, daquilo que produz o tempo. Sobre {city}, isso é {belt}.",
    ],
    besttime: [
      "{city} situa-se em {lat}, onde a diferença entre o dia mais longo e o mais curto é de {swing} horas — a medida mais simples da nitidez com que o ano se divide aqui em estações.",
      "Sobre {city}, em {lat}, o sol do meio-dia atinge {maxElev}° no solstício de {solsticeMonth} e {eqElev}° no equinócio; é dentro dessa amplitude que se inscrevem os valores mês a mês apresentados abaixo.",
      "O ano em {city} vai de {maxDay} horas de luz a {minDay} — uma oscilação de {swing} horas, e quanto maior for essa diferença, mais peso tem a escolha do mês.",
    ],
    flood: [
      "O sistema em que {city} se insere é {belt}. O que um rio daqui transporta é definido primeiro por esse sistema — pelo regime de chuva que o alimenta — e só depois pelo tempo dos últimos dias.",
      "Em {lat} a circulação dominante é {belt}; os valores de caudal acima são a leitura que esta semana se faz de um rio alimentado por esse padrão.",
      "O nível da água em {city} é uma resposta lenta a uma pergunta rápida: {belt}, o sistema de que esta latitude faz parte, decide como a água chega ao longo de um ano.",
    ],
    longrange: [
      "Em {lat} a luz do dia varia em {swing} horas ao longo do ano, e numa janela de 35 dias essa deriva sazonal faz parte daquilo que qualquer sinal de longo prazo está a medir.",
      "{city} situa-se em {lat}. Aí, uma previsão a 35 dias assenta sobre o andamento das estações — {maxDay} horas de luz em pleno verão, {minDay} em pleno inverno — que os modelos conhecem com exatidão.",
      "Quanto mais longe chega uma previsão, mais nela pesa a estação do ano e menos o tempo que faz: em {city} a luz do dia vai de {minDay} a {maxDay} horas, e essa curva é a parte que ninguém tem de prever.",
    ],
    ski: [
      "{city} situa-se em {lat}: em pleno inverno o dia dá ali {minDay} horas de luz, face às {maxDay} de pleno verão — é esse o quadro em que se inscrevem o horário dos teleféricos e qualquer descida longa.",
      "Em {lat}, o sol do meio-dia sobre {city} chega a {eqElev}° no equinócio, e o dia mais curto dura {minDay} horas — daí que as encostas sombrias guardem a neve muito depois de as viradas ao sol terem amolecido.",
      "A neve é o destaque, a luz do dia é a condicionante: {minDay} horas de luz em pleno inverno, em {lat}, e {maxDay} no auge do verão.",
    ],
    beach: [
      "{city} situa-se em {lat}, onde o sol do meio-dia sobe até {maxElev}° no solstício de {solsticeMonth} — o ângulo por trás tanto do risco de queimadura solar como do calor sazonal da água.",
      "Em {lat} um dia de praia conta com {maxDay} horas de luz em pleno verão e {minDay} em pleno inverno, com o sol a chegar aos {maxElev}°.",
      "O sol sobre {city} culmina a {maxElev}° e fica a {eqElev}° no equinócio; o calor que a água chega a ter segue esse mesmo ângulo, com um mês ou dois de atraso.",
    ],
    surf: [
      "{city} situa-se em {lat}, e o sistema de ventos que faz a ondulação que chega a esta costa é {belt} — faça o que fizer o vento local de hoje.",
      "Em {lat} a circulação dominante é {belt}; a ondulação de fundo daqui é gerada por esse sistema muito ao largo e só chega dias depois.",
      "O que fixa a janela de ondulação em {city} é {belt}, a circulação que esta latitude impõe: o vento local decide se as ondas chegam limpas, não se chegam.",
    ],
    air: [
      "A qualidade do ar é tanto uma questão de ventilação como de emissões. Em {lat}, a circulação que varre {city} é {belt} — é ela que decide com que rapidez volta a ser levado o que uma cidade lança para o ar.",
      "Por trás de cada leitura estão dois dados fixos: a circulação dominante sobre {city} é {belt} e o sol do meio-dia sobe até {maxElev}° por volta de {solsticeMonth}. A primeira governa a renovação do ar; o segundo, a rapidez com que a luz transforma os gases de escape em ozono.",
      "O sol atinge {maxElev}° sobre {city} em {solsticeMonth} e {eqElev}° nos equinócios, e esse ângulo é o motor do nevoeiro fotoquímico. O que o dispersa é o regime em que {city} se encontra em {lat}, ou seja, {belt}.",
    ],
    outdoor: [
      "O tempo ao ar livre em {city} é limitado pela luz do dia antes de o ser pelo tempo. Em {lat}, o dia mais longo dura {maxDay} horas e o mais curto {minDay} — uma diferença de {swing} horas que se repete todos os anos, diga o que disser a previsão.",
      "O quadro em que assenta aqui qualquer plano é fixo: {city} fica em {lat}, pelo que a luz aproveitável vai de {minDay} horas no dia mais curto do ano a {maxDay} no mais longo. Por volta de {solsticeMonth} a janela é a mais ampla, e então decide a previsão, não o relógio.",
      "Em {lat}, a luz do dia em {city} oscila {swing} horas entre os dois extremos do ano — {minDay} num, {maxDay} no outro. É a parte de um plano ao ar livre que ninguém tem de prever; o resto é o tempo colocado por cima.",
    ],
    tomorrow: [
      "Até onde amanhã sobe entre a noite e a tarde decide-o a altura do sol antes da massa de ar: em {lat}, o sol do meio-dia atinge {maxElev}° por volta de {solsticeMonth} e {eqElev}° nos equinócios. Um dia limpo no topo desse intervalo aquece muito mais do que um dia limpo na base.",
      "A um dia de distância a previsão está no seu melhor; o que resta explicar é o enquadramento: {city} fica em {lat}, o dia dura entre {minDay} e {maxDay} horas e o sol do meio-dia fica-se por {maxElev}°. Estes três números fixam quanto calor um único dia consegue acumular aqui.",
      "O tecto de amanhã é geométrico. Sobre {city} o sol não passa dos {maxElev}° e a luz dura entre {minDay} e {maxDay} horas conforme a altura do ano — o tempo decide onde o dia cai dentro desses limites, não os limites.",
    ],
    weekend: [
      "Dois dias seguidos ocupam praticamente o mesmo ponto do ano, pelo que o que separa sábado de domingo em {city} é o tempo que passa e não a estação. O enquadramento de ambos: {lat}, com o dia a durar entre {minDay} e {maxDay} horas ao longo do ano.",
      "Um fim de semana é o intervalo mais curto em que a estação se mantém praticamente constante. Em {lat}, a luz do dia em {city} oscila {swing} horas entre os dois extremos do ano, mas num único par de dias essa curva quase não se move — a diferença entre os dois é tempo, mais nada.",
      "Os dois dias partilham o mesmo ajuste sazonal. {city} fica em {lat}, onde o dia dura no máximo {maxDay} horas e no mínimo {minDay}; por volta de {solsticeMonth} um fim de semana recebe a janela de luz mais ampla de todo o ano.",
    ],
    faq: [
      "Quase tudo o que se pergunta sobre o tempo em {city} acaba por depender do sítio onde a cidade fica. Em {lat}, o dia vai de {minDay} horas em pleno inverno a {maxDay} em pleno verão, e é essa oscilação que enquadra cada uma das respostas abaixo.",
      "{city} situa-se em {lat}, e a circulação dominante nessa latitude é {belt}. É esse sistema que as respostas abaixo descrevem: é ele que fixa a que velocidade o tempo atravessa a região e, com isso, com quanta antecedência se pode prever seja o que for.",
      "As perguntas abaixo mudam de dia para dia; o quadro em que se inscrevem, não. Sobre {city}, o sol do meio-dia chega no máximo a {maxElev}° e fica a {eqElev}° nos equinócios, com a luz do dia a variar entre {minDay} e {maxDay} horas.",
    ],
  },
  nl: {
    uv: [
      "{city} ligt op {lat}. Bij de zonnewende in {solsticeMonth} klimt de middagzon tot {maxElev}° boven de horizon en bij de equinox staat ze {eqElev}° hoog – het is de zonnestand, niet de luchttemperatuur, die bepaalt hoe hoog de UV-index kan komen.",
      "Hoe hoog de UV hier kan komen volgt uit de geometrie: op {lat} bereikt de zon {maxElev}° op haar hoogst en {eqElev}° bij de equinoxen, en de langste dag duurt {maxDay} uur.",
      "Op haar hoogst staat de zon {maxElev}° boven {city}, rond de zonnewende in {solsticeMonth}, wanneer het {maxDay} uur licht is – die hoek is het plafond van de UV-index hier.",
    ],
    solar: [
      "Een dakinstallatie in {city} werkt met {maxDay} uur daglicht midden in de zomer en {minDay} uur midden in de winter, onder een middagzon die tot {maxElev}° komt.",
      "De geometrie achter deze opbrengstcijfers: op {lat} culmineert de zon op {maxElev}° en schommelt de daglengte in de loop van het jaar tussen {maxDay} en {minDay} uur.",
      "De opbrengst in {city} volgt de zonnestand – tot {maxElev}° bij de zonnewende in {solsticeMonth} en {eqElev}° bij de equinox – over een daglichtbereik van {minDay} tot {maxDay} uur.",
    ],
    wind: [
      "{city} ligt op {lat}, en het windsysteem waarin een turbine hier daadwerkelijk draait is {belt} – de achtergrond waartegen ze werkt, wat de verwachting van één enkele dag ook laat zien.",
      "Op {lat} is de heersende circulatie {belt}; de waarden op ashoogte hierboven schommelen rond precies die achtergrond en niet rond een willekeurige.",
      "Boven {city} is het bepalende windregime {belt}, waar de breedtegraad de plaats in zet: seizoensverschuivingen bewegen de grens, niet het karakter.",
    ],
    belts: ["de equatoriale windstiltegordel", "de passaatwindgordel", "de westenwindgordel van de gematigde breedten", "de polaire oostenwindgordel"],
    farming: [
      "De daglengte is de andere helft van een groeiseizoen: op {lat} krijgt {city} {maxDay} uur daglicht bij de zonnewende in {solsticeMonth} en {minDay} uur aan het andere eind van het jaar.",
      "{city} ligt op {lat}, waar de daglengte in de loop van het jaar van {minDay} tot {maxDay} uur loopt – het lichtbudget waarmee een gewas het moet doen, wat de bodem ook doet.",
      "Het daglicht in {city} schommelt tussen {maxDay} uur midden in de zomer en {minDay} uur midden in de winter, en die schommeling bepaalt welke lange- en kortedaggewassen hier überhaupt bloeien.",
    ],
    heat: [
      "Het hitteseizoen in {city} beslaat de maanden {summerMonths}, wanneer de middagzon {maxElev}° hoog staat – dezelfde geometrie die de indexen voor vochtige hitte hierboven opdrijft.",
      "Op {lat} valt de warme helft van het jaar in de maanden {summerMonths} en culmineert de zon op {maxElev}°; hittestress is wat die zon met een lichaam doet zodra er vocht bij komt.",
      "In {city} bouwt de warmte zich op in de maanden {summerMonths}, met tot wel {maxDay} uur daglicht om dat te doen – en het zijn de nachten die bepalen of het lichaam zich kan herstellen.",
    ],
    fire: [
      "De droge, brandgevoelige helft van het jaar in {city} valt in de maanden {summerMonths}, wanneer de zon {maxElev}° bereikt en tot wel {maxDay} uur daglicht op de brandstof inwerkt.",
      "Op {lat} heeft {city} in de maanden {summerMonths} de langste dagen ({maxDay} uur) en de hoogste zonnestand ({maxElev}°) – het venster waarin fijne brandstoffen het snelst vocht verliezen.",
      "Brandgevaarlijk weer is eerst een kwestie van uitdrogende brandstof en pas daarna van wind: in {city} beslaat het droogseizoen de maanden {summerMonths}, met de zon tot {maxElev}° boven de horizon.",
    ],
    rain: [
      "Het windsysteem boven {city} is {belt}, en dat bepaalt hoe de regen hier gewoonlijk binnenkomt – de radar hierboven laat de komende twee uur zien, de gordel het patroon daarachter.",
      "Op {lat} is de heersende circulatie {belt}; buien en fronten worden hier door dat systeem geordend, wat een enkele cel op de radar ook doet.",
      "Wat het regenregime boven {city} bepaalt, is {belt}. Seizoensverschuivingen verplaatsen de grens ervan, maar niet de manier waarop hier neerslag ontstaat.",
    ],
    mountain: [
      "{city} ligt op {lat}, waar een zomerdag {maxDay} uur licht geeft voor een vroege start en een winterdag {minDay} uur – de planningsbeperking die nog boven elke nulgradengrens uitkomt.",
      "Op {lat} bereikt de middagzon {maxElev}°, wat een naar de zon gekeerde helling veel sterker opwarmt dan de luchttemperatuur doet vermoeden; het daglicht loopt over het jaar van {minDay} tot {maxDay} uur.",
      "De hoogte zorgt voor de afkoeling – ruwweg 6,5 °C per 1.000 m – maar de daglengte voor de planning: {maxDay} uur boven {city} midden in de zomer, {minDay} midden in de winter.",
    ],
    soaring: [
      "Thermiek draait op de zon: op {lat} klimt de middagzon boven {city} bij de zonnewende in {solsticeMonth} tot {maxElev}°, en de dag duurt {maxDay} uur – meer warmte dan dat kan een thermiekdag hier niet krijgen.",
      "{city} ligt op {lat}. Wat een thermiekdag hier kan bereiken, wordt begrensd door de zonnestand – hoogstens {maxElev}°, {eqElev}° bij de equinox – en door de {maxDay} uur daglicht die zo'n dag daarvoor heeft.",
      "Op {lat} volgt het thermiekseizoen de zon: {maxDay} uur daglicht midden in de zomer tegenover {minDay} uur midden in de winter, en op haar hoogst bereikt de middagzon {maxElev}°.",
    ],
    confidence: [
      "Het bepalende windsysteem boven {city} is {belt}, en in welke gordel een plaats ligt, is een van de redenen dat een verwachting in het ene deel van de wereld verder vooruit betrouwbaar blijft dan in het andere.",
      "Op {lat} is de heersende circulatie {belt}; de spreiding hierboven is wat de modellen een paar dagen vooruit van dat systeem maken.",
      "Hoe ver vooruit een verwachting standhoudt, hangt af van het systeem dat het weer hier in de eerste plaats maakt. Boven {city} is dat {belt}.",
    ],
    besttime: [
      "{city} ligt op {lat}, waar er {swing} uur verschil zit tussen de langste en de kortste dag – de eenvoudigste maat voor hoe scherp het jaar hier in seizoenen uiteenvalt.",
      "Op {lat} klimt de middagzon boven {city} bij de zonnewende in {solsticeMonth} tot {maxElev}° en staat ze bij de equinox {eqElev}° hoog; dat bereik is het kader waarin de maandcijfers hieronder staan.",
      "Het jaar in {city} loopt van {maxDay} uur daglicht tot {minDay} uur – een schommeling van {swing} uur, en hoe groter dat verschil, hoe meer de keuze van de maand uitmaakt.",
    ],
    flood: [
      "Boven {city} ligt {belt}. Wat een rivier hier meevoert, wordt eerst bepaald door dat systeem – door het neerslagregime dat de rivier voedt – en pas daarna door het weer van de afgelopen dagen.",
      "Op {lat} is de heersende circulatie {belt}; de afvoercijfers hierboven laten zien hoe een rivier die door dat patroon gevoed wordt er deze week voor staat.",
      "De waterstanden bij {city} zijn een traag antwoord op een snelle vraag: {belt}, die de breedtegraad hier voorschrijft, bepaalt hoe het water in de loop van een jaar binnenkomt.",
    ],
    longrange: [
      "Op {lat} schommelt de daglengte over het jaar met {swing} uur, en in een venster van 35 dagen meet elk langetermijnsignaal die seizoensdrift altijd mee.",
      "{city} ligt op {lat}. Een verwachting over 35 dagen rust daar op een seizoensgang – {maxDay} uur daglicht midden in de zomer, {minDay} uur midden in de winter – die de modellen precies kennen.",
      "Hoe verder een verwachting vooruitkijkt, hoe meer ervan seizoen is in plaats van weer: in {city} loopt de daglengte van {minDay} tot {maxDay} uur, en die curve is het deel dat niemand hoeft te voorspellen.",
    ],
    ski: [
      "{city} ligt op {lat}: midden in de winter is het er {minDay} uur licht, tegenover {maxDay} uur midden in de zomer – het kader waarbinnen lifttijden en elke lange afdaling moeten passen.",
      "Op {lat} komt de middagzon boven {city} bij de equinox tot {eqElev}°, en de kortste dag duurt {minDay} uur – daarom houden hellingen in de schaduw hun sneeuw nog vast als de naar de zon gekeerde allang zacht zijn geworden.",
      "Sneeuw is het nieuws, daglicht is de beperking: {minDay} uur licht midden in de winter op {lat}, {maxDay} uur op het hoogtepunt van de zomer.",
    ],
    beach: [
      "{city} ligt op {lat}, waar de middagzon bij de zonnewende in {solsticeMonth} tot {maxElev}° klimt – dezelfde hoek zit achter het verbrandingsrisico en achter de seizoenswarmte van het water.",
      "Op {lat} draait een stranddag op {maxDay} uur daglicht midden in de zomer en {minDay} uur midden in de winter, met een zon die tot {maxElev}° komt.",
      "De zon boven {city} culmineert op {maxElev}° en staat bij de equinox {eqElev}° hoog; hoe warm het water wordt, volgt diezelfde hoek, met een maand of twee vertraging.",
    ],
    surf: [
      "{city} ligt op {lat}, en het windsysteem dat de deining naar deze kust maakt is {belt} – wat de lokale wind vandaag ook doet.",
      "Op {lat} is de heersende circulatie {belt}; de lange deining ontstaat hier ver uit de kust in precies dat systeem en komt pas dagen later aan.",
      "Het deiningsvenster van {city} volgt uit zijn breedtegraad: {belt} levert de deining hier, en de lokale wind bepaalt alleen hoe schoon ze aankomt – niet óf ze aankomt.",
    ],
    air: [
      "Luchtkwaliteit is net zozeer een kwestie van ventilatie als van uitstoot. Op {lat} is de circulatie die {city} doorspoelt {belt} – zij bepaalt hoe snel weer wordt afgevoerd wat een stad de lucht in brengt.",
      "Achter elke meting staan twee vaste gegevens: de heersende circulatie boven {city} is {belt}, en de middagzon klimt rond {solsticeMonth} tot {maxElev}°. De eerste regelt de ventilatie, de tweede hoe snel zonlicht uitlaatgassen in ozon omzet.",
      "De zon bereikt boven {city} in {solsticeMonth} {maxElev}° en op de equinoxen {eqElev}°, en die hoek is de motor van fotochemische smog. Wat hem verspreidt is het regime waarin {city} op {lat} ligt, namelijk {belt}.",
    ],
    outdoor: [
      "Tijd buiten wordt in {city} begrensd door daglicht voordat het weer er iets over te zeggen heeft. Op {lat} duurt de langste dag {maxDay} uur en de kortste {minDay} – een verschil van {swing} uur dat zich elk jaar herhaalt, wat de verwachting ook doet.",
      "Het kader waarin elk plan hier past ligt vast: {city} ligt op {lat}, dus bruikbaar licht loopt van {minDay} uur op de kortste dag van het jaar tot {maxDay} op de langste. Rond {solsticeMonth} is het venster het breedst, en dan beslist de verwachting over de dag en niet de klok.",
      "Op {lat} schommelt het daglicht in {city} met {swing} uur tussen de twee uiteinden van het jaar – {minDay} aan de ene kant, {maxDay} aan de andere. Dat is het deel van een buitenplan dat niemand hoeft te voorspellen; de rest is het weer daaroverheen.",
    ],
    tomorrow: [
      "Hoe ver morgen tussen nacht en middag klimt, bepaalt de zonnestand eerder dan de luchtmassa: op {lat} bereikt de middagzon rond {solsticeMonth} {maxElev}° en op de equinoxen {eqElev}°. Een heldere dag boven in dat bereik warmt veel harder op dan een heldere dag onderin.",
      "Eén dag vooruit is de horizon die een verwachting het best aankan; wat te verklaren blijft is het kader: {city} ligt op {lat}, de dag duurt tussen {minDay} en {maxDay} uur, en de middagzon komt hoogstens tot {maxElev}°. Die drie leggen vast hoeveel opwarming één dag hier kan oppikken.",
      "Het plafond voor morgen is meetkundig. Boven {city} staat de zon hoogstens {maxElev}° hoog en duurt het daglicht tussen {minDay} en {maxDay} uur, afhankelijk van waar in het jaar morgen valt – het weer bepaalt waar binnen die grenzen de dag landt, niet de grenzen zelf.",
    ],
    weekend: [
      "Twee dagen naast elkaar liggen vrijwel op hetzelfde punt in het jaar, dus wat zaterdag van zondag scheidt is in {city} het passerende weer en niet het seizoen. Het kader om beide: {lat}, met daglicht tussen {minDay} en {maxDay} uur door het jaar heen.",
      "Een weekend is de kortste spanne waarover het seizoen praktisch constant blijft. Op {lat} schommelt het daglicht in {city} {swing} uur tussen de twee uiteinden van het jaar, maar over één dagenpaar beweegt die curve nauwelijks – het verschil tussen beide is puur weer.",
      "Beide dagen delen dezelfde seizoensinstelling. {city} ligt op {lat}, waar de dag op zijn langst {maxDay} uur duurt en op zijn kortst {minDay}; rond {solsticeMonth} krijgt een weekend het breedste lichtvenster van het hele jaar.",
    ],
    faq: [
      "Bijna alles wat mensen over het weer in {city} vragen, komt neer op de ligging van de plaats. Op {lat} loopt de dag van {minDay} uur midden in de winter tot {maxDay} uur midden in de zomer, en die schommeling is het kader waarin elk antwoord hieronder past.",
      "{city} ligt op {lat}, in {belt}. Die circulatie zit achter de antwoorden hieronder: ze bepaalt hoe snel het weer hier doortrekt, en daarmee hoe ver vooruit er iets van te voorspellen valt.",
      "De vragen hieronder veranderen met de dag; het kader eromheen niet. Boven {city} klimt de middagzon op haar hoogst tot {maxElev}° en bij de equinoxen tot {eqElev}°, terwijl het daglicht tussen {minDay} en {maxDay} uur loopt.",
    ],
  },
  sv: {
    uv: [
      "{city} ligger på {lat}. Vid solståndet i {solsticeMonth} klättrar middagssolen till {maxElev}° över horisonten och vid dagjämningen står den {eqElev}° högt – det är solens vinkel, inte lufttemperaturen, som avgör hur högt UV-index kan gå.",
      "Hur högt UV kan nå här följer av geometrin: på {lat} når solen {maxElev}° som högst och {eqElev}° vid dagjämningarna, och den längsta dagen varar {maxDay} timmar.",
      "Som högst står solen {maxElev}° över {city}, kring solståndet i {solsticeMonth}, när dagsljuset räcker {maxDay} timmar – den vinkeln är taket för UV-index här.",
    ],
    solar: [
      "En takanläggning i {city} arbetar med {maxDay} timmar dagsljus vid midsommar och {minDay} vid midvinter, under en middagssol som når {maxElev}°.",
      "Geometrin bakom dessa avkastningssiffror: på {lat} kulminerar solen vid {maxElev}° och dagslängden pendlar mellan {maxDay} och {minDay} timmar över året.",
      "Panelernas utbyte i {city} följer solens vinkel – upp till {maxElev}° vid solståndet i {solsticeMonth}, {eqElev}° vid dagjämningen – över ett dagsljusspann på {minDay} till {maxDay} timmar.",
    ],
    wind: [
      "{city} ligger på {lat}, och vindsystemet som ett verk här faktiskt arbetar i är {belt} – bakgrunden det går mot, vad en enskild dags prognos än visar.",
      "På {lat} är den rådande cirkulationen {belt}; värdena på navhöjd ovan pendlar kring just den bakgrunden och inte kring en godtycklig.",
      "Över {city} är det styrande vindregimen {belt}, den som breddgraden placerar platsen i – säsongsförskjutningar flyttar gränsen, inte karaktären.",
    ],
    belts: ["det ekvatoriala lugnbältet", "passadvindbältet", "västvindbältet på mellanbreddgraderna", "det polara ostvindbältet"],
    farming: [
      "Dagslängden är den andra halvan av en växtsäsong: på {lat} får {city} {maxDay} timmar dagsljus vid solståndet i {solsticeMonth} och {minDay} i andra änden av året.",
      "{city} ligger på {lat}, där dagslängden går från {minDay} till {maxDay} timmar över året – den ljusbudget en gröda har att arbeta med, vad jorden än gör.",
      "Dagsljuset i {city} pendlar mellan {maxDay} timmar vid midsommar och {minDay} vid midvinter, och den pendlingen avgör vilka lång- och kortdagsgrödor som över huvud taget blommar här.",
    ],
    heat: [
      "Värmesäsongen i {city} omfattar månaderna {summerMonths}, när middagssolen står {maxElev}° högt – samma geometri som driver upp indexen för fuktig värme ovan.",
      "På {lat} infaller den varma halvan av året i månaderna {summerMonths} och solen kulminerar vid {maxElev}°; värmestress är vad den solen gör med en kropp när fukten läggs till.",
      "Värmen byggs upp i {city} under månaderna {summerMonths}, med upp till {maxDay} timmar dagsljus att göra det på – och det är nätterna som avgör om kroppen hinner återhämta sig.",
    ],
    fire: [
      "Den torra, brandbenägna halvan av året i {city} infaller under månaderna {summerMonths}, när solen når {maxElev}° och upp till {maxDay} timmar dagsljus bearbetar bränslet.",
      "På {lat} får {city} sina längsta dagar ({maxDay} timmar) och sitt högsta solstånd ({maxElev}°) i månaderna {summerMonths} – fönstret då fint bränsle torkar ut snabbast.",
      "Brandväder är ett uttorkningsproblem innan det är ett vindproblem: i {city} omfattar torkperioden månaderna {summerMonths}, med solen så högt som {maxElev}°.",
    ],
    rain: [
      "Vindsystemet över {city} är {belt}, och det är det som avgör hur regnet vanligtvis kommer hit – radarn ovan visar de närmaste två timmarna, bältet mönstret bakom dem.",
      "På {lat} är den rådande cirkulationen {belt}; skurar och fronter organiseras här av det systemet, vad en enskild cell på radarn än gör.",
      "Det som styr regnet över {city} är {belt}. Säsongsförskjutningar flyttar dess gräns, men inte hur nederbörden bildas här.",
    ],
    mountain: [
      "{city} ligger på {lat}, där en sommardag ger {maxDay} timmar ljus för en tidig start och en vinterdag {minDay} timmar – den planeringsram som står över varje nollgradersnivå.",
      "På {lat} når middagssolen {maxElev}°, vilket värmer en solvänd sluttning långt mer än lufttemperaturen antyder; dagsljuset löper mellan {minDay} och {maxDay} timmar över året.",
      "Höjden sköter avkylningen – grovt räknat 6,5 °C per 1 000 m – men dagslängden sköter planeringen: {maxDay} timmar över {city} vid midsommar, {minDay} vid midvinter.",
    ],
    soaring: [
      "Termik drivs av solen: på {lat} klättrar middagssolen över {city} till {maxElev}° vid solståndet i {solsticeMonth}, och dagen räcker {maxDay} timmar – mer värme än så kan en termikdag här inte få.",
      "{city} ligger på {lat}. Vad en termikdag kan nå här begränsas av hur högt solen kommer – {maxElev}° som mest, {eqElev}° vid dagjämningen – och av de {maxDay} timmar dagsljus en sådan dag har på sig.",
      "På {lat} följer termiksäsongen solen: {maxDay} timmar dagsljus vid midsommar mot {minDay} vid midvinter, och middagssolen når {maxElev}° som högst.",
    ],
    confidence: [
      "Vindsystemet över {city} är {belt}, och vilket bälte en plats ligger i är en av anledningarna till att en prognos håller längre fram i vissa delar av världen än i andra.",
      "På {lat} är den rådande cirkulationen {belt}; spridningen ovan är vad modellerna gör av det systemet några dagar fram.",
      "Hur långt fram en prognos håller beror på vad som skapar vädret från början. Över {city} är det {belt}.",
    ],
    besttime: [
      "{city} ligger på {lat}, där det skiljer {swing} timmar mellan årets längsta och kortaste dag – det enklaste måttet på hur skarpt året här delar sig i årstider.",
      "På {lat} når middagssolen över {city} {maxElev}° vid solståndet i {solsticeMonth} och {eqElev}° vid dagjämningen; det spannet är ramen som månadssiffrorna nedan står i.",
      "Året i {city} löper mellan {maxDay} timmar dagsljus och {minDay} – en pendling på {swing} timmar, och ju större den skillnaden är, desto mer betyder valet av månad.",
    ],
    flood: [
      "Över {city} ligger {belt}. Vad en flod för med sig här bestäms i första hand av det systemet – av nederbördsregimen som matar den – och först därefter av vädret de senaste dygnen.",
      "På {lat} är den rådande cirkulationen {belt}; vattenföringssiffrorna ovan är den här veckans avläsning av en flod som det mönstret matar.",
      "Vattenstånden vid {city} är ett långsamt svar på en snabb fråga: {belt}, som breddgraden här bestämmer, avgör hur vattnet kommer under årets lopp.",
    ],
    longrange: [
      "På {lat} pendlar dagslängden med {swing} timmar över året, och i ett fönster på 35 dagar är den säsongsdriften en del av det som varje långtidssignal mäter.",
      "{city} ligger på {lat}. En prognos på 35 dagar vilar där på en säsongsgång – {maxDay} timmar dagsljus vid midsommar, {minDay} vid midvinter – som modellerna känner exakt.",
      "Ju längre fram en prognos sträcker sig, desto mer av den är säsong snarare än väder: i {city} löper dagsljuset mellan {minDay} och {maxDay} timmar, och den kurvan är den del ingen behöver förutsäga.",
    ],
    ski: [
      "{city} ligger på {lat}: vid midvinter ger dagen {minDay} timmar dagsljus, mot {maxDay} timmar vid midsommar – ramen kring lifttiderna och varje längre nedfart.",
      "På {lat} når middagssolen {eqElev}° vid dagjämningen över {city}, och den kortaste dagen varar {minDay} timmar – därför håller sluttningar i skugga sin snö långt efter att de solvända har blivit mjuka.",
      "Snön är rubriken, dagsljuset är begränsningen: {minDay} timmar ljus vid midvinter på {lat}, {maxDay} timmar när sommaren står som högst.",
    ],
    beach: [
      "{city} ligger på {lat}, där middagssolen klättrar till {maxElev}° vid solståndet i {solsticeMonth} – samma vinkel ligger bakom både brännrisken och vattnets värme över säsongen.",
      "På {lat} går en stranddag på {maxDay} timmar dagsljus vid midsommar och {minDay} timmar vid midvinter, med solen så högt som {maxElev}°.",
      "Solen över {city} kulminerar vid {maxElev}° och står {eqElev}° högt vid dagjämningen; hur varmt vattnet blir följer samma vinkel, en månad eller två efter den.",
    ],
    surf: [
      "{city} ligger på {lat}, och vindsystemet som bygger dyningen mot den här kusten är {belt} – vad den lokala vinden än gör i dag.",
      "På {lat} är den rådande cirkulationen {belt}; dyningen här skapas långt ute till havs av just det systemet och når kusten först dagar senare.",
      "Vilket dyningsfönster {city} får bestäms av dess breddgrad: {belt} skapar dyningen här, och den lokala vinden avgör bara hur ren surfen kommer in – inte om den kommer in.",
    ],
    air: [
      "Luftkvalitet handlar lika mycket om ventilation som om utsläpp. På {lat} är cirkulationen som sköljer igenom {city} {belt} – den avgör hur snabbt det en stad släpper ut i luften förs bort igen.",
      "Bakom varje mätvärde ligger två fasta storheter: den rådande cirkulationen över {city} är {belt}, och middagssolen klättrar här till {maxElev}° kring {solsticeMonth}. Den första styr luftväxlingen, den andra hur snabbt solljuset gör avgaser till ozon.",
      "Solen når {maxElev}° över {city} i {solsticeMonth} och {eqElev}° vid dagjämningarna, och den vinkeln är motorn i fotokemisk smog. Det som sprider den är den regim {city} ligger i på {lat}, alltså {belt}.",
    ],
    outdoor: [
      "Tid utomhus i {city} begränsas av dagsljuset innan den begränsas av vädret. På {lat} varar den längsta dagen {maxDay} timmar och den kortaste {minDay} – en skillnad på {swing} timmar som återkommer varje år, vad prognosen än säger.",
      "Ramen som varje plan här ryms i ligger fast: {city} ligger på {lat}, så användbart ljus sträcker sig från {minDay} timmar på årets kortaste dag till {maxDay} på den längsta. Kring {solsticeMonth} är fönstret som bredast, och då är det prognosen och inte klockan som avgör dagen.",
      "På {lat} pendlar dagsljuset i {city} {swing} timmar mellan årets två ändar – {minDay} i den ena, {maxDay} i den andra. Det är den del av en utomhusplan som ingen behöver förutsäga; allt annat är vädret ovanpå.",
    ],
    tomorrow: [
      "Hur högt imorgon klättrar mellan natt och eftermiddag avgörs av solhöjden före luftmassan: på {lat} når middagssolen {maxElev}° kring {solsticeMonth} och {eqElev}° vid dagjämningarna. En klar dag i den övre delen av det intervallet värms upp betydligt mer än en klar dag i den nedre.",
      "En dag fram är den horisont en prognos hanterar bäst; kvar att förklara är ramen: {city} ligger på {lat}, dagen varar mellan {minDay} och {maxDay} timmar och middagssolen stannar vid {maxElev}°. De tre storheterna avgör hur mycket värme en enda dag kan plocka upp här.",
      "Taket för imorgon är geometriskt. Över {city} står solen som högst {maxElev}° och ljuset varar mellan {minDay} och {maxDay} timmar beroende på var på året morgondagen faller – vädret avgör var inom de gränserna dagen hamnar, inte gränserna själva.",
    ],
    weekend: [
      "Två dagar bredvid varandra ligger i praktiken på samma punkt i året, så det som skiljer lördag från söndag i {city} är vädret som passerar, inte årstiden. Ramen kring båda: {lat}, med dagsljus mellan {minDay} och {maxDay} timmar under året.",
      "En helg är det kortaste spann över vilket årstiden i praktiken är konstant. På {lat} pendlar dagsljuset i {city} {swing} timmar mellan årets två ändar, men över ett enda dygnspar rör sig den kurvan knappt – skillnaden mellan de två är rent väder.",
      "Båda dagarna delar samma årstidsinställning. {city} ligger på {lat}, där dagen som längst är {maxDay} timmar och som kortast {minDay}; kring {solsticeMonth} får en helg det bredaste ljusfönstret på hela året.",
    ],
    faq: [
      "De flesta frågor om vädret i {city} går tillbaka på var platsen ligger. På {lat} löper dagen från {minDay} timmar vid midvinter till {maxDay} vid midsommar, och den pendlingen är ramen som varje svar nedan står i.",
      "{city} ligger på {lat} och därmed i {belt}. Det är den cirkulationen svaren nedan beskriver: den avgör hur snabbt vädret passerar, och därmed hur långt fram något av det går att förutsäga.",
      "Frågorna nedan ändras med dagen; ramen kring dem gör det inte. Över {city} når middagssolen {maxElev}° som högst och {eqElev}° vid dagjämningarna, med dagsljus mellan {minDay} och {maxDay} timmar över året.",
    ],
  },
  da: {
    uv: [
      "{city} ligger på {lat}. Ved solhvervet i {solsticeMonth} stiger middagssolen til {maxElev}° over horisonten, og ved jævndøgn står den {eqElev}° højt – det er solens vinkel, ikke lufttemperaturen, der afgør, hvor højt UV-indekset kan nå.",
      "Hvor højt UV kan nå her følger af geometrien: på {lat} når solen {maxElev}° højest og {eqElev}° ved jævndøgn, og den længste dag varer {maxDay} timer.",
      "Højest står solen {maxElev}° over {city}, omkring solhvervet i {solsticeMonth}, hvor dagslyset varer {maxDay} timer – den vinkel er loftet for UV-indekset her.",
    ],
    solar: [
      "Et taganlæg i {city} arbejder med {maxDay} timers dagslys midt om sommeren og {minDay} midt om vinteren, under en middagssol, der når {maxElev}°.",
      "Geometrien bag disse udbyttetal: på {lat} kulminerer solen ved {maxElev}°, og daglængden svinger mellem {maxDay} og {minDay} timer over året.",
      "Panelernes udbytte i {city} følger solens vinkel – op til {maxElev}° ved solhvervet i {solsticeMonth} og {eqElev}° ved jævndøgn – over et dagslysspænd på {minDay} til {maxDay} timer.",
    ],
    wind: [
      "{city} ligger på {lat}, og det vindsystem, en mølle her faktisk arbejder i, er {belt} – den baggrund, den kører op imod, uanset hvad en enkelt dags prognose viser.",
      "På {lat} er den fremherskende cirkulation {belt}; værdierne i navhøjde ovenfor svinger omkring netop den baggrund og ikke en tilfældig.",
      "Over {city} er det styrende vindregime {belt}, som breddegraden placerer stedet i – sæsonforskydninger flytter grænsen, ikke karakteren.",
    ],
    belts: ["det ækvatoriale stillebælte", "passatvindbæltet", "vestenvindbæltet på de mellemste breddegrader", "det polare østenvindbælte"],
    farming: [
      "Daglængden er den anden halvdel af en vækstsæson: på {lat} får {city} {maxDay} timers dagslys ved solhvervet i {solsticeMonth} og {minDay} i den anden ende af året.",
      "{city} ligger på {lat}, hvor daglængden går fra {minDay} til {maxDay} timer over året – det lysbudget, en afgrøde skal arbejde med, uanset hvad jorden gør.",
      "Dagslyset i {city} svinger mellem {maxDay} timer midt om sommeren og {minDay} midt om vinteren, og den svingning afgør, hvilke lang- og kortdagsafgrøder der overhovedet blomstrer her.",
    ],
    heat: [
      "Varmesæsonen i {city} ligger i månederne {summerMonths}, hvor middagssolen står {maxElev}° højt – den samme geometri, der løfter varme- og fugtighedsindeksene ovenfor.",
      "På {lat} er årets varme halvdel {summerMonths}, og solen kulminerer ved {maxElev}°; varmestress er det, den sol gør ved en krop, når fugtigheden lægges oveni.",
      "{city} samler sin varme i perioden {summerMonths}, med op til {maxDay} timers dagslys at gøre det på – og det er nætterne, der afgør, om kroppen når at komme sig.",
    ],
    fire: [
      "Den tørre, brandudsatte halvdel af året i {city} er {summerMonths}, hvor solen når {maxElev}°, og op til {maxDay} timers dagslys arbejder på det brændbare materiale.",
      "På {lat} har {city} sine længste dage ({maxDay} timer) og sin højeste sol ({maxElev}°) i månederne {summerMonths} – det vindue, hvor fint brændbart materiale mister fugt hurtigst.",
      "Brandvejr er et spørgsmål om udtørring af brændsel, før det bliver et spørgsmål om vind: i {city} er den udtørrende del af året {summerMonths}, med solen helt oppe på {maxElev}°.",
    ],
    rain: [
      "Det bælte, {city} ligger i, er {belt}, og det er dét, der afgør, hvordan regnen normalt kommer ind her – radaren ovenfor viser de næste to timer, bæltet viser mønstret bag dem.",
      "På {lat} er den fremherskende cirkulation {belt}; byger og fronter her organiseres af netop det system, uanset hvad en enkelt celle på radaren finder på.",
      "Det nedbørsregime, der gælder over {city}, er {belt}. Sæsonforskydninger flytter bæltets grænse, men ikke den måde, nedbøren dannes på her.",
    ],
    mountain: [
      "{city} ligger på {lat}, hvor en sommerdag giver {maxDay} timers lys til en tidlig start og en vinterdag {minDay} – den planlægningsbegrænsning, der ligger over enhver nulgradsgrænse.",
      "På {lat} når middagssolen {maxElev}°, og det varmer en solvendt skråning langt mere, end lufttemperaturen antyder; dagslyset går fra {minDay} til {maxDay} timer over året.",
      "Højden står for afkølingen – omkring 6,5 °C pr. 1.000 m – men daglængden står for planlægningen: {maxDay} timer midt om sommeren over {city}, {minDay} midt om vinteren.",
    ],
    soaring: [
      "Termik er en motor, der kører på sol: på {lat} når middagssolen over {city} op på {maxElev}° ved solhvervet i {solsticeMonth}, og dagen varer {maxDay} timer – loftet for, hvor meget opvarmning en termikdag kan få.",
      "{city} ligger på {lat}. Hvor højt en termikdag kan nå her, er afgrænset af solens højde – {maxElev}° på det højeste og {eqElev}° ved jævndøgn – og af de {maxDay} timers dagslys, den har at arbejde i.",
      "På {lat} følger svæveflyvesæsonen solen: {maxDay} timers dagslys midt om sommeren mod {minDay} midt om vinteren, med en middagssol, der højest klatrer til {maxElev}°.",
    ],
    confidence: [
      "Det bælte, {city} ligger i, er {belt}, og hvilket bælte et sted ligger i, er en af grundene til, at en prognose holder sig pålidelig længere frem i nogle dele af verden end i andre.",
      "På {lat} er den fremherskende cirkulation {belt}; spredningen ovenfor er, hvad modellerne får ud af netop det system nogle dage frem.",
      "Hvor langt frem en prognose holder, afhænger af, hvad der overhovedet skaber vejret. Over {city} er det {belt}.",
    ],
    besttime: [
      "{city} ligger på {lat}, hvor der er {swing} timers forskel på den længste og den korteste dag – det enkleste mål for, hvor skarpt året her deler sig i årstider.",
      "Over {city} på {lat} står middagssolen {maxElev}° højt ved solhvervet i {solsticeMonth} og {eqElev}° ved jævndøgn; det spænd er rammen om tallene måned for måned nedenfor.",
      "Året i {city} går fra {maxDay} timers dagslys ned til {minDay} – en svingning på {swing} timer, og jo større den er, desto mere betyder valget af måned.",
    ],
    flood: [
      "{city} ligger i {belt}. Hvad en flod her fører med sig, afgøres først og fremmest af det system – af det nedbørsregime, der føder den – og først derefter af de seneste dages vejr.",
      "På {lat} er den fremherskende cirkulation {belt}; vandføringstallene ovenfor er denne uges aflæsning af en flod, der fødes af netop det mønster.",
      "Vandstanden ved {city} er et langsomt svar på et hurtigt spørgsmål: {belt} – det bælte, breddegraden ligger i – afgør, hvordan vandet kommer ind i løbet af et år.",
    ],
    longrange: [
      "På {lat} svinger året med {swing} timers dagslys, og hen over et vindue på 35 dage er den årstidsbevægelse en del af det, ethvert langtidssignal måler.",
      "{city} ligger på {lat}. En udsigt 35 dage frem hviler her oven på en årstidsgang – {maxDay} timers dagslys midt om sommeren, {minDay} midt om vinteren – som modellerne kender helt præcist.",
      "Jo længere en udsigt rækker, desto mere af den er årstid frem for vejr: i {city} svinger dagslyset mellem {minDay} og {maxDay} timer, og den kurve er den del, ingen behøver at forudsige.",
    ],
    ski: [
      "{city} ligger på {lat}: midt om vinteren giver dagen {minDay} timers dagslys, mod {maxDay} midt om sommeren – rammen om lifttiderne og enhver lang nedfart.",
      "På {lat} når middagssolen {eqElev}° ved jævndøgn over {city}, og den korteste dag varer {minDay} timer; derfor holder skråningerne i skyggen på sneen længe efter, at de solvendte er blevet bløde.",
      "Sneen er overskriften, og dagslyset er begrænsningen: {minDay} timers lys midt om vinteren på {lat}, {maxDay} timer på højsommeren.",
    ],
    beach: [
      "{city} ligger på {lat}, hvor middagssolen stiger til {maxElev}° ved solhvervet i {solsticeMonth} – den vinkel, der ligger bag både risikoen for solskoldning og vandets varme hen over sæsonen.",
      "På {lat} har en dag på stranden {maxDay} timers dagslys midt om sommeren og {minDay} midt om vinteren, med solen så højt oppe som {maxElev}°.",
      "Solen over {city} kulminerer ved {maxElev}° og står {eqElev}° højt ved jævndøgn; hvor varmt vandet bliver, følger den samme vinkel – bare en måned eller to bagefter.",
    ],
    surf: [
      "{city} ligger på {lat}, og det vindsystem, der skaber dønningen ind mod denne kyst, er {belt} – uanset hvad den lokale vind gør i dag.",
      "På {lat} er den fremherskende cirkulation {belt}; dønningen her skabes langt til havs af netop det system og når først kysten dage senere.",
      "Det, der sætter dønningsvinduet ved {city}, er {belt} – det bælte, breddegraden placerer stedet i. Den lokale vind afgør, hvor rene bølgerne kommer ind, ikke om de kommer.",
    ],
    air: [
      "Luftkvalitet handler lige så meget om ventilation som om udledning. På {lat} er den cirkulation, der skyller {city} igennem, {belt} – den afgør, hvor hurtigt det, en by sender op i luften, føres væk igen.",
      "Bag hver måling ligger to faste størrelser: den fremherskende cirkulation over {city} er {belt}, og middagssolen klatrer her til {maxElev}° omkring {solsticeMonth}. Den første styrer luftskiftet, den anden hvor hurtigt sollyset gør udstødning til ozon.",
      "Solen når {maxElev}° over {city} i {solsticeMonth} og {eqElev}° ved jævndøgn, og den vinkel er motoren i fotokemisk smog. Det, der spreder den, er det regime, {city} ligger i på {lat}, altså {belt}.",
    ],
    outdoor: [
      "Tid udendørs i {city} begrænses af dagslyset, før den begrænses af vejret. På {lat} varer den længste dag {maxDay} timer og den korteste {minDay} – en forskel på {swing} timer, der gentager sig hvert år, uanset hvad prognosen siger.",
      "Rammen, som enhver plan her ligger inden for, er fast: {city} ligger på {lat}, så brugbart lys rækker fra {minDay} timer på årets korteste dag til {maxDay} på den længste. Omkring {solsticeMonth} er vinduet bredest, og så er det prognosen og ikke uret, der afgør dagen.",
      "På {lat} svinger dagslyset i {city} {swing} timer mellem årets to ender – {minDay} i den ene, {maxDay} i den anden. Det er den del af en udendørsplan, ingen behøver forudsige; alt andet er vejret ovenpå.",
    ],
    tomorrow: [
      "Hvor højt i morgen klatrer mellem nat og eftermiddag, afgøres af solhøjden før luftmassen: på {lat} når middagssolen {maxElev}° omkring {solsticeMonth} og {eqElev}° ved jævndøgn. En klar dag i den øvre del af det interval varmes betydeligt mere op end en klar dag i den nedre.",
      "En dag frem er den horisont, en prognose håndterer bedst; tilbage at forklare er rammen: {city} ligger på {lat}, dagen varer mellem {minDay} og {maxDay} timer, og middagssolen stopper ved {maxElev}°. De tre størrelser afgør, hvor meget varme en enkelt dag kan samle op her.",
      "Loftet for i morgen er geometrisk. Over {city} står solen højst {maxElev}° oppe, og lyset varer mellem {minDay} og {maxDay} timer afhængigt af, hvor på året morgendagen falder – vejret afgør, hvor inden for de grænser dagen lander, ikke grænserne selv.",
    ],
    weekend: [
      "To dage ved siden af hinanden ligger praktisk talt på samme punkt i året, så det, der skiller lørdag fra søndag i {city}, er vejret, der passerer, ikke årstiden. Rammen om begge: {lat}, med dagslys mellem {minDay} og {maxDay} timer gennem året.",
      "En weekend er det korteste spænd, hvor årstiden i praksis er konstant. På {lat} svinger dagslyset i {city} {swing} timer mellem årets to ender, men over et enkelt dagpar rykker den kurve sig næsten ikke – forskellen mellem de to er rent vejr.",
      "Begge dage deler samme årstidsindstilling. {city} ligger på {lat}, hvor dagen er højst {maxDay} timer og mindst {minDay}; omkring {solsticeMonth} får en weekend det bredeste lysvindue på hele året.",
    ],
    faq: [
      "De fleste spørgsmål om vejret i {city} ender med at handle om, hvor stedet ligger. På {lat} går dagen fra {minDay} timer midt om vinteren til {maxDay} midt om sommeren, og den svingning er rammen, som hvert svar nedenfor udfylder.",
      "{city} ligger på {lat}, inde i {belt}. Det er den cirkulation, svarene nedenfor beskriver: den afgør, hvor hurtigt vejret trækker forbi, og dermed hvor langt frem noget af det overhovedet kan forudsiges.",
      "Spørgsmålene nedenfor skifter med dagen; det gør rammen om dem ikke. Over {city} når middagssolen {maxElev}° på det højeste og {eqElev}° ved jævndøgn, mens dagslyset ligger mellem {minDay} og {maxDay} timer.",
    ],
  },
  nb: {
    uv: [
      "{city} ligger på {lat}. Ved solverv i {solsticeMonth} klatrer middagssolen til {maxElev}° over horisonten, og ved jevndøgn står den {eqElev}° høyt – det er solens vinkel, ikke lufttemperaturen, som avgjør hvor høyt UV-indeksen kan gå.",
      "Hvor høyt UV kan nå her følger av geometrien: på {lat} når solen {maxElev}° på det høyeste og {eqElev}° ved jevndøgn, og den lengste dagen varer {maxDay} timer.",
      "På det høyeste står solen {maxElev}° over {city}, rundt solverv i {solsticeMonth}, når dagslyset varer {maxDay} timer – den vinkelen er taket for UV-indeksen her.",
    ],
    solar: [
      "Et takanlegg i {city} arbeider med {maxDay} timer dagslys midtsommers og {minDay} midtvinters, under en middagssol som når {maxElev}°.",
      "Geometrien bak disse produksjonstallene: på {lat} kulminerer solen på {maxElev}°, og daglengden svinger mellom {maxDay} og {minDay} timer gjennom året.",
      "Panelutbyttet i {city} følger solens vinkel – opptil {maxElev}° ved solverv i {solsticeMonth} og {eqElev}° ved jevndøgn – over et dagslysspenn på {minDay} til {maxDay} timer.",
    ],
    wind: [
      "{city} ligger på {lat}, og vindsystemet en turbin her faktisk arbeider i, er {belt} – bakgrunnen den går mot, uansett hva én enkelt dags varsel viser.",
      "På {lat} er den rådende sirkulasjonen {belt}; verdiene i navhøyde over svinger rundt nettopp den bakgrunnen og ikke en tilfeldig.",
      "Over {city} er det styrende vindregimet {belt}, som breddegraden plasserer stedet i – sesongforskyvninger flytter grensen, ikke karakteren.",
    ],
    belts: ["det ekvatoriale stillebeltet", "passatvindbeltet", "vestavindbeltet på midlere breddegrader", "det polare østavindbeltet"],
    farming: [
      "Daglengden er den andre halvdelen av en vekstsesong: på {lat} får {city} {maxDay} timer dagslys ved solverv i {solsticeMonth} og {minDay} i den andre enden av året.",
      "{city} ligger på {lat}, der daglengden går fra {minDay} til {maxDay} timer gjennom året – lysbudsjettet en vekst må klare seg med, uansett hva jorda gjør.",
      "Dagslyset i {city} svinger mellom {maxDay} timer midtsommers og {minDay} midtvinters, og den svingningen avgjør hvilke lang- og kortdagsvekster som i det hele tatt blomstrer her.",
    ],
    heat: [
      "Varmesesongen i {city} ligger i månedene {summerMonths}, når middagssolen står {maxElev}° høyt – den samme geometrien som løfter varme- og fuktighetsindeksene ovenfor.",
      "På {lat} er den varme halvdelen av året {summerMonths}, og solen kulminerer på {maxElev}°; varmestress er det den solen gjør med en kropp når fuktigheten kommer i tillegg.",
      "{city} samler varmen sin i perioden {summerMonths}, med opptil {maxDay} timer dagslys å gjøre det på – og det er nettene som avgjør om kroppen rekker å hente seg inn.",
    ],
    fire: [
      "Den tørre, brannutsatte halvdelen av året i {city} er {summerMonths}, når solen kommer opp i {maxElev}° og opptil {maxDay} timer dagslys arbeider på det brennbare materialet.",
      "På {lat} får {city} sine lengste dager ({maxDay} timer) og sin høyeste sol ({maxElev}°) i månedene {summerMonths} – vinduet der fint brennbart materiale mister fukt raskest.",
      "Brannvær er et spørsmål om uttørking av brennbart materiale før det blir et spørsmål om vind: i {city} er den uttørkende delen av året {summerMonths}, med solen helt oppe på {maxElev}°.",
    ],
    rain: [
      "Beltet {city} ligger i, er {belt}, og det er det som avgjør hvordan regnet vanligvis kommer inn her – radaren ovenfor viser de neste to timene, beltet viser mønsteret bak dem.",
      "På {lat} er den rådende sirkulasjonen {belt}; byger og fronter her organiseres av nettopp det systemet, uansett hva én enkelt celle på radaren finner på.",
      "Nedbørsregimet som gjelder over {city}, er {belt}. Sesongforskyvninger flytter grensen for beltet, men ikke måten nedbøren dannes på her.",
    ],
    mountain: [
      "{city} ligger på {lat}, der en sommerdag gir {maxDay} timer lys til en tidlig start og en vinterdag {minDay} – planleggingsrammen som ligger over enhver nullgradsgrense.",
      "På {lat} når middagssolen {maxElev}°, og det varmer en solvendt li langt mer enn lufttemperaturen tilsier; dagslyset går fra {minDay} til {maxDay} timer gjennom året.",
      "Høyden står for avkjølingen – omtrent 6,5 °C per 1000 m – men daglengden står for planleggingen: {maxDay} timer midtsommers over {city}, {minDay} midtvinters.",
    ],
    soaring: [
      "Termikk er en motor som går på sol: på {lat} når middagssolen over {city} opp i {maxElev}° ved solverv i {solsticeMonth}, og dagen varer {maxDay} timer – taket for hvor mye oppvarming en termikkdag kan få.",
      "{city} ligger på {lat}. Hva en termikkdag kan nå her, er avgrenset av solhøyden – {maxElev}° på det høyeste og {eqElev}° ved jevndøgn – og av de {maxDay} timene med dagslys den har å arbeide i.",
      "På {lat} følger termikksesongen solen: {maxDay} timer dagslys midtsommers mot {minDay} midtvinters, med en middagssol som på det høyeste klatrer til {maxElev}°.",
    ],
    confidence: [
      "Beltet {city} ligger i, er {belt}, og hvilket belte et sted ligger i, er en av grunnene til at et varsel holder seg pålitelig lenger fram i noen deler av verden enn i andre.",
      "På {lat} er den rådende sirkulasjonen {belt}; spredningen ovenfor er det modellene får ut av nettopp det systemet noen dager fram.",
      "Hvor langt fram et varsel holder, avhenger av hva som skaper været i utgangspunktet. Over {city} er det {belt}.",
    ],
    besttime: [
      "{city} ligger på {lat}, der det er {swing} timers forskjell på den lengste og den korteste dagen – det enkleste målet på hvor skarpt året her deler seg i årstider.",
      "Over {city} på {lat} står middagssolen {maxElev}° høyt ved solverv i {solsticeMonth} og {eqElev}° ved jevndøgn; det spennet er rammen rundt tallene måned for måned nedenfor.",
      "Året i {city} går fra {maxDay} timer dagslys ned til {minDay} – en svingning på {swing} timer, og jo større den er, desto mer betyr valget av måned.",
    ],
    flood: [
      "{city} ligger i {belt}. Hva en elv her fører med seg, avgjøres først og fremst av det systemet – av nedbørsregimet som mater den – og først deretter av de siste dagenes vær.",
      "På {lat} er den rådende sirkulasjonen {belt}; vannføringstallene ovenfor er denne ukens avlesning av en elv som mates av nettopp det mønsteret.",
      "Vannstanden ved {city} er et langsomt svar på et raskt spørsmål: {belt} – beltet breddegraden ligger i – avgjør hvordan vannet kommer inn i løpet av et år.",
    ],
    longrange: [
      "På {lat} svinger året med {swing} timer dagslys, og over et vindu på 35 dager er den årstidsbevegelsen en del av det som ethvert langtidssignal måler.",
      "{city} ligger på {lat}. Et varsel 35 dager fram ligger oppå en årstidsgang – {maxDay} timer dagslys midtsommers, {minDay} midtvinters – som modellene kjenner helt nøyaktig.",
      "Jo lenger fram et varsel rekker, desto mer av det er årstid og ikke vær: i {city} svinger dagslyset mellom {minDay} og {maxDay} timer, og den kurven er den delen ingen trenger å forutsi.",
    ],
    ski: [
      "{city} ligger på {lat}: midtvinters gir dagen {minDay} timer dagslys, mot {maxDay} midtsommers – rammen rundt heisenes åpningstid og enhver lang nedkjøring.",
      "På {lat} når middagssolen {eqElev}° ved jevndøgn over {city}, og den korteste dagen varer {minDay} timer; derfor holder liene i skyggen på snøen lenge etter at de solvendte har blitt myke.",
      "Snøen er overskriften, og dagslyset er begrensningen: {minDay} timer lys midtvinters på {lat}, {maxDay} timer på høysommeren.",
    ],
    beach: [
      "{city} ligger på {lat}, der middagssolen klatrer til {maxElev}° ved solverv i {solsticeMonth} – vinkelen som ligger bak både faren for solforbrenning og hvor varmt vannet blir utover sesongen.",
      "På {lat} har en dag på stranda {maxDay} timer dagslys midtsommers og {minDay} midtvinters, med solen så høyt som {maxElev}°.",
      "Solen over {city} kulminerer på {maxElev}° og står {eqElev}° høyt ved jevndøgn; hvor varmt vannet blir, følger den samme vinkelen – bare en måned eller to etterpå.",
    ],
    surf: [
      "{city} ligger på {lat}, og vindsystemet som skaper dønningen inn mot denne kysten, er {belt} – uansett hva den lokale vinden gjør i dag.",
      "På {lat} er den rådende sirkulasjonen {belt}; dønningen her skapes langt til havs av nettopp det systemet og når kysten først dager senere.",
      "Det som setter dønningsvinduet ved {city}, er {belt} – beltet breddegraden plasserer stedet i. Den lokale vinden avgjør hvor rene bølgene kommer inn, ikke om de kommer.",
    ],
    air: [
      "Luftkvalitet handler like mye om ventilasjon som om utslipp. På {lat} er sirkulasjonen som skyller gjennom {city} {belt} – den avgjør hvor raskt det en by slipper ut i lufta blir båret bort igjen.",
      "Bak hver måling ligger to faste størrelser: den rådende sirkulasjonen over {city} er {belt}, og middagssola klatrer her til {maxElev}° rundt {solsticeMonth}. Den første styrer luftutskiftingen, den andre hvor raskt sollyset gjør eksos til ozon.",
      "Sola når {maxElev}° over {city} i {solsticeMonth} og {eqElev}° ved jevndøgn, og den vinkelen er motoren i fotokjemisk smog. Det som sprer den, er regimet {city} ligger i på {lat}, altså {belt}.",
    ],
    outdoor: [
      "Tid utendørs i {city} avgrenses av dagslyset før den avgrenses av været. På {lat} varer den lengste dagen {maxDay} timer og den korteste {minDay} – en forskjell på {swing} timer som gjentar seg hvert år, uansett hva varselet sier.",
      "Rammen enhver plan her ligger innenfor, er fast: {city} ligger på {lat}, så brukbart lys strekker seg fra {minDay} timer på årets korteste dag til {maxDay} på den lengste. Rundt {solsticeMonth} er vinduet bredest, og da er det varselet og ikke klokka som avgjør dagen.",
      "På {lat} svinger dagslyset i {city} {swing} timer mellom årets to ender – {minDay} i den ene, {maxDay} i den andre. Det er den delen av en utendørsplan ingen trenger å forutsi; alt annet er været lagt oppå.",
    ],
    tomorrow: [
      "Hvor høyt i morgen klatrer mellom natt og ettermiddag, avgjøres av solhøyden før luftmassen: på {lat} når middagssola {maxElev}° rundt {solsticeMonth} og {eqElev}° ved jevndøgn. En klar dag øverst i det intervallet varmes langt mer opp enn en klar dag nederst.",
      "Én dag fram er horisonten en varsling håndterer best; igjen å forklare er rammen: {city} ligger på {lat}, dagen varer mellom {minDay} og {maxDay} timer, og middagssola stopper på {maxElev}°. De tre størrelsene avgjør hvor mye varme én enkelt dag kan plukke opp her.",
      "Taket for i morgen er geometrisk. Over {city} står sola høyst {maxElev}° oppe, og lyset varer mellom {minDay} og {maxDay} timer avhengig av hvor på året morgendagen faller – været avgjør hvor innenfor de grensene dagen lander, ikke grensene selv.",
    ],
    weekend: [
      "To dager ved siden av hverandre ligger praktisk talt på samme punkt i året, så det som skiller lørdag fra søndag i {city}, er været som passerer, ikke årstiden. Rammen rundt begge: {lat}, med dagslys mellom {minDay} og {maxDay} timer gjennom året.",
      "En helg er det korteste spennet der årstiden i praksis er konstant. På {lat} svinger dagslyset i {city} {swing} timer mellom årets to ender, men over ett enkelt dagpar rører den kurven seg knapt – forskjellen mellom de to er rent vær.",
      "Begge dagene deler samme årstidsinnstilling. {city} ligger på {lat}, der dagen er høyst {maxDay} timer og minst {minDay}; rundt {solsticeMonth} får en helg det bredeste lysvinduet i hele året.",
    ],
    faq: [
      "Det meste folk lurer på om været i {city}, bunner i hvor stedet ligger. På {lat} går dagen fra {minDay} timer midtvinters til {maxDay} midtsommers, og den svingningen er rammen som hvert svar nedenfor fyller ut.",
      "{city} ligger på {lat}, inne i {belt}. Det er den sirkulasjonen som svarene nedenfor beskriver: den avgjør hvor raskt været trekker forbi, og dermed hvor langt fram noe av det lar seg varsle.",
      "Spørsmålene nedenfor endrer seg fra dag til dag; rammen rundt dem gjør det ikke. Over {city} står middagssolen {maxElev}° høyt på det høyeste og {eqElev}° ved jevndøgn, og dagslyset varierer mellom {minDay} og {maxDay} timer.",
    ],
  },
  is: {
    uv: [
      "{city} er á {lat}. Við sólstöður í {solsticeMonth} rís hádegissólin í {maxElev}° yfir sjóndeildarhring og við jafndægur stendur hún í {eqElev}° – það er sólarhæðin, ekki lofthitinn, sem ræður því hversu hátt UV-stuðullinn kemst.",
      "Hversu hátt UV kemst hér leiðir af rúmfræðinni: á {lat} nær sólin {maxElev}° hæst og {eqElev}° við jafndægur, og lengsti dagurinn er {maxDay} klukkustundir.",
      "Hæst stendur sólin í {maxElev}° yfir {city}, um sólstöður í {solsticeMonth}, þegar birtan endist {maxDay} klukkustundir – sú hæð er þakið á UV-stuðlinum hér.",
    ],
    solar: [
      "Þakkerfi í {city} vinnur með {maxDay} klukkustundum af dagsbirtu um hásumar og {minDay} um hávetur, undir hádegissól sem nær {maxElev}°.",
      "Rúmfræðin að baki þessum framleiðslutölum: á {lat} rís sólin hæst í {maxElev}° og daglengdin sveiflast milli {maxDay} og {minDay} klukkustunda yfir árið.",
      "Framleiðsla sólarsella í {city} fylgir sólarhæðinni – allt að {maxElev}° við sólstöður í {solsticeMonth} og {eqElev}° við jafndægur – yfir birtubil frá {minDay} upp í {maxDay} klukkustundir.",
    ],
    wind: [
      "{city} er á {lat}, og vindakerfið sem hverfill hér vinnur raunverulega í er {belt} – bakgrunnurinn sem hann keyrir á móti, hvað sem spá eins dags sýnir.",
      "Á {lat} er ríkjandi hringrás {belt}; gildin í nafhæð hér að ofan sveiflast um einmitt þann bakgrunn en ekki einhvern tilviljanakenndan.",
      "Yfir {city} ræður vindafarið {belt}, sem breiddargráðan setur staðinn í – árstíðabundnar tilfærslur hreyfa mörkin, ekki eðlið.",
    ],
    belts: ["logndbeltið við miðbaug", "staðvindabeltið", "vestanvindabeltið á miðlægum breiddargráðum", "austanvindabeltið við pólana"],
    farming: [
      "Daglengdin er hinn helmingur vaxtartímans: á {lat} fær {city} {maxDay} klukkustundir af dagsbirtu við sólstöður í {solsticeMonth} og {minDay} á hinum enda ársins.",
      "{city} liggur á {lat}, þar sem daglengdin fer úr {minDay} í {maxDay} klukkustundir yfir árið – ljósforðinn sem nytjaplanta verður að komast af með, hvað sem jarðvegurinn gerir.",
      "Dagsbirtan í {city} sveiflast milli {maxDay} klukkustunda um hásumar og {minDay} um hávetur, og sú sveifla ræður hvaða langdags- og skammdagsplöntur ná yfirleitt að blómstra hér.",
    ],
    heat: [
      "Hitatímabilið í {city} nær yfir mánuðina {summerMonths}, þegar hádegissólin stendur í {maxElev}° – sama rúmfræðin og lyftir raka- og hitastuðlunum hér að ofan.",
      "Á {lat} er hlýrri helmingur ársins {summerMonths} og sólin rís hæst í {maxElev}°; hitaálag er það sem sú sól gerir líkamanum þegar rakinn bætist við.",
      "{city} safnar hita sínum á tímabilinu {summerMonths}, með allt að {maxDay} klukkustundum af dagsbirtu til verksins – og það eru næturnar sem ráða því hvort líkaminn nær að jafna sig.",
    ],
    fire: [
      "Þurrkatíminn og mesta eldhættan í {city} falla á mánuðina {summerMonths}, þegar sólin nær {maxElev}° og dagsbirta í allt að {maxDay} klukkustundir vinnur á eldsmatnum.",
      "Á {lat} fær {city} lengstu dagana ({maxDay} klukkustundir) og hæstu sólina ({maxElev}°) í mánuðunum {summerMonths} – glugginn þar sem fíngerður eldsmatur þornar hraðast.",
      "Eldhættuveður snýst fyrst um þurrkun eldsmatar og svo um vind: í {city} er þurrkskeiðið {summerMonths}, með sólina hæst í {maxElev}°.",
    ],
    rain: [
      "Beltið sem {city} liggur í er {belt}, og það ræður því hvernig regnið berst hingað að jafnaði – ratsjáin hér að ofan sýnir næstu tvær klukkustundir, beltið sýnir mynstrið að baki þeim.",
      "Á {lat} er ríkjandi hringrás {belt}; skúrir og skil hér raðast eftir því kerfi, hvað sem einstakur skúraklasi á ratsjánni tekur upp á.",
      "Úrkomufarið yfir {city} er {belt}. Árstíðabundnar tilfærslur hreyfa mörk beltisins, en ekki það hvernig úrkoman myndast hér.",
    ],
    mountain: [
      "{city} er á {lat}, þar sem sumardagur gefur {maxDay} klukkustundir af birtu til að leggja snemma af stað og vetrardagur {minDay} – sú skorða á áætlanir sem gengur framar hverri frostmarkshæð.",
      "Á {lat} nær hádegissólin {maxElev}°, sem hitar sólarhlíð miklu meira en lofthitinn gefur til kynna; dagsbirtan fer úr {minDay} í {maxDay} klukkustundir yfir árið.",
      "Hæðin sér um kælinguna – um það bil 6,5 °C á hverja 1.000 m – en daglengdin sér um áætlanagerðina: {maxDay} klukkustundir um hásumar yfir {city} og {minDay} um hávetur.",
    ],
    soaring: [
      "Hitauppstreymi er vél sem sólin knýr: á {lat} stendur hádegissólin í {maxElev}° yfir {city} við sólstöður í {solsticeMonth}, og dagurinn er {maxDay} klukkustundir – þakið á þeirri upphitun sem svifflugsdagur getur fengið.",
      "{city} liggur á {lat}. Hversu langt uppstreymisdagur kemst hér markast af sólarhæðinni – {maxElev}° hæst og {eqElev}° við jafndægur – og af þeim {maxDay} klukkustundum af dagsbirtu sem hann hefur úr að spila.",
      "Á {lat} fylgir svifflugstímabilið sólinni: {maxDay} klukkustundir af dagsbirtu um hásumar á móti {minDay} um hávetur, og hádegissólin rís hæst í {maxElev}°.",
    ],
    confidence: [
      "Beltið sem {city} liggur í er {belt}, og í hvaða belti staður liggur er ein af ástæðum þess að spár haldast áreiðanlegar lengra fram í tímann í sumum heimshlutum en öðrum.",
      "Á {lat} er ríkjandi hringrás {belt}; dreifingin hér að ofan er það sem líkönin gera úr því kerfi nokkra daga fram í tímann.",
      "Það sem skapar veðrið í upphafi ræður því hversu langt fram í tímann spáin heldur. Yfir {city} er það {belt}.",
    ],
    besttime: [
      "{city} liggur á {lat}, þar sem munurinn á lengsta og stysta degi er {swing} klukkustundir – einfaldasti mælikvarðinn á það hversu skarpt árið hér skiptist í árstíðir.",
      "Yfir {city} á {lat} rís hádegissólin í {maxElev}° við sólstöður í {solsticeMonth} og í {eqElev}° við jafndægur; það bil er ramminn utan um tölurnar mánuð fyrir mánuð hér að neðan.",
      "Árið í {city} liggur á milli {maxDay} klukkustunda af dagsbirtu og {minDay} – sveifla upp á {swing} klukkustundir, og því breiðara sem bilið er, þeim mun meira máli skiptir valið á mánuði.",
    ],
    flood: [
      "Vindabeltið sem {city} tilheyrir er {belt}. Það sem áin ber hér ræðst fyrst af því kerfi – af úrkomufarinu sem nærir hana – og aðeins þar á eftir af veðri síðustu daga.",
      "Á {lat} er ríkjandi hringrás {belt}; rennslistölurnar hér að ofan eru mæling þessarar viku á vatnsfalli sem það mynstur nærir.",
      "Vatnshæðin við {city} er hægt svar við hraðri spurningu: {belt} – beltið sem breiddargráðan liggur í – ræður því hvernig vatnið berst að yfir árið.",
    ],
    longrange: [
      "Á {lat} sveiflast árið um {swing} klukkustundir af dagsbirtu, og yfir 35 daga tímabil er sú árstíðabundna hreyfing hluti af því sem hvert langtímamerki mælir.",
      "{city} er á {lat}. Spá 35 daga fram í tímann hvílir þar ofan á árstíðagangi – {maxDay} klukkustundum af dagsbirtu um hásumar og {minDay} um hávetur – sem líkönin þekkja nákvæmlega.",
      "Því lengra fram sem spá nær, þeim mun meira af henni er árstíð fremur en veður: í {city} sveiflast dagsbirtan milli {minDay} og {maxDay} klukkustunda, og þá kúrfu þarf enginn að spá fyrir um.",
    ],
    ski: [
      "{city} er á {lat}: um hávetur gefur dagurinn {minDay} klukkustundir af dagsbirtu, en {maxDay} um hásumar – ramminn utan um opnunartíma lyftanna og hverja langa niðurferð.",
      "Á {lat} nær hádegissólin {eqElev}° við jafndægur yfir {city}, og stysti dagurinn er {minDay} klukkustundir; þess vegna halda brekkur í skugga snjónum löngu eftir að þær sólarmegin eru orðnar mjúkar.",
      "Snjórinn er fyrirsögnin, en birtan setur mörkin: {minDay} klukkustundir af birtu um hávetur á {lat}, {maxDay} þegar sumarið stendur hæst.",
    ],
    beach: [
      "{city} er á {lat}, þar sem hádegissólin rís í {maxElev}° við sólstöður í {solsticeMonth} – sólarhæðin sem liggur að baki bæði brunahættunni og því hversu hlýr sjórinn verður eftir árstíðum.",
      "Á {lat} hefur dagur á ströndinni {maxDay} klukkustundir af dagsbirtu um hásumar og {minDay} um hávetur, og sólin fer hæst í {maxElev}°.",
      "Sólin yfir {city} fer hæst í {maxElev}° og stendur í {eqElev}° við jafndægur; hversu hlýr sjórinn verður, fylgir sömu sólarhæð, mánuði eða tveimur á eftir henni.",
    ],
    surf: [
      "{city} er á {lat}, og vindakerfið sem býr til undirölduna við þessa strönd er {belt} – hvað sem líður staðbundnum vindi í dag.",
      "Á {lat} er ríkjandi hringrás {belt}; undiraldan hér verður til langt úti á hafi í því kerfi og berst að landi dögum síðar.",
      "Það sem stýrir undiröldunni við {city} er {belt}, beltið sem breiddargráðan setur staðinn í – staðbundinn vindur ræður því hversu hrein aldan kemur inn, ekki hvort hún kemur.",
    ],
    air: [
      "Loftgæði snúast jafn mikið um loftræstingu og um losun. Á {lat} er hringrásin sem skolar {city} {belt} – hún ræður því hversu hratt það sem borg sendir út í loftið berst burt aftur.",
      "Að baki hverri mælingu standa tvær fastar stærðir: ríkjandi hringrás yfir {city} er {belt}, og hádegissólin klífur hér í {maxElev}° um {solsticeMonth}. Sú fyrri stýrir loftskiptunum, sú síðari hversu hratt sólarljósið breytir útblæstri í óson.",
      "Sólin nær {maxElev}° yfir {city} í {solsticeMonth} og {eqElev}° við jafndægur, og sá halli er vélin í ljósefnamóðunni. Það sem dreifir henni er kerfið sem {city} liggur í á {lat}, sem sagt {belt}.",
    ],
    outdoor: [
      "Útivistartími í {city} takmarkast af dagsbirtunni áður en hann takmarkast af veðrinu. Á {lat} varir lengsti dagurinn {maxDay} klukkustundir og sá stysti {minDay} – {swing} klukkustunda munur sem endurtekur sig á hverju ári, hvað sem spáin segir.",
      "Ramminn sem hver áætlun hér rúmast innan er fastur: {city} liggur á {lat}, svo nýtanleg birta nær frá {minDay} klukkustundum á stysta degi ársins upp í {maxDay} á þeim lengsta. Um {solsticeMonth} er glugginn breiðastur, og þá ræður spáin deginum en ekki klukkan.",
      "Á {lat} sveiflast dagsbirtan í {city} um {swing} klukkustundir milli endanna tveggja á árinu – {minDay} við annan, {maxDay} við hinn. Það er sá hluti útivistaráætlunar sem enginn þarf að spá fyrir um; allt annað er veðrið ofan á.",
    ],
    tomorrow: [
      "Hversu hátt morgundagurinn klífur milli nætur og síðdegis ræðst af sólarhæðinni á undan loftmassanum: á {lat} nær hádegissólin {maxElev}° um {solsticeMonth} og {eqElev}° við jafndægur. Heiður dagur efst í því bili hitnar mun meira en heiður dagur neðst.",
      "Einn dag fram í tímann er sá sjóndeildarhringur sem spá ræður best við; eftir stendur að útskýra rammann: {city} liggur á {lat}, dagurinn varir milli {minDay} og {maxDay} klukkustunda og hádegissólin stöðvast við {maxElev}°. Þessar þrjár stærðir ákveða hversu mikinn hita einn dagur getur safnað hér.",
      "Þakið á morgundeginum er rúmfræðilegt. Yfir {city} stendur sólin hæst í {maxElev}° og birtan varir milli {minDay} og {maxDay} klukkustunda eftir því hvar á árinu morgundagurinn lendir – veðrið ræður hvar innan þeirra marka dagurinn lendir, ekki mörkunum sjálfum.",
    ],
    weekend: [
      "Tveir dagar hlið við hlið liggja nánast á sama stað í árinu, svo það sem skilur laugardag frá sunnudegi í {city} er veðrið sem fer hjá, ekki árstíðin. Ramminn um báða: {lat}, með dagsbirtu á bilinu {minDay} til {maxDay} klukkustundir yfir árið.",
      "Helgi er stysta bilið sem árstíðin helst nánast óbreytt yfir. Á {lat} sveiflast dagsbirtan í {city} um {swing} klukkustundir milli endanna tveggja á árinu, en yfir eitt dagapar hreyfist sú kúrfa varla – munurinn á dögunum tveimur er hreint veður.",
      "Báðir dagarnir deila sömu árstíðastillingu. {city} liggur á {lat}, þar sem dagurinn er lengstur {maxDay} klukkustundir og stystur {minDay}; um {solsticeMonth} fær helgi breiðasta birtuglugga ársins.",
    ],
    faq: [
      "Flest af því sem spurt er um veðrið í {city} snýst á endanum um það hvar staðurinn liggur. Á {lat} fer dagurinn úr {minDay} klukkustundum um hávetur upp í {maxDay} um hásumar, og sú sveifla er ramminn utan um hvert svar hér að neðan.",
      "{city} liggur á {lat}, og beltið sem staðurinn liggur í er {belt}. Það er sú hringrás sem svörin hér að neðan lýsa: hún ræður því hversu hratt veðrið fer hjá og þar með hversu langt fram í tímann hægt er að spá fyrir um það.",
      "Spurningarnar hér að neðan breytast með deginum; ramminn utan um þær gerir það ekki. Hæst fer hádegissólin yfir {city} í {maxElev}°, við jafndægur stendur hún í {eqElev}°, og dagsbirtan er á bilinu {minDay} til {maxDay} klukkustundir.",
    ],
  },
  fi: {
    uv: [
      "{city} sijaitsee leveysasteella {lat}. Päivänseisauksessa {solsticeMonth} keskipäivän aurinko nousee {maxElev}° horisontin yläpuolelle ja päiväntasauksessa se on {eqElev}° korkeudella – UV-indeksin kattoa määrää auringon kulma, ei ilman lämpötila.",
      "Se, kuinka korkealle UV täällä yltää, seuraa geometriasta: leveysasteella {lat} aurinko nousee korkeimmillaan {maxElev}° ja päiväntasauksissa {eqElev}°, ja pisin päivä kestää {maxDay} tuntia.",
      "Korkeimmillaan aurinko on {maxElev}° kohteen {city} yllä, päivänseisauksen {solsticeMonth} aikoihin, kun valoisaa riittää {maxDay} tuntia – tuo kulma on UV-indeksin yläraja täällä.",
    ],
    solar: [
      "Kattoasennus kohteessa {city} toimii {maxDay} tunnin päivänvalolla keskikesällä ja {minDay} tunnin valolla keskitalvella, keskipäivän auringon yltäessä {maxElev}° korkeuteen.",
      "Näiden tuotto-lukujen taustalla oleva geometria: leveysasteella {lat} aurinko kulminoi {maxElev}° korkeudessa ja päivän pituus vaihtelee vuoden mittaan {maxDay} ja {minDay} tunnin välillä.",
      "Paneelien tuotto kohteessa {city} seuraa auringon kulmaa – jopa {maxElev}° päivänseisauksessa {solsticeMonth} ja {eqElev}° päiväntasauksessa – {minDay}–{maxDay} tunnin valoisan jakson yli.",
    ],
    wind: [
      "{city} sijaitsee leveysasteella {lat}, ja tuulijärjestelmä, jossa turbiini täällä todella toimii, on {belt} – se tausta, jota vasten se käy, näytti yhden päivän ennuste mitä tahansa.",
      "Leveysasteella {lat} vallitseva kiertoliike on {belt}; yllä olevat napakorkeuden arvot vaihtelevat juuri sen taustan ympärillä eivätkä minkä tahansa.",
      "Kohteen {city} yllä hallitseva tuuliolosuhde on {belt}, johon leveysaste paikan asettaa – vuodenaikojen siirtymät liikuttavat rajaa, eivät luonnetta.",
    ],
    belts: ["päiväntasaajan tyvenvyöhyke", "pasaatituulivyöhyke", "keskileveysasteiden länsituulivyöhyke", "napa-alueiden itätuulivyöhyke"],
    farming: [
      "Valojakso on kasvukauden toinen puolisko: leveysasteella {lat} kohde {city} saa {maxDay} tuntia päivänvaloa päivänseisauksessa {solsticeMonth} ja {minDay} tuntia vuoden toisessa päässä.",
      "{city} sijaitsee leveysasteella {lat}, jossa päivän pituus vaihtelee vuoden mittaan {minDay} ja {maxDay} tunnin välillä – se valobudjetti, jolla viljelykasvin on tultava toimeen, teki maaperä mitä tahansa.",
      "Päivänvalo kohteessa {city} vaihtelee {maxDay} tunnin ja {minDay} tunnin välillä keskikesän ja keskitalven välillä, ja juuri se vaihtelu ratkaisee, mitkä pitkän ja lyhyen päivän kasvit täällä ylipäätään kukkivat.",
    ],
    heat: [
      "Helteinen kausi kohteessa {city} kestää {summerMonths}, kun keskipäivän aurinko on {maxElev}° korkeudella – sama geometria, joka nostaa yllä olevia kosteushelteen indeksejä.",
      "Leveysasteella {lat} vuoden lämmin puolisko ulottuu {summerMonths}, ja aurinko kulminoi {maxElev}° korkeudessa; lämpörasitus on sitä, mitä tuo aurinko tekee ihmiskeholle, kun mukaan tulee kosteus.",
      "Kohteessa {city} lämpö kertyy {summerMonths}, jopa {maxDay} tunnin päivänvalossa – ja yöt ratkaisevat, ehtiikö keho palautua.",
    ],
    fire: [
      "Vuoden kuiva, palonarka puolisko kohteessa {city} ulottuu {summerMonths}, jolloin aurinko yltää {maxElev}° korkeuteen ja jopa {maxDay} tuntia päivänvaloa vaikuttaa palavaan ainekseen.",
      "Leveysasteella {lat} kohteen {city} pisimmät päivät ({maxDay} tuntia) ja korkein auringonkulma ({maxElev}°) ajoittuvat {summerMonths} – juuri silloin hienojakoinen palava aines kuivuu nopeimmin.",
      "Palosää on ensin palavan aineksen kuivumisen ja vasta sitten tuulen kysymys: kohteessa {city} kuivumiskausi kestää {summerMonths}, ja aurinko nousee {maxElev}° korkeuteen.",
    ],
    rain: [
      "Kohteen {city} tuulijärjestelmä on {belt}, ja juuri se ratkaisee, miten sade tänne tavallisesti saapuu – yllä oleva tutka näyttää seuraavat kaksi tuntia, vyöhyke niiden takana olevan säännönmukaisuuden.",
      "Leveysasteella {lat} sadetta ohjaa {belt}; kuurot ja rintamat järjestyvät täällä sen mukaan, teki tutkan yksittäinen solu mitä tahansa.",
      "Kohteen {city} sadeoloja hallitsee {belt}. Vuodenaikojen siirtymät liikuttavat sen vyöhykkeen rajaa, eivät sitä tapaa, jolla sade täällä syntyy.",
    ],
    mountain: [
      "{city} sijaitsee leveysasteella {lat}, jossa kesäpäivä antaa varhaiseen lähtöön {maxDay} tuntia valoa ja talvipäivä {minDay} tuntia – se suunnittelun reunaehto, joka on jokaisen nollarajan yläpuolella.",
      "Leveysasteella {lat} keskipäivän aurinko yltää {maxElev}° korkeuteen, ja se lämmittää auringonpuoleista rinnettä paljon enemmän kuin ilman lämpötila antaa ymmärtää; valoisaa aikaa on vuoden mittaan {minDay}–{maxDay} tuntia.",
      "Korkeus hoitaa viilennyksen – noin 6,5 °C jokaista 1 000 metriä kohti – mutta päivän pituus hoitaa suunnittelun: kohteen {city} yllä {maxDay} tuntia keskikesällä ja {minDay} tuntia keskitalvella.",
    ],
    soaring: [
      "Termiikki on aurinkokone: leveysasteella {lat} keskipäivän aurinko kohoaa kohteen {city} yllä {maxElev}° korkeuteen päivänseisauksessa {solsticeMonth}, ja valoisaa riittää {maxDay} tuntia – siinä on katto sille, kuinka paljon lämpöä purjelentopäivä voi saada.",
      "{city} sijaitsee leveysasteella {lat}. Sitä, mihin termiikkipäivä täällä yltää, rajaa auringon korkeus – enimmillään {maxElev}°, päiväntasauksessa {eqElev}° – ja ne {maxDay} tuntia päivänvaloa, joiden aikana sen on toimittava.",
      "Leveysasteella {lat} purjelentokausi seuraa aurinkoa: keskikesällä päivänvaloa on {maxDay} tuntia, keskitalvella {minDay} tuntia, ja keskipäivän aurinko nousee korkeimmillaan {maxElev}° korkeuteen.",
    ],
    confidence: [
      "Kohteen {city} yllä vallitseva järjestelmä on {belt}, ja juuri se, mihin vyöhykkeeseen paikka osuu, on yksi syy siihen, miksi ennuste pysyy maailman joillakin alueilla luotettavana pidemmälle kuin toisilla.",
      "Leveysasteella {lat} vallitseva kiertoliike on {belt}; yllä näkyvä hajonta on se, mitä mallit saavat tuosta järjestelmästä irti muutaman vuorokauden päähän.",
      "Se, kuinka pitkälle eteenpäin ennuste pitää paikkansa, riippuu siitä, mikä sään ylipäätään synnyttää. Kohteen {city} yllä se on {belt}.",
    ],
    besttime: [
      "{city} sijaitsee leveysasteella {lat}, jossa pisimmän ja lyhimmän päivän välillä on {swing} tunnin ero – se on yksinkertaisin mitta sille, kuinka jyrkästi vuosi täällä jakautuu vuodenaikoihin.",
      "Kohteen {city} yllä, leveysasteella {lat}, keskipäivän auringon korkeus on {maxElev}° päivänseisauksessa {solsticeMonth} ja {eqElev}° päiväntasauksessa; tuo väli on kehys, jonka sisään alla olevat kuukausiluvut asettuvat.",
      "Kohteessa {city} vuosi kulkee {maxDay} ja {minDay} päivänvalotunnin välillä – eroa kertyy {swing} tuntia, ja mitä suurempi tuo ero on, sitä enemmän kuukauden valinnalla on merkitystä.",
    ],
    flood: [
      "Kohteen {city} taustalla vaikuttaa {belt}. Se, mitä joki täällä kuljettaa, määräytyy ensin tuon järjestelmän mukaan – sen sadeilmaston, joka jokea ruokkii – ja vasta sitten viime päivien sään mukaan.",
      "Leveysasteella {lat} vallitseva kiertoliike on {belt}; yllä olevat virtaamaluvut ovat tämän viikon lukemat joesta, jota tuo säännönmukaisuus ruokkii.",
      "Kohteen {city} vedenkorkeudet ovat hidas vastaus nopeaan kysymykseen: sen, miten vesi tänne vuoden mittaan saapuu, ratkaisee {belt}, johon leveysaste paikan asettaa.",
    ],
    longrange: [
      "Leveysasteella {lat} päivänvalon määrä vaihtelee vuoden mittaan {swing} tunnin verran, ja 35 päivän jaksolla juuri tuo vuodenaikojen tuoma muutos on osa sitä, mitä pitkän aikavälin signaali mittaa.",
      "{city} sijaitsee leveysasteella {lat}. Siellä 35 päivän ennuste asettuu vuodenaikojen kulun päälle – {maxDay} tuntia päivänvaloa keskikesällä, {minDay} tuntia keskitalvella – ja mallit tuntevat tuon kulun tarkalleen.",
      "Mitä kauemmas ennuste ulottuu, sitä enemmän siinä on vuodenaikaa ja sitä vähemmän säätä: kohteessa {city} päivänvaloa riittää {minDay}–{maxDay} tuntia, ja juuri tuo käyrä on se osa, jota kenenkään ei tarvitse ennustaa.",
    ],
    ski: [
      "{city} sijaitsee leveysasteella {lat}: keskitalvella päivä antaa siellä {minDay} tuntia valoa, keskikesällä {maxDay} – se kehys, jonka sisään hissien aukioloajat ja pisimmätkin laskut asettuvat.",
      "Leveysasteella {lat} keskipäivän aurinko yltää päiväntasauksessa hiihtokeskuksen {city} yllä {eqElev}° korkeuteen, ja lyhin päivä kestää {minDay} tuntia – siksi varjoisat rinteet pitävät lumensa vielä pitkään sen jälkeen, kun aurinkoon kääntyneet ovat jo pehmenneet.",
      "Lumi on pääotsikko, päivänvalo reunaehto: leveysasteella {lat} valoa on keskitalvella {minDay} tuntia, kesän huipulla {maxDay}.",
    ],
    beach: [
      "{city} sijaitsee leveysasteella {lat}, jossa keskipäivän aurinko kohoaa {maxElev}° korkeuteen päivänseisauksessa {solsticeMonth} – sama kulma on sekä palamisriskin että veden vuodenaikaisen lämpenemisen takana.",
      "Leveysasteella {lat} rantapäivä saa keskikesällä {maxDay} tuntia päivänvaloa ja keskitalvella {minDay}; aurinko on korkeimmillaan {maxElev}° korkeudella.",
      "Aurinko on rannan {city} yllä korkeimmillaan {maxElev}° ja päiväntasauksessa {eqElev}°; se, kuinka lämpimäksi vesi ehtii, seuraa samaa kulmaa kuukauden tai parin viiveellä.",
    ],
    surf: [
      "{city} sijaitsee leveysasteella {lat}, ja sitä ympäröivä tuulijärjestelmä on {belt} – juuri se synnyttää tälle rannikolle saapuvan maininkin, teki paikallinen tuuli tänään mitä tahansa.",
      "Leveysasteella {lat} vallitseva kiertoliike on {belt}; täkäläinen maininki syntyy kaukana ulapalla juuri sen vaikutuksesta ja saapuu tänne päiviä myöhemmin.",
      "Kohteeseen {city} kantautuvan maininkin määrää {belt} – se vyöhyke, johon leveysaste paikan asettaa. Paikallinen tuuli ratkaisee vain sen, kuinka siistinä aallokko saapuu, ei sitä, saapuuko se lainkaan.",
    ],
    air: [
      "Ilmanlaatu on yhtä lailla tuulettumisen kuin päästöjen kysymys. Leveysasteella {lat} kaupunkia {city} huuhteleva kierto on {belt} – se ratkaisee, kuinka nopeasti kaupungin ilmaan päästämä kulkeutuu pois.",
      "Jokaisen lukeman takana on kaksi kiinteää suuretta: vallitseva kierto kaupungin {city} yllä on {belt}, ja keskipäivän aurinko nousee täällä {maxElev} asteeseen {solsticeMonth} tienoilla. Ensimmäinen ohjaa ilmanvaihtoa, jälkimmäinen sitä, kuinka nopeasti valo muuttaa pakokaasut otsoniksi.",
      "Aurinko yltää kaupungin {city} yllä {maxElev} asteeseen {solsticeMonth} ja {eqElev} asteeseen päiväntasauksissa, ja juuri tuo kulma on fotokemiallisen savusumun moottori. Sen hajottaa se järjestelmä, jossa {city} leveysasteella {lat} sijaitsee, eli {belt}.",
    ],
    outdoor: [
      "Ulkoiluaikaa kaupungissa {city} rajaa päivänvalo ennen kuin sitä rajaa sää. Leveysasteella {lat} pisin päivä kestää {maxDay} tuntia ja lyhin {minDay} – {swing} tunnin ero, joka toistuu joka vuosi, sanoi ennuste mitä tahansa.",
      "Kehys, johon jokainen suunnitelma täällä mahtuu, on kiinteä: {city} sijaitsee leveysasteella {lat}, joten käyttökelpoinen valo ulottuu {minDay} tunnista vuoden lyhimpänä päivänä {maxDay} tuntiin pisimpänä. {solsticeMonth} tienoilla ikkuna on leveimmillään, ja silloin päivän ratkaisee ennuste eikä kello.",
      "Leveysasteella {lat} päivänvalo kaupungissa {city} heilahtaa {swing} tuntia vuoden kahden ääripään välillä – {minDay} toisessa, {maxDay} toisessa. Se on se osa ulkoilusuunnitelmaa, jota kenenkään ei tarvitse ennustaa; kaikki muu on sään päälle asettuvaa.",
    ],
    tomorrow: [
      "Kuinka korkealle huominen kiipeää yön ja iltapäivän välillä, ratkaisee auringon korkeus ennen ilmamassaa: leveysasteella {lat} keskipäivän aurinko yltää {maxElev} asteeseen {solsticeMonth} tienoilla ja {eqElev} asteeseen päiväntasauksissa. Selkeä päivä tuon vaihteluvälin yläpäässä lämpenee paljon voimakkaammin kuin selkeä päivä alapäässä.",
      "Vuorokausi eteenpäin on se ennustejänne, jonka malli hallitsee parhaiten; selitettäväksi jää siis kehys: {city} sijaitsee leveysasteella {lat}, päivä kestää {minDay}–{maxDay} tuntia ja keskipäivän aurinko pysähtyy {maxElev} asteeseen. Nämä kolme määräävät, kuinka paljon lämpöä yksi päivä voi täällä kerätä.",
      "Huomisen katto on geometrinen. Kaupungin {city} yllä aurinko on korkeimmillaan {maxElev} astetta ja valoa riittää {minDay}–{maxDay} tuntia sen mukaan, mihin kohtaan vuotta huominen osuu – sää ratkaisee, mihin noiden rajojen sisällä päivä asettuu, ei rajoja itseään.",
    ],
    weekend: [
      "Kaksi peräkkäistä päivää ovat käytännössä samassa kohdassa vuotta, joten lauantain ja sunnuntain erottaa kaupungissa {city} ohi kulkeva sää eikä vuodenaika. Kehys molempien ympärillä: {lat}, päivänvaloa {minDay}–{maxDay} tuntia vuoden mittaan.",
      "Viikonloppu on lyhin jakso, jonka yli vuodenaika pysyy käytännössä vakiona. Leveysasteella {lat} päivänvalo kaupungissa {city} heilahtaa {swing} tuntia vuoden kahden ääripään välillä, mutta yhden päiväparin yli tuo käyrä tuskin liikkuu – ero näiden kahden välillä on pelkkää säätä.",
      "Molemmat päivät jakavat saman vuodenaika-asetuksen. {city} sijaitsee leveysasteella {lat}, jossa päivä on pisimmillään {maxDay} tuntia ja lyhimmillään {minDay}; {solsticeMonth} tienoilla viikonloppu saa koko vuoden leveimmän valoikkunan.",
    ],
    faq: [
      "Suurin osa siitä, mitä kohteen {city} säästä kysytään, palautuu siihen, missä paikka sijaitsee. Leveysasteella {lat} päivä kestää keskitalvella {minDay} ja keskikesällä {maxDay} tuntia, ja juuri se vaihtelu on kehys, jonka sisään alla olevat vastaukset asettuvat.",
      "{city} sijaitsee leveysasteella {lat}, ja siellä vallitseva kiertoliike on {belt}. Juuri sitä alla olevat vastaukset kuvaavat: se ratkaisee, kuinka nopeasti sää kulkee tästä ohi ja kuinka pitkälle sitä ylipäätään voi ennustaa.",
      "Alla olevat vastaukset muuttuvat päivän mukana; kehys niiden ympärillä ei. Kohteen {city} yllä keskipäivän aurinko on korkeimmillaan {maxElev}° ja päiväntasauksissa {eqElev}°, ja valoisaa aikaa riittää {minDay}–{maxDay} tuntia.",
    ],
  },
  et: {
    uv: [
      "{city} asub laiuskraadil {lat}. Pööripäeval kuus {solsticeMonth} tõuseb keskpäevane päike {maxElev}° kõrgusele horisondi kohal ja pööripäeval on ta {eqElev}° kõrgusel – UV-indeksi lae määrab päikese nurk, mitte õhutemperatuur.",
      "See, kui kõrgele UV siin ulatub, tuleneb geomeetriast: laiuskraadil {lat} tõuseb päike kõrgeimalt {maxElev}° ja pööripäevadel {eqElev}°, ning pikim päev kestab {maxDay} tundi.",
      "Kõrgeimalt seisab päike {maxElev}° linna {city} kohal, kuu {solsticeMonth} pööripäeva paiku, kui valgust jagub {maxDay} tunniks – see nurk on UV-indeksi ülempiir siin.",
    ],
    solar: [
      "Katusepaigaldis linnas {city} töötab kesksuvel {maxDay} tunni ja kesktalvel {minDay} tunni päevavalgusega, keskpäevase päikese all, mis tõuseb {maxElev}° kõrgusele.",
      "Nende toodangunäitajate taga on geomeetria: laiuskraadil {lat} kulmineerub päike {maxElev}° kõrgusel ja päeva pikkus kõigub aasta jooksul {maxDay} ja {minDay} tunni vahel.",
      "Paneelide toodang linnas {city} järgib päikese nurka – kuni {maxElev}° kuu {solsticeMonth} pööripäeval ja {eqElev}° pööripäeval – {minDay} kuni {maxDay} tunni pikkuse valgusaja jooksul.",
    ],
    wind: [
      "{city} asub laiuskraadil {lat} ja tuulesüsteem, milles turbiin siin tegelikult töötab, on {belt} – see taust, mille vastu ta käib, ükskõik mida ühe päeva prognoos näitab.",
      "Laiuskraadil {lat} on valitsev tsirkulatsioon {belt}; ülalolevad rummukõrguse väärtused kõiguvad just selle tausta ümber, mitte suvalise ümber.",
      "Linna {city} kohal on määrav tuulerežiim {belt}, kuhu laiuskraad koha paigutab – hooajalised nihked liigutavad piiri, mitte iseloomu.",
    ],
    belts: ["ekvatoriaalne tuulevaikuse vöönd", "passaattuulte vöönd", "keskmiste laiuskraadide läänetuulte vöönd", "polaaralade idatuulte vöönd"],
    farming: [
      "Fotoperiood on kasvuaja teine pool: laiuskraadil {lat} saab {city} kuu {solsticeMonth} pööripäeval {maxDay} tundi päevavalgust ja aasta teises otsas {minDay} tundi.",
      "{city} asub laiuskraadil {lat}, kus päeva pikkus ulatub aasta jooksul {minDay} tunnist {maxDay} tunnini – valguseelarve, millega põllukultuur peab hakkama saama, ükskõik mida muld teeb.",
      "Päevavalgus linnas {city} kõigub kesksuvise {maxDay} tunni ja kesktalvise {minDay} tunni vahel ning just see kõikumine otsustab, millised pika- ja lühipäevakultuurid siin üldse õitsevad.",
    ],
    heat: [
      "Kuumaperiood linnas {city} kestab {summerMonths}, kui keskpäevane päike seisab {maxElev}° kõrgusel – sama geomeetria, mis toidab ülalolevaid niiskuskuumuse indekseid.",
      "Laiuskraadil {lat} ulatub aasta soe pool {summerMonths} ja päike kulmineerub {maxElev}° kõrgusel; kuumastress on see, mida see päike inimkehaga teeb, kui sellele lisandub niiskus.",
      "{city} kogub oma kuumuse {summerMonths}, kasutades selleks kuni {maxDay} tundi päevavalgust – ja just ööd otsustavad, kas keha jõuab taastuda.",
    ],
    fire: [
      "Linnas {city} kestab aasta kuiv, tulealdis pool {summerMonths}, kui päike ulatub {maxElev}° kõrgusele ja kuni {maxDay} tundi päevavalgust mõjub põlevmaterjalile.",
      "Laiuskraadil {lat} saab {city} oma pikimad päevad ({maxDay} tundi) ja kõrgeima päikeseseisu ({maxElev}°) {summerMonths} – see on aken, mille jooksul peen põlevmaterjal kaotab niiskust kõige kiiremini.",
      "Tuleohtlik ilm on ennekõike põlevmaterjali kuivamise ja alles seejärel tuule küsimus: linnas {city} on kuivamisperiood {summerMonths} ja päike tõuseb kuni {maxElev}° kõrgusele.",
    ],
    rain: [
      "Linna {city} tuulesüsteem on {belt} ja just see otsustab, kuidas vihm siia tavaliselt jõuab – ülalolev radar näitab järgmist kahte tundi, vöönd nende taga olevat mustrit.",
      "Laiuskraadil {lat} määrab siinsete hoovihmade ja rinnete korra {belt}, ükskõik mida üksik rakk radaril parasjagu teeb.",
      "Linna {city} sajurežiimi taga on {belt}. Hooajalised nihked liigutavad selle vööndi piiri, kuid mitte viisi, kuidas sademed siin tekivad.",
    ],
    mountain: [
      "{city} asub laiuskraadil {lat}, kus suvine päev annab varajaseks stardiks {maxDay} tundi valgust ja talvine päev {minDay} tundi – planeerimispiirang, mis jääb kõrgemale igast nulliisotermist.",
      "Laiuskraadil {lat} ulatub keskpäevane päike {maxElev}° kõrgusele ja soojendab päikesepoolset nõlva palju rohkem, kui õhutemperatuur arvata laseb; valget aega on aasta jooksul {minDay} kuni {maxDay} tundi.",
      "Jahutamise teeb kõrgus, ligikaudu 6,5 °C iga 1000 meetri kohta, aga planeerimise teeb päeva pikkus: linna {city} kohal {maxDay} tundi kesksuvel ja {minDay} tundi kesktalvel.",
    ],
    soaring: [
      "Termik on päikesemootor: laiuskraadil {lat} tõuseb keskpäevane päike linna {city} kohal kuu {solsticeMonth} pööripäeval {maxElev}° kõrgusele ja valgust jagub {maxDay} tunniks – see on lagi sellele, kui palju soojust üks purilennupäev üldse saab.",
      "{city} asub laiuskraadil {lat}. Seda, kui kaugele termikupäev siin küünib, piirab päikese kõrgus – parimal juhul {maxElev}°, võrdpäevsusel {eqElev}° – ja need {maxDay} tundi päevavalgust, mille jooksul tal tuleb tegutseda.",
      "Laiuskraadil {lat} järgib purilennuhooaeg päikest: kesksuvel {maxDay} tundi päevavalgust, kesktalvel {minDay} tundi, keskpäevase päikese tõustes kõrgeimalt {maxElev}° kõrgusele.",
    ],
    confidence: [
      "Linna {city} kohal valitseb {belt}, ja just see, millisesse vööndisse koht jääb, on üks põhjusi, miks prognoos on maailma ühes osas kaugemale ette usaldusväärne kui teises.",
      "Laiuskraadil {lat} on valitsev tsirkulatsioon {belt}; ülal näidatud hajuvus on see, mida mudelid sellest süsteemist mõne päeva ette vaadates välja loevad.",
      "See, kui kaugele ette prognoos paika peab, sõltub sellest, mis ilma üldse tekitab. Linna {city} kohal on selleks {belt}.",
    ],
    besttime: [
      "{city} asub laiuskraadil {lat}, kus pikima ja lühima päeva vahe on {swing} tundi – lihtsaim näitaja selle kohta, kui teravalt aasta siin aastaaegadeks jaguneb.",
      "Linna {city} kohal, laiuskraadil {lat}, on keskpäevase päikese kõrgus kuu {solsticeMonth} pööripäeval {maxElev}° ja võrdpäevsusel {eqElev}°; see vahemik on raam, mille sisse allpool olevad kuunäitajad paigutuvad.",
      "Aasta kulgeb linnas {city} {maxDay} ja {minDay} päevavalgustunni vahel – vahet on {swing} tundi, ja mida suurem see vahe, seda rohkem loeb kuu valik.",
    ],
    flood: [
      "Süsteem, milles {city} asub, on {belt}. Seda, mida jõgi siin kannab, määrab ennekõike see süsteem – sajurežiim, mis jõge toidab – ja alles seejärel viimaste päevade ilm.",
      "Laiuskraadil {lat} on valitsev tsirkulatsioon {belt}; ülalolevad vooluhulga näitajad on selle nädala näidud jõest, mida see muster toidab.",
      "Jõe veetase on siin aeglane vastus kiirele küsimusele: seda, kuidas vesi aasta jooksul siia jõuab, otsustab {belt}, kuhu {city} oma laiuskraadi tõttu jääb.",
    ],
    longrange: [
      "Laiuskraadil {lat} muutub päevavalguse hulk aasta jooksul {swing} tunni võrra ning 35 päeva pikkuses aknas on just see hooajaline nihe osa sellest, mida pikaajaline signaal üldse mõõdab.",
      "{city} asub laiuskraadil {lat}. Seal toetub 35-päevane väljavaade hooajalisele käigule – kesksuvel {maxDay} tundi päevavalgust, kesktalvel {minDay} tundi – ja seda käiku tunnevad mudelid täpselt.",
      "Mida kaugemale prognoos ulatub, seda rohkem on selles hooaega ja seda vähem ilma: linnas {city} jääb päevavalgus {minDay} ja {maxDay} tunni vahele ning just see kõver on see osa, mida keegi ennustama ei pea.",
    ],
    ski: [
      "{city} asub laiuskraadil {lat}: kesktalvel annab päev seal {minDay} tundi valgust, kesksuvel {maxDay} – raam, mille sisse mahuvad nii suusatõstukite lahtiolekuajad kui ka iga pikem laskumine.",
      "Laiuskraadil {lat} tõuseb keskpäevane päike võrdpäevsusel kuurordi {city} kohal {eqElev}° kõrgusele ja lühim päev kestab {minDay} tundi – just seepärast hoiavad varjulised nõlvad lund veel kaua pärast seda, kui päikesepoolsed on juba pehmeks läinud.",
      "Lumi teeb pealkirja, päevavalgus seab piiri: laiuskraadil {lat} on kesktalvel valgust {minDay} tundi, suve kõrgajal {maxDay}.",
    ],
    beach: [
      "{city} asub laiuskraadil {lat}, kus keskpäevane päike tõuseb kuu {solsticeMonth} pööripäeval {maxElev}° kõrgusele – seesama nurk on nii põletusohu kui ka vee hooajalise soojenemise taga.",
      "Laiuskraadil {lat} on rannapäeva käsutuses kesksuvel {maxDay} tundi päevavalgust ja kesktalvel {minDay} tundi, päikese tõustes kuni {maxElev}° kõrgusele.",
      "Päike seisab ranna {city} kohal kõrgeimalt {maxElev}° ja võrdpäevsusel {eqElev}°; see, kui soojaks vesi läheb, järgib sedasama nurka kuu või paari hilinemisega.",
    ],
    surf: [
      "{city} asub laiuskraadil {lat} ja seda ümbritsev tuulesüsteem on {belt} – just see teeb siia rannikule jõudva lainetuse, ükskõik mida kohalik tuul täna teeb.",
      "Laiuskraadil {lat} on valitsev tsirkulatsioon {belt}; siinne ummiklainetus tekib kaugel avamerel just selle süsteemi mõjul ja jõuab kohale päevi hiljem.",
      "Murdlainekoha {city} laineakna määrab {belt} – vöönd, kuhu laiuskraad selle paigutab; kohalik tuul otsustab, kui puhtana lainetus kohale jõuab, mitte seda, kas see üldse jõuab.",
    ],
    air: [
      "Õhukvaliteet on sama palju tuulutuse kui heitmete küsimus. Laiuskraadil {lat} on tsirkulatsioon, mis linna {city} läbi loputab, {belt} – see määrab, kui kiiresti kantakse minema see, mida linn õhku paiskab.",
      "Iga näidu taga on kaks püsivat suurust: valitsev tsirkulatsioon linna {city} kohal on {belt} ja keskpäevane päike tõuseb siin {solsticeMonth} paiku {maxElev} kraadini. Esimene juhib õhuvahetust, teine seda, kui kiiresti muudab valgus heitgaasid osooniks.",
      "Päike ulatub linna {city} kohal {solsticeMonth} {maxElev} kraadini ja võrdpäevsustel {eqElev} kraadini, ja just see nurk on fotokeemilise sudu mootor. Selle hajutab režiim, milles {city} laiuskraadil {lat} asub, ehk {belt}.",
    ],
    outdoor: [
      "Õues oldud aega piirab linnas {city} päevavalgus enne, kui seda piirab ilm. Laiuskraadil {lat} kestab pikim päev {maxDay} tundi ja lühim {minDay} – {swing} tunni vahe, mis kordub igal aastal, ütelgu prognoos mida tahes.",
      "Raam, millesse iga plaan siin mahub, on paigas: {city} asub laiuskraadil {lat}, nii et kasutatav valgus ulatub {minDay} tunnist aasta lühimal päeval {maxDay} tunnini pikimal. {solsticeMonth} paiku on aken kõige laiem ja siis otsustab päeva prognoos, mitte kell.",
      "Laiuskraadil {lat} kõigub päevavalgus linnas {city} {swing} tunni võrra aasta kahe otsa vahel – {minDay} ühes, {maxDay} teises. See on välisplaani see osa, mida kellelgi pole vaja ennustada; kõik muu on selle peale laotud ilm.",
    ],
    tomorrow: [
      "Kui kõrgele homne öö ja pärastlõuna vahel ronib, otsustab päikese kõrgus enne õhumassi: laiuskraadil {lat} ulatub keskpäevane päike {solsticeMonth} paiku {maxElev} kraadini ja võrdpäevsustel {eqElev} kraadini. Selge päev selle vahemiku ülaservas soojeneb palju tugevamalt kui selge päev alaservas.",
      "Üks päev ette on see ennustushorisont, millega mudel kõige paremini toime tuleb; seletada jääb seega raam: {city} asub laiuskraadil {lat}, päev kestab {minDay} kuni {maxDay} tundi ja keskpäevane päike peatub {maxElev} kraadi juures. Need kolm suurust määravad, kui palju soojust suudab siin koguda üksainus päev.",
      "Homse lagi on geomeetriline. Linna {city} kohal on päike kõige kõrgemal {maxElev} kraadi ja valgust jagub {minDay} kuni {maxDay} tunniks, sõltuvalt sellest, kuhu aastas homne langeb – ilm otsustab, kuhu nende piiride sees päev satub, mitte piire endid.",
    ],
    weekend: [
      "Kaks kõrvuti päeva asuvad praktiliselt aasta samas punktis, nii et laupäeva ja pühapäeva eristab linnas {city} mööduv ilm, mitte aastaaeg. Raam mõlema ümber: {lat}, päevavalgust {minDay} kuni {maxDay} tundi aasta jooksul.",
      "Nädalavahetus on lühim lõik, mille peal aastaaeg jääb praktiliselt muutumatuks. Laiuskraadil {lat} kõigub päevavalgus linnas {city} {swing} tunni võrra aasta kahe otsa vahel, kuid ühe päevapaari peal see kõver vaevu liigub – erinevus nende kahe vahel on puhas ilm.",
      "Mõlemad päevad jagavad sama aastaaja seadistust. {city} asub laiuskraadil {lat}, kus päev on pikimalt {maxDay} ja lühimalt {minDay} tundi; {solsticeMonth} paiku saab nädalavahetus aasta laiema valgusakna.",
    ],
    faq: [
      "Enamik sellest, mida linna {city} ilma kohta küsitakse, taandub asukohale. Laiuskraadil {lat} kestab päev kesktalvel {minDay} ja kesksuvel {maxDay} tundi ning just see kõikumine on raam, mille allolevad vastused sisuga täidavad.",
      "{city} asub laiuskraadil {lat} ja valitsev tsirkulatsioon on siin {belt}. Just seda süsteemi allolevad vastused kirjeldavadki: see määrab, kui kiiresti ilm siit läbi liigub, ja ühtlasi selle, kui kaugele ette seda üldse ennustada annab.",
      "Allolevad küsimused muutuvad koos päevaga, raam nende ümber mitte. Linna {city} kohal tõuseb keskpäevane päike kõrgeimalt {maxElev}° ja võrdpäevsustel {eqElev}° kõrgusele ning päevavalgust jagub {minDay} kuni {maxDay} tunniks.",
    ],
  },
  pl: {
    uv: [
      "{city} leży na {lat}. W przesileniu w miesiącu {solsticeMonth} południowe słońce wznosi się na {maxElev}° nad horyzont, a w równonoc stoi na {eqElev}° – o tym, jak wysoko sięgnie indeks UV, decyduje kąt padania promieni, nie temperatura powietrza.",
      "To, jak wysoko UV może tu sięgnąć, wynika z geometrii: na {lat} słońce w kulminacji osiąga {maxElev}°, a w równonoce {eqElev}°, i najdłuższy dzień trwa {maxDay} godziny.",
      "W kulminacji słońce stoi {maxElev}° nad miastem {city}, w okolicach przesilenia w miesiącu {solsticeMonth}, gdy dnia jest {maxDay} godziny – ten kąt jest sufitem dla indeksu UV.",
    ],
    solar: [
      "Instalacja dachowa w mieście {city} pracuje przy {maxDay} godzinach światła w pełni lata i {minDay} w pełni zimy, pod południowym słońcem sięgającym {maxElev}°.",
      "Geometria stojąca za tymi wartościami uzysku: na {lat} słońce kulminuje na {maxElev}°, a długość dnia waha się w ciągu roku między {maxDay} a {minDay} godziny.",
      "Uzysk paneli w mieście {city} podąża za kątem słońca – do {maxElev}° w przesileniu w miesiącu {solsticeMonth} i {eqElev}° w równonoc – w zakresie światła od {minDay} do {maxDay} godziny.",
    ],
    wind: [
      "{city} leży na {lat}, a układ wiatrów, w którym turbina naprawdę tu pracuje, to {belt} – tło, na którym działa, cokolwiek pokazuje prognoza jednego dnia.",
      "Na {lat} panującą cyrkulacją jest {belt}; wartości na wysokości piasty powyżej wahają się wokół właśnie tego tła, a nie dowolnego.",
      "Nad miastem {city} rządzącym reżimem wiatrowym jest {belt}, w który wstawia je szerokość geograficzna – przesunięcia sezonowe ruszają granicę, nie charakter.",
    ],
    belts: ["równikowa strefa ciszy", "strefa pasatów", "strefa wiatrów zachodnich średnich szerokości", "strefa wiatrów wschodnich okołobiegunowych"],
    farming: [
      "Fotoperiod to druga połowa sezonu wegetacyjnego: na {lat} miasto {city} ma {maxDay} godziny światła w przesileniu w miesiącu {solsticeMonth} i {minDay} na drugim końcu roku.",
      "{city} leży na {lat}, gdzie długość dnia zmienia się w ciągu roku od {minDay} do {maxDay} godziny – budżet światła, z którym musi sobie poradzić uprawa, cokolwiek robi gleba.",
      "Światło dnia w mieście {city} waha się między {maxDay} godziny w pełni lata a {minDay} w pełni zimy, i to wahanie decyduje, które rośliny dnia długiego i krótkiego w ogóle tu zakwitną.",
    ],
    heat: [
      "Sezon upałów w mieście {city} trwa {summerMonths}, gdy południowe słońce stoi {maxElev}° nad horyzontem – ta sama geometria, która podbija podane wyżej wskaźniki wilgotnego upału.",
      "Na {lat} ciepła połowa roku obejmuje okres {summerMonths}, a słońce kulminuje na {maxElev}°; stres cieplny to właśnie to, co takie słońce robi z organizmem, gdy dojdzie do tego jeszcze wilgoć.",
      "{city} gromadzi ciepło {summerMonths}, mając na to nawet {maxDay} godziny dziennego światła – a o tym, czy organizm zdąży się zregenerować, decydują noce.",
    ],
    fire: [
      "Sucha, sprzyjająca pożarom połowa roku w mieście {city} koncentruje się w okresie {summerMonths}, gdy słońce sięga {maxElev}°, a nad materiałem palnym pracuje nawet {maxDay} godziny dziennego światła.",
      "Na {lat} miasto {city} ma najdłuższe dni ({maxDay} godziny) i najwyższe słońce ({maxElev}°) w okresie {summerMonths} – i to właśnie wtedy drobny materiał palny najszybciej traci wilgoć.",
      "Pogoda pożarowa jest najpierw problemem wysychania materiału palnego, a dopiero potem problemem wiatru: w mieście {city} sezon przesychania trwa {summerMonths}, przy słońcu sięgającym {maxElev}°.",
    ],
    rain: [
      "O tym, jak zwykle nadchodzi tu deszcz, decyduje {belt}, w której leży miasto {city}: radar powyżej pokazuje najbliższe dwie godziny, a strefa – wzorzec, który za nimi stoi.",
      "Na {lat} panującą cyrkulacją jest {belt}; przelotne opady i fronty porządkuje tu właśnie ten układ, cokolwiek akurat robi pojedyncza komórka na radarze.",
      "Za reżim opadowy nad miastem {city} odpowiada {belt}. Przesunięcia sezonowe ruszają granicę tej strefy, ale nie to, jak powstają tu opady.",
    ],
    mountain: [
      "{city} leży na {lat}, gdzie letni dzień daje {maxDay} godziny światła na wczesny start, a zimowy {minDay} – ograniczenie, które przy planowaniu stoi ponad każdą izotermą zerową.",
      "Na {lat} południowe słońce sięga {maxElev}°, co nagrzewa nasłoneczniony stok znacznie mocniej, niż sugeruje temperatura powietrza; długość dnia waha się w ciągu roku od {minDay} do {maxDay} godziny.",
      "Za chłodzenie odpowiada wysokość nad poziomem morza – około 6,5 °C na 1000 m – ale o planowaniu decyduje długość dnia: {maxDay} godziny nad miastem {city} w pełni lata, {minDay} w pełni zimy.",
    ],
    soaring: [
      "Termika to silnik napędzany słońcem: na {lat} południowe słońce nad miastem {city} sięga {maxElev}° w przesileniu w miesiącu {solsticeMonth}, a dzień trwa {maxDay} godziny – to sufit nagrzania, na jakie może liczyć dzień szybowcowy.",
      "{city} leży na {lat}. Granicę tego, co może tu osiągnąć dzień termiczny, wyznacza wysokość słońca – najwyżej {maxElev}°, w równonoc {eqElev}° – i {maxDay} godziny światła, w których termika ma na to czas.",
      "Na {lat} sezon szybowcowy podąża za słońcem: {maxDay} godziny światła w pełni lata wobec {minDay} w pełni zimy, a południowe słońce sięga w kulminacji {maxElev}°.",
    ],
    confidence: [
      "Nad miastem {city} rozciąga się {belt}, a to, w jakiej strefie leży dane miejsce, należy do powodów, dla których w jednych częściach świata prognoza pozostaje wiarygodna na dłużej niż w innych.",
      "Na {lat} panującą cyrkulacją jest {belt}; rozrzut powyżej pokazuje, co modele robią z tym układem na kilka dni naprzód.",
      "To, jak daleko naprzód prognoza się utrzymuje, zależy od tego, co w ogóle wytwarza tutejszą pogodę. Nad miastem {city} jest to {belt}.",
    ],
    besttime: [
      "{city} leży na {lat}, gdzie różnica między najdłuższym a najkrótszym dniem wynosi {swing} godziny – to najprostsza miara tego, jak ostro dzieli się tutaj rok na pory roku.",
      "Na {lat} południowe słońce wznosi się nad miastem {city} w przesileniu w miesiącu {solsticeMonth} na {maxElev}°, a w równonoc na {eqElev}°; ta rozpiętość jest ramą, w której osadzone są poniższe wartości miesiąc po miesiącu.",
      "Rok w mieście {city} rozpina się od {maxDay} godziny światła do {minDay} – to wahanie o {swing} godziny, a im większa ta różnica, tym bardziej liczy się wybór miesiąca.",
    ],
    flood: [
      "{city} – panującym tu układem jest {belt}. O tym, ile niesie tutejsza rzeka, decyduje najpierw właśnie ten układ – reżim opadowy, który ją zasila – a dopiero potem pogoda ostatnich kilku dni.",
      "Na {lat} panującą cyrkulacją jest {belt}; podane wyżej wartości przepływu to odczyt z tego tygodnia dla rzeki, którą zasila właśnie ta cyrkulacja.",
      "{city}: poziom rzeki jest tu powolną odpowiedzią na szybkie pytanie – {belt}, czyli układ wyznaczony przez tutejszą szerokość geograficzną, decyduje o tym, jak woda napływa w skali roku.",
    ],
    longrange: [
      "Na {lat} długość dnia zmienia się w ciągu roku o {swing} godziny, a w oknie 35 dni to sezonowe przesunięcie jest częścią tego, co mierzy każdy sygnał długoterminowy.",
      "{city} leży na {lat}. Prognoza na 35 dni nakłada się tam na roczny rytm, który modele znają dokładnie: {maxDay} godziny światła w pełni lata i {minDay} w pełni zimy.",
      "Im dalej sięga prognoza, tym więcej jest w niej pory roku, a mniej pogody: {city} ma od {minDay} do {maxDay} godziny światła dziennego, a właśnie tej krzywej nikt nie musi przewidywać.",
    ],
    ski: [
      "{city} leży na {lat}: w środku zimy dzień daje tu {minDay} godziny światła, wobec {maxDay} w pełni lata – to rama, w której mieszczą się godziny pracy wyciągów i każdy długi zjazd.",
      "Na {lat} południowe słońce sięga w równonoc {eqElev}° nad ośrodkiem {city}, a najkrótszy dzień trwa {minDay} godziny – dlatego stoki zacienione trzymają śnieg długo po tym, jak te wystawione na słońce zrobią się miękkie.",
      "Śnieg jest tu tematem głównym, a długość dnia ograniczeniem: {minDay} godziny światła w środku zimy na {lat}, {maxDay} w szczycie lata.",
    ],
    beach: [
      "{city} leży na {lat}, gdzie w przesileniu w miesiącu {solsticeMonth} południowe słońce wznosi się na {maxElev}° – ten sam kąt stoi za ryzykiem oparzenia i za sezonowym ociepleniem wody.",
      "Na {lat} dzień na plaży ma do dyspozycji {maxDay} godziny światła w pełni lata i {minDay} w środku zimy, przy słońcu sięgającym {maxElev}°.",
      "Słońce nad plażą {city} kulminuje na {maxElev}°, a w równonoc stoi na {eqElev}° – temperatura wody podąża za tym samym kątem, z opóźnieniem miesiąca lub dwóch.",
    ],
    surf: [
      "{city} leży na {lat}, a układ wiatrów, który tworzy falę docierającą do tego wybrzeża, to {belt} – cokolwiek robi dziś wiatr miejscowy.",
      "Na {lat} panującą cyrkulacją jest {belt}; martwa fala powstaje tu daleko od brzegu w tym właśnie układzie i dociera po kilku dniach.",
      "O tym, jaka fala tu w ogóle dociera, decyduje {belt}, do której {city} należy już samą swoją szerokością geograficzną – miejscowy wiatr rozstrzyga tylko, jak czysta fala przychodzi, a nie czy przychodzi.",
    ],
    air: [
      "Jakość powietrza to w równym stopniu kwestia przewietrzania co emisji. Na {lat} cyrkulacja, która przepłukuje miasto {city}, to {belt} – ona decyduje, jak szybko znika to, co miasto wypuszcza w powietrze.",
      "Za każdym odczytem stoją dwie stałe wielkości: dominująca cyrkulacja nad miastem {city} to {belt}, a południowe słońce wznosi się tu do {maxElev}° w okolicach {solsticeMonth}. Pierwsza rządzi przewietrzaniem, drugie tym, jak szybko światło zamienia spaliny w ozon.",
      "Słońce sięga nad miastem {city} {maxElev}° w {solsticeMonth} i {eqElev}° w równonoce, a ten kąt jest silnikiem smogu fotochemicznego. Rozprasza go reżim, w którym {city} leży na {lat}, czyli {belt}.",
    ],
    outdoor: [
      "Czas spędzony na zewnątrz ogranicza w mieście {city} najpierw światło dnia, a dopiero potem pogoda. Na {lat} najdłuższy dzień trwa {maxDay} godzin, a najkrótszy {minDay} – różnica {swing} godzin, która powtarza się co roku, cokolwiek mówi prognoza.",
      "Rama, w której mieści się tu każdy plan, jest stała: {city} leży na {lat}, więc użyteczne światło sięga od {minDay} godzin w najkrótszym dniu roku do {maxDay} w najdłuższym. W okolicach {solsticeMonth} okno jest najszersze i wtedy o dniu decyduje prognoza, a nie zegar.",
      "Na {lat} światło dnia w mieście {city} waha się o {swing} godzin między dwoma końcami roku – {minDay} na jednym, {maxDay} na drugim. To ta część planu na zewnątrz, której nikt nie musi przewidywać; reszta to pogoda położona na wierzchu.",
    ],
    tomorrow: [
      "Jak wysoko jutro wejdzie między nocą a popołudniem, decyduje wysokość słońca, zanim zdecyduje o tym masa powietrza: na {lat} południowe słońce sięga {maxElev}° w okolicach {solsticeMonth} i {eqElev}° w równonoce. Pogodny dzień w górnej części tego zakresu nagrzewa się o wiele mocniej niż pogodny dzień w dolnej.",
      "Jeden dzień naprzód to horyzont, z którym prognoza radzi sobie najlepiej; do wyjaśnienia zostaje więc rama: {city} leży na {lat}, dzień trwa od {minDay} do {maxDay} godzin, a południowe słońce zatrzymuje się na {maxElev}°. Te trzy wielkości ustalają, ile ciepła może tu zebrać pojedynczy dzień.",
      "Pułap jutrzejszego dnia jest geometryczny. Nad miastem {city} słońce nie przekracza {maxElev}°, a światło trwa od {minDay} do {maxDay} godzin zależnie od pory roku – pogoda decyduje, gdzie w tych granicach wyląduje dzień, a nie o samych granicach.",
    ],
    weekend: [
      "Dwa dni obok siebie znajdują się praktycznie w tym samym punkcie roku, więc to, co dzieli sobotę od niedzieli w mieście {city}, to przechodząca pogoda, a nie pora roku. Rama wokół obu: {lat}, ze światłem dnia od {minDay} do {maxDay} godzin w ciągu roku.",
      "Weekend to najkrótszy odcinek, na którym pora roku pozostaje praktycznie stała. Na {lat} światło dnia w mieście {city} waha się o {swing} godzin między dwoma końcami roku, ale na jednej parze dni ta krzywa ledwie drgnie – różnica między nimi to czysta pogoda.",
      "Oba dni mają to samo ustawienie sezonowe. {city} leży na {lat}, gdzie dzień trwa najwyżej {maxDay} godzin, a najkrócej {minDay}; w okolicach {solsticeMonth} weekend dostaje najszersze okno światła w całym roku.",
    ],
    faq: [
      "Większość pytań o pogodę w mieście {city} sprowadza się do jego położenia. Na {lat} dzień trwa od {minDay} godziny w środku zimy do {maxDay} w pełni lata, a to wahanie jest ramą, którą wypełnia każda z poniższych odpowiedzi.",
      "{city} leży na {lat}, a rządzącą tu cyrkulacją jest {belt}. To właśnie ten układ opisują poniższe odpowiedzi: decyduje o tym, jak szybko pogoda przechodzi przez to miejsce, a wraz z tym, jak daleko naprzód da się ją przewidzieć.",
      "Poniższe pytania zmieniają się z dnia na dzień, rama wokół nich – nie. Nad miastem {city} słońce sięga w kulminacji {maxElev}°, a w równonoce {eqElev}°, przy długości dnia od {minDay} do {maxDay} godziny.",
    ],
  },
  cs: {
    uv: [
      "{city} leží na {lat}. Při slunovratu v měsíci {solsticeMonth} vystoupá polední slunce {maxElev}° nad obzor a při rovnodennosti stojí {eqElev}° vysoko – o tom, kam až vystoupá UV index, rozhoduje výška slunce, ne teplota vzduchu.",
      "Kam až tu UV může vystoupat, plyne z geometrie: na {lat} dosahuje slunce v kulminaci {maxElev}° a při rovnodennostech {eqElev}°, a nejdelší den trvá {maxDay} hodiny.",
      "V kulminaci stojí slunce {maxElev}° nad městem {city}, kolem slunovratu v měsíci {solsticeMonth}, kdy je světlo {maxDay} hodiny – tento úhel je stropem pro zdejší UV index.",
    ],
    solar: [
      "Střešní instalace ve městě {city} pracuje s {maxDay} hodinami světla v létě a {minDay} hodinami v zimě, pod poledním sluncem, které dosahuje {maxElev}°.",
      "Geometrie za těmito výnosy: na {lat} kulminuje slunce ve výšce {maxElev}° a délka dne se v průběhu roku pohybuje mezi {maxDay} a {minDay} hodinami.",
      "Výnos panelů ve městě {city} sleduje výšku slunce – až {maxElev}° při slunovratu v měsíci {solsticeMonth} a {eqElev}° při rovnodennosti – v rozmezí světla od {minDay} do {maxDay} hodin.",
    ],
    wind: [
      "{city} leží na {lat} a větrný systém, ve kterém tu turbína skutečně pracuje, je {belt} – pozadí, proti němuž běží, ať předpověď jednoho dne ukazuje cokoli.",
      "Na {lat} je převládající cirkulací {belt}; hodnoty ve výšce hlavy rotoru výše kolísají právě kolem tohoto pozadí, ne kolem náhodného.",
      "Nad městem {city} je vládnoucím větrným režimem {belt}, do něhož je zeměpisná šířka staví – sezónní posuny hýbou hranicí, ne charakterem.",
    ],
    belts: ["rovníkové pásmo bezvětří", "pásmo pasátů", "pásmo západních větrů středních šířek", "pásmo polárních východních větrů"],
    farming: [
      "Fotoperioda je druhá polovina vegetační sezóny: na {lat} má {city} při slunovratu v měsíci {solsticeMonth} {maxDay} hodiny světla a na opačném konci roku {minDay}.",
      "{city} leží na {lat}, kde se délka dne během roku pohybuje od {minDay} do {maxDay} hodin – světelný rozpočet, se kterým si plodina musí vystačit, ať půda dělá cokoli.",
      "Denní světlo ve městě {city} kolísá mezi {maxDay} hodinami v létě a {minDay} v zimě, a právě toto kolísání rozhoduje, které dlouhodenní a krátkodenní plodiny tu vůbec vykvetou.",
    ],
    heat: [
      "Sezóna veder ve městě {city} trvá {summerMonths}, kdy polední slunce stojí {maxElev}° nad obzorem – tatáž geometrie, která žene nahoru výše uvedené indexy vlhkého horka.",
      "Na {lat} připadá teplá polovina roku na období {summerMonths} a slunce kulminuje ve výšce {maxElev}°; tepelný stres je to, co takové slunce udělá s tělem, jakmile se k němu přidá vlhkost.",
      "{city} hromadí teplo {summerMonths} a má na to až {maxDay} hodiny denního světla – a o tom, jestli se tělo stihne zotavit, rozhodují noci.",
    ],
    fire: [
      "Suchá, k požárům náchylná polovina roku ve městě {city} se soustředí do období {summerMonths}, kdy slunce dosahuje {maxElev}° a na hořlavém materiálu pracuje až {maxDay} hodiny denního světla.",
      "Na {lat} má {city} nejdelší dny ({maxDay} hodiny) a nejvyšší slunce ({maxElev}°) v období {summerMonths} – a právě tehdy ztrácí jemný hořlavý materiál vlhkost nejrychleji.",
      "Požární počasí je nejprve problémem vysychání hořlavého materiálu a teprve potom problémem větru: ve městě {city} trvá období vysychání {summerMonths} a slunce přitom stojí až {maxElev}° vysoko.",
    ],
    rain: [
      "O tom, jak sem déšť obvykle přichází, rozhoduje {belt}, ve kterém město {city} leží: radar výše ukazuje nejbližší dvě hodiny, pásmo pak ráz, který za nimi stojí.",
      "Na {lat} je převládající cirkulací {belt}; přeháňky a fronty tu organizuje právě tento systém, ať už jedna buňka na radaru dělá cokoli.",
      "Za srážkový režim nad městem {city} odpovídá {belt}. Sezónní posuny hýbou hranicí tohoto pásma, ale ne tím, jak tu srážky vznikají.",
    ],
    mountain: [
      "{city} leží na {lat}, kde letní den dává {maxDay} hodiny světla na brzký start a zimní {minDay} – omezení, které při plánování stojí nad každou nulovou izotermou.",
      "Na {lat} dosahuje polední slunce {maxElev}°, což svah obrácený ke slunci zahřeje mnohem víc, než napovídá teplota vzduchu; denního světla je během roku od {minDay} do {maxDay} hodiny.",
      "Chlazení má na starosti nadmořská výška, zhruba 6,5 °C na 1000 m; plánování má na starosti délka dne: {maxDay} hodiny nad městem {city} uprostřed léta, {minDay} uprostřed zimy.",
    ],
    soaring: [
      "Termika je motor poháněný sluncem: na {lat} vystoupá polední slunce nad městem {city} při slunovratu v měsíci {solsticeMonth} na {maxElev}° a den trvá {maxDay} hodiny – to je strop toho, kolik tepla může plachtařský den dostat.",
      "{city} leží na {lat}. Hranici toho, kam až tu může plachtařský den dosáhnout, určuje výška slunce – nejvýš {maxElev}°, při rovnodennosti {eqElev}° – a {maxDay} hodiny světla, ve kterých na to má čas.",
      "Na {lat} sleduje plachtařská sezóna slunce: {maxDay} hodiny světla uprostřed léta oproti {minDay} uprostřed zimy, s poledním sluncem, které v kulminaci vystoupá až na {maxElev}°.",
    ],
    confidence: [
      "Nad městem {city} se rozprostírá {belt} – a to, do kterého pásma místo spadá, patří k důvodům, proč předpověď v některých částech světa zůstává spolehlivá na delší dobu dopředu než v jiných.",
      "Na {lat} je převládající cirkulací {belt}; rozptyl výše ukazuje, co z tohoto systému modely na několik dní dopředu udělají.",
      "Jak daleko dopředu předpověď vydrží, závisí na tom, co za zdejším počasím vůbec stojí. Nad městem {city} je to {belt}.",
    ],
    besttime: [
      "{city} leží na {lat}, kde je mezi nejdelším a nejkratším dnem rozdíl {swing} hodiny – nejjednodušší míra toho, jak ostře se tu rok dělí na roční období.",
      "Na {lat} vystoupá polední slunce nad městem {city} při slunovratu v měsíci {solsticeMonth} na {maxElev}° a při rovnodennosti na {eqElev}°; toto rozpětí je rámem, do něhož jsou zasazeny níže uvedené hodnoty měsíc po měsíci.",
      "Rok ve městě {city} se rozpíná od {maxDay} hodiny světla do {minDay} – výkyv o {swing} hodiny; čím je ten rozdíl větší, tím víc záleží na volbě měsíce.",
    ],
    flood: [
      "{city} – převládajícím systémem je tu {belt}. Co zdejší řeka nese, určuje nejprve právě tento systém – srážkový režim, který ji napájí – a teprve potom počasí posledních několika dnů.",
      "Na {lat} je převládající cirkulací {belt}; hodnoty průtoku uvedené výše jsou tím, co tento týden ukazuje řeka, kterou tato cirkulace napájí.",
      "{city}: výška hladiny je tu pomalou odpovědí na rychlou otázku – {belt}, tedy systém daný zdejší zeměpisnou šířkou, rozhoduje o tom, jak sem voda během roku přichází.",
    ],
    longrange: [
      "Na {lat} se délka dne během roku mění o {swing} hodiny a v okně 35 dnů je tento sezónní posun součástí toho, co každý dlouhodobý signál měří.",
      "{city} leží na {lat}. Předpověď na 35 dnů tam stojí na ročním chodu, který modely znají přesně: {maxDay} hodiny světla uprostřed léta a {minDay} uprostřed zimy.",
      "Čím dál dopředu předpověď sahá, tím víc je v ní ročního období a tím míň počasí: denní světlo se ve městě {city} pohybuje mezi {minDay} a {maxDay} hodinami a právě tuto křivku nemusí nikdo předpovídat.",
    ],
    ski: [
      "{city} leží na {lat}: uprostřed zimy má den {minDay} hodiny světla, uprostřed léta {maxDay} – rámec, do něhož se vejde provoz lanovek i každý dlouhý sjezd.",
      "Na {lat} vystoupá polední slunce nad střediskem {city} při rovnodennosti na {eqElev}° a nejkratší den trvá {minDay} hodiny – proto zastíněné svahy drží sníh dlouho poté, co ty přivrácené ke slunci změknou.",
      "Sníh je to hlavní, délka dne to omezující: {minDay} hodiny světla uprostřed zimy na {lat}, {maxDay} na vrcholu léta.",
    ],
    beach: [
      "{city} leží na {lat}, kde polední slunce při slunovratu v měsíci {solsticeMonth} vystoupá na {maxElev}° – týž úhel stojí za rizikem spálení i za sezónním prohříváním vody.",
      "Na {lat} má den na pláži {maxDay} hodiny světla uprostřed léta a {minDay} uprostřed zimy, přičemž slunce vystoupá až na {maxElev}°.",
      "Slunce nad pláží {city} kulminuje ve výšce {maxElev}° a při rovnodennosti stojí {eqElev}° vysoko; teplota vody sleduje týž úhel, jen o měsíc až dva pozadu.",
    ],
    surf: [
      "{city} leží na {lat} a větrný systém, který vytváří vlnění doléhající na toto pobřeží, je {belt} – ať dnešní místní vítr dělá cokoli.",
      "Na {lat} je převládající cirkulací {belt}; mrtvé vlnění tu vzniká daleko na moři právě v tomto systému a přichází o několik dní později.",
      "O tom, jaké vlnění sem vůbec dorazí, rozhoduje {belt}, do něhož {city} spadá už svou zeměpisnou šířkou – místní vítr určuje jen to, jak čisté vlny přijdou, ne jestli přijdou.",
    ],
    air: [
      "Kvalita ovzduší je stejně tak otázkou provětrávání jako emisí. Na {lat} je cirkulace, která město {city} proplachuje, {belt} – ta rozhoduje, jak rychle je zase odneseno to, co město vypustí do vzduchu.",
      "Za každou hodnotou stojí dvě pevné veličiny: převládající cirkulace nad městem {city} je {belt} a polední slunce zde stoupá na {maxElev}° kolem {solsticeMonth}. První řídí provětrávání, druhé to, jak rychle světlo mění výfukové plyny v ozon.",
      "Slunce dosahuje nad městem {city} {maxElev}° v {solsticeMonth} a {eqElev}° o rovnodennostech a právě tento úhel je motorem fotochemického smogu. Rozptyluje jej režim, ve kterém {city} na {lat} leží, tedy {belt}.",
    ],
    outdoor: [
      "Čas venku omezuje ve městě {city} nejprve denní světlo a teprve potom počasí. Na {lat} trvá nejdelší den {maxDay} hodin a nejkratší {minDay} – rozdíl {swing} hodin, který se opakuje každý rok, ať předpověď říká cokoli.",
      "Rámec, do kterého se tu vejde každý plán, je pevný: {city} leží na {lat}, využitelné světlo tedy sahá od {minDay} hodin v nejkratším dni roku po {maxDay} v nejdelším. Kolem {solsticeMonth} je okno nejširší a tehdy o dni rozhoduje předpověď, ne hodiny.",
      "Na {lat} kolísá denní světlo ve městě {city} o {swing} hodin mezi oběma konci roku – {minDay} na jednom, {maxDay} na druhém. To je ta část plánu venku, kterou nikdo nemusí předpovídat; zbytek je počasí položené navrch.",
    ],
    tomorrow: [
      "Jak vysoko zítřek vystoupá mezi nocí a odpolednem, rozhoduje výška slunce dřív než vzduchová hmota: na {lat} polední slunce dosahuje {maxElev}° kolem {solsticeMonth} a {eqElev}° o rovnodennostech. Jasný den v horní části tohoto rozpětí se prohřeje mnohem víc než jasný den ve spodní.",
      "Jeden den dopředu je horizont, který předpověď zvládá nejlépe; k vysvětlení tak zbývá rámec: {city} leží na {lat}, den trvá mezi {minDay} a {maxDay} hodinami a polední slunce se zastaví na {maxElev}°. Tyto tři veličiny určují, kolik tepla tu jediný den nabere.",
      "Strop zítřka je geometrický. Nad městem {city} slunce nepřekročí {maxElev}° a světlo trvá mezi {minDay} a {maxDay} hodinami podle ročního období – počasí rozhoduje, kam v těchto mezích den dopadne, ne o mezích samotných.",
    ],
    weekend: [
      "Dva dny vedle sebe leží prakticky ve stejném bodě roku, takže co ve městě {city} odděluje sobotu od neděle, je procházející počasí, ne roční doba. Rámec kolem obou: {lat}, se světlem mezi {minDay} a {maxDay} hodinami během roku.",
      "Víkend je nejkratší úsek, na kterém zůstává roční doba prakticky konstantní. Na {lat} kolísá denní světlo ve městě {city} o {swing} hodin mezi oběma konci roku, ale na jediné dvojici dnů se ta křivka sotva pohne – rozdíl mezi nimi je čisté počasí.",
      "Oba dny sdílejí stejné sezónní nastavení. {city} leží na {lat}, kde den trvá nejvýš {maxDay} hodin a nejméně {minDay}; kolem {solsticeMonth} dostane víkend nejširší světelné okno celého roku.",
    ],
    faq: [
      "Většina otázek o počasí ve městě {city} se nakonec vrací k tomu, kde město leží. Na {lat} sahá délka dne od {minDay} hodin uprostřed zimy do {maxDay} uprostřed léta a právě tento výkyv je rámem, který každá odpověď níže vyplňuje.",
      "{city} leží na {lat} a převládající cirkulací je tu {belt}. Právě tuto cirkulaci odpovědi níže popisují: určuje, jak rychle tudy počasí táhne, a tím i to, jak daleko dopředu se dá cokoli z něj předpovědět.",
      "Odpovědi níže se mění den ode dne, rámec kolem nich zůstává stejný. Nad městem {city} vystoupá polední slunce nejvýš na {maxElev}° a o rovnodennostech na {eqElev}°, přičemž denního světla je od {minDay} do {maxDay} hodin.",
    ],
  },
  sk: {
    uv: [
      "{city} leží na {lat}. Pri slnovrate v mesiaci {solsticeMonth} vystúpi poludňajšie slnko {maxElev}° nad obzor a pri rovnodennosti stojí {eqElev}° vysoko – o tom, kam až vystúpi UV index, rozhoduje výška slnka, nie teplota vzduchu.",
      "Kam až tu UV môže vystúpiť, vyplýva z geometrie: na {lat} dosahuje slnko v kulminácii {maxElev}° a pri rovnodennostiach {eqElev}°, a najdlhší deň trvá {maxDay} hodiny.",
      "V kulminácii stojí slnko {maxElev}° nad mestom {city}, okolo slnovratu v mesiaci {solsticeMonth}, keď je svetlo {maxDay} hodiny – tento uhol je stropom pre tunajší UV index.",
    ],
    solar: [
      "Strešná inštalácia v meste {city} pracuje s {maxDay} hodinami svetla v lete a {minDay} hodinami v zime, pod poludňajším slnkom, ktoré dosahuje {maxElev}°.",
      "Geometria za týmito výnosmi: na {lat} kulminuje slnko vo výške {maxElev}° a dĺžka dňa sa počas roka pohybuje medzi {maxDay} a {minDay} hodinami.",
      "Výnos panelov v meste {city} sleduje výšku slnka – až {maxElev}° pri slnovrate v mesiaci {solsticeMonth} a {eqElev}° pri rovnodennosti – v rozmedzí svetla od {minDay} do {maxDay} hodín.",
    ],
    wind: [
      "{city} leží na {lat} a veterný systém, v ktorom tu turbína skutočne pracuje, je {belt} – pozadie, proti ktorému beží, nech predpoveď jedného dňa ukazuje čokoľvek.",
      "Na {lat} je prevládajúcou cirkuláciou {belt}; hodnoty vo výške náboja vyššie kolíšu práve okolo tohto pozadia, nie okolo náhodného.",
      "Nad mestom {city} je vládnucim veterným režimom {belt}, do ktorého ho stavia zemepisná šírka – sezónne posuny hýbu hranicou, nie charakterom.",
    ],
    belts: ["rovníkové pásmo bezvetria", "pásmo pasátov", "pásmo západných vetrov stredných šírok", "pásmo polárnych východných vetrov"],
    farming: [
      "Fotoperióda je druhá polovica vegetačnej sezóny: na {lat} má {city} pri slnovrate v mesiaci {solsticeMonth} {maxDay} hodiny svetla a na opačnom konci roka {minDay}.",
      "{city} leží na {lat}, kde sa dĺžka dňa počas roka pohybuje od {minDay} do {maxDay} hodín – svetelný rozpočet, s ktorým si plodina musí vystačiť, nech pôda robí čokoľvek.",
      "Denné svetlo v meste {city} kolíše medzi {maxDay} hodinami v lete a {minDay} v zime, a práve toto kolísanie rozhoduje, ktoré dlhodenné a krátkodenné plodiny tu vôbec zakvitnú.",
    ],
    heat: [
      "Sezóna horúčav v meste {city} trvá {summerMonths}, keď poludňajšie slnko stojí {maxElev}° nad obzorom – tá istá geometria, ktorá ženie nahor vyššie uvedené indexy vlhkej horúčavy.",
      "Na {lat} pripadá teplá polovica roka na obdobie {summerMonths} a slnko kulminuje vo výške {maxElev}°; tepelný stres je to, čo také slnko urobí s telom, len čo sa k nemu pridá vlhkosť.",
      "{city} hromadí teplo {summerMonths} a má na to až {maxDay} hodiny denného svetla – a o tom, či sa telo stihne zotaviť, rozhodujú noci.",
    ],
    fire: [
      "Suchá, na požiare náchylná polovica roka v meste {city} sa sústreďuje do obdobia {summerMonths}, keď slnko dosahuje {maxElev}° a na horľavom materiáli pracuje až {maxDay} hodiny denného svetla.",
      "Na {lat} má {city} najdlhšie dni ({maxDay} hodiny) a najvyššie slnko ({maxElev}°) v období {summerMonths} – a práve vtedy stráca jemný horľavý materiál vlhkosť najrýchlejšie.",
      "Požiarne počasie je najprv problémom vysychania horľavého materiálu a až potom problémom vetra: v meste {city} trvá obdobie vysychania {summerMonths} a slnko pritom stojí až {maxElev}° vysoko.",
    ],
    rain: [
      "O tom, ako sem dážď zvyčajne prichádza, rozhoduje {belt}, v ktorom mesto {city} leží: radar vyššie ukazuje najbližšie dve hodiny, pásmo zasa ráz, ktorý za nimi stojí.",
      "Na {lat} je prevládajúcou cirkuláciou {belt}; prehánky a fronty tu organizuje práve tento systém, nech už jedna bunka na radare robí čokoľvek.",
      "Za zrážkový režim nad mestom {city} zodpovedá {belt}. Sezónne posuny hýbu hranicou tohto pásma, ale nie tým, ako tu zrážky vznikajú.",
    ],
    mountain: [
      "{city} leží na {lat}, kde letný deň dáva {maxDay} hodiny svetla na skorý štart a zimný {minDay} – obmedzenie, ktoré pri plánovaní stojí nad každou nulovou izotermou.",
      "Na {lat} dosahuje poludňajšie slnko {maxElev}°, čo svah obrátený k slnku zohreje oveľa viac, než napovedá teplota vzduchu; denného svetla je počas roka od {minDay} do {maxDay} hodiny.",
      "Chladenie má na starosti nadmorská výška, zhruba 6,5 °C na 1000 m; plánovanie má na starosti dĺžka dňa: {maxDay} hodiny nad mestom {city} uprostred leta, {minDay} uprostred zimy.",
    ],
    soaring: [
      "Termika je motor poháňaný slnkom: na {lat} vystúpi poludňajšie slnko nad mestom {city} pri slnovrate v mesiaci {solsticeMonth} na {maxElev}° a deň trvá {maxDay} hodiny – to je strop toho, koľko tepla môže plachtársky deň dostať.",
      "{city} leží na {lat}. Hranicu toho, kam až tu môže plachtársky deň dosiahnuť, určuje výška slnka – nanajvýš {maxElev}°, pri rovnodennosti {eqElev}° – a {maxDay} hodiny svetla, v ktorých na to má čas.",
      "Na {lat} sleduje plachtárska sezóna slnko: {maxDay} hodiny svetla uprostred leta oproti {minDay} uprostred zimy, s poludňajším slnkom, ktoré v kulminácii vystúpi až na {maxElev}°.",
    ],
    confidence: [
      "Nad mestom {city} sa rozprestiera {belt} – a to, do ktorého pásma miesto patrí, je jedným z dôvodov, prečo predpoveď v niektorých častiach sveta zostáva spoľahlivá na dlhší čas dopredu ako v iných.",
      "Na {lat} je prevládajúcou cirkuláciou {belt}; rozptyl vyššie ukazuje, čo z tohto systému modely na niekoľko dní dopredu urobia.",
      "Ako ďaleko dopredu predpoveď vydrží, závisí od toho, čo za tunajším počasím vôbec stojí. Nad mestom {city} je to {belt}.",
    ],
    besttime: [
      "{city} leží na {lat}, kde je medzi najdlhším a najkratším dňom rozdiel {swing} hodiny – najjednoduchšia miera toho, ako ostro sa tu rok delí na ročné obdobia.",
      "Na {lat} vystúpi poludňajšie slnko nad mestom {city} pri slnovrate v mesiaci {solsticeMonth} na {maxElev}° a pri rovnodennosti na {eqElev}°; toto rozpätie je rámom, do ktorého sú zasadené nižšie uvedené hodnoty mesiac po mesiaci.",
      "Rok v meste {city} sa rozpína od {maxDay} hodiny svetla do {minDay} – výkyv o {swing} hodiny; čím je ten rozdiel väčší, tým viac záleží na voľbe mesiaca.",
    ],
    flood: [
      "{city} – prevládajúcim systémom je tu {belt}. Čo tunajšia rieka nesie, určuje najprv práve tento systém – zrážkový režim, ktorý ju napája – a až potom počasie posledných niekoľkých dní.",
      "Na {lat} je prevládajúcou cirkuláciou {belt}; hodnoty prietoku uvedené vyššie sú tým, čo tento týždeň ukazuje rieka, ktorú táto cirkulácia napája.",
      "{city}: výška hladiny je tu pomalou odpoveďou na rýchlu otázku – {belt}, teda systém daný tunajšou zemepisnou šírkou, rozhoduje o tom, ako sem voda počas roka prichádza.",
    ],
    longrange: [
      "Na {lat} sa dĺžka dňa počas roka mení o {swing} hodiny a v okne 35 dní je tento sezónny posun súčasťou toho, čo každý dlhodobý signál meria.",
      "{city} leží na {lat}. Predpoveď na 35 dní tam stojí na ročnom chode, ktorý modely poznajú presne: {maxDay} hodiny svetla uprostred leta a {minDay} uprostred zimy.",
      "Čím ďalej dopredu predpoveď siaha, tým viac je v nej ročného obdobia a tým menej počasia: denné svetlo sa v meste {city} pohybuje medzi {minDay} a {maxDay} hodinami a práve túto krivku nemusí nikto predpovedať.",
    ],
    ski: [
      "{city} leží na {lat}: uprostred zimy má deň {minDay} hodiny svetla, uprostred leta {maxDay} – rámec, do ktorého sa zmestí prevádzka lanoviek aj každý dlhý zjazd.",
      "Na {lat} vystúpi poludňajšie slnko nad strediskom {city} pri rovnodennosti na {eqElev}° a najkratší deň trvá {minDay} hodiny – preto zatienené svahy držia sneh dlho po tom, čo tie privrátené k slnku zmäknú.",
      "Sneh je to hlavné, dĺžka dňa to obmedzujúce: {minDay} hodiny svetla uprostred zimy na {lat}, {maxDay} na vrchole leta.",
    ],
    beach: [
      "{city} leží na {lat}, kde poludňajšie slnko pri slnovrate v mesiaci {solsticeMonth} vystúpi na {maxElev}° – ten istý uhol stojí za rizikom spálenia aj za sezónnym prehrievaním vody.",
      "Na {lat} má deň na pláži {maxDay} hodiny svetla uprostred leta a {minDay} uprostred zimy, pričom slnko vystúpi až na {maxElev}°.",
      "Slnko nad plážou {city} kulminuje vo výške {maxElev}° a pri rovnodennosti stojí {eqElev}° vysoko; teplota vody sleduje ten istý uhol, len o mesiac či dva pozadu.",
    ],
    surf: [
      "{city} leží na {lat} a veterný systém, ktorý vytvára vlnenie doliehajúce na toto pobrežie, je {belt} – nech dnešný miestny vietor robí čokoľvek.",
      "Na {lat} je prevládajúcou cirkuláciou {belt}; mŕtve vlnenie tu vzniká ďaleko na mori práve v tomto systéme a prichádza o niekoľko dní neskôr.",
      "O tom, aké vlnenie sem vôbec dorazí, rozhoduje {belt}, do ktorého {city} patrí už svojou zemepisnou šírkou – miestny vietor určuje len to, aké čisté vlny prídu, nie či prídu.",
    ],
    air: [
      "Kvalita ovzdušia je rovnako otázkou prevetrávania ako emisií. Na {lat} je cirkulácia, ktorá mesto {city} preplachuje, {belt} – tá rozhoduje, ako rýchlo je zase odnesené to, čo mesto vypustí do vzduchu.",
      "Za každou hodnotou stoja dve pevné veličiny: prevládajúca cirkulácia nad mestom {city} je {belt} a poludňajšie slnko tu stúpa na {maxElev}° okolo {solsticeMonth}. Prvá riadi prevetrávanie, druhé to, ako rýchlo svetlo mení výfukové plyny na ozón.",
      "Slnko dosahuje nad mestom {city} {maxElev}° v {solsticeMonth} a {eqElev}° pri rovnodennostiach a práve tento uhol je motorom fotochemického smogu. Rozptyľuje ho režim, v ktorom {city} na {lat} leží, teda {belt}.",
    ],
    outdoor: [
      "Čas vonku obmedzuje v meste {city} najprv denné svetlo a až potom počasie. Na {lat} trvá najdlhší deň {maxDay} hodín a najkratší {minDay} – rozdiel {swing} hodín, ktorý sa opakuje každý rok, nech predpoveď hovorí čokoľvek.",
      "Rámec, do ktorého sa tu zmestí každý plán, je pevný: {city} leží na {lat}, využiteľné svetlo teda siaha od {minDay} hodín v najkratší deň roka po {maxDay} v najdlhší. Okolo {solsticeMonth} je okno najširšie a vtedy o dni rozhoduje predpoveď, nie hodiny.",
      "Na {lat} kolíše denné svetlo v meste {city} o {swing} hodín medzi oboma koncami roka – {minDay} na jednom, {maxDay} na druhom. To je tá časť plánu vonku, ktorú nikto nemusí predpovedať; zvyšok je počasie položené navrch.",
    ],
    tomorrow: [
      "Ako vysoko zajtrajšok vystúpi medzi nocou a popoludním, rozhoduje výška slnka skôr než vzduchová hmota: na {lat} poludňajšie slnko dosahuje {maxElev}° okolo {solsticeMonth} a {eqElev}° pri rovnodennostiach. Jasný deň v hornej časti tohto rozpätia sa prehreje oveľa viac než jasný deň v spodnej.",
      "Jeden deň dopredu je horizont, ktorý predpoveď zvláda najlepšie; na vysvetlenie tak zostáva rámec: {city} leží na {lat}, deň trvá medzi {minDay} a {maxDay} hodinami a poludňajšie slnko sa zastaví na {maxElev}°. Tieto tri veličiny určujú, koľko tepla tu jediný deň nazbiera.",
      "Strop zajtrajška je geometrický. Nad mestom {city} slnko neprekročí {maxElev}° a svetlo trvá medzi {minDay} a {maxDay} hodinami podľa ročného obdobia – počasie rozhoduje, kam v týchto medziach deň dopadne, nie o medziach samotných.",
    ],
    weekend: [
      "Dva dni vedľa seba ležia prakticky v tom istom bode roka, takže to, čo v meste {city} oddeľuje sobotu od nedele, je prechádzajúce počasie, nie ročné obdobie. Rámec okolo oboch: {lat}, so svetlom medzi {minDay} a {maxDay} hodinami počas roka.",
      "Víkend je najkratší úsek, na ktorom zostáva ročné obdobie prakticky konštantné. Na {lat} kolíše denné svetlo v meste {city} o {swing} hodín medzi oboma koncami roka, ale na jedinej dvojici dní sa tá krivka sotva pohne – rozdiel medzi nimi je čisté počasie.",
      "Oba dni zdieľajú rovnaké sezónne nastavenie. {city} leží na {lat}, kde deň trvá najviac {maxDay} hodín a najmenej {minDay}; okolo {solsticeMonth} dostane víkend najširšie svetelné okno celého roka.",
    ],
    faq: [
      "Väčšina otázok o počasí v meste {city} sa napokon vracia k tomu, kde toto miesto leží. Na {lat} sa deň predlžuje z {minDay} hodiny uprostred zimy na {maxDay} uprostred leta a práve tento výkyv je rámom, do ktorého každá odpoveď nižšie dopĺňa podrobnosti.",
      "{city} leží na {lat} a prevláda tu {belt}. Odpovede nižšie opisujú práve túto cirkuláciu: rozhoduje o tom, ako rýchlo tadiaľto počasie prechádza, a tým aj o tom, ako ďaleko dopredu sa z neho dá čokoľvek predpovedať.",
      "Otázky nižšie sa menia zo dňa na deň, rámec okolo nich nie. Nad mestom {city} stojí poludňajšie slnko v kulminácii {maxElev}° vysoko a pri rovnodennostiach {eqElev}°, pričom sa deň počas roka pohybuje medzi {minDay} a {maxDay} hodinami.",
    ],
  },
  sl: {
    uv: [
      "{city} leži na {lat}. Ob solsticiju v mesecu {solsticeMonth} se opoldansko sonce dvigne {maxElev}° nad obzorje, ob enakonočju pa stoji {eqElev}° visoko – o tem, kako visoko lahko seže indeks UV, odloča kot sonca in ne temperatura zraka.",
      "Kako visoko lahko UV tu seže, izhaja iz geometrije: na {lat} sonce v vrhuncu doseže {maxElev}° in ob enakonočjih {eqElev}°, najdaljši dan pa traja {maxDay} ure.",
      "V vrhuncu stoji sonce {maxElev}° nad krajem {city}, okoli solsticija v mesecu {solsticeMonth}, ko je svetlobe {maxDay} ure – ta kot je zgornja meja tukajšnjega indeksa UV.",
    ],
    solar: [
      "Strešna elektrarna v kraju {city} dela s {maxDay} urami svetlobe sredi poletja in {minDay} urami sredi zime, pod opoldanskim soncem, ki doseže {maxElev}°.",
      "Geometrija za temi donosi: na {lat} sonce kulminira pri {maxElev}°, dolžina dneva pa čez leto niha med {maxDay} in {minDay} urami.",
      "Donos panelov v kraju {city} sledi kotu sonca – do {maxElev}° ob solsticiju v mesecu {solsticeMonth} in {eqElev}° ob enakonočju – v razponu svetlobe od {minDay} do {maxDay} ur.",
    ],
    wind: [
      "{city} leži na {lat}, veterni sistem, v katerem turbina tu dejansko dela, pa je {belt} – ozadje, proti kateremu teče, karkoli že kaže napoved enega dne.",
      "Na {lat} je prevladujoča cirkulacija {belt}; vrednosti na višini pesta zgoraj nihajo prav okoli tega ozadja in ne okoli poljubnega.",
      "Nad krajem {city} je vladajoči vetrni režim {belt}, v katerega ga postavlja zemljepisna širina – sezonski premiki premikajo mejo, ne značaja.",
    ],
    belts: ["ekvatorialni pas brezvetrja", "pas pasatov", "pas zahodnikov srednjih širin", "pas polarnih vzhodnikov"],
    farming: [
      "Fotoperioda je druga polovica rastne dobe: na {lat} ima {city} ob solsticiju v mesecu {solsticeMonth} {maxDay} ure svetlobe in na nasprotnem koncu leta {minDay}.",
      "{city} leži na {lat}, kjer se dolžina dneva čez leto giblje od {minDay} do {maxDay} ur – svetlobni proračun, s katerim mora shajati posevek, karkoli počne tla.",
      "Dnevna svetloba v kraju {city} niha med {maxDay} urami sredi poletja in {minDay} sredi zime, in prav to nihanje odloča, katere dolgodnevne in kratkodnevne rastline tu sploh zacvetijo.",
    ],
    heat: [
      "Vročinska sezona v kraju {city} traja {summerMonths}, ko opoldansko sonce stoji {maxElev}° visoko – prav ta geometrija poganja indekse soparne vročine zgoraj.",
      "Na {lat} se topla polovica leta razteza {summerMonths}, sonce pa v vrhuncu doseže {maxElev}°; vročinski stres je tisto, kar to sonce naredi s telesom, ko se pridruži še vlaga.",
      "{city} kopiči vročino {summerMonths}, v dnevih, ki premorejo do {maxDay} ure svetlobe – o tem, ali si telo lahko opomore, pa odločajo noči.",
    ],
    fire: [
      "Suho polovico leta, dovzetno za požare, ima {city} {summerMonths}: takrat sonce doseže {maxElev}°, na gorivo pa deluje do {maxDay} ure dnevne svetlobe.",
      "Na {lat} ima {city} najdaljše dneve ({maxDay} ure) in najvišje sonce ({maxElev}°) {summerMonths} – to je okno, v katerem drobno gorivo najhitreje izgublja vlago.",
      "Požarno vreme je najprej vprašanje sušenja goriva in šele nato vprašanje vetra: v kraju {city} sušna doba teče {summerMonths}, ob soncu, ki se dvigne do {maxElev}°.",
    ],
    rain: [
      "O tem, kako dež v kraju {city} običajno prihaja, odloča {belt}: radar zgoraj kaže naslednji dve uri, vetrni pas pa vzorec za njima.",
      "Prevladujoča cirkulacija na {lat} je {belt}; ta sistem ureja tukajšnje plohe in fronte, karkoli počne posamezna celica na radarju.",
      "Za dežni režim nad krajem {city} je odgovoren {belt}. Sezonski premiki prestavljajo mejo tega pasu, ne pa načina, kako tu nastajajo padavine.",
    ],
    mountain: [
      "{city} leži na {lat}, kjer poletni dan ponudi {maxDay} ure svetlobe za zgodnji začetek, zimski pa {minDay} – omejitev pri načrtovanju, ki stoji nad vsako ničelno izotermo.",
      "Na {lat} opoldansko sonce doseže {maxElev}°, kar ogreje prisojno pobočje veliko bolj, kot bi kazala temperatura zraka; dnevne svetlobe je čez leto od {minDay} do {maxDay} ure.",
      "Ohlajanje opravi višina – približno 6,5 °C na 1000 m – načrtovanje pa dolžina dneva: {maxDay} ure sredi poletja nad krajem {city}, {minDay} sredi zime.",
    ],
    soaring: [
      "Termika je stroj, ki ga poganja sonce: na {lat} opoldansko sonce nad krajem {city} ob solsticiju v mesecu {solsticeMonth} doseže {maxElev}°, dan pa traja {maxDay} ure – to je zgornja meja segrevanja, s katerim lahko računa jadralni dan.",
      "{city} leži na {lat}. Kam lahko seže termični dan, omejujeta višina sonca – največ {maxElev}°, ob enakonočju {eqElev}° – in {maxDay} ure dnevne svetlobe, ki jih ima za to na voljo.",
      "Na {lat} jadralna sezona sledi soncu: {maxDay} ure svetlobe sredi poletja proti {minDay} sredi zime, opoldansko sonce pa se v vrhuncu povzpne na {maxElev}°.",
    ],
    confidence: [
      "Nad krajem {city} vlada {belt}; to, v katerem pasu kraj leži, je eden od razlogov, zakaj napoved ponekod po svetu ostaja zanesljiva dlje vnaprej kot drugod.",
      "Na {lat} je prevladujoča cirkulacija {belt}; razpršenost zgoraj je to, kar modeli iz tega sistema naredijo nekaj dni vnaprej.",
      "Kako daleč vnaprej napoved drži, je odvisno od tega, kaj sploh ustvarja vreme. Nad krajem {city} je to {belt}.",
    ],
    besttime: [
      "{city} leži na {lat}, kjer je razlika med najdaljšim in najkrajšim dnevom {swing} ure – najpreprostejše merilo za to, kako ostro se leto tu deli na letne čase.",
      "Na {lat} opoldansko sonce nad krajem {city} ob solsticiju v mesecu {solsticeMonth} doseže {maxElev}°, ob enakonočju pa {eqElev}°; ta razpon je okvir, v katerega so umeščene spodnje mesečne vrednosti.",
      "Leto v kraju {city} sega od {maxDay} ure dnevne svetlobe do {minDay} – razlika znaša {swing} ure, in čim širši je ta razmik, tem bolj šteje izbira meseca.",
    ],
    flood: [
      "Cirkulacija, v katero spada {city}, je {belt}. Koliko vode nosi tukajšnja reka, določa najprej ta sistem – padavinski režim, ki jo napaja – in šele nato vreme zadnjih nekaj dni.",
      "Na {lat} je prevladujoča cirkulacija {belt}; vrednosti pretoka zgoraj so odčitek tega tedna na reki, ki jo napaja prav ta vzorec.",
      "Vodostaji so počasen odgovor na hitro vprašanje: o tem, kako voda prihaja čez leto, odloča {belt}, kamor {city} sodi po svoji zemljepisni širini.",
    ],
    longrange: [
      "Na {lat} dolžina dneva čez leto niha za {swing} ure, v 35-dnevnem oknu pa je prav ta sezonski premik del tistega, kar meri vsak dolgoročni signal.",
      "{city} leži na {lat}. Vsaka 35-dnevna napoved tam sloni na sezonskem hodu, ki ga modeli poznajo natanko: {maxDay} ure svetlobe sredi poletja, {minDay} sredi zime.",
      "Dlje ko sega napoved, več je v njej letnega časa in manj vremena: {city} ima od {minDay} do {maxDay} ure dnevne svetlobe, prav te krivulje pa ni treba napovedovati nikomur.",
    ],
    ski: [
      "{city} leži na {lat}: sredi zime dan tam traja {minDay} ure, sredi poletja {maxDay} – okvir okoli obratovalnega časa žičnic in vsakega daljšega spusta.",
      "Na {lat}, kjer leži {city}, opoldansko sonce ob enakonočju doseže {eqElev}°, najkrajši dan pa traja {minDay} ure – zato osojna pobočja držijo sneg še dolgo potem, ko se je na prisojnih že zmehčal.",
      "Sneg je naslov, dolžina dneva pa omejitev: na {lat} je sredi zime svetlobe {minDay} ure, na vrhuncu poletja {maxDay}.",
    ],
    beach: [
      "{city} leži na {lat}, kjer se opoldansko sonce ob solsticiju v mesecu {solsticeMonth} povzpne na {maxElev}° – kot, za katerim stojita nevarnost sončnih opeklin in sezonska toplota vode.",
      "Na {lat} ima dan na plaži {maxDay} ure svetlobe sredi poletja in {minDay} sredi zime, sonce pa seže do {maxElev}°.",
      "Nad plažo {city} sonce kulminira pri {maxElev}° in ob enakonočju stoji {eqElev}° visoko; kako topla postane voda, sledi prav temu kotu, le mesec ali dva za njim.",
    ],
    surf: [
      "{city} leži na {lat}, kjer vlada {belt} – vetrni sistem, ki na to obalo pošilja valovanje, karkoli počne današnji krajevni veter.",
      "Na {lat} je prevladujoča cirkulacija {belt}; mrtvo valovanje tu nastane daleč na odprtem morju prav v tem sistemu in prispe šele čez nekaj dni.",
      "Kakšno valovanje pride do te obale, določa {belt}, v katerega {city} po svoji zemljepisni širini spada – krajevni veter odloča le, kako čisto valovanje pride, ne pa, ali sploh pride.",
    ],
    air: [
      "Kakovost zraka je prav toliko vprašanje prezračevanja kot izpustov. Na {lat} je kroženje, ki mesto {city} spira, {belt} – ono odloča, kako hitro odnese tisto, kar mesto spusti v zrak.",
      "Za vsako meritvijo stojita dve stalnici: prevladujoče kroženje nad mestom {city} je {belt}, opoldansko sonce pa se tu okoli {solsticeMonth} povzpne na {maxElev}°. Prvo ureja prezračevanje, drugo to, kako hitro svetloba izpuh spremeni v ozon.",
      "Sonce doseže nad mestom {city} {maxElev}° v {solsticeMonth} in {eqElev}° ob enakonočjih, in prav ta kot je motor fotokemičnega smoga. Razpršuje ga režim, v katerem {city} leži na {lat}, torej {belt}.",
    ],
    outdoor: [
      "Čas na prostem v mestu {city} omejuje dnevna svetloba, preden ga omeji vreme. Na {lat} traja najdaljši dan {maxDay} ur, najkrajši pa {minDay} – razlika {swing} ur, ki se ponovi vsako leto, karkoli pravi napoved.",
      "Okvir, v katerega se tu umesti vsak načrt, je stalen: {city} leži na {lat}, uporabna svetloba torej sega od {minDay} ur na najkrajši dan v letu do {maxDay} na najdaljši. Okoli {solsticeMonth} je okno najširše in takrat o dnevu odloča napoved, ne ura.",
      "Na {lat} dnevna svetloba v mestu {city} niha za {swing} ur med obema koncema leta – {minDay} na enem, {maxDay} na drugem. To je tisti del načrta na prostem, ki ga nikomur ni treba napovedovati; vse drugo je vreme, položeno vrh tega.",
    ],
    tomorrow: [
      "Kako visoko se jutri povzpne med nočjo in popoldnevom, odloča višina sonca prej kot zračna masa: na {lat} opoldansko sonce doseže {maxElev}° okoli {solsticeMonth} in {eqElev}° ob enakonočjih. Jasen dan v zgornjem delu tega razpona se ogreje veliko močneje kot jasen dan v spodnjem.",
      "En dan naprej je obzorje, ki ga napoved obvlada najbolje; pojasniti ostane torej okvir: {city} leži na {lat}, dan traja med {minDay} in {maxDay} urami, opoldansko sonce pa se ustavi pri {maxElev}°. Te tri količine določajo, koliko toplote lahko tu nabere en sam dan.",
      "Strop jutrišnjega dne je geometrijski. Nad mestom {city} sonce ne preseže {maxElev}°, svetloba pa traja med {minDay} in {maxDay} urami glede na letni čas – vreme odloča, kam znotraj teh meja pade dan, ne pa o mejah samih.",
    ],
    weekend: [
      "Dva dneva drug ob drugem sta praktično na isti točki leta, zato je tisto, kar v mestu {city} loči soboto od nedelje, mimoidoče vreme in ne letni čas. Okvir okoli obeh: {lat}, s svetlobo med {minDay} in {maxDay} urami čez leto.",
      "Konec tedna je najkrajši razpon, na katerem letni čas ostane praktično nespremenjen. Na {lat} dnevna svetloba v mestu {city} niha za {swing} ur med obema koncema leta, a čez en sam par dni se ta krivulja komaj premakne – razlika med njima je čisto vreme.",
      "Oba dneva si delita isto sezonsko nastavitev. {city} leži na {lat}, kjer dan traja največ {maxDay} ur in najmanj {minDay}; okoli {solsticeMonth} dobi konec tedna najširše okno svetlobe v vsem letu.",
    ],
    faq: [
      "Večina vprašanj o vremenu v kraju {city} se vrne k eni sami stvari: kje na svetu leži. Na {lat} dan traja od {minDay} ure sredi zime do {maxDay} sredi poletja, in prav to nihanje je okvir, ki ga odgovori spodaj zapolnjujejo.",
      "{city} leži na {lat}, v območju, kjer o vremenu odloča {belt}. Prav to kroženje je ozadje spodnjih odgovorov: določa, kako hitro vreme potuje čez kraj, in s tem, kako daleč vnaprej ga je sploh mogoče napovedati.",
      "Vprašanja spodaj se spreminjajo iz dneva v dan, okvir okoli njih pa ne. Nad krajem {city} se opoldansko sonce v vrhuncu povzpne na {maxElev}° in ob enakonočjih stoji {eqElev}° visoko, dnevne svetlobe pa je od {minDay} do {maxDay} ure.",
    ],
  },
  hr: {
    uv: [
      "{city} leži na {lat}. Za solsticija u mjesecu {solsticeMonth} podnevno se sunce penje {maxElev}° iznad obzora, a za ekvinocija stoji {eqElev}° visoko – o tome koliko visoko UV indeks može doseći odlučuje kut sunca, a ne temperatura zraka.",
      "Koliko visoko UV ovdje može doseći proizlazi iz geometrije: na {lat} sunce u kulminaciji doseže {maxElev}°, a za ekvinocija {eqElev}°, i najdulji dan traje {maxDay} sata.",
      "U kulminaciji sunce stoji {maxElev}° iznad grada {city}, oko solsticija u mjesecu {solsticeMonth}, kada svjetla ima {maxDay} sata – taj je kut gornja granica ovdašnjeg UV indeksa.",
    ],
    solar: [
      "Krovna elektrana u gradu {city} radi s {maxDay} sati svjetla usred ljeta i {minDay} sati usred zime, pod podnevnim suncem koje doseže {maxElev}°.",
      "Geometrija iza ovih prinosa: na {lat} sunce kulminira na {maxElev}°, a duljina dana tijekom godine varira između {maxDay} i {minDay} sata.",
      "Prinos panela u gradu {city} prati kut sunca – do {maxElev}° za solsticija u mjesecu {solsticeMonth} i {eqElev}° za ekvinocija – u rasponu svjetla od {minDay} do {maxDay} sati.",
    ],
    wind: [
      "{city} leži na {lat}, a vjetrovni sustav u kojem turbina ovdje doista radi jest {belt} – pozadina naspram koje radi, što god pokazivala prognoza jednoga dana.",
      "Na {lat} prevladavajuća je cirkulacija {belt}; vrijednosti na visini glavine iznad kolebaju upravo oko te pozadine, a ne oko nasumične.",
      "Nad gradom {city} vladajući je vjetrovni režim {belt}, u koji ga smješta zemljopisna širina – sezonski pomaci pomiču granicu, ne karakter.",
    ],
    belts: ["ekvatorijalni pojas zatišja", "pojas pasata", "pojas zapadnjaka srednjih širina", "pojas polarnih istočnjaka"],
    farming: [
      "Fotoperiod je druga polovica vegetacijske sezone: na {lat} grad {city} ima za solsticija u mjesecu {solsticeMonth} {maxDay} sata svjetla, a na suprotnom kraju godine {minDay}.",
      "{city} leži na {lat}, gdje se duljina dana tijekom godine kreće od {minDay} do {maxDay} sati – svjetlosni proračun s kojim usjev mora izaći na kraj, što god činilo tlo.",
      "Dnevno svjetlo u gradu {city} koleba između {maxDay} sata usred ljeta i {minDay} usred zime, i upravo to kolebanje odlučuje koje dugodnevne i kratkodnevne kulture ovdje uopće cvatu.",
    ],
    heat: [
      "Sezona vrućina u gradu {city} traje {summerMonths}, kada podnevno sunce stoji {maxElev}° visoko – upravo ta geometrija pokreće indekse vlažne vrućine iznad.",
      "Na {lat} topla se polovica godine proteže {summerMonths}, a sunce u kulminaciji doseže {maxElev}°; toplinski je stres ono što to sunce čini tijelu čim mu se pridruži vlaga.",
      "{city} skuplja svoju toplinu {summerMonths}, u danima koji nude do {maxDay} sata svjetla – a o tome hoće li se tijelo stići oporaviti odlučuju noći.",
    ],
    fire: [
      "Suhu polovicu godine, sklonu požarima, {city} ima {summerMonths}: tada sunce doseže {maxElev}°, a na gorivo djeluje do {maxDay} sata dnevnog svjetla.",
      "Na {lat} {city} dobiva svoje najdulje dane ({maxDay} sata) i najviše sunce ({maxElev}°) {summerMonths} – prozor u kojem sitno gorivo najbrže gubi vlagu.",
      "Požarno vrijeme prvo je pitanje sušenja goriva, a tek onda pitanje vjetra: u gradu {city} sezona sušenja teče {summerMonths}, uz sunce koje se penje do {maxElev}°.",
    ],
    rain: [
      "O tome kako kiša u gradu {city} obično stiže odlučuje {belt}: radar iznad pokazuje sljedeća dva sata, a pojas obrazac iza njih.",
      "Prevladavajuća cirkulacija na {lat} jest {belt}; taj sustav organizira ovdašnje pljuskove i fronte, što god činila pojedina ćelija na radaru.",
      "Za kišni režim nad gradom {city} odgovoran je {belt}. Sezonski pomaci premještaju granicu toga pojasa, ali ne i način na koji ovdje nastaje oborina.",
    ],
    mountain: [
      "{city} leži na {lat}, gdje ljetni dan daje {maxDay} sata svjetla za rani polazak, a zimski {minDay} – ograničenje u planiranju koje stoji iznad svake nulte izoterme.",
      "Na {lat} podnevno sunce doseže {maxElev}°, što prisojnu padinu grije mnogo jače nego što temperatura zraka daje naslutiti; dnevnoga svjetla tijekom godine ima od {minDay} do {maxDay} sata.",
      "Hlađenje obavlja visina – otprilike 6,5 °C na 1000 m – a planiranje duljina dana: {maxDay} sata usred ljeta nad gradom {city}, {minDay} usred zime.",
    ],
    soaring: [
      "Termika je stroj na sunčev pogon: na {lat} podnevno sunce nad gradom {city} za solsticija u mjesecu {solsticeMonth} doseže {maxElev}°, a dan traje {maxDay} sata – to je gornja granica zagrijavanja na koje jedriličarski dan može računati.",
      "{city} leži na {lat}. Doseg termičkog dana ograničavaju dvije stvari: koliko se visoko sunce popne – najviše {maxElev}°, za ekvinocija {eqElev}° – i koliko svjetla dan ima na raspolaganju, a to je {maxDay} sata.",
      "Na {lat} jedriličarska sezona slijedi sunce: {maxDay} sata svjetla usred ljeta naspram {minDay} usred zime, dok se podnevno sunce u kulminaciji penje na {maxElev}°.",
    ],
    confidence: [
      "Nad gradom {city} vlada {belt}, a to, u kojem pojasu neko mjesto leži, jedan je od razloga zašto prognoza ponegdje u svijetu ostaje pouzdana dulje unaprijed nego drugdje.",
      "Na {lat} prevladavajuća je cirkulacija {belt}; rasap prikazan iznad ono je što modeli od toga sustava naprave nekoliko dana unaprijed.",
      "Koliko daleko unaprijed prognoza drži, ovisi o tome što uopće stvara vrijeme. Nad gradom {city} to je {belt}.",
    ],
    besttime: [
      "{city} leži na {lat}, gdje razlika između najduljeg i najkraćeg dana iznosi {swing} sata – najjednostavnija mjera toga koliko se oštro godina ovdje dijeli na godišnja doba.",
      "Na {lat} podnevno sunce nad gradom {city} za solsticija u mjesecu {solsticeMonth} doseže {maxElev}°, a za ekvinocija {eqElev}°; taj je raspon okvir u koji su smještene mjesečne vrijednosti ispod.",
      "Godina u gradu {city} seže od {maxDay} sata dnevnog svjetla do {minDay} – razlika od {swing} sata, i što je taj razmak širi, to više znači izbor mjeseca.",
    ],
    flood: [
      "Cirkulacija u koju {city} spada jest {belt}. Koliko vode nosi ovdašnja rijeka, određuje najprije taj sustav – kišni režim koji je hrani – a tek onda vrijeme posljednjih nekoliko dana.",
      "Na {lat} prevladavajuća je cirkulacija {belt}; vrijednosti protoka iznad ovotjedno su očitanje rijeke koju hrani upravo taj obrazac.",
      "Vodostaji su spor odgovor na brzo pitanje: kako voda pristiže tijekom godine, određuje {belt}, kojemu {city} pripada po svojoj zemljopisnoj širini.",
    ],
    longrange: [
      "Na {lat} duljina dana tijekom godine varira za {swing} sata, a u prozoru od 35 dana upravo je taj sezonski pomak dio onoga što mjeri svaki dugoročni signal.",
      "{city} leži na {lat}. Svaka 35-dnevna prognoza ondje počiva na sezonskom hodu koji modeli poznaju posve točno: {maxDay} sata svjetla usred ljeta, {minDay} usred zime.",
      "Što dalje prognoza seže, to je u njoj više godišnjega doba, a manje vremena: {city} ima od {minDay} do {maxDay} sata dnevnoga svjetla, a upravo tu krivulju nitko ne mora predviđati.",
    ],
    ski: [
      "{city} leži na {lat}: usred zime dan ondje traje {minDay} sata, a usred ljeta {maxDay} – okvir oko radnog vremena žičara i svakog duljeg spusta.",
      "Na {lat}, gdje leži {city}, podnevno sunce za ekvinocija doseže {eqElev}°, a najkraći dan traje {minDay} sata – zato osojne padine drže snijeg dugo nakon što je na prisojnima već omekšao.",
      "Snijeg je naslov, a svjetlo ograničenje: na {lat} usred zime svjetla ima {minDay} sata, a na vrhuncu ljeta {maxDay}.",
    ],
    beach: [
      "{city} leži na {lat}, gdje se podnevno sunce za solsticija u mjesecu {solsticeMonth} penje na {maxElev}° – kut iza kojega stoje i rizik od sunčanih opeklina i sezonska toplina vode.",
      "Na {lat} dan na plaži ima {maxDay} sata svjetla usred ljeta i {minDay} usred zime, uz sunce koje se penje do {maxElev}°.",
      "Nad plažom {city} sunce kulminira na {maxElev}°, a za ekvinocija stoji {eqElev}° visoko; koliko će se voda ugrijati, slijedi taj isti kut, mjesec ili dva iza njega.",
    ],
    surf: [
      "{city} leži na {lat}, gdje vlada {belt} – vjetrovni sustav koji na ovu obalu šalje valove, što god danas radio lokalni vjetar.",
      "Na {lat} prevladavajuća je cirkulacija {belt}; dugi valovi ovdje nastaju daleko na pučini upravo u tom sustavu i stižu tek nakon nekoliko dana.",
      "Kakvi valovi ovamo stižu, određuje {belt}, u koji {city} spada po svojoj zemljopisnoj širini; lokalni vjetar odlučuje samo koliko će val stići čist, a ne hoće li uopće stići.",
    ],
    air: [
      "Kakvoća zraka jednako je pitanje prozračivanja koliko i emisija. Na {lat} je cirkulacija koja grad {city} ispire {belt} – ona odlučuje koliko se brzo odnosi ono što grad ispusti u zrak.",
      "Iza svakog očitanja stoje dvije stalne veličine: prevladavajuća cirkulacija nad gradom {city} jest {belt}, a podnevno sunce se ovdje oko {solsticeMonth} penje na {maxElev}°. Prva upravlja prozračivanjem, drugo time koliko brzo svjetlost pretvara ispušne plinove u ozon.",
      "Sunce nad gradom {city} doseže {maxElev}° u {solsticeMonth} i {eqElev}° o ravnodnevnicama, a upravo je taj kut motor fotokemijskog smoga. Raspršuje ga režim u kojem {city} leži na {lat}, dakle {belt}.",
    ],
    outdoor: [
      "Vrijeme provedeno vani u gradu {city} ograničava dnevno svjetlo prije nego vremenske prilike. Na {lat} najduži dan traje {maxDay} sati, a najkraći {minDay} – razlika od {swing} sati koja se ponavlja svake godine, što god prognoza govorila.",
      "Okvir u koji ovdje ulazi svaki plan je čvrst: {city} leži na {lat}, pa upotrebljivo svjetlo seže od {minDay} sati najkraćeg dana u godini do {maxDay} najdužeg. Oko {solsticeMonth} je prozor najširi i tada o danu odlučuje prognoza, a ne sat.",
      "Na {lat} dnevno svjetlo u gradu {city} koleba za {swing} sati između dva kraja godine – {minDay} na jednom, {maxDay} na drugom. To je onaj dio plana na otvorenom koji nitko ne mora predviđati; sve ostalo je vrijeme položeno na to.",
    ],
    tomorrow: [
      "Koliko se sutra popne između noći i poslijepodneva, odlučuje visina sunca prije nego zračna masa: na {lat} podnevno sunce doseže {maxElev}° oko {solsticeMonth} i {eqElev}° o ravnodnevnicama. Vedar dan u gornjem dijelu tog raspona zagrije se mnogo jače nego vedar dan u donjem.",
      "Jedan dan unaprijed je horizont s kojim prognoza izlazi najbolje na kraj; za objasniti ostaje okvir: {city} leži na {lat}, dan traje između {minDay} i {maxDay} sati, a podnevno sunce staje na {maxElev}°. Te tri veličine određuju koliko topline ovdje može pokupiti jedan jedini dan.",
      "Strop sutrašnjeg dana je geometrijski. Nad gradom {city} sunce ne prelazi {maxElev}°, a svjetlo traje između {minDay} i {maxDay} sati ovisno o dobu godine – vrijeme odlučuje gdje unutar tih granica dan pada, a ne o samim granicama.",
    ],
    weekend: [
      "Dva dana jedan uz drugi nalaze se praktički u istoj točki godine, pa je ono što u gradu {city} razdvaja subotu od nedjelje prolazno vrijeme, a ne godišnje doba. Okvir oko oba: {lat}, sa svjetlom između {minDay} i {maxDay} sati tijekom godine.",
      "Vikend je najkraći raspon na kojem godišnje doba ostaje praktički nepromijenjeno. Na {lat} dnevno svjetlo u gradu {city} koleba za {swing} sati između dva kraja godine, ali na jednom paru dana ta se krivulja jedva pomakne – razlika između njih je čisto vrijeme.",
      "Oba dana dijele istu sezonsku postavku. {city} leži na {lat}, gdje dan traje najviše {maxDay} sati i najmanje {minDay}; oko {solsticeMonth} vikend dobiva najširi prozor svjetla u cijeloj godini.",
    ],
    faq: [
      "Većina onoga što se pita o vremenu u gradu {city} vraća se na to gdje grad leži. Na {lat} dan se kreće od {minDay} sata usred zime do {maxDay} usred ljeta, a upravo je to kolebanje okvir koji svaki odgovor u nastavku samo ispunjava.",
      "{city} leži na {lat}, gdje je prevladavajuća cirkulacija {belt}. Upravo to opisuju odgovori u nastavku: taj sustav određuje koliko brzo vrijeme prolazi, a time i koliko se daleko unaprijed išta od njega može predvidjeti.",
      "Pitanja u nastavku mijenjaju se iz dana u dan; okvir oko njih ne. Nad gradom {city} podnevno sunce u kulminaciji doseže {maxElev}°, a o ravnodnevnicama {eqElev}°, dok se dnevno svjetlo kreće između {minDay} i {maxDay} sata.",
    ],
  },
  bg: {
    uv: [
      "{city} се намира на {lat}. При слънцестоенето през {solsticeMonth} обедното слънце се издига на {maxElev}° над хоризонта, а при равноденствието стои на {eqElev}° – докъде ще стигне UV индексът се определя от ъгъла на слънцето, а не от температурата на въздуха.",
      "Докъде може да стигне UV тук следва от геометрията: на {lat} слънцето в кулминация достига {maxElev}°, а при равноденствията {eqElev}°, и най-дългият ден трае {maxDay} часа.",
      "В кулминация слънцето стои на {maxElev}° над {city}, около слънцестоенето през {solsticeMonth}, когато светлината трае {maxDay} часа – този ъгъл е таванът на тукашния UV индекс.",
    ],
    solar: [
      "Покривна инсталация в {city} работи с {maxDay} часа светлина в разгара на лятото и {minDay} часа в разгара на зимата, под обедно слънце, което достига {maxElev}°.",
      "Геометрията зад тези стойности на добива: на {lat} слънцето кулминира на {maxElev}°, а продължителността на деня се движи през годината между {maxDay} и {minDay} часа.",
      "Добивът на панелите в {city} следва ъгъла на слънцето – до {maxElev}° при слънцестоенето през {solsticeMonth} и {eqElev}° при равноденствието – в диапазон на светлината от {minDay} до {maxDay} часа.",
    ],
    wind: [
      "{city} се намира на {lat}, а ветровата система, в която турбината тук наистина работи, е {belt} – фонът, срещу който се върти, каквото и да показва прогнозата за един ден.",
      "На {lat} преобладаващата циркулация е {belt}; стойностите на височина на главината по-горе се колебаят точно около този фон, а не около случаен.",
      "Над {city} управляващият ветрови режим е {belt}, в който географската ширина поставя мястото – сезонните измествания движат границата, не характера.",
    ],
    belts: ["екваториалният пояс на затишието", "поясът на пасатите", "поясът на западните ветрове в умерените ширини", "поясът на полярните източни ветрове"],
    farming: [
      "Фотопериодът е другата половина на вегетационния сезон: на {lat} {city} получава {maxDay} часа светлина при слънцестоенето през {solsticeMonth} и {minDay} часа в другия край на годината.",
      "{city} лежи на {lat}, където продължителността на деня се движи през годината от {minDay} до {maxDay} часа – светлинният бюджет, с който културата трябва да се справи, каквото и да прави почвата.",
      "Дневната светлина в {city} се колебае между {maxDay} часа в разгара на лятото и {minDay} в разгара на зимата, и точно това колебание решава кои култури на дълъг и на къс ден изобщо цъфтят тук.",
    ],
    heat: [
      "Горещият сезон в {city} продължава {summerMonths}, когато обедното слънце стои на {maxElev}° височина – същата геометрия, която движи индексите на влажната горещина по-горе.",
      "На {lat} топлата половина на годината е {summerMonths}, а слънцето кулминира на {maxElev}°; топлинният стрес е онова, което това слънце прави с тялото, щом се прибави и влагата.",
      "{city} натрупва горещината си {summerMonths}, в дни с до {maxDay} часа дневна светлина – а дали тялото ще успее да се възстанови, решават нощите.",
    ],
    fire: [
      "Сухата, склонна към пожари половина на годината в {city} се простира {summerMonths}, когато слънцето достига {maxElev}° и до {maxDay} часа дневна светлина действат върху горимия материал.",
      "На {lat} {city} получава най-дългите си дни ({maxDay} часа) и най-високото си слънце ({maxElev}°) {summerMonths} – прозорецът, в който ситният горим материал губи влага най-бързо.",
      "Пожароопасното време е първо въпрос на изсушаване на горимия материал и едва след това въпрос на вятър: в {city} сухият сезон тече {summerMonths}, при слънце, което се издига до {maxElev}°.",
    ],
    rain: [
      "Онова, което определя как обикновено идва дъждът над {city}, е {belt}: радарът по-горе показва следващите два часа, а поясът – модела зад тях.",
      "Преобладаващата циркулация на {lat} е {belt}; именно тази система подрежда тукашните превалявания и фронтове, каквото и да прави отделна клетка на радара.",
      "За дъждовния режим над {city} отговаря {belt}. Сезонните измествания преместват границата на пояса, но не и начина, по който тук се образуват валежите.",
    ],
    mountain: [
      "{city} се намира на {lat}, където летният ден дава {maxDay} часа светлина за ранен старт, а зимният – {minDay}; това е ограничението при планирането, което стои над всяка нулева изотерма.",
      "На {lat} обедното слънце достига {maxElev}°, което стопля склон, обърнат към слънцето, много повече, отколкото подсказва температурата на въздуха; дневната светлина през годината е от {minDay} до {maxDay} часа.",
      "Охлаждането идва от височината – приблизително 6,5 °C на 1000 m – но планирането идва от дължината на деня: {maxDay} часа в разгара на лятото над {city}, {minDay} в разгара на зимата.",
    ],
    soaring: [
      "Термиката е машина, задвижвана от слънцето: на {lat} обедното слънце над {city} при слънцестоенето през {solsticeMonth} достига {maxElev}°, а денят трае {maxDay} часа – това е таванът на нагряването, на което може да разчита един планерен ден.",
      "{city} лежи на {lat}. Докъде стига един термичен ден, се определя от две неща: колко високо се издига слънцето – най-много {maxElev}°, при равноденствието {eqElev}° – и колко дневна светлина има денят на разположение, а именно {maxDay} часа.",
      "На {lat} планерният сезон следва слънцето: {maxDay} часа светлина в разгара на лятото срещу {minDay} в разгара на зимата, а обедното слънце в кулминация се издига до {maxElev}°.",
    ],
    confidence: [
      "Над {city} господства {belt}, а това, в кой пояс се намира дадено място, е една от причините прогнозата на едни места по света да остава надеждна по-далеч напред, отколкото на други.",
      "На {lat} преобладаващата циркулация е {belt}; разсейването, показано по-горе, е това, което моделите правят от тази система няколко дни напред.",
      "Докъде напред издържа една прогноза, зависи от това какво изобщо създава времето. Над {city} това е {belt}.",
    ],
    besttime: [
      "{city} лежи на {lat}, където разликата между най-дългия и най-късия ден е {swing} часа – най-простата мярка за това, колко рязко годината тук се дели на сезони.",
      "На {lat} обедното слънце над {city} достига {maxElev}° при слънцестоенето през {solsticeMonth} и {eqElev}° при равноденствието; този диапазон е рамката, в която се вписват месечните стойности по-долу.",
      "Годината в {city} тече между {maxDay} часа дневна светлина и {minDay} – разлика от {swing} часа, и колкото по-широка е тя, толкова повече значение има изборът на месец.",
    ],
    flood: [
      "Циркулацията, в която попада {city}, е {belt}. Колко вода носи тукашната река, се определя първо от тази система – от валежния режим, който я захранва – и едва след това от времето през последните няколко дни.",
      "На {lat} преобладаващата циркулация е {belt}; стойностите на оттока по-горе са тазседмичният прочит на река, която тази система захранва.",
      "Речните нива са бавен отговор на бърз въпрос: {belt}, в който {city} попада по географската си ширина, решава как водата пристига през годината.",
    ],
    longrange: [
      "На {lat} продължителността на деня се променя с {swing} часа през годината, а в прозорец от 35 дни точно това сезонно изместване е част от онова, което измерва всеки дългосрочен сигнал.",
      "{city} лежи на {lat}. Всяка 35-дневна прогноза там стъпва върху сезонен ход, който моделите познават съвсем точно: {maxDay} часа светлина в разгара на лятото и {minDay} часа в разгара на зимата.",
      "Колкото по-далеч отива една прогноза, толкова по-голяма част от нея е сезон, а не време: {city} получава между {minDay} и {maxDay} часа дневна светлина и точно тази крива е частта, която не е нужно да се прогнозира.",
    ],
    ski: [
      "{city} се намира на {lat}: в разгара на зимата денят там дава {minDay} часа светлина срещу {maxDay} в разгара на лятото – рамката около работното време на лифтовете и всяко по-дълго спускане.",
      "На {lat} обедното слънце над {city} достига {eqElev}° при равноденствието, а най-късият ден трае {minDay} часа – затова засенчените склонове задържат снега дълго след като огрените от слънцето вече са омекнали.",
      "Снегът е заглавието, а светлината – ограничението: на {lat} в разгара на зимата има {minDay} часа светлина, а в разгара на лятото {maxDay}.",
    ],
    beach: [
      "{city} се намира на {lat}, където обедното слънце се изкачва до {maxElev}° при слънцестоенето през {solsticeMonth} – ъгълът, зад който стоят и рискът от слънчево изгаряне, и сезонната топлина на водата.",
      "На {lat} денят на плажа върви с {maxDay} часа светлина в разгара на лятото и {minDay} часа в разгара на зимата, при слънце, което се издига до {maxElev}°.",
      "Слънцето над {city} кулминира на {maxElev}° и стои на {eqElev}° при равноденствието; колко ще се затопли водата, следва същия този ъгъл, месец или два след него.",
    ],
    surf: [
      "{city} се намира на {lat}, където властва {belt} – ветровата система, която създава вълнението, стигащо до този бряг, каквото и да прави днес местният вятър.",
      "На {lat} преобладаващата циркулация е {belt}; мъртвото вълнение тук се поражда далеч навътре в морето именно от тази система и пристига дни по-късно.",
      "Какво вълнение стига дотук, определя {belt}, в който {city} попада по географската си ширина; местният вятър решава колко чисто ще пристигне вълната, а не дали изобщо ще пристигне.",
    ],
    air: [
      "Качеството на въздуха е също толкова въпрос на проветряване, колкото и на емисии. На {lat} циркулацията, която промива {city}, е {belt} – тя решава колко бързо се отнася отново това, което градът изхвърля във въздуха.",
      "Зад всяко измерване стоят две постоянни величини: преобладаващата циркулация над {city} е {belt}, а обедното слънце тук се изкачва до {maxElev}° около {solsticeMonth}. Първата управлява проветряването, второто – колко бързо светлината превръща изгорелите газове в озон.",
      "Слънцето достига {maxElev}° над {city} през {solsticeMonth} и {eqElev}° при равноденствията, и точно този ъгъл е двигателят на фотохимичния смог. Разсейва го режимът, в който {city} се намира на {lat}, тоест {belt}.",
    ],
    outdoor: [
      "Времето навън в {city} се ограничава от дневната светлина, преди да го ограничи времето. На {lat} най-дългият ден трае {maxDay} часа, а най-краткият {minDay} – разлика от {swing} часа, която се повтаря всяка година, каквото и да казва прогнозата.",
      "Рамката, в която тук се вписва всеки план, е постоянна: {city} се намира на {lat}, така че полезната светлина стига от {minDay} часа в най-краткия ден на годината до {maxDay} в най-дългия. Около {solsticeMonth} прозорецът е най-широк и тогава за деня решава прогнозата, а не часовникът.",
      "На {lat} дневната светлина в {city} се колебае с {swing} часа между двата края на годината – {minDay} в единия, {maxDay} в другия. Това е онази част от плана навън, която никой не трябва да предсказва; останалото е времето, положено отгоре.",
    ],
    tomorrow: [
      "Докъде ще се качи утре между нощта и следобеда, решава височината на слънцето преди въздушната маса: на {lat} обедното слънце достига {maxElev}° около {solsticeMonth} и {eqElev}° при равноденствията. Ясен ден в горния край на този диапазон се нагрява много по-силно от ясен ден в долния.",
      "Един ден напред е хоризонтът, с който прогнозата се справя най-добре; за обясняване остава рамката: {city} се намира на {lat}, денят трае между {minDay} и {maxDay} часа, а обедното слънце спира на {maxElev}°. Тези три величини определят колко топлина може да събере тук един-единствен ден.",
      "Таванът на утрешния ден е геометричен. Над {city} слънцето не надхвърля {maxElev}°, а светлината трае между {minDay} и {maxDay} часа според сезона – времето решава къде в тези граници пада денят, а не самите граници.",
    ],
    weekend: [
      "Два съседни дни се намират практически в една и съща точка от годината, така че онова, което разделя съботата от неделята в {city}, е преминаващото време, а не сезонът. Рамката около двата: {lat}, със светлина между {minDay} и {maxDay} часа през годината.",
      "Уикендът е най-краткият отрязък, на който сезонът остава практически постоянен. На {lat} дневната светлина в {city} се колебае с {swing} часа между двата края на годината, но върху една двойка дни тази крива едва помръдва – разликата между тях е чисто време.",
      "И двата дни споделят една и съща сезонна настройка. {city} се намира на {lat}, където денят трае най-много {maxDay} часа и най-малко {minDay}; около {solsticeMonth} уикендът получава най-широкия светлинен прозорец за цялата година.",
    ],
    faq: [
      "Повечето въпроси за времето в {city} опират до това къде се намира мястото. На {lat} дължината на деня се движи от {minDay} часа в разгара на зимата до {maxDay} в разгара на лятото, и тъкмо това колебание е рамката, която всеки от отговорите по-долу запълва.",
      "{city} лежи на {lat}, а циркулацията, която управлява времето тук, е {belt}. Именно нея описват отговорите по-долу: тя определя колко бързо времето преминава оттук, а с това и докъде напред изобщо може да бъде предсказано.",
      "Въпросите по-долу се менят от ден на ден; рамката около тях – не. Над {city} обедното слънце стига най-високо до {maxElev}°, а при равноденствията стои на {eqElev}°, докато дневната светлина се движи между {minDay} и {maxDay} часа.",
    ],
  },
  ru: {
    uv: [
      "{city} находится на {lat}. В солнцестояние в {solsticeMonth} полуденное солнце поднимается на {maxElev}° над горизонтом, а в равноденствие стоит на высоте {eqElev}° — предел УФ-индекса задаёт угол солнца, а не температура воздуха.",
      "Насколько высоким может быть здесь УФ, следует из геометрии: на {lat} солнце в кульминации достигает {maxElev}°, а в равноденствия — {eqElev}°, и самый длинный день длится {maxDay} часа.",
      "В кульминации солнце стоит на {maxElev}° над городом {city}, около солнцестояния в {solsticeMonth}, когда светло {maxDay} часа — этот угол и есть потолок местного УФ-индекса.",
    ],
    solar: [
      "Кровельная установка в городе {city} работает при {maxDay} часах светового дня в разгар лета и {minDay} часах в разгар зимы, под полуденным солнцем, поднимающимся до {maxElev}°.",
      "Геометрия, стоящая за этими показателями выработки: на {lat} солнце кульминирует на {maxElev}°, а длина дня в течение года колеблется между {maxDay} и {minDay} часа.",
      "Выработка панелей в городе {city} следует за высотой солнца — до {maxElev}° в солнцестояние в {solsticeMonth} и {eqElev}° в равноденствие — при световом дне от {minDay} до {maxDay} часа.",
    ],
    wind: [
      "{city} находится на {lat}, а ветровая система, в которой турбина здесь действительно работает, — это {belt}: фон, против которого она крутится, что бы ни показывал прогноз одного дня.",
      "На {lat} преобладающей циркуляцией является {belt}; значения на высоте ступицы выше колеблются именно вокруг этого фона, а не произвольного.",
      "Над городом {city} господствующим ветровым режимом является {belt}, в который его помещает широта, — сезонные сдвиги двигают границу, а не характер.",
    ],
    belts: ["экваториальный пояс штилей", "пояс пассатов", "пояс западных ветров умеренных широт", "пояс полярных восточных ветров"],
    farming: [
      "Фотопериод — вторая половина вегетационного сезона: на {lat} город {city} получает {maxDay} часа света в солнцестояние в {solsticeMonth} и {minDay} часа на другом конце года.",
      "{city} лежит на {lat}, где длина дня в течение года меняется от {minDay} до {maxDay} часа — световой бюджет, с которым приходится работать культуре, что бы ни делала почва.",
      "Дневной свет в городе {city} колеблется между {maxDay} часа в разгар лета и {minDay} в разгар зимы, и именно этот размах решает, какие культуры длинного и короткого дня здесь вообще зацветут.",
    ],
    heat: [
      "Жаркий сезон в городе {city} тянется {summerMonths}, когда полуденное солнце стоит на высоте {maxElev}°, — и эта же геометрия питает приведённые выше показатели влажной жары.",
      "На {lat} тёплая половина года укладывается в промежуток {summerMonths}, а солнце в кульминации достигает {maxElev}°; тепловой стресс — это то, что делает с телом такое солнце, когда к нему добавляется влажность.",
      "{city} набирает тепло {summerMonths}, и на это отводится до {maxDay} часа светового дня; но восстановится ли тело, решают ночи.",
    ],
    fire: [
      "Сухая, пожароопасная половина года в городе {city} приходится на промежуток {summerMonths}, когда солнце поднимается до {maxElev}°, а над горючими материалами работает до {maxDay} часа светового дня.",
      "На {lat} в городе {city} самые длинные дни ({maxDay} часа) и самое высокое солнце ({maxElev}°) выпадают на промежуток {summerMonths} — окно, в котором мелкие горючие материалы теряют влагу быстрее всего.",
      "Пожарная погода — сначала вопрос просыхания горючих материалов и только потом вопрос ветра: в городе {city} сезон просыхания длится {summerMonths}, а солнце поднимается до {maxElev}°.",
    ],
    rain: [
      "Ветровая система, в которой лежит город {city}, — это {belt}, и именно она решает, как сюда обычно приходит дождь: радар выше показывает ближайшие два часа, а пояс — картину, которая за ними стоит.",
      "На {lat} преобладающей циркуляцией является {belt}; ливни и фронты здесь организует именно эта система, что бы ни делала отдельная ячейка на радаре.",
      "За режим осадков над городом {city} отвечает {belt}. Сезонные сдвиги двигают границу этого пояса, но не то, как здесь образуются осадки.",
    ],
    mountain: [
      "{city} находится на {lat}, где летний день даёт {maxDay} часа света на ранний выход, а зимний — {minDay}: ограничение для планирования, которое стоит выше любой нулевой изотермы.",
      "На {lat} полуденное солнце достигает {maxElev}°, и обращённый к нему склон прогревается куда сильнее, чем подсказывает температура воздуха; световой день в течение года меняется от {minDay} до {maxDay} часа.",
      "Охлаждение даёт высота — примерно 6,5 °C на 1000 м, — а планирование задаёт длина дня: {maxDay} часа над городом {city} в разгар лета и {minDay} в разгар зимы.",
    ],
    soaring: [
      "Термик — двигатель, работающий от солнца: на {lat} в солнцестояние ({solsticeMonth}) полуденное солнце над городом {city} поднимается до {maxElev}°, а день длится {maxDay} часа — это и есть потолок прогрева, на который может рассчитывать термичный день.",
      "{city} лежит на {lat}, и предел термичного дня здесь задают две величины: высота солнца — {maxElev}° в лучшем случае, {eqElev}° в равноденствие — и {maxDay} часа светового дня, в которые всё это должно уложиться.",
      "На {lat} сезон парения следует за солнцем: {maxDay} часа света в разгар лета против {minDay} в разгар зимы, а полуденное солнце в кульминации поднимается до {maxElev}°.",
    ],
    confidence: [
      "Ветровой пояс, в котором лежит {city}, — это {belt}, и то, в какой пояс попадает место, — одна из причин, почему в одних частях мира прогноз сохраняет надёжность дольше, чем в других.",
      "На {lat} преобладающей циркуляцией является {belt}; разброс, показанный выше, — это то, что модели могут сказать об этой системе на несколько дней вперёд.",
      "Насколько далеко вперёд оправдывается прогноз, зависит от того, что вообще порождает погоду. Над городом {city} это {belt}.",
    ],
    besttime: [
      "{city} лежит на {lat}, где разница между самым длинным и самым коротким днём составляет {swing} часа: это самая простая мера того, насколько резко год здесь делится на сезоны.",
      "Месяц солнцестояния над городом {city} — {solsticeMonth}: на {lat} полуденное солнце поднимается тогда до {maxElev}°, а в равноденствие — до {eqElev}°; этот размах и есть рамка, в которую вписаны приведённые ниже помесячные показатели.",
      "В городе {city} год идёт от {minDay} часа светового дня до {maxDay} — размах в {swing} часа, и чем шире этот разрыв, тем больше значит выбор месяца.",
    ],
    flood: [
      "Ветровая система, в которой находится {city}, — это {belt}. Сколько воды несёт здесь река, зависит сначала от этой системы — от режима осадков, питающего эту реку, — и лишь потом от погоды последних дней.",
      "На {lat} преобладающей циркуляцией является {belt}; приведённые выше значения расхода — это показания этой недели у реки, которую питает именно эта система.",
      "{city}: уровень воды здесь — медленный ответ на быстрый вопрос. Как вода приходит сюда в течение года, решает {belt} — именно в нём лежит здешняя широта.",
    ],
    longrange: [
      "На {lat} размах длины светового дня за год составляет {swing} часа, и в окне длиной 35 дней этот сезонный ход — часть того, что измеряет любой прогноз такой дальности.",
      "{city} находится на {lat}. Прогноз на 35 дней ложится здесь поверх сезонного хода — {maxDay} часа светового дня в разгар лета, {minDay} в разгар зимы, — и этот ход модели знают точно.",
      "Чем дальше уходит прогноз, тем больше в нём сезона и тем меньше погоды: над городом {city} световой день колеблется между {minDay} и {maxDay} часа, и эту кривую предсказывать не нужно никому.",
    ],
    ski: [
      "{city} лежит на {lat}: в разгар зимы день здесь даёт {minDay} часа света против {maxDay} часа в разгар лета — рамка, в которую укладываются и часы работы подъёмников, и любой длинный спуск.",
      "На {lat} полуденное солнце в равноденствие поднимается над курортом {city} на {eqElev}°, а самый короткий день длится {minDay} часа — поэтому теневые склоны держат снег ещё долго после того, как солнечные уже раскисли.",
      "Снег — главная тема, а ограничение — световой день: {minDay} часа света в разгар зимы на {lat} и {maxDay} часа в разгар лета.",
    ],
    beach: [
      "{city} лежит на {lat}: солнцестояние здесь приходится на {solsticeMonth}, и полуденное солнце поднимается тогда на {maxElev}° — угол, за которым стоят и риск обгореть, и сезонный прогрев воды.",
      "На {lat} у пляжного дня {maxDay} часа света в разгар лета и {minDay} часа в разгар зимы, а солнце поднимается до {maxElev}°.",
      "Солнце над пляжем {city} кульминирует на {maxElev}° и стоит на {eqElev}° в равноденствие; то, насколько прогреется вода, следует за тем же углом с отставанием в месяц-другой.",
    ],
    surf: [
      "{city} находится на {lat}, а ветровой системой, которая создаёт зыбь, приходящую к этому берегу, является {belt} — что бы ни делал сегодня местный ветер.",
      "На {lat} преобладающей циркуляцией является {belt}; зыбь здесь рождается далеко в открытом море, в этой самой системе, и доходит до берега через несколько дней.",
      "За окно зыби на споте {city} отвечает {belt}, в который его помещает широта; местный ветер решает, насколько чистой придёт волна, а не придёт ли она вообще.",
    ],
    air: [
      "Качество воздуха — в той же мере вопрос проветривания, что и выбросов. На {lat} циркуляция, которая промывает город {city}, — это {belt}: она решает, как быстро уносится то, что город выбрасывает в воздух.",
      "За каждым измерением стоят две постоянные величины: преобладающая циркуляция над городом {city} — это {belt}, а полуденное солнце здесь поднимается до {maxElev}° около {solsticeMonth}. Первая управляет проветриванием, второе — тем, как быстро свет превращает выхлоп в озон.",
      "Солнце достигает над городом {city} {maxElev}° в {solsticeMonth} и {eqElev}° в равноденствия, и именно этот угол — двигатель фотохимического смога. Рассеивает его режим, в котором {city} находится на {lat}, то есть {belt}.",
    ],
    outdoor: [
      "Время на улице в городе {city} ограничивает сначала дневной свет и лишь затем погода. На {lat} самый длинный день длится {maxDay} часов, а самый короткий {minDay} — разница в {swing} часов, повторяющаяся каждый год, что бы ни говорил прогноз.",
      "Рамка, в которую здесь укладывается любой план, постоянна: {city} находится на {lat}, поэтому полезный свет тянется от {minDay} часов в самый короткий день года до {maxDay} в самый длинный. Около {solsticeMonth} окно шире всего, и тогда день решает прогноз, а не часы.",
      "На {lat} дневной свет в городе {city} колеблется на {swing} часов между двумя концами года — {minDay} на одном, {maxDay} на другом. Это та часть плана на открытом воздухе, которую никому не нужно предсказывать; всё остальное — погода поверх неё.",
    ],
    tomorrow: [
      "Насколько высоко завтра поднимется между ночью и днём, решает высота солнца раньше, чем воздушная масса: на {lat} полуденное солнце достигает {maxElev}° около {solsticeMonth} и {eqElev}° в равноденствия. Ясный день в верхней части этого диапазона прогревается куда сильнее ясного дня в нижней.",
      "На сутки вперёд прогноз работает лучше всего; объяснять остаётся рамку: {city} находится на {lat}, день длится от {minDay} до {maxDay} часов, а полуденное солнце останавливается на {maxElev}°. Эти три величины задают, сколько тепла способен набрать здесь один день.",
      "Потолок завтрашнего дня — геометрический. Над городом {city} солнце не поднимается выше {maxElev}°, а свет длится от {minDay} до {maxDay} часов в зависимости от времени года: погода решает, куда внутри этих границ ляжет день, но не сами границы.",
    ],
    weekend: [
      "Два соседних дня находятся практически в одной точке года, поэтому субботу от воскресенья в городе {city} отделяет проходящая погода, а не сезон. Рамка вокруг обоих: {lat}, со светлым временем от {minDay} до {maxDay} часов в течение года.",
      "Выходные — самый короткий отрезок, на котором сезон остаётся практически неизменным. На {lat} дневной свет в городе {city} колеблется на {swing} часов между двумя концами года, но на одной паре дней эта кривая почти не сдвигается: разница между ними — чистая погода.",
      "Оба дня разделяют одну сезонную настройку. {city} находится на {lat}, где день длится самое большее {maxDay} часов и самое меньшее {minDay}; около {solsticeMonth} выходные получают самое широкое световое окно за весь год.",
    ],
    faq: [
      "Почти всё, о чём спрашивают про погоду в городе {city}, упирается в то, где он расположен. На {lat} длина дня в часах идёт от {minDay} в разгар зимы до {maxDay} в разгар лета, и этот размах — та рамка, которую заполняет каждый ответ ниже.",
      "{city} лежит на {lat}, и преобладающая здесь циркуляция — это {belt}. Именно её описывают ответы ниже: она задаёт, с какой скоростью погода проходит через город, а тем самым и то, насколько далеко вперёд эту погоду вообще удаётся предсказать.",
      "Вопросы ниже меняются вместе с днём, а рамка вокруг них — нет. Над городом {city} полуденное солнце поднимается самое большее на {maxElev}°, а в равноденствия стоит на {eqElev}°, и длина дня в часах держится между {minDay} и {maxDay}.",
    ],
  },
  uk: {
    uv: [
      "{city} розташоване на {lat}. У сонцестояння в {solsticeMonth} полуденне сонце піднімається на {maxElev}° над обрієм, а в рівнодення стоїть на висоті {eqElev}° — межу УФ-індексу задає кут сонця, а не температура повітря.",
      "Наскільки високим може бути тут УФ, випливає з геометрії: на {lat} сонце в кульмінації сягає {maxElev}°, а в рівнодення — {eqElev}°, і найдовший день триває {maxDay} години.",
      "У кульмінації сонце стоїть на {maxElev}° над містом {city}, близько сонцестояння в {solsticeMonth}, коли світло триває {maxDay} години — цей кут і є стелею місцевого УФ-індексу.",
    ],
    solar: [
      "Дахова установка в місті {city} працює за {maxDay} годин світлового дня в розпал літа та {minDay} годин у розпал зими, під полуденним сонцем, що піднімається до {maxElev}°.",
      "Геометрія, що стоїть за цими показниками виробітку: на {lat} сонце кульмінує на {maxElev}°, а тривалість дня протягом року коливається між {maxDay} і {minDay} години.",
      "Виробіток панелей у місті {city} слідує за висотою сонця — до {maxElev}° у сонцестояння в {solsticeMonth} та {eqElev}° у рівнодення — за світлового дня від {minDay} до {maxDay} години.",
    ],
    wind: [
      "{city} розташоване на {lat}, а вітрова система, в якій турбіна тут справді працює, — це {belt}: тло, проти якого вона обертається, що б не показував прогноз одного дня.",
      "На {lat} переважною циркуляцією є {belt}; значення на висоті маточини вище коливаються саме навколо цього тла, а не довільного.",
      "Над містом {city} панівним вітровим режимом є {belt}, у який його ставить широта, — сезонні зсуви рухають межу, а не характер.",
    ],
    belts: ["екваторіальний пояс штилів", "пояс пасатів", "пояс західних вітрів помірних широт", "пояс полярних східних вітрів"],
    farming: [
      "Фотоперіод — друга половина вегетаційного сезону: на {lat} місто {city} отримує {maxDay} години світла в сонцестояння в {solsticeMonth} і {minDay} години на іншому кінці року.",
      "{city} лежить на {lat}, де довжина дня протягом року змінюється від {minDay} до {maxDay} години — світловий бюджет, з яким має працювати культура, що б не робив ґрунт.",
      "Денне світло в місті {city} коливається між {maxDay} години в розпал літа і {minDay} у розпал зими, і саме цей розмах вирішує, які культури довгого та короткого дня тут узагалі зацвітуть.",
    ],
    heat: [
      "Спекотний сезон у місті {city} тягнеться {summerMonths}, коли полуденне сонце стоїть на висоті {maxElev}°, — і та сама геометрія живить наведені вище показники вологої спеки.",
      "На {lat} тепла половина року вкладається у проміжок {summerMonths}, а сонце в кульмінації сягає {maxElev}°; тепловий стрес — це те, що робить із тілом таке сонце, коли до нього додається вологість.",
      "{city} накопичує тепло {summerMonths}, і на це відводиться до {maxDay} години світлового дня; але чи встигне тіло відновитися, вирішують ночі.",
    ],
    fire: [
      "Суха, пожежонебезпечна половина року в місті {city} припадає на проміжок {summerMonths}, коли сонце сягає {maxElev}°, а над горючими матеріалами працює до {maxDay} години світлового дня.",
      "На {lat} у місті {city} найдовші дні ({maxDay} години) і найвище сонце ({maxElev}°) випадають на проміжок {summerMonths} — вікно, в якому дрібні горючі матеріали втрачають вологу найшвидше.",
      "Пожежна погода — спершу питання висихання горючих матеріалів і лише потім питання вітру: у місті {city} сезон висихання триває {summerMonths}, а сонце піднімається до {maxElev}°.",
    ],
    rain: [
      "Вітрова система, в якій лежить місто {city}, — це {belt}, і саме вона вирішує, як сюди зазвичай приходить дощ: радар вище показує найближчі дві години, а пояс — картину, що стоїть за ними.",
      "На {lat} переважною циркуляцією є {belt}; зливи та фронти тут організовує саме ця система, що б не робила окрема комірка на радарі.",
      "За режим опадів над містом {city} відповідає {belt}. Сезонні зсуви рухають межу цього поясу, але не те, як тут утворюються опади.",
    ],
    mountain: [
      "{city} розташоване на {lat}, де літній день дає {maxDay} години світла на ранній вихід, а зимовий — {minDay}: обмеження для планування, що стоїть вище за будь-яку нульову ізотерму.",
      "На {lat} полуденне сонце сягає {maxElev}°, і звернений до нього схил прогрівається значно сильніше, ніж підказує температура повітря; світловий день протягом року змінюється від {minDay} до {maxDay} години.",
      "Охолодження дає висота — приблизно 6,5 °C на 1000 м, — а планування задає тривалість дня: {maxDay} години над містом {city} в розпал літа і {minDay} у розпал зими.",
    ],
    soaring: [
      "Термік — двигун, що працює від сонця: на {lat} у сонцестояння ({solsticeMonth}) полуденне сонце над містом {city} піднімається до {maxElev}°, а день триває {maxDay} години — це і є стеля прогріву, на яку може розраховувати термічний день.",
      "{city} лежить на {lat}, і межу тутешнього термічного дня задають дві величини: висота сонця — {maxElev}° щонайбільше, {eqElev}° у рівнодення — і {maxDay} години світлового дня, в які все це має вкластися.",
      "На {lat} сезон ширяння йде за сонцем: {maxDay} години світла в розпал літа проти {minDay} у розпал зими, а полуденне сонце в кульмінації піднімається до {maxElev}°.",
    ],
    confidence: [
      "Вітровий пояс, у якому лежить {city}, — це {belt}, і те, у який пояс потрапляє місце, — одна з причин, чому в одних куточках світу прогноз зберігає надійність довше, ніж в інших.",
      "На {lat} переважною циркуляцією є {belt}; розкид, показаний вище, — це те, що моделі можуть сказати про цю систему на кілька днів уперед.",
      "Наскільки далеко вперед справджується прогноз, залежить від того, що взагалі породжує погоду. Над містом {city} це {belt}.",
    ],
    besttime: [
      "{city} лежить на {lat}, де різниця між найдовшим і найкоротшим днем становить {swing} години: це найпростіша міра того, наскільки різко рік тут ділиться на пори року.",
      "Місяць сонцестояння над містом {city} — {solsticeMonth}: на {lat} полуденне сонце піднімається тоді до {maxElev}°, а в рівнодення — до {eqElev}°; цей розмах і є рамкою, у яку вписані наведені нижче помісячні показники.",
      "У місті {city} рік іде від {minDay} години світлового дня до {maxDay} — розмах у {swing} години, і чим ширший цей розрив, тим більше важить вибір місяця.",
    ],
    flood: [
      "Вітрова система, до якої належить {city}, — це {belt}. Скільки води несе тут річка, залежить спершу від цієї системи — від режиму опадів, що живить цю річку, — і лише потім від погоди останніх днів.",
      "На {lat} переважною циркуляцією є {belt}; наведені вище показники витрати води — це зріз цього тижня для річки, яку живить саме ця система.",
      "{city}: рівень води тут — повільна відповідь на швидке запитання. Як вода приходить сюди протягом року, вирішує {belt} — саме в ньому лежить тутешня широта.",
    ],
    longrange: [
      "На {lat} розмах тривалості дня за рік становить {swing} години, і у вікні завдовжки 35 днів цей сезонний хід — частина того, що вимірює будь-який прогноз такої дальності.",
      "{city} лежить на {lat}. Прогноз на 35 днів лягає тут поверх сезонного ходу — {maxDay} години світла в розпал літа, {minDay} у розпал зими, — і саме цей хід моделі знають точно.",
      "Що далі сягає прогноз, то більше в ньому сезону і то менше погоди: над містом {city} світловий день коливається між {minDay} і {maxDay} години, а цю криву нікому не треба передбачати.",
    ],
    ski: [
      "{city} лежить на {lat}: у розпал зими день дає тут {minDay} години світла проти {maxDay} години в розпал літа — рамка, у яку вкладаються і години роботи підйомників, і будь-який довгий спуск.",
      "На {lat} полуденне сонце в рівнодення піднімається над курортом {city} на {eqElev}°, а найкоротший день триває {minDay} години — тому тіньові схили тримають сніг ще довго після того, як сонячні вже розкисли.",
      "Сніг — головна тема, а обмеження — світловий день: {minDay} години світла в розпал зими на {lat} і {maxDay} години в розпал літа.",
    ],
    beach: [
      "{city} лежить на {lat}: сонцестояння тут припадає на {solsticeMonth}, і полуденне сонце піднімається тоді на {maxElev}° — кут, за яким стоять і ризик обгоріти, і сезонне прогрівання води.",
      "На {lat} у пляжного дня {maxDay} години світла в розпал літа і {minDay} години в розпал зими, а сонце піднімається до {maxElev}°.",
      "Сонце над пляжем {city} кульмінує на {maxElev}° і стоїть на {eqElev}° у рівнодення; те, наскільки прогріється вода, іде за тим самим кутом із відставанням на місяць-другий.",
    ],
    surf: [
      "{city} лежить на {lat}, а вітровою системою, що народжує зиб, який доходить до цього берега, є {belt} — що б не робив сьогодні місцевий вітер.",
      "На {lat} переважною циркуляцією є {belt}; зиб тут народжується далеко у відкритому морі, саме в цій системі, і доходить до берега за кілька днів.",
      "За вікно зибу на споті {city} відповідає {belt}, у який його ставить широта; місцевий вітер вирішує, наскільки чистою прийде хвиля, а не чи прийде вона взагалі.",
    ],
    air: [
      "Якість повітря — такою ж мірою питання провітрювання, як і викидів. На {lat} циркуляція, що промиває місто {city}, — це {belt}: вона вирішує, як швидко зноситься те, що місто викидає в повітря.",
      "За кожним вимірюванням стоять дві сталі величини: переважна циркуляція над містом {city} — це {belt}, а полуденне сонце тут піднімається до {maxElev}° близько {solsticeMonth}. Перша керує провітрюванням, друге — тим, як швидко світло перетворює вихлоп на озон.",
      "Сонце сягає над містом {city} {maxElev}° у {solsticeMonth} і {eqElev}° у рівнодення, і саме цей кут — двигун фотохімічного смогу. Розсіює його режим, у якому {city} розташоване на {lat}, тобто {belt}.",
    ],
    outdoor: [
      "Час надворі в місті {city} обмежує спершу денне світло і лише потім погода. На {lat} найдовший день триває {maxDay} годин, а найкоротший {minDay} — різниця в {swing} годин, що повторюється щороку, хоч би що казав прогноз.",
      "Рамка, у яку тут вкладається будь-який план, стала: {city} розташоване на {lat}, тож корисне світло тягнеться від {minDay} годин у найкоротший день року до {maxDay} у найдовший. Близько {solsticeMonth} вікно найширше, і тоді про день вирішує прогноз, а не годинник.",
      "На {lat} денне світло в місті {city} коливається на {swing} годин між двома кінцями року — {minDay} на одному, {maxDay} на другому. Це та частина плану надворі, яку нікому не треба передбачати; усе решта — погода, покладена зверху.",
    ],
    tomorrow: [
      "Наскільки високо завтра підніметься між ніччю і другою половиною дня, вирішує висота сонця раніше, ніж повітряна маса: на {lat} полуденне сонце сягає {maxElev}° близько {solsticeMonth} і {eqElev}° у рівнодення. Ясний день у верхній частині цього діапазону прогрівається значно сильніше за ясний день у нижній.",
      "На добу вперед прогноз працює найкраще; пояснити лишається рамку: {city} розташоване на {lat}, день триває від {minDay} до {maxDay} годин, а полуденне сонце зупиняється на {maxElev}°. Ці три величини задають, скільки тепла здатен набрати тут один день.",
      "Стеля завтрашнього дня — геометрична. Над містом {city} сонце не піднімається вище {maxElev}°, а світло триває від {minDay} до {maxDay} годин залежно від пори року: погода вирішує, куди в цих межах ляже день, але не самі межі.",
    ],
    weekend: [
      "Два сусідні дні перебувають практично в одній точці року, тож суботу від неділі в місті {city} відділяє погода, що проходить, а не сезон. Рамка навколо обох: {lat}, зі світлим часом від {minDay} до {maxDay} годин упродовж року.",
      "Вихідні — найкоротший відрізок, на якому сезон лишається практично незмінним. На {lat} денне світло в місті {city} коливається на {swing} годин між двома кінцями року, але на одній парі днів ця крива майже не зсувається: різниця між ними — чиста погода.",
      "Обидва дні поділяють одне сезонне налаштування. {city} розташоване на {lat}, де день триває щонайбільше {maxDay} годин і щонайменше {minDay}; близько {solsticeMonth} вихідні отримують найширше світлове вікно за весь рік.",
    ],
    faq: [
      "Майже всі запитання про погоду в місті {city} зрештою впираються в те, де воно розташоване. На {lat} день триває від {minDay} години в розпал зими до {maxDay} у розпал літа, і саме цей розмах — рамка, яку заповнює кожна відповідь нижче.",
      "{city} лежить на {lat}, а панівна вітрова система тут — це {belt}. Саме цю циркуляцію й описують відповіді нижче: вона задає, як швидко змінюється погода над містом, а разом із тим — наскільки далеко наперед її взагалі можна передбачити.",
      "Питання нижче змінюються день у день — рамка навколо них лишається та сама. Над містом {city} полуденне сонце піднімається щонайвище на {maxElev}°, а в рівнодення стоїть на {eqElev}°, тоді як світловий день коливається між {minDay} і {maxDay} години.",
    ],
  },
  ro: {
    uv: [
      "{city} se află la {lat}. La solstițiul din {solsticeMonth}, soarele de la amiază urcă la {maxElev}° deasupra orizontului, iar la echinocțiu stă la {eqElev}° — plafonul indicelui UV este dat de unghiul soarelui, nu de temperatura aerului.",
      "Cât de sus poate ajunge UV aici decurge din geometrie: la {lat} soarele atinge {maxElev}° în culminație și {eqElev}° la echinocții, iar cea mai lungă zi durează {maxDay} ore.",
      "În culminație soarele stă la {maxElev}° deasupra orașului {city}, în jurul solstițiului din {solsticeMonth}, când lumina ține {maxDay} ore — acel unghi este plafonul indicelui UV de aici.",
    ],
    solar: [
      "O instalație pe acoperiș în {city} lucrează cu {maxDay} ore de lumină în toiul verii și {minDay} ore în toiul iernii, sub un soare de amiază care ajunge la {maxElev}°.",
      "Geometria din spatele acestor valori de producție: la {lat} soarele culminează la {maxElev}°, iar durata zilei oscilează de-a lungul anului între {maxDay} și {minDay} ore.",
      "Producția panourilor din {city} urmează unghiul soarelui — până la {maxElev}° la solstițiul din {solsticeMonth} și {eqElev}° la echinocțiu — pe un interval de lumină de la {minDay} la {maxDay} ore.",
    ],
    wind: [
      "{city} se află la {lat}, iar sistemul de vânturi în care o turbină lucrează cu adevărat aici este {belt} — fundalul pe care se învârte, orice ar arăta prognoza unei singure zile.",
      "La {lat} circulația dominantă este {belt}; valorile de la înălțimea butucului de mai sus oscilează exact în jurul acelui fundal, nu al unuia oarecare.",
      "Deasupra orașului {city} regimul de vânt care comandă este {belt}, cel în care îl așază latitudinea — deplasările sezoniere mută limita, nu caracterul.",
    ],
    belts: ["zona calmelor ecuatoriale", "zona alizeelor", "zona vânturilor de vest ale latitudinilor medii", "zona vânturilor polare de est"],
    farming: [
      "Fotoperioada este cealaltă jumătate a unui sezon de vegetație: la {lat}, {city} primește {maxDay} ore de lumină la solstițiul din {solsticeMonth} și {minDay} la celălalt capăt al anului.",
      "{city} se află la {lat}, unde durata zilei merge de la {minDay} la {maxDay} ore de-a lungul anului — bugetul de lumină cu care trebuie să se descurce o cultură, orice ar face solul.",
      "Lumina zilei în {city} oscilează între {maxDay} ore în toiul verii și {minDay} în toiul iernii, iar această oscilație decide ce culturi de zi lungă și de zi scurtă înfloresc aici.",
    ],
    heat: [
      "Sezonul cald din {city} ține {summerMonths}, când soarele de la amiază stă la {maxElev}° deasupra orizontului — aceeași geometrie care alimentează indicii de căldură umedă de mai sus.",
      "La {lat} jumătatea caldă a anului ține {summerMonths}, iar soarele culminează la {maxElev}°; stresul termic este efectul pe care îl are acest soare asupra unui corp de îndată ce i se adaugă umezeala.",
      "{city} își adună căldura {summerMonths}, cu până la {maxDay} ore de lumină la dispoziție — iar nopțile sunt cele care hotărăsc dacă organismul apucă să se refacă.",
    ],
    fire: [
      "În {city}, jumătatea de an uscată și predispusă la incendii se concentrează {summerMonths}, când soarele ajunge la {maxElev}°, iar până la {maxDay} ore de lumină lucrează asupra combustibilului.",
      "La {lat}, {city} are cele mai lungi zile ({maxDay} ore) și soarele urcă cel mai sus ({maxElev}°) {summerMonths} — fereastra în care combustibilii fini pierd cel mai repede umezeala.",
      "Pericolul de incendiu este întâi o problemă de uscare a combustibilului și abia apoi una de vânt: în {city}, sezonul secetos ține {summerMonths}, iar soarele urcă până la {maxElev}°.",
    ],
    rain: [
      "Ceea ce hotărăște cum ajunge de obicei ploaia la {city} este {belt}: radarul de mai sus arată următoarele două ore, iar această circulație arată tiparul din spatele lor.",
      "La {lat} circulația dominantă este {belt}; aversele și fronturile de aici se organizează după acest sistem, orice ar face o singură celulă pe radar.",
      "Regimul de ploaie de deasupra orașului {city} îl stabilește {belt}. Deplasările sezoniere îi mută limita, dar nu și felul în care se formează aici precipitațiile.",
    ],
    mountain: [
      "{city} se află la {lat}, unde o zi de vară oferă {maxDay} ore de lumină pentru o plecare devreme, iar una de iarnă {minDay} — constrângerea de planificare care contează înaintea oricărui nivel de îngheț.",
      "La {lat} soarele de la amiază ajunge la {maxElev}°, ceea ce încălzește un versant orientat spre soare mult mai mult decât lasă să se creadă temperatura aerului; lumina zilei variază între {minDay} și {maxDay} ore de-a lungul anului.",
      "Răcirea o face altitudinea — aproximativ 6,5 °C la fiecare 1.000 m —, dar planificarea o face durata zilei: {maxDay} ore în toiul verii deasupra orașului {city} și {minDay} în toiul iernii.",
    ],
    soaring: [
      "O termică este un motor pus în mișcare de soare: la {lat}, soarele de la amiază urcă până la {maxElev}° deasupra orașului {city}, la solstițiul din {solsticeMonth}, iar ziua ține {maxDay} ore — plafonul încălzirii de care poate beneficia o zi de zbor cu planorul.",
      "{city} se află la {lat}. Cât poate da aici o zi cu termice este limitat de înălțimea la care urcă soarele — {maxElev}° în cel mai bun caz, {eqElev}° la echinocțiu — și de cele {maxDay} ore de lumină pe care le are la dispoziție.",
      "La {lat} sezonul de zbor cu planorul urmează soarele: {maxDay} ore de lumină în toiul verii față de {minDay} în toiul iernii, iar soarele de la amiază urcă în culminație până la {maxElev}°.",
    ],
    confidence: [
      "Circulația în care se înscrie {city} este {belt}, iar zona în care se află un loc este unul dintre motivele pentru care o prognoză rămâne de încredere mai multe zile în unele părți ale lumii decât în altele.",
      "La {lat} circulația dominantă este {belt}; dispersia de mai sus este ceea ce înțeleg modelele din acest sistem la câteva zile distanță.",
      "Cât de departe în timp ține o prognoză depinde, întâi de toate, de ceea ce produce vremea. Deasupra orașului {city}, acest rol îl are {belt}.",
    ],
    besttime: [
      "{city} se află la {lat}, unde între ziua cea mai lungă și cea mai scurtă este o diferență de {swing} ore — cel mai simplu mod de a măsura cât de net se împarte anul aici în anotimpuri.",
      "La {lat}, deasupra orașului {city}, soarele de la amiază ajunge la {maxElev}° la solstițiul din {solsticeMonth} și la {eqElev}° la echinocțiu; acest interval este cadrul în care se așază cifrele lunare de mai jos.",
      "Anul în {city} se desfășoară între {maxDay} ore de lumină și {minDay} — o amplitudine de {swing} ore, iar cu cât diferența este mai mare, cu atât contează mai mult alegerea lunii.",
    ],
    flood: [
      "Sistemul în care se încadrează {city} este {belt}. Ce duce cu sine un râu de aici este stabilit întâi de acest sistem — de regimul de ploi care îl alimentează — și abia apoi de vremea din ultimele zile.",
      "La {lat} circulația dominantă este {belt}; valorile de debit de mai sus sunt citirea din această săptămână a unui râu alimentat de acest tipar.",
      "Nivelul apei la {city} este un răspuns lent la o întrebare rapidă: {belt}, sistemul din care face parte această latitudine, hotărăște cum ajunge apa de-a lungul unui an.",
    ],
    longrange: [
      "La {lat} lumina zilei variază cu {swing} ore de-a lungul anului, iar pe o fereastră de 35 de zile această derivă sezonieră face parte din ceea ce măsoară orice semnal pe termen lung.",
      "{city} se află la {lat}. O prognoză pe 35 de zile se așază acolo peste mersul anotimpurilor — {maxDay} ore de lumină în toiul verii, {minDay} în toiul iernii — pe care modelele îl cunosc exact.",
      "Cu cât o prognoză ajunge mai departe, cu atât mai mult din ea ține de anotimp și nu de vreme: la {city} lumina zilei merge de la {minDay} la {maxDay} ore, iar această curbă este partea pe care nimeni nu trebuie să o prevadă.",
    ],
    ski: [
      "{city} se află la {lat}: în toiul iernii ziua are aici {minDay} ore de lumină, față de {maxDay} în toiul verii — acesta este cadrul în care încap programul instalațiilor și orice coborâre lungă.",
      "La {lat} soarele de la amiază ajunge la {eqElev}° la echinocțiu deasupra stațiunii {city}, iar cea mai scurtă zi ține {minDay} ore — de aceea pârtiile umbrite își păstrează zăpada mult după ce cele expuse la soare s-au înmuiat.",
      "Zăpada ține prima pagină, lumina zilei pune limita: {minDay} ore de lumină în toiul iernii, la {lat}, și {maxDay} în toiul verii.",
    ],
    beach: [
      "{city} se află la {lat}, unde soarele de la amiază urcă la {maxElev}° la solstițiul din {solsticeMonth} — unghiul care stă atât în spatele riscului de arsuri solare, cât și în spatele căldurii sezoniere a apei.",
      "La {lat} o zi la plajă are {maxDay} ore de lumină în toiul verii și {minDay} în toiul iernii, iar soarele urcă până la {maxElev}°.",
      "Soarele deasupra plajei {city} culminează la {maxElev}° și stă la {eqElev}° la echinocțiu; cât de caldă ajunge apa urmează același unghi, cu o întârziere de o lună sau două.",
    ],
    surf: [
      "{city} se află la {lat}, iar sistemul de vânturi care dă naștere hulei ce ajunge la această coastă este {belt} — orice ar face astăzi vântul local.",
      "La {lat} circulația dominantă este {belt}; hula de aici este generată de acest sistem departe în larg și ajunge abia peste câteva zile.",
      "Fereastra de hulă de la {city} o stabilește {belt}, cea pe care i-o dă latitudinea: vântul local decide dacă valurile ajung curate, nu dacă ajung.",
    ],
    air: [
      "Calitatea aerului este la fel de mult o chestiune de ventilație cât de emisii. La {lat}, circulația care spală {city} este {belt} — ea decide cât de repede este dus înapoi ceea ce un oraș aruncă în aer.",
      "În spatele fiecărei valori stau două date fixe: circulația dominantă deasupra orașului {city} este {belt}, iar soarele de amiază urcă la {maxElev}° în jurul lunii {solsticeMonth}. Prima guvernează împrospătarea aerului, a doua cât de repede transformă lumina gazele de eșapament în ozon.",
      "Soarele atinge {maxElev}° deasupra orașului {city} în {solsticeMonth} și {eqElev}° la echinocții, iar acest unghi este motorul smogului fotochimic. Ceea ce îl dispersează este regimul în care se află {city} la {lat}, adică {belt}.",
    ],
    outdoor: [
      "Timpul petrecut afară la {city} este limitat de lumina zilei înainte de a fi limitat de vreme. La {lat}, cea mai lungă zi ține {maxDay} ore, iar cea mai scurtă {minDay} — o diferență de {swing} ore care se repetă în fiecare an, orice ar spune prognoza.",
      "Cadrul în care intră aici orice plan este fix: {city} se află la {lat}, așa că lumina utilizabilă merge de la {minDay} ore în cea mai scurtă zi a anului la {maxDay} în cea mai lungă. În jurul lunii {solsticeMonth} fereastra este cea mai largă, iar atunci decide prognoza, nu ceasul.",
      "La {lat}, lumina zilei la {city} oscilează cu {swing} ore între cele două capete ale anului — {minDay} la unul, {maxDay} la celălalt. Aceasta este partea unui plan în aer liber pe care nimeni nu trebuie s-o prezică; restul este vremea așezată deasupra.",
    ],
    tomorrow: [
      "Cât de sus urcă mâine între noapte și după-amiază decide înălțimea soarelui înaintea masei de aer: la {lat}, soarele de amiază ajunge la {maxElev}° în jurul lunii {solsticeMonth} și la {eqElev}° la echinocții. O zi senină în partea de sus a acestui interval încălzește mult mai puternic decât una senină în partea de jos.",
      "La o zi distanță prognoza este la cel mai bun nivel al ei; ce rămâne de explicat este cadrul: {city} se află la {lat}, ziua ține între {minDay} și {maxDay} ore, iar soarele de amiază se oprește la {maxElev}°. Aceste trei cifre stabilesc câtă căldură poate aduna aici o singură zi.",
      "Plafonul zilei de mâine este geometric. Deasupra orașului {city} soarele nu trece de {maxElev}°, iar lumina ține între {minDay} și {maxDay} ore, după momentul din an — vremea decide unde cade ziua în interiorul acestor limite, nu limitele însele.",
    ],
    weekend: [
      "Două zile alăturate se află practic în același punct al anului, așa că ceea ce desparte sâmbăta de duminică la {city} este vremea care trece, nu anotimpul. Cadrul pentru amândouă: {lat}, cu ziua durând între {minDay} și {maxDay} ore de-a lungul anului.",
      "Un weekend este cel mai scurt interval pe care anotimpul rămâne practic constant. La {lat}, lumina zilei la {city} oscilează cu {swing} ore între cele două capete ale anului, dar pe o singură pereche de zile această curbă abia se mișcă — diferența dintre cele două este vreme, atât.",
      "Ambele zile împart aceeași setare sezonieră. {city} se află la {lat}, unde ziua ține cel mult {maxDay} ore și cel puțin {minDay}; în jurul lunii {solsticeMonth} un weekend primește cea mai largă fereastră de lumină din tot anul.",
    ],
    faq: [
      "Aproape tot ce se întreabă lumea despre vremea din {city} ține, până la urmă, de latitudine. La {lat}, ziua durează de la {minDay} ore în toiul iernii până la {maxDay} în toiul verii, iar această oscilație este cadrul pe care îl umple fiecare răspuns de mai jos.",
      "{city} se află la {lat}, în {belt}. De fapt, răspunsurile de mai jos descriu tocmai această circulație: ea hotărăște cât de repede trece vremea pe aici și, odată cu asta, cu cât timp înainte poate fi prevăzută.",
      "Întrebările de mai jos se schimbă de la o zi la alta; cadrul din jurul lor, nu. La {city} soarele de la amiază urcă cel mult până la {maxElev}°, iar la echinocții stă la {eqElev}°; lumina zilei se întinde între {minDay} și {maxDay} ore.",
    ],
  },
  el: {
    uv: [
      "Το {city} βρίσκεται στις {lat}. Στο ηλιοστάσιο του {solsticeMonth} ο μεσημβρινός ήλιος ανεβαίνει στις {maxElev}° πάνω από τον ορίζοντα, ενώ στην ισημερία στέκεται στις {eqElev}° — το ταβάνι του δείκτη UV το ορίζει η γωνία του ήλιου, όχι η θερμοκρασία του αέρα.",
      "Πόσο ψηλά μπορεί να φτάσει εδώ η UV προκύπτει από τη γεωμετρία: στις {lat} ο ήλιος φτάνει τις {maxElev}° στην κορύφωσή του και τις {eqElev}° στις ισημερίες, και η μεγαλύτερη ημέρα διαρκεί {maxDay} ώρες.",
      "Στην κορύφωσή του ο ήλιος στέκεται στις {maxElev}° πάνω από το {city}, γύρω στο ηλιοστάσιο του {solsticeMonth}, όταν το φως κρατάει {maxDay} ώρες — αυτή η γωνία είναι το ανώτατο όριο του δείκτη UV εδώ.",
    ],
    solar: [
      "Μια εγκατάσταση σε στέγη στο {city} δουλεύει με {maxDay} ώρες φωτός στο κατακαλόκαιρο και {minDay} ώρες στην καρδιά του χειμώνα, κάτω από μεσημβρινό ήλιο που φτάνει τις {maxElev}°.",
      "Η γεωμετρία πίσω από αυτές τις αποδόσεις: στις {lat} ο ήλιος κορυφώνεται στις {maxElev}° και η διάρκεια της ημέρας κυμαίνεται μέσα στη χρονιά ανάμεσα σε {maxDay} και {minDay} ώρες.",
      "Η απόδοση των πάνελ στο {city} ακολουθεί τη γωνία του ήλιου — έως {maxElev}° στο ηλιοστάσιο του {solsticeMonth} και {eqElev}° στην ισημερία — σε εύρος φωτός από {minDay} έως {maxDay} ώρες.",
    ],
    wind: [
      "Το {city} βρίσκεται στις {lat}, και το σύστημα ανέμων μέσα στο οποίο δουλεύει πραγματικά μια ανεμογεννήτρια εδώ είναι {belt} — το φόντο πάνω στο οποίο λειτουργεί, ό,τι κι αν δείχνει η πρόγνωση μιας μέρας.",
      "Στις {lat} η επικρατούσα κυκλοφορία είναι {belt}· οι τιμές στο ύψος της πλήμνης παραπάνω κυμαίνονται γύρω από αυτό ακριβώς το φόντο και όχι γύρω από ένα τυχαίο.",
      "Πάνω από το {city} το καθοριστικό καθεστώς ανέμων είναι {belt}, εκείνο στο οποίο το τοποθετεί το γεωγραφικό του πλάτος — οι εποχικές μετατοπίσεις κινούν το όριο, όχι τον χαρακτήρα.",
    ],
    belts: ["η ισημερινή ζώνη των νηνεμιών", "η ζώνη των αληγών ανέμων", "η ζώνη των δυτικών ανέμων των μέσων πλατών", "η ζώνη των πολικών ανατολικών ανέμων"],
    farming: [
      "Η φωτοπερίοδος είναι το άλλο μισό μιας καλλιεργητικής περιόδου: στις {lat}, το {city} έχει {maxDay} ώρες φωτός στο ηλιοστάσιο του {solsticeMonth} και {minDay} στο αντίθετο άκρο της χρονιάς.",
      "Το {city} βρίσκεται στις {lat}, όπου η διάρκεια της ημέρας πηγαίνει από {minDay} έως {maxDay} ώρες μέσα στη χρονιά — ο προϋπολογισμός φωτός με τον οποίο πρέπει να τα βγάλει πέρα μια καλλιέργεια, ό,τι κι αν κάνει το έδαφος.",
      "Το φως της ημέρας στο {city} κυμαίνεται ανάμεσα σε {maxDay} ώρες στο κατακαλόκαιρο και {minDay} στην καρδιά του χειμώνα, και αυτή η διακύμανση κρίνει ποιες καλλιέργειες μεγάλης και μικρής ημέρας ανθίζουν καν εδώ.",
    ],
    heat: [
      "Η περίοδος της ζέστης στο {city} είναι {summerMonths}, όταν ο μεσημβρινός ήλιος στέκεται στις {maxElev}° — η ίδια γεωμετρία που τροφοδοτεί τους παραπάνω δείκτες υγρής ζέστης.",
      "Στις {lat} το θερμό μισό της χρονιάς είναι {summerMonths} και ο ήλιος κορυφώνεται στις {maxElev}°· η θερμική καταπόνηση είναι αυτό που κάνει σε ένα σώμα αυτός ο ήλιος, μόλις προστεθεί και η υγρασία.",
      "{summerMonths} είναι το διάστημα μέσα στο οποίο το {city} συσσωρεύει τη ζέστη του, με έως και {maxDay} ώρες φωτός στη διάθεσή του — και είναι οι νύχτες που κρίνουν αν προλαβαίνει το σώμα να συνέλθει.",
    ],
    fire: [
      "Το ξηρό και επιρρεπές σε πυρκαγιές μισό της χρονιάς στο {city} είναι {summerMonths}, όταν ο ήλιος φτάνει τις {maxElev}° και έως και {maxDay} ώρες φωτός δουλεύουν πάνω στην καύσιμη ύλη.",
      "Στις {lat}, η εποχή με τις μεγαλύτερες μέρες ({maxDay} ώρες) και τον ψηλότερο ήλιο ({maxElev}°) πάνω από το {city} είναι {summerMonths} — το παράθυρο μέσα στο οποίο η λεπτή καύσιμη ύλη χάνει την υγρασία της πιο γρήγορα.",
      "Ο καιρός των πυρκαγιών είναι πρώτα ζήτημα ξήρανσης της καύσιμης ύλης και μετά ζήτημα ανέμου: στο {city} η περίοδος ξήρανσης είναι {summerMonths}, με τον ήλιο να φτάνει τις {maxElev}°.",
    ],
    rain: [
      "Το σύστημα μέσα στο οποίο βρίσκεται το {city} είναι {belt}, και αυτό είναι που κρίνει πώς φτάνει συνήθως εδώ η βροχή — το παραπάνω ραντάρ δείχνει τις επόμενες δύο ώρες, η ζώνη δείχνει το μοτίβο πίσω από αυτές.",
      "Στις {lat} η επικρατούσα κυκλοφορία είναι {belt}· οι μπόρες και τα μέτωπα εδώ οργανώνονται από αυτό ακριβώς το σύστημα, ό,τι κι αν κάνει ένα μεμονωμένο κύτταρο στο ραντάρ.",
      "Το καθεστώς βροχής πάνω από το {city} το ορίζει {belt}. Οι εποχικές μετατοπίσεις κινούν το όριο αυτής της ζώνης, όχι όμως τον τρόπο με τον οποίο παράγεται εδώ ο υετός.",
    ],
    mountain: [
      "Το {city} βρίσκεται στις {lat}, όπου μια καλοκαιρινή μέρα δίνει {maxDay} ώρες φωτός για πρωινή εκκίνηση και μια χειμωνιάτικη {minDay} — ο περιορισμός σχεδιασμού που στέκεται πιο ψηλά από οποιοδήποτε ύψος μηδενικού ισόθερμου.",
      "Στις {lat} ο μεσημβρινός ήλιος φτάνει τις {maxElev}° — γωνία που ζεσταίνει μια πλαγιά στραμμένη στον ήλιο πολύ περισσότερο από όσο δείχνει η θερμοκρασία του αέρα· το φως της ημέρας πηγαίνει από {minDay} έως {maxDay} ώρες μέσα στη χρονιά.",
      "Την ψύξη την κάνει το υψόμετρο — περίπου 6,5 °C ανά 1.000 m — αλλά τον σχεδιασμό τον κάνει η διάρκεια της ημέρας: {maxDay} ώρες στο κατακαλόκαιρο πάνω από το {city}, {minDay} στην καρδιά του χειμώνα.",
    ],
    soaring: [
      "Το θερμικό ρεύμα είναι μια μηχανή που την κινεί ο ήλιος: στις {lat} ο μεσημβρινός ήλιος πάνω από το {city} φτάνει τις {maxElev}° στο ηλιοστάσιο του {solsticeMonth} και η μέρα κρατάει {maxDay} ώρες — αυτό είναι το ανώτατο όριο της θέρμανσης που μπορεί να έχει μια ανεμοπορική μέρα.",
      "Το {city} βρίσκεται στις {lat}. Το πόσο μπορεί να φτάσει εδώ μια θερμική μέρα το ορίζουν δύο μεγέθη: πόσο ψηλά ανεβαίνει ο ήλιος — {maxElev}° στην καλύτερη περίπτωση, {eqElev}° στην ισημερία — και οι {maxDay} ώρες φωτός μέσα στις οποίες έχει να δουλέψει.",
      "Στις {lat} η ανεμοπορική περίοδος ακολουθεί τον ήλιο: {maxDay} ώρες φωτός στο κατακαλόκαιρο έναντι {minDay} στην καρδιά του χειμώνα, με τον μεσημβρινό ήλιο να ανεβαίνει το πολύ στις {maxElev}°.",
    ],
    confidence: [
      "Πάνω από το {city} κυριαρχεί {belt}, και η ζώνη στην οποία ανήκει ένας τόπος είναι ένας από τους λόγους που σε κάποια μέρη του κόσμου η πρόγνωση παραμένει αξιόπιστη πιο μακριά στον χρόνο απ' ό,τι σε άλλα.",
      "Στις {lat} η επικρατούσα κυκλοφορία είναι {belt}· η διασπορά που φαίνεται παραπάνω είναι ό,τι βγάζουν τα μοντέλα από αυτό το σύστημα λίγες μέρες μπροστά.",
      "Το πόσο μακριά μπροστά κρατάει μια πρόγνωση εξαρτάται από το τι δημιουργεί τον καιρό εξαρχής. Πάνω από το {city} αυτό είναι {belt}.",
    ],
    besttime: [
      "Το {city} βρίσκεται στις {lat}, όπου η μέρα αλλάζει κατά {swing} ώρες ανάμεσα στη μεγαλύτερη και τη μικρότερή της — το πιο απλό μέτρο του πόσο έντονα χωρίζεται εδώ η χρονιά σε εποχές.",
      "Στις {lat} ο μεσημβρινός ήλιος πάνω από το {city} φτάνει τις {maxElev}° στο ηλιοστάσιο του {solsticeMonth} και τις {eqElev}° στην ισημερία· αυτό το εύρος είναι το πλαίσιο μέσα στο οποίο εντάσσονται οι παρακάτω μηνιαίες τιμές.",
      "Η χρονιά στο {city} κινείται ανάμεσα σε {maxDay} ώρες φωτός και {minDay} — διακύμανση {swing} ωρών, και όσο πιο μεγάλο είναι αυτό το άνοιγμα, τόσο περισσότερο μετράει η επιλογή του μήνα.",
    ],
    flood: [
      "{city}: το σύστημα μέσα στο οποίο βρίσκεται είναι {belt}. Ό,τι κατεβάζει εδώ ένα ποτάμι το ορίζει πρώτα αυτό — το καθεστώς βροχής που τροφοδοτεί το ποτάμι — και μόνο ύστερα ο καιρός των τελευταίων ημερών.",
      "Στις {lat} η επικρατούσα κυκλοφορία είναι {belt}· οι παραπάνω τιμές παροχής είναι η ένδειξη αυτής της εβδομάδας για ένα ποτάμι που το τροφοδοτεί αυτό ακριβώς το καθεστώς.",
      "{city}: οι στάθμες των νερών εδώ είναι μια αργή απάντηση σε ένα γρήγορο ερώτημα. Το πώς φτάνει εδώ το νερό μέσα σε μια χρονιά το κρίνει {belt}, εκείνη μέσα στην οποία πέφτει αυτό το γεωγραφικό πλάτος.",
    ],
    longrange: [
      "Στις {lat} η διάρκεια της ημέρας ανοίγει και κλείνει κατά {swing} ώρες μέσα στη χρονιά, και σε ένα παράθυρο 35 ημερών αυτή η εποχική μετατόπιση είναι μέρος αυτού που μετράει κάθε πρόγνωση μεγάλης εμβέλειας.",
      "Το {city} βρίσκεται στις {lat}. Μια πρόγνωση 35 ημερών πατάει πάνω σε μια εποχική πορεία — {maxDay} ώρες φωτός στο κατακαλόκαιρο, {minDay} στην καρδιά του χειμώνα — που τα μοντέλα τη γνωρίζουν ακριβώς.",
      "Όσο πιο μακριά πάει μια πρόγνωση, τόσο περισσότερο είναι εποχή και τόσο λιγότερο καιρός: στο {city} το φως της ημέρας κινείται ανάμεσα σε {minDay} και {maxDay} ώρες, και αυτή η καμπύλη είναι το κομμάτι που δεν χρειάζεται να το προβλέψει κανείς.",
    ],
    ski: [
      "Το χιονοδρομικό κέντρο {city} βρίσκεται στις {lat}: στην καρδιά του χειμώνα η μέρα δίνει {minDay} ώρες φωτός, έναντι {maxDay} ωρών στο κατακαλόκαιρο — το πλαίσιο μέσα στο οποίο χωρούν οι ώρες λειτουργίας των αναβατήρων και κάθε μεγάλη κατάβαση.",
      "Στις {lat} ο μεσημβρινός ήλιος φτάνει τις {eqElev}° στην ισημερία πάνω από το χιονοδρομικό {city}, και η πιο μικρή μέρα διαρκεί {minDay} ώρες — γι' αυτό οι σκιερές πλαγιές κρατούν το χιόνι τους πολύ καιρό αφότου έχουν μαλακώσει οι ηλιόλουστες.",
      "Το χιόνι είναι ο πρωταγωνιστής, το φως της ημέρας ο περιορισμός: {minDay} ώρες φωτός στην καρδιά του χειμώνα στις {lat}, {maxDay} ώρες στο κατακαλόκαιρο.",
    ],
    beach: [
      "Η παραλία {city} βρίσκεται στις {lat}, όπου στο ηλιοστάσιο του {solsticeMonth} ο μεσημβρινός ήλιος ανεβαίνει στις {maxElev}° — η γωνία πίσω από τον κίνδυνο εγκαύματος και πίσω από την εποχική θέρμανση του νερού.",
      "Στις {lat} μια μέρα στην παραλία δουλεύει με {maxDay} ώρες φωτός στο κατακαλόκαιρο και {minDay} ώρες στην καρδιά του χειμώνα, με τον ήλιο να φτάνει ως τις {maxElev}°.",
      "Ο ήλιος πάνω από την παραλία {city} κορυφώνεται στις {maxElev}° και στέκεται στις {eqElev}° στην ισημερία· το πόσο ζεσταίνεται το νερό ακολουθεί την ίδια γωνία, έναν με δύο μήνες πίσω της.",
    ],
    surf: [
      "Το σποτ {city} βρίσκεται στις {lat}, και το σύστημα ανέμων που γεννά την αποθαλασσιά η οποία φτάνει σε αυτή την ακτή είναι {belt} — ό,τι κι αν κάνει σήμερα ο τοπικός άνεμος.",
      "Στις {lat} η επικρατούσα κυκλοφορία είναι {belt}· η αποθαλασσιά εδώ γεννιέται μακριά στα ανοιχτά μέσα σε αυτό το σύστημα και φτάνει μέρες αργότερα.",
      "Το παράθυρο κυματισμού στο σποτ {city} το ορίζει {belt}, εκείνη στην οποία το τοποθετεί το γεωγραφικό του πλάτος — ο τοπικός άνεμος κρίνει πόσο καθαρό φτάνει το σερφ, όχι αν θα φτάσει.",
    ],
    air: [
      "Η ποιότητα του αέρα είναι εξίσου ζήτημα αερισμού όσο και εκπομπών. Στις {lat}, η κυκλοφορία που ξεπλένει την πόλη {city} είναι {belt} — αυτή ορίζει πόσο γρήγορα απομακρύνεται ξανά ό,τι μια πόλη στέλνει στον αέρα.",
      "Πίσω από κάθε μέτρηση στέκονται δύο σταθερά μεγέθη: η επικρατούσα κυκλοφορία πάνω από την πόλη {city} είναι {belt}, και ο μεσημβρινός ήλιος ανεβαίνει εδώ στις {maxElev}° γύρω στον {solsticeMonth}. Το πρώτο διέπει τον αερισμό, το δεύτερο πόσο γρήγορα το φως μετατρέπει τα καυσαέρια σε όζον.",
      "Ο ήλιος φτάνει τις {maxElev}° πάνω από την πόλη {city} τον {solsticeMonth} και τις {eqElev}° στις ισημερίες, και αυτή η γωνία είναι η μηχανή του φωτοχημικού νέφους. Αυτό που το διασκορπίζει είναι το καθεστώς μέσα στο οποίο βρίσκεται η {city} στις {lat}, δηλαδή {belt}.",
    ],
    outdoor: [
      "Ο χρόνος σε εξωτερικό χώρο στην πόλη {city} οριοθετείται από το φως της ημέρας πριν οριοθετηθεί από τον καιρό. Στις {lat} η μεγαλύτερη ημέρα διαρκεί {maxDay} ώρες και η μικρότερη {minDay} — διαφορά {swing} ωρών που επαναλαμβάνεται κάθε χρόνο, ό,τι κι αν λέει η πρόγνωση.",
      "Το πλαίσιο μέσα στο οποίο χωράει εδώ κάθε σχέδιο είναι σταθερό: η {city} βρίσκεται στις {lat}, οπότε το αξιοποιήσιμο φως εκτείνεται από {minDay} ώρες τη μικρότερη ημέρα του έτους έως {maxDay} τη μεγαλύτερη. Γύρω στον {solsticeMonth} το παράθυρο είναι στο ευρύτερό του, και τότε την ημέρα την κρίνει η πρόγνωση, όχι το ρολόι.",
      "Στις {lat} το φως της ημέρας στην πόλη {city} ταλαντεύεται κατά {swing} ώρες ανάμεσα στα δύο άκρα του έτους — {minDay} στο ένα, {maxDay} στο άλλο. Αυτό είναι το κομμάτι ενός υπαίθριου σχεδίου που δεν χρειάζεται να προβλέψει κανείς· όλα τα υπόλοιπα είναι ο καιρός από πάνω.",
    ],
    tomorrow: [
      "Πόσο ψηλά θα ανέβει το αύριο ανάμεσα στη νύχτα και το απόγευμα το κρίνει το ύψος του ήλιου πριν από την αέρια μάζα: στις {lat} ο μεσημβρινός ήλιος φτάνει τις {maxElev}° γύρω στον {solsticeMonth} και τις {eqElev}° στις ισημερίες. Μια αίθρια μέρα στο πάνω άκρο αυτού του εύρους θερμαίνεται πολύ περισσότερο από μια αίθρια μέρα στο κάτω.",
      "Μία μέρα μπροστά είναι ο ορίζοντας που μια πρόγνωση χειρίζεται καλύτερα· μένει λοιπόν να εξηγηθεί το πλαίσιο: η {city} βρίσκεται στις {lat}, η μέρα διαρκεί από {minDay} έως {maxDay} ώρες και ο μεσημβρινός ήλιος σταματά στις {maxElev}°. Αυτά τα τρία ορίζουν πόση θερμότητα μπορεί να μαζέψει εδώ μία μόνο μέρα.",
      "Το ταβάνι του αύριο είναι γεωμετρικό. Πάνω από την {city} ο ήλιος φτάνει το πολύ τις {maxElev}° και το φως κρατά από {minDay} έως {maxDay} ώρες ανάλογα με το σημείο του έτους — ο καιρός κρίνει πού μέσα σε αυτά τα όρια θα πέσει η μέρα, όχι τα ίδια τα όρια.",
    ],
    weekend: [
      "Δύο διαδοχικές μέρες βρίσκονται πρακτικά στο ίδιο σημείο του έτους, οπότε αυτό που χωρίζει το Σάββατο από την Κυριακή στην πόλη {city} είναι ο καιρός που περνά, όχι η εποχή. Το πλαίσιο γύρω και από τις δύο: {lat}, με φως ημέρας από {minDay} έως {maxDay} ώρες μέσα στη χρονιά.",
      "Ένα σαββατοκύριακο είναι το συντομότερο διάστημα στο οποίο η εποχή παραμένει πρακτικά σταθερή. Στις {lat} το φως της ημέρας στην πόλη {city} ταλαντεύεται κατά {swing} ώρες ανάμεσα στα δύο άκρα του έτους, αλλά πάνω σε ένα μόνο ζεύγος ημερών η καμπύλη αυτή μετά βίας κινείται — η διαφορά ανάμεσά τους είναι καθαρά καιρός.",
      "Και οι δύο μέρες μοιράζονται την ίδια εποχική ρύθμιση. Η {city} βρίσκεται στις {lat}, όπου η μέρα κρατά το πολύ {maxDay} ώρες και το λιγότερο {minDay}· γύρω στον {solsticeMonth} ένα σαββατοκύριακο παίρνει το πιο πλατύ παράθυρο φωτός όλης της χρονιάς.",
    ],
    faq: [
      "Τα περισσότερα από όσα ρωτούν οι άνθρωποι για τον καιρό στην πόλη {city} καταλήγουν στο πού βρίσκεται. Στις {lat} η μέρα πηγαίνει από {minDay} ώρες στην καρδιά του χειμώνα σε {maxDay} στο κατακαλόκαιρο, και μέσα σε αυτή τη διακύμανση εντάσσεται κάθε απάντηση παρακάτω.",
      "Η πόλη {city} βρίσκεται στις {lat}, και το σύστημα μέσα στο οποίο εντάσσεται είναι {belt}. Αυτή την κυκλοφορία περιγράφουν στην πραγματικότητα οι παρακάτω απαντήσεις: ορίζει πόσο γρήγορα περνάει από εδώ ο καιρός και, κατ' επέκταση, πόσο μακριά μπροστά μπορεί να προβλεφθεί.",
      "Οι παρακάτω ερωτήσεις αλλάζουν από μέρα σε μέρα· το πλαίσιο γύρω τους όχι. Πάνω από την πόλη {city} ο μεσημβρινός ήλιος φτάνει το πολύ τις {maxElev}° και στέκεται στις {eqElev}° στις ισημερίες, ενώ το φως της ημέρας κινείται ανάμεσα σε {minDay} και {maxDay} ώρες.",
    ],
  },
  ca: {
    uv: [
      "{city} es troba a {lat}. Al solstici de {solsticeMonth} el sol del migdia s'enfila fins a {maxElev}° sobre l'horitzó i a l'equinocci es queda a {eqElev}°: el que marca fins on pot pujar l'índex UV és l'angle solar, no la temperatura de l'aire.",
      "Fins on pot arribar l'UV aquí es dedueix de la geometria: a {lat} el sol assoleix {maxElev}° en el punt més alt i {eqElev}° als equinoccis, i el dia més llarg dura {maxDay} hores.",
      "En el punt més alt el sol es queda a {maxElev}° sobre {city}, cap al solstici de {solsticeMonth}, quan hi ha {maxDay} hores de llum: aquest angle és el sostre de l'índex UV aquí.",
    ],
    solar: [
      "Una instal·lació en una teulada de {city} compta amb {maxDay} hores de llum en ple estiu i {minDay} en ple hivern, sota un sol del migdia que arriba a {maxElev}°.",
      "La geometria darrere d'aquestes xifres de producció: a {lat} el sol culmina a {maxElev}° i la durada del dia oscil·la entre {maxDay} i {minDay} hores al llarg de l'any.",
      "La producció dels panells a {city} segueix l'angle del sol —fins a {maxElev}° al solstici de {solsticeMonth} i {eqElev}° a l'equinocci— amb una franja de llum d'entre {minDay} i {maxDay} hores.",
    ],
    wind: [
      "{city} es troba a {lat}, i el sistema de vents en què realment treballa aquí una turbina és {belt}: aquest és el fons sobre el qual opera, digui el que digui la previsió d'un sol dia.",
      "A {lat} la circulació dominant és {belt}; les xifres a alçada de bugia de més amunt oscil·len al voltant d'aquest fons i no d'un qualsevol.",
      "Sobre {city} el règim de vent que mana és {belt}, el que li imposa la latitud: els desplaçaments estacionals mouen el límit, no el caràcter.",
    ],
    belts: ["la zona de calmes equatorials", "la franja dels vents alisis", "la franja dels vents de ponent de latituds mitjanes", "la franja dels vents de llevant polars"],
    farming: [
      "El fotoperíode és l'altra meitat d'una temporada de conreu: a {lat}, {city} rep {maxDay} hores de llum al solstici de {solsticeMonth} i {minDay} a l'extrem oposat de l'any.",
      "{city} és a {lat}, on la durada del dia va de {minDay} a {maxDay} hores al llarg de l'any: el pressupost de llum amb què ha de comptar un conreu, faci el que faci el sòl.",
      "La llum diürna a {city} oscil·la entre {maxDay} hores en ple estiu i {minDay} en ple hivern, i aquesta oscil·lació decideix quins conreus de dia llarg i de dia curt arriben a florir aquí.",
    ],
    heat: [
      "L'època de calor a {city} va {summerMonths}, quan el sol del migdia es queda a {maxElev}° d'altura: la mateixa geometria que alimenta els índexs de calor humida de més amunt.",
      "A {lat} la meitat càlida de l'any va {summerMonths} i el sol culmina a {maxElev}°; l'estrès per calor és el que fa aquest sol a un cos així que s'hi afegeix la humitat.",
      "{city} acumula la calor {summerMonths}, amb fins a {maxDay} hores de llum per fer-ho, i són les nits les que decideixen si el cos arriba a recuperar-se.",
    ],
    fire: [
      "La meitat seca i propensa als incendis de l'any a {city} es concentra {summerMonths}, quan el sol arriba a {maxElev}° i fins a {maxDay} hores de llum treballen sobre els combustibles.",
      "A {lat}, {city} té els dies més llargs ({maxDay} hores) i el sol més alt ({maxElev}°) {summerMonths}: la finestra en què els combustibles fins perden humitat més de pressa.",
      "El perill d'incendi és abans un problema d'assecatge dels combustibles que no pas un problema de vent: a {city} l'estació seca va {summerMonths}, amb el sol fins a {maxElev}° d'altura.",
    ],
    rain: [
      "El que decideix com sol arribar la pluja a {city} és {belt}: el radar de més amunt mostra les properes dues hores i aquesta circulació, el patró que hi ha al darrere.",
      "A {lat} la circulació dominant és {belt}; els ruixats i els fronts d'aquí s'organitzen segons aquest sistema, faci el que faci una cel·la aïllada al radar.",
      "El règim de pluja sobre {city} el marca {belt}. Els desplaçaments estacionals en mouen el límit, però no la manera com es genera aquí la precipitació.",
    ],
    mountain: [
      "{city} es troba a {lat}, on un dia d'estiu ofereix {maxDay} hores de llum per començar aviat i un d'hivern, {minDay}: el condicionant de planificació que passa al davant de qualsevol cota de zero graus.",
      "A {lat} el sol del migdia arriba a {maxElev}°, i això escalfa un vessant encarat al sol molt més del que suggereix la temperatura de l'aire; la llum del dia va de {minDay} a {maxDay} hores al llarg de l'any.",
      "El refredament el fa l'altitud —uns 6,5 °C cada 1.000 m—, però la planificació la fa la durada del dia: {maxDay} hores en ple estiu sobre {city} i {minDay} en ple hivern.",
    ],
    soaring: [
      "Una tèrmica és un motor que funciona amb sol: a {lat} el sol del migdia sobre {city} arriba a {maxElev}° al solstici de {solsticeMonth} i el dia dura {maxDay} hores —el sostre de l'escalfament que pot acumular una jornada de vol sense motor.",
      "{city} es troba a {lat}. Fins on pot arribar aquí una jornada de tèrmiques ho marquen l'alçada que assoleix el sol —{maxElev}° com a màxim i {eqElev}° a l'equinocci— i les {maxDay} hores de llum de què disposa.",
      "A {lat} la temporada de vol sense motor segueix el sol: {maxDay} hores de llum en ple estiu contra {minDay} en ple hivern, i el sol del migdia s'enfila com a màxim fins a {maxElev}°.",
    ],
    confidence: [
      "La circulació en què s'inscriu {city} és {belt}, i la franja que toca a cada lloc és un dels motius pels quals una previsió es manté fiable més dies en unes parts del món que en altres.",
      "A {lat} la circulació dominant és {belt}; la dispersió que es mostra més amunt és la lectura que en fan els models a uns quants dies vista.",
      "Fins on aguanta una previsió depèn, abans que res, d'allò que genera el temps. Sobre {city}, això és {belt}.",
    ],
    besttime: [
      "{city} es troba a {lat}, on entre el dia més llarg i el més curt hi ha {swing} hores de diferència: la mesura més senzilla de la nitidesa amb què l'any es divideix aquí en estacions.",
      "Sobre {city}, a {lat}, el sol del migdia arriba a {maxElev}° al solstici de {solsticeMonth} i a {eqElev}° a l'equinocci; aquest recorregut és el marc on s'inscriuen les xifres mes a mes de més avall.",
      "L'any a {city} va de {maxDay} hores de llum a {minDay}: una oscil·lació de {swing} hores, i com més gran és aquesta diferència, més compta l'elecció del mes.",
    ],
    flood: [
      "El sistema en què s'inscriu {city} és {belt}. El que porta un riu d'aquí ho decideix primer aquest sistema —el règim de pluges que l'alimenta— i només després el temps dels darrers dies.",
      "A {lat} la circulació dominant és {belt}; les xifres de cabal de més amunt són la lectura que aquesta setmana es fa d'un riu alimentat per aquest patró.",
      "El nivell de l'aigua a {city} és una resposta lenta a una pregunta ràpida: {belt}, el sistema del qual forma part aquesta latitud, decideix com arriba l'aigua al llarg d'un any.",
    ],
    longrange: [
      "A {lat} la llum del dia varia en {swing} hores al llarg de l'any, i en una finestra de 35 dies aquesta deriva estacional forma part del que mesura qualsevol senyal a llarg termini.",
      "{city} es troba a {lat}. Allà, una previsió a 35 dies se superposa al pas de les estacions —{maxDay} hores de llum en ple estiu, {minDay} en ple hivern— que els models coneixen amb exactitud.",
      "Com més lluny arriba una previsió, més hi pesa l'estació de l'any i menys el temps que fa: a {city} la llum del dia va de {minDay} a {maxDay} hores, i aquesta corba és la part que ningú no ha de predir.",
    ],
    ski: [
      "{city} es troba a {lat}: en ple hivern el dia hi dona {minDay} hores de llum, davant de les {maxDay} de ple estiu —aquest és el marc dins del qual caben l'horari dels remuntadors i qualsevol baixada llarga.",
      "A {lat} el sol del migdia arriba a {eqElev}° a l'equinocci sobre {city}, i el dia més curt dura {minDay} hores: per això els vessants ombrívols conserven la neu molt després que els encarats al sol s'hagin estovat.",
      "La neu és el titular i la llum del dia és el límit: {minDay} hores de llum en ple hivern a {lat}, {maxDay} al punt àlgid de l'estiu.",
    ],
    beach: [
      "{city} es troba a {lat}, on el sol del migdia s'enfila fins a {maxElev}° al solstici de {solsticeMonth}: aquest és l'angle que hi ha darrere tant del risc de cremada solar com de la calor estacional de l'aigua.",
      "A {lat} un dia de platja compta amb {maxDay} hores de llum en ple estiu i {minDay} en ple hivern, amb el sol fins als {maxElev}° d'altura.",
      "El sol sobre {city} culmina a {maxElev}° i es queda a {eqElev}° a l'equinocci; la calor que arriba a agafar l'aigua segueix aquest mateix angle, amb un mes o dos de retard.",
    ],
    surf: [
      "{city} es troba a {lat}, i el sistema de vents que fabrica la marejada que arriba a aquesta costa és {belt}, digui el que digui el vent local d'avui.",
      "A {lat} la circulació dominant és {belt}; el mar de fons d'aquí el genera aquest sistema ben lluny de la costa i no arriba fins al cap d'uns dies.",
      "El que fixa la finestra de marejada a {city} és {belt}, la que li imposa la latitud: el vent local decideix si les onades arriben netes, no pas si arriben.",
    ],
    air: [
      "La qualitat de l'aire és tant una qüestió de ventilació com d'emissions. A {lat}, la circulació que escombra {city} és {belt}: és la que decideix amb quina rapidesa s'endú allò que una ciutat aboca a l'aire.",
      "Darrere de cada lectura hi ha dues dades fixes: la circulació dominant sobre {city} és {belt}, i el sol del migdia puja fins a {maxElev}° cap a {solsticeMonth}. La primera governa la renovació de l'aire; el segon, la rapidesa amb què la llum converteix els gasos d'escapament en ozó.",
      "El sol arriba a {maxElev}° sobre {city} al {solsticeMonth} i a {eqElev}° als equinoccis, i aquest angle és el motor de l'smog fotoquímic. El que el dispersa és el règim en què {city} es troba a {lat}, és a dir, {belt}.",
    ],
    outdoor: [
      "El temps a l'aire lliure a {city} el limita la llum del dia abans que el temps meteorològic. A {lat} el dia més llarg dura {maxDay} hores i el més curt {minDay}: una diferència de {swing} hores que es repeteix cada any, digui el que digui la previsió.",
      "El marc en què encaixa aquí qualsevol pla és fix: {city} és a {lat}, de manera que la llum aprofitable va de {minDay} hores el dia més curt de l'any a {maxDay} el més llarg. Cap a {solsticeMonth} la finestra és la més ampla, i llavors decideix la previsió i no el rellotge.",
      "A {lat}, la llum del dia a {city} oscil·la {swing} hores entre els dos extrems de l'any: {minDay} en un, {maxDay} en l'altre. Aquesta és la part d'un pla a l'aire lliure que ningú no ha de predir; la resta és el temps posat a sobre.",
    ],
    tomorrow: [
      "Fins on puja demà entre la nit i la tarda ho decideix l'altura del sol abans que la massa d'aire: a {lat} el sol del migdia arriba a {maxElev}° cap a {solsticeMonth} i a {eqElev}° als equinoccis. Un dia serè a la part alta d'aquest interval escalfa molt més que un dia serè a la part baixa.",
      "A un dia vista la previsió està al seu millor moment; el que queda per explicar és el marc: {city} és a {lat}, el dia dura entre {minDay} i {maxDay} hores i el sol del migdia es queda a {maxElev}°. Aquestes tres xifres fixen quanta calor pot acumular aquí una sola jornada.",
      "El sostre de demà és geomètric. Sobre {city} el sol no passa de {maxElev}° i la llum dura entre {minDay} i {maxDay} hores segons el moment de l'any: el temps decideix on cau el dia dins d'aquests límits, no els límits.",
    ],
    weekend: [
      "Dos dies seguits ocupen pràcticament el mateix punt de l'any, així que el que separa el dissabte del diumenge a {city} és el temps que passa, no l'estació. El marc de tots dos: {lat}, amb una durada del dia d'entre {minDay} i {maxDay} hores al llarg de l'any.",
      "Un cap de setmana és l'interval més curt en què l'estació es manté pràcticament constant. A {lat}, la llum del dia a {city} oscil·la {swing} hores entre els dos extrems de l'any, però en un sol parell de dies aquesta corba a penes es mou: la diferència entre tots dos és temps meteorològic i prou.",
      "Els dos dies comparteixen el mateix ajust estacional. {city} és a {lat}, on el dia dura com a màxim {maxDay} hores i com a mínim {minDay}; cap a {solsticeMonth} un cap de setmana rep la finestra de llum més ampla de tot l'any.",
    ],
    faq: [
      "Gairebé tot el que la gent pregunta sobre el temps a {city} acaba tornant al mateix punt: on és. A {lat} el dia va de {minDay} hores en ple hivern a {maxDay} en ple estiu, i aquesta oscil·lació és el marc que omplen totes les respostes de més avall.",
      "{city} es troba a {lat}, i la circulació que hi mana és {belt}. És el que descriuen les respostes de més avall: fixa la rapidesa amb què hi passa el temps i, amb ella, a quants dies vista se'n pot preveure alguna cosa.",
      "Les preguntes de més avall canvien cada dia; el marc que les envolta, no. Sobre {city} el sol del migdia arriba com a màxim a {maxElev}° i es queda a {eqElev}° als equinoccis, amb una llum diürna que va de {minDay} a {maxDay} hores.",
    ],
  },
  lv: {
    uv: [
      "{city} atrodas uz {lat}. Saulgriežos mēnesī {solsticeMonth} pusdienas saule paceļas {maxElev}° virs horizonta, bet ekvinokcijā tā stāv {eqElev}° augstumā – UV indeksa griestus nosaka saules leņķis, nevis gaisa temperatūra.",
      "Cik augstu UV šeit var pacelties, izriet no ģeometrijas: uz {lat} saule kulminācijā sasniedz {maxElev}° un ekvinokcijās {eqElev}°, un garākā diena ilgst {maxDay} stundas.",
      "Kulminācijā saule stāv {maxElev}° virs pilsētas {city}, ap saulgriežiem mēnesī {solsticeMonth}, kad gaisma ilgst {maxDay} stundas – šis leņķis ir vietējā UV indeksa griesti.",
    ],
    solar: [
      "Jumta iekārta pilsētā {city} strādā ar {maxDay} gaišām stundām vasaras vidū un {minDay} stundām ziemas vidū, zem pusdienas saules, kas paceļas līdz {maxElev}°.",
      "Ģeometrija aiz šiem ražības rādītājiem: uz {lat} saule kulminē {maxElev}° augstumā, un dienas garums gada laikā svārstās no {maxDay} līdz {minDay} stundām.",
      "Paneļu ražība pilsētā {city} seko saules leņķim – līdz {maxElev}° saulgriežos mēnesī {solsticeMonth} un {eqElev}° ekvinokcijā – gaismas diapazonā no {minDay} līdz {maxDay} stundām.",
    ],
    wind: [
      "{city} atrodas uz {lat}, un vēja sistēma, kurā turbīna šeit patiešām strādā, ir {belt} – fons, pret kuru tā griežas, lai ko rādītu vienas dienas prognoze.",
      "Uz {lat} valdošā cirkulācija ir {belt}; augstāk redzamās rumbas augstuma vērtības svārstās tieši ap šo fonu, nevis ap nejaušu.",
      "Pār pilsētu {city} valdošais vēja režīms ir {belt}, kurā to ieliek ģeogrāfiskais platums – sezonālās nobīdes kustina robežu, nevis raksturu.",
    ],
    belts: ["ekvatoriālā bezvēja josla", "pasātu josla", "vidējo platuma grādu rietumu vēju josla", "polāro austrumu vēju josla"],
    farming: [
      "Fotoperiods ir otra veģetācijas sezonas puse: uz {lat} pilsētā {city} saulgriežos mēnesī {solsticeMonth} ir {maxDay} gaišas stundas un gada otrā galā {minDay}.",
      "{city} atrodas uz {lat}, kur dienas garums gada laikā svārstās no {minDay} līdz {maxDay} stundām – gaismas budžets, ar kuru kultūraugam jātiek galā, lai ko darītu augsne.",
      "Dienas gaisma pilsētā {city} svārstās starp {maxDay} stundām vasaras vidū un {minDay} ziemas vidū, un tieši šī svārstība izšķir, kuri garās un īsās dienas kultūraugi šeit vispār uzzied.",
    ],
    heat: [
      "Karstuma sezona pilsētā {city} ilgst {summerMonths}, kad pusdienas saule paceļas {maxElev}° augstumā – tieši šī ģeometrija stāv aiz augstāk redzamajiem mitrā karstuma indeksiem.",
      "Uz {lat} gada siltā puse stiepjas {summerMonths}, un saule kulminē {maxElev}° augstumā; karstuma slodze ir tas, ko šī saule nodara ķermenim, tiklīdz klāt nāk mitrums.",
      "{city} karstumu uzkrāj {summerMonths}, kad dienas gaisma ilgst līdz {maxDay} stundām – un to, vai ķermenis paspēj atgūties, izšķir naktis.",
    ],
    fire: [
      "Gada sausā, ugunsbīstamā puse pilsētā {city} ilgst {summerMonths}, kad saule sasniedz {maxElev}° un dienas gaisma degmateriālu žāvē līdz {maxDay} stundām diennaktī.",
      "Uz {lat} pilsētas {city} garākās dienas ({maxDay} stundas) un augstākā saule ({maxElev}°) iekrīt laikā {summerMonths} – tas ir laiks, kad smalkais degmateriāls mitrumu zaudē visātrāk.",
      "Ugunsbīstami laikapstākļi vispirms ir degmateriāla izžūšanas un tikai pēc tam vēja jautājums: pilsētā {city} sausā sezona aptver laiku {summerMonths}, kad saule paceļas līdz {maxElev}°.",
    ],
    rain: [
      "Pār pilsētu {city} valda {belt}, un tieši tā nosaka, kā lietus šeit parasti atnāk – augšā redzamais radars rāda nākamās divas stundas, josla – likumsakarību aiz tām.",
      "Uz {lat} gaisa masu kustību vada {belt}; tieši šī sistēma sakārto šejienes lietusgāzes un frontes, lai ko darītu viena atsevišķa šūna radarā.",
      "Lietus režīmu pār pilsētu {city} nosaka {belt}. Sezonālās nobīdes kustina šīs joslas robežu, nevis to, kā šeit rodas nokrišņi.",
    ],
    mountain: [
      "{city} atrodas uz {lat}, kur vasaras diena agram startam dod {maxDay} gaišas stundas, ziemas diena – {minDay}; tas ir plānošanas ierobežojums, kas stāv pāri jebkuram sasalšanas līmenim.",
      "Uz {lat} pusdienas saule sasniedz {maxElev}°, un saulei pievērstu nogāzi tā sasilda daudz vairāk, nekā liek domāt gaisa temperatūra; dienas gaisma gada laikā svārstās no {minDay} līdz {maxDay} stundām.",
      "Atdzesē augstums, aptuveni 6,5 °C uz katriem 1000 m, bet plānošanu nosaka dienas garums: {maxDay} stundas vasaras vidū pār pilsētu {city} un {minDay} ziemas vidū.",
    ],
    soaring: [
      "Termika ir saules dzinējs: uz {lat} pusdienas saule pār pilsētu {city} saulgriežos mēnesī {solsticeMonth} sasniedz {maxElev}°, un diena ilgst {maxDay} stundas – tie ir griesti tam, cik daudz siltuma termikas diena šeit var saņemt.",
      "{city} atrodas uz {lat}. Cik tālu šeit var aiziet termikas diena, ierobežo saules augstums – labākajā gadījumā {maxElev}°, ekvinokcijā {eqElev}° – un {maxDay} gaišās stundas, kurās tai jāiekļaujas.",
      "Uz {lat} termiku sezona seko saulei: vasaras vidū {maxDay} gaišas stundas pret {minDay} ziemas vidū, un pusdienas saule kulminācijā paceļas līdz {maxElev}°.",
    ],
    confidence: [
      "Virs pilsētas {city} valda {belt}, un tieši tas, kurā joslā vieta atrodas, ir viens no iemesliem, kāpēc vienā pasaules daļā prognoze paliek ticama tālāk uz priekšu nekā citā.",
      "Uz {lat} valdošā cirkulācija ir {belt}; augstāk redzamā izkliede rāda, kā modeļi šo sistēmu redz dažas dienas uz priekšu.",
      "To, cik tālu uz priekšu prognoze noturas, nosaka tas, kas laikapstākļus vispār rada. Pār pilsētu {city} tos rada {belt}.",
    ],
    besttime: [
      "{city} atrodas uz {lat}, kur starpība starp garāko un īsāko dienu ir {swing} stundas – visvienkāršākais rādītājs tam, cik asi gads šeit dalās gadalaikos.",
      "Uz {lat} pusdienas saule pār pilsētu {city} saulgriežos mēnesī {solsticeMonth} sasniedz {maxElev}°, bet ekvinokcijā – {eqElev}°; šis diapazons ir ietvars, kurā ietilpst zemāk redzamie mēnešu dati.",
      "Gada laikā pilsētā {city} dienas gaisma mainās no {maxDay} līdz {minDay} stundām; starpība ir {swing} stundas, un jo lielāka tā ir, jo vairāk nozīmes ir mēneša izvēlei.",
    ],
    flood: [
      "Sistēma, kurā atrodas {city}, ir {belt}. To, cik daudz ūdens upe šeit nes, vispirms nosaka tieši šī josla – lietus režīms, kas upi baro – un tikai pēc tam pēdējo dažu dienu laikapstākļi.",
      "Uz {lat} valdošā cirkulācija ir {belt}; augstāk redzamie caurplūduma rādītāji ir šīs nedēļas nolasījums upē, kuru baro tieši šī sistēma.",
      "Upes līmenis ir lēna atbilde uz ātru jautājumu: to, kā ūdens gada gaitā šeit atnāk, izšķir {belt}, kurā {city} iekrīt pēc sava ģeogrāfiskā platuma.",
    ],
    longrange: [
      "Uz {lat} gaišā laika starpība starp garāko un īsāko dienu ir {swing} stundas, un 35 dienu logā tieši šī sezonālā nobīde ir daļa no tā, ko mēra jebkurš ilgtermiņa signāls.",
      "{city} atrodas uz {lat}. 35 dienu prognoze šeit balstās uz sezonālo gaitu, ko modeļi zina pavisam precīzi: {maxDay} gaišas stundas vasaras vidū un {minDay} ziemas vidū.",
      "Jo tālāk prognoze sniedzas, jo vairāk tajā ir sezonas, nevis laikapstākļu: dienas gaisma pilsētā {city} svārstās no {minDay} līdz {maxDay} stundām, un tieši šī līkne ir tā daļa, kas nevienam nav jāprognozē.",
    ],
    ski: [
      "{city} atrodas uz {lat}: ziemas vidū diena šeit dod {minDay} stundas gaismas, bet vasaras vidū {maxDay} – ietvars, kurā iekļaujas gan pacēlāju darba laiks, gan ikviens garš nobrauciens.",
      "Uz {lat} pusdienas saule ekvinokcijā virs kūrorta {city} paceļas {eqElev}° augstumā, un īsākā diena ilgst {minDay} stundas; tieši tāpēc ēnainās nogāzes notur sniegu vēl ilgi pēc tam, kad saulei pievērstās jau ir kļuvušas mīkstas.",
      "Sniegs ir virsraksts, bet gaisma – ierobežojums: uz {lat} ziemas vidū {minDay} stundas gaismas, vasaras pilnbriedā {maxDay}.",
    ],
    beach: [
      "{city} atrodas uz {lat}, kur saulgriežos mēnesī {solsticeMonth} pusdienas saule paceļas līdz {maxElev}° – leņķis, aiz kura stāv gan saules apdeguma risks, gan ūdens sezonālais siltums.",
      "Uz {lat} pludmales dienai vasaras vidū ir {maxDay} gaišas stundas, bet ziemas vidū {minDay}, un saule paceļas līdz pat {maxElev}°.",
      "Saule virs pludmales {city} kulminācijā sasniedz {maxElev}° un ekvinokcijā stāv {eqElev}° augstumā; tas, cik silts kļūst ūdens, seko tam pašam leņķim, atpaliekot par mēnesi vai diviem.",
    ],
    surf: [
      "{city} atrodas uz {lat}, un viļņojumu, kas sasniedz šo krastu, rada {belt} – lai ko šodien darītu vietējais vējš.",
      "Uz {lat} valdošā cirkulācija ir {belt}; tieši tā tālu atklātā jūrā rada šejienes viļņojumu, kas krastu sasniedz pēc vairākām dienām.",
      "Viļņojuma logu pie {city} nosaka {belt} – sistēma, kurā šo vietu ieliek tās ģeogrāfiskais platums; vietējais vējš izšķir, cik tīri viļņi pienāk, nevis to, vai tie pienāk vispār.",
    ],
    air: [
      "Gaisa kvalitāte ir tikpat lielā mērā vēdināšanas kā emisiju jautājums. Uz {lat} cirkulācija, kas izskalo pilsētu {city}, ir {belt} – tā izšķir, cik ātri tiek aiznests tas, ko pilsēta izlaiž gaisā.",
      "Aiz katra rādījuma stāv divi nemainīgi lielumi: valdošā cirkulācija virs pilsētas {city} ir {belt}, un pusdienlaika saule šeit ap {solsticeMonth} paceļas līdz {maxElev}°. Pirmā vada gaisa apmaiņu, otra to, cik ātri gaisma pārvērš izplūdes gāzes ozonā.",
      "Saule virs pilsētas {city} sasniedz {maxElev}° {solsticeMonth} un {eqElev}° ekvinokcijās, un tieši šis leņķis ir fotoķīmiskā smoga dzinējs. To izkliedē režīms, kurā {city} atrodas uz {lat}, proti, {belt}.",
    ],
    outdoor: [
      "Laiku ārā pilsētā {city} ierobežo dienasgaisma, pirms to ierobežo laikapstākļi. Uz {lat} garākā diena ilgst {maxDay} stundas, bet īsākā {minDay} – {swing} stundu starpība, kas atkārtojas ik gadu, lai ko rādītu prognoze.",
      "Ietvars, kurā šeit ietilpst jebkurš plāns, ir nemainīgs: {city} atrodas uz {lat}, tāpēc izmantojamā gaisma sniedzas no {minDay} stundām gada īsākajā dienā līdz {maxDay} garākajā. Ap {solsticeMonth} logs ir visplašākais, un tad par dienu izšķir prognoze, nevis pulkstenis.",
      "Uz {lat} dienasgaisma pilsētā {city} svārstās par {swing} stundām starp abiem gada galiem – {minDay} vienā, {maxDay} otrā. Tā ir tā āra plāna daļa, kas nevienam nav jāprognozē; viss pārējais ir laikapstākļi, kas uzklājas virsū.",
    ],
    tomorrow: [
      "Cik augstu rītdiena uzkāps starp nakti un pēcpusdienu, izšķir saules augstums pirms gaisa masas: uz {lat} pusdienlaika saule sasniedz {maxElev}° ap {solsticeMonth} un {eqElev}° ekvinokcijās. Skaidra diena šī diapazona augšgalā sasilst daudz stiprāk nekā skaidra diena apakšgalā.",
      "Viena diena uz priekšu ir tas horizonts, ar kuru prognoze tiek galā vislabāk; paskaidrot atliek ietvaru: {city} atrodas uz {lat}, diena ilgst no {minDay} līdz {maxDay} stundām, un pusdienlaika saule apstājas pie {maxElev}°. Šie trīs lielumi nosaka, cik daudz siltuma šeit var savākt viena vienīga diena.",
      "Rītdienas griesti ir ģeometriski. Virs pilsētas {city} saule ir augstākais {maxElev}°, un gaisma ilgst no {minDay} līdz {maxDay} stundām atkarībā no gadalaika – laikapstākļi izšķir, kur šajās robežās diena nolaidīsies, nevis pašas robežas.",
    ],
    weekend: [
      "Divas blakus dienas atrodas praktiski vienā un tajā pašā gada punktā, tāpēc sestdienu no svētdienas pilsētā {city} šķir garāmejošie laikapstākļi, nevis gadalaiks. Ietvars ap abām: {lat}, ar dienasgaismu no {minDay} līdz {maxDay} stundām gada laikā.",
      "Nedēļas nogale ir īsākais posms, kurā gadalaiks paliek praktiski nemainīgs. Uz {lat} dienasgaisma pilsētā {city} svārstās par {swing} stundām starp abiem gada galiem, bet vienā dienu pārī šī līkne gandrīz nekustas – atšķirība starp abām ir tīri laikapstākļi.",
      "Abas dienas dala vienu un to pašu sezonas iestatījumu. {city} atrodas uz {lat}, kur diena ir garākais {maxDay} stundas un īsākais {minDay}; ap {solsticeMonth} nedēļas nogale saņem visa gada platāko gaismas logu.",
    ],
    faq: [
      "Lielākā daļa jautājumu par laikapstākļiem pilsētā {city} galu galā izriet no tā, kur šī vieta atrodas. Uz {lat} diena stiepjas no {minDay} stundām ziemas vidū līdz {maxDay} vasaras vidū, un tieši šī svārstība ir ietvars, ko piepilda ikviena zemāk redzamā atbilde.",
      "{city} atrodas uz {lat}, un šajā platumā valdošā cirkulācija ir {belt}. Tieši to apraksta zemāk redzamās atbildes: tā nosaka, cik ātri laikapstākļu sistēmas šeit pārvelkas pāri, un līdz ar to arī to, cik tālu uz priekšu tās vispār var paredzēt.",
      "Zemāk redzamie jautājumi mainās līdz ar dienu, ietvars ap tiem – ne. Pār pilsētu {city} pusdienas saule kulminācijā sasniedz {maxElev}° un ekvinokcijās {eqElev}°, savukārt dienas gaisma svārstās no {minDay} līdz {maxDay} stundām.",
    ],
  },
  lt: {
    uv: [
      "{city} yra ties {lat}. Saulėgrįžos metu {solsticeMonth} vidudienio saulė pakyla {maxElev}° virš horizonto, o lygiadienį stovi {eqElev}° aukštyje – UV indekso lubas nulemia saulės kampas, o ne oro temperatūra.",
      "Kaip aukštai UV čia gali pakilti, išplaukia iš geometrijos: ties {lat} saulė kulminacijoje pasiekia {maxElev}°, o lygiadieniais {eqElev}°, ir ilgiausia diena trunka {maxDay} valandos.",
      "Kulminacijoje saulė stovi {maxElev}° virš miesto {city}, apie saulėgrįžą {solsticeMonth}, kai šviesu {maxDay} valandos – šis kampas ir yra vietinio UV indekso riba.",
    ],
    solar: [
      "Stogo įrenginys mieste {city} dirba esant {maxDay} valandoms šviesos vidurvasarį ir {minDay} valandoms viduržiemį, po vidudienio saule, pakylančia iki {maxElev}°.",
      "Geometrija, slypinti už šių išeigos skaičių: ties {lat} saulė kulminuoja {maxElev}° aukštyje, o dienos ilgis per metus svyruoja nuo {maxDay} iki {minDay} valandos.",
      "Skydelių išeiga mieste {city} seka saulės kampą – iki {maxElev}° per saulėgrįžą {solsticeMonth} ir {eqElev}° per lygiadienį – šviesos ruože nuo {minDay} iki {maxDay} valandos.",
    ],
    wind: [
      "{city} yra ties {lat}, o vėjo sistema, kurioje turbina čia iš tikrųjų dirba, yra {belt} – fonas, prieš kurį ji sukasi, ką berodytų vienos dienos prognozė.",
      "Ties {lat} vyraujanti cirkuliacija yra {belt}; aukščiau pateiktos stebulės aukščio reikšmės svyruoja būtent apie šį foną, o ne apie atsitiktinį.",
      "Virš miesto {city} vyraujantis vėjo režimas yra {belt}, į kurį jį įstato platuma – sezoniniai poslinkiai judina ribą, o ne pobūdį.",
    ],
    belts: ["pusiaujo štilių juosta", "pasatų juosta", "vidutinių platumų vakarų vėjų juosta", "poliarinių rytų vėjų juosta"],
    farming: [
      "Fotoperiodas yra kita augimo sezono pusė: ties {lat} miestas {city} per saulėgrįžą {solsticeMonth} gauna {maxDay} valandos šviesos, o kitame metų gale – {minDay}.",
      "{city} yra ties {lat}, kur dienos ilgis per metus svyruoja nuo {minDay} iki {maxDay} valandos – šviesos biudžetas, su kuriuo turi apsieiti pasėlis, ką bedarytų dirva.",
      "Dienos šviesa mieste {city} svyruoja nuo {maxDay} valandos vidurvasarį iki {minDay} viduržiemį, ir būtent šis svyravimas lemia, kurie ilgos ir trumpos dienos augalai čia apskritai pražysta.",
    ],
    heat: [
      "Karščio sezonas mieste {city} trunka {summerMonths}, kai vidudienio saulė stovi {maxElev}° aukštyje – būtent ši geometrija ir kelia aukščiau pateiktus drėgnojo karščio indeksus.",
      "Ties {lat} šiltoji metų pusė tęsiasi {summerMonths}, o saulė kulminuoja {maxElev}° aukštyje; karščio stresas – tai, ką ta saulė padaro kūnui, kai prie jos prisideda drėgmė.",
      "{city} karštį kaupia {summerMonths}, o tam skirta iki {maxDay} valandos dienos šviesos – ir būtent naktys nulemia, ar kūnas spėja atsigauti.",
    ],
    fire: [
      "Sausa, gaisrams palanki metų pusė mieste {city} apima laikotarpį {summerMonths}, kai saulė pasiekia {maxElev}°, o dienos šviesa degiąją medžiagą džiovina iki {maxDay} valandos per parą.",
      "Ties {lat} ilgiausios miesto {city} dienos ({maxDay} valandos) ir aukščiausia saulė ({maxElev}°) būna {summerMonths} – tai laiko langas, kuriame smulki degioji medžiaga drėgmę praranda sparčiausiai.",
      "Gaisrams palankūs orai pirmiausia yra degiosios medžiagos džiūvimo, o tik paskui vėjo klausimas: mieste {city} sausasis sezonas trunka {summerMonths}, saulei pakylant iki {maxElev}°.",
    ],
    rain: [
      "Virš miesto {city} vyrauja {belt}, ir būtent ji lemia, kaip lietus čia paprastai ateina – aukščiau esantis radaras rodo artimiausias dvi valandas, o juosta – už jų slypintį dėsningumą.",
      "Ties {lat} oro masių judėjimą valdo {belt}; būtent ši sistema dėlioja čionykštes liūtis ir frontus, ką beveiktų viena atskira ląstelė radare.",
      "Lietaus režimą virš miesto {city} nulemia {belt}. Sezoniniai poslinkiai judina šios juostos ribą, bet ne tai, kaip čia susidaro krituliai.",
    ],
    mountain: [
      "{city} yra ties {lat}, kur vasaros diena ankstyvam startui duoda {maxDay} valandos šviesos, o žiemos – {minDay}; tai planavimo apribojimas, stovintis aukščiau bet kokios nulinės izotermos.",
      "Ties {lat} vidudienio saulė pasiekia {maxElev}°, ir į saulę atgręžtą šlaitą ji įšildo kur kas labiau, nei rodytų oro temperatūra; dienos šviesa per metus svyruoja nuo {minDay} iki {maxDay} valandos.",
      "Vėsina aukštis, maždaug 6,5 °C kas 1000 m, bet planavimą lemia dienos ilgis: {maxDay} valandos vidurvasarį virš miesto {city} ir {minDay} viduržiemį.",
    ],
    soaring: [
      "Termikas yra saulės varomas variklis: ties {lat} vidudienio saulė virš miesto {city} per saulėgrįžą {solsticeMonth} pakyla iki {maxElev}°, o diena trunka {maxDay} valandos – daugiau šilumos sklandymo diena čia gauti negali.",
      "{city} yra ties {lat}. Ką termikų diena čia gali pasiekti, riboja saulės aukštis – geriausiu atveju {maxElev}°, per lygiadienį {eqElev}° – ir dienos šviesa, kurios per parą yra {maxDay} valandos.",
      "Ties {lat} sklandymo sezonas seka saulę: vidurvasarį – {maxDay} valandos dienos šviesos, viduržiemį – {minDay}, o vidudienio saulė aukščiausiai pakyla iki {maxElev}°.",
    ],
    confidence: [
      "Virš miesto {city} vyraujanti sistema yra {belt}, o tai, į kurią juostą vieta patenka, yra viena iš priežasčių, kodėl vienose pasaulio dalyse prognozė išlieka patikima toliau į priekį nei kitose.",
      "Ties {lat} vyraujanti cirkuliacija yra {belt}; aukščiau pateikta sklaida rodo, kaip modeliai šią sistemą mato kelias dienas į priekį.",
      "Kiek toli į priekį prognozė galioja, priklauso nuo to, kas apskritai formuoja orus. Virš miesto {city} tai daro {belt}.",
    ],
    besttime: [
      "{city} yra ties {lat}, kur skirtumas tarp ilgiausios ir trumpiausios dienos siekia {swing} valandos – paprasčiausias matas, parodantis, kaip ryškiai čia atsiskiria metų laikai.",
      "Ties {lat} vidudienio saulė virš miesto {city} per saulėgrįžą {solsticeMonth} pakyla iki {maxElev}°, o per lygiadienį – iki {eqElev}°; šis intervalas ir yra rėmai, į kuriuos telpa žemiau pateikti mėnesių skaičiai.",
      "Ilgiausia diena mieste {city} duoda {maxDay} valandos dienos šviesos, trumpiausia – {minDay}; svyravimas siekia {swing} valandos, ir kuo didesnis tas tarpas, tuo svarbiau, kurį mėnesį rinktis.",
    ],
    flood: [
      "Sistema, kuriai priklauso {city}, yra {belt}. Tai, kiek vandens upė čia neša, pirmiausia lemia būtent ji – upę maitinantis lietaus režimas – ir tik paskui pastarųjų kelių dienų orai.",
      "Ties {lat} vyraujanti cirkuliacija yra {belt}; aukščiau pateikti debito skaičiai yra šios savaitės rodmenys upės, kurią maitina būtent tas dėsningumas.",
      "Upės lygis yra lėtas atsakymas į greitą klausimą: tai, kaip vanduo čia atkeliauja per metus, lemia {belt}, kuriai {city} priklauso pagal savo platumą.",
    ],
    longrange: [
      "Ties {lat} skirtumas tarp ilgiausios ir trumpiausios dienos siekia {swing} valandos, ir 35 dienų lange būtent šis sezoninis poslinkis yra dalis to, ką matuoja bet koks ilgalaikis signalas.",
      "{city} yra ties {lat}. 35 dienų prognozė čia remiasi sezonine eiga, kurią modeliai žino tiksliai: {maxDay} valandos šviesos vidurvasarį ir {minDay} valandos viduržiemį.",
      "Kuo toliau siekia prognozė, tuo daugiau joje sezono, o ne orų: mieste {city} dienos šviesa svyruoja nuo {minDay} iki {maxDay} valandos, ir būtent ši kreivė yra ta dalis, kurios niekam nereikia prognozuoti.",
    ],
    ski: [
      "{city} yra ties {lat}: viduržiemį diena čia duoda {minDay} valandos šviesos, o vidurvasarį {maxDay} – rėmai, į kuriuos telpa ir keltuvų darbo laikas, ir bet koks ilgas nusileidimas.",
      "Ties {lat} per lygiadienį vidudienio saulė virš kurorto {city} pakyla iki {eqElev}°, o trumpiausia diena trunka {minDay} valandos; todėl pavėsingi šlaitai išlaiko sniegą dar ilgai po to, kai į saulę atgręžti jau būna suminkštėję.",
      "Sniegas yra antraštė, o šviesa – apribojimas: ties {lat} viduržiemį {minDay} valandos šviesos, vasaros įkarštyje {maxDay}.",
    ],
    beach: [
      "{city} yra ties {lat}, kur per saulėgrįžą {solsticeMonth} vidudienio saulė pakyla iki {maxElev}° – kampas, už kurio slypi ir saulės nudegimo rizika, ir sezoninė vandens šiluma.",
      "Ties {lat} paplūdimio dienai vidurvasarį tenka {maxDay} valandos šviesos, o viduržiemį {minDay}, saulei pakylant net iki {maxElev}°.",
      "Saulė virš paplūdimio {city} kulminacijoje siekia {maxElev}°, o per lygiadienį stovi {eqElev}° aukštyje; vandens šiluma seka tą patį kampą, atsilikdama nuo jo mėnesiu ar dviem.",
    ],
    surf: [
      "{city} yra ties {lat}, o bangavimą, kuris pasiekia šį krantą, kuria {belt} – kad ir ką šiandien darytų vietinis vėjas.",
      "Ties {lat} vyraujanti cirkuliacija yra {belt}; būtent ji toli atviroje jūroje sukuria čionykštį bangavimą, kuris krantą pasiekia po kelių dienų.",
      "Bangavimo langą ties {city} nustato {belt} – sistema, į kurią šią vietą įstato jos platuma; vietinis vėjas lemia, kokios švarios bangos ateina, o ne tai, ar jos ateina.",
    ],
    air: [
      "Oro kokybė yra tiek pat vėdinimo, kiek ir taršos klausimas. Ties {lat} cirkuliacija, kuri praplauna miestą {city}, yra {belt} – ji lemia, kaip greitai nunešama tai, ką miestas paleidžia į orą.",
      "Už kiekvieno rodmens stovi du pastovūs dydžiai: vyraujanti cirkuliacija virš miesto {city} yra {belt}, o vidudienio saulė čia apie {solsticeMonth} pakyla iki {maxElev}°. Pirmoji valdo vėdinimą, antroji – kaip greitai šviesa paverčia išmetamąsias dujas ozonu.",
      "Saulė virš miesto {city} pasiekia {maxElev}° {solsticeMonth} ir {eqElev}° lygiadieniais, ir būtent šis kampas yra fotocheminio smogo variklis. Jį išsklaido režimas, kuriame {city} yra ties {lat}, tai yra {belt}.",
    ],
    outdoor: [
      "Laiką lauke mieste {city} pirmiausia riboja dienos šviesa, o tik paskui oras. Ties {lat} ilgiausia diena trunka {maxDay} valandų, o trumpiausia {minDay} – {swing} valandų skirtumas, kuris kartojasi kasmet, ką beskelbtų prognozė.",
      "Rėmas, į kurį čia telpa kiekvienas planas, yra pastovus: {city} yra ties {lat}, todėl naudinga šviesa siekia nuo {minDay} valandų trumpiausią metų dieną iki {maxDay} ilgiausią. Apie {solsticeMonth} langas plačiausias, ir tada dieną lemia prognozė, o ne laikrodis.",
      "Ties {lat} dienos šviesa mieste {city} svyruoja {swing} valandų tarp dviejų metų galų – {minDay} viename, {maxDay} kitame. Tai ta lauko plano dalis, kurios niekam nereikia prognozuoti; visa kita – ant jos užklotas oras.",
    ],
    tomorrow: [
      "Kaip aukštai rytojus pakils tarp nakties ir popietės, lemia saulės aukštis anksčiau nei oro masė: ties {lat} vidudienio saulė pasiekia {maxElev}° apie {solsticeMonth} ir {eqElev}° lygiadieniais. Giedra diena šio intervalo viršuje įšyla kur kas stipriau nei giedra diena apačioje.",
      "Viena diena į priekį yra tas horizontas, su kuriuo prognozė susidoroja geriausiai; paaiškinti lieka rėmas: {city} yra ties {lat}, diena trunka nuo {minDay} iki {maxDay} valandų, o vidudienio saulė sustoja ties {maxElev}°. Šie trys dydžiai nulemia, kiek šilumos čia gali surinkti viena diena.",
      "Rytojaus lubos yra geometrinės. Virš miesto {city} saulė aukščiausiai pakyla iki {maxElev}°, o šviesos užtenka nuo {minDay} iki {maxDay} valandų, priklausomai nuo metų laiko – orai lemia, kur tose ribose atsidurs diena, o ne pačias ribas.",
    ],
    weekend: [
      "Dvi gretimos dienos yra praktiškai tame pačiame metų taške, tad šeštadienį nuo sekmadienio mieste {city} skiria praeinantys orai, o ne metų laikas. Rėmas aplink abi: {lat}, su dienos šviesa nuo {minDay} iki {maxDay} valandų per metus.",
      "Savaitgalis yra trumpiausias tarpsnis, per kurį metų laikas išlieka praktiškai pastovus. Ties {lat} dienos šviesa mieste {city} svyruoja {swing} valandų tarp dviejų metų galų, bet per vieną dienų porą ta kreivė vos pajuda – skirtumas tarp jų yra grynai orai.",
      "Abi dienos dalijasi ta pačia sezonine nuostata. {city} yra ties {lat}, kur diena ilgiausiai trunka {maxDay} valandų, o trumpiausiai {minDay}; apie {solsticeMonth} savaitgalis gauna plačiausią metų šviesos langą.",
    ],
    faq: [
      "Beveik viskas, ko žmonės klausia apie orus mieste {city}, galiausiai priklauso nuo to, kur šis miestas stovi. Ties {lat} diena trunka nuo {minDay} valandų viduržiemį iki {maxDay} vidurvasarį, ir būtent šis svyravimas yra rėmas, kurį užpildo kiekvienas žemiau pateiktas atsakymas.",
      "{city} yra ties {lat}, o vyraujanti cirkuliacija čia yra {belt}. Būtent ją ir aprašo žemiau pateikti atsakymai: nuo jos priklauso, kaip greitai orai čia praslenka, o kartu ir kaip toli į priekį juos apskritai galima numatyti.",
      "Žemiau pateikti klausimai keičiasi kasdien, o rėmas aplink juos – ne. Virš miesto {city} vidudienio saulė aukščiausiai pakyla iki {maxElev}°, o lygiadieniais stovi {eqElev}° aukštyje; dienos šviesa per metus trunka nuo {minDay} iki {maxDay} valandų.",
    ],
  },
  hu: {
    uv: [
      "{city} a(z) {lat} szélességen fekszik. A(z) {solsticeMonth} napfordulóján a déli nap {maxElev}°-ra emelkedik a horizont fölé, napéjegyenlőségkor pedig {eqElev}°-on áll – az UV-index plafonját a nap szöge szabja meg, nem a levegő hőmérséklete.",
      "Hogy meddig kúszhat fel itt az UV, a geometriából adódik: {lat} szélességen a nap delelése {maxElev}°, napéjegyenlőségkor {eqElev}°, a leghosszabb nap pedig {maxDay} óra hosszat tart.",
      "Delelésekor a nap {maxElev}°-on áll {city} fölött, a(z) {solsticeMonth} napforduló környékén, amikor {maxDay} óra a világos idő – ez a szög az itteni UV-index felső határa.",
    ],
    solar: [
      "Egy tetőre szerelt rendszer itt: {city} nyár derekán {maxDay} óra, tél derekán {minDay} óra nappali fénnyel dolgozik, olyan déli nap alatt, amely {maxElev}°-ig emelkedik.",
      "A hozamszámok mögötti geometria: {lat} szélességen a nap {maxElev}°-on delel, a nappal hossza pedig az év során {maxDay} és {minDay} óra között ingadozik.",
      "A panelek hozama itt: {city} a nap szögét követi – a(z) {solsticeMonth} napfordulóján {maxElev}°-ig, napéjegyenlőségkor {eqElev}° – {minDay} és {maxDay} óra közötti nappali fénysávban.",
    ],
    wind: [
      "{city} a(z) {lat} szélességen fekszik, és az a szélrendszer, amelyben egy turbina itt valójában dolgozik, {belt} – ez a háttér, amellyel szemben forog, bármit mutat is egyetlen nap előrejelzése.",
      "{lat} szélességen az uralkodó cirkuláció {belt}; a fenti agymagassági értékek éppen e körül a háttér körül ingadoznak, nem egy tetszőleges körül.",
      "{city} fölött a meghatározó szélrezsim {belt}, amelybe a szélességi foka helyezi – az évszakos eltolódások a határt mozdítják el, nem a jelleget.",
    ],
    belts: ["az egyenlítői szélcsendöv", "a passzátszél-öv", "a közepes szélességek nyugatiszél-öve", "a sarkvidéki keletiszél-öv"],
    farming: [
      "A fotoperiódus a tenyészidőszak másik fele: {lat} szélességen {city} a(z) {solsticeMonth} napfordulóján {maxDay} óra világosságot kap, az év másik végén pedig {minDay} órát.",
      "{city} a(z) {lat} szélességen fekszik, ahol a nappal hossza az év során {minDay} és {maxDay} óra között mozog – ez a fénykeret, amellyel egy növénykultúrának gazdálkodnia kell, bármit tesz is a talaj.",
      "A nappali fény itt: {city} nyár derekán {maxDay} óra, tél derekán {minDay} óra, és éppen ez az ingadozás dönti el, mely hosszúnappalos és rövidnappalos kultúrák virágoznak ki egyáltalán.",
    ],
    heat: [
      "{city} térségében a hőségszezon {summerMonths} tart, amikor a déli nap {maxElev}°-on áll – ugyanaz a geometria, amely a fenti nedveshőség-indexeket is táplálja.",
      "{lat} szélességen az év meleg fele {summerMonths} tart, a nap pedig {maxElev}°-on delel; a hőterhelés az, amit ez a nap a szervezettel tesz, ha pára is társul hozzá.",
      "{city} {summerMonths} gyűjti be a hőt, legfeljebb {maxDay} órányi nappali fény alatt – és az éjszakák döntik el, marad-e ideje a szervezetnek regenerálódni.",
    ],
    fire: [
      "{city} térségében az év száraz, tűzveszélyes fele {summerMonths} tart, amikor a nap {maxElev}°-ig emelkedik, és legfeljebb {maxDay} órányi nappali fény dolgozik az éghető anyagon.",
      "{lat} szélességen {city} a leghosszabb napjait ({maxDay} óra) és a legmagasabb napállását ({maxElev}°) {summerMonths} kapja – ez az az ablak, amelyben a finom éghető anyag a leggyorsabban veszíti el a nedvességét.",
      "A tűzveszélyes időjárás elsősorban az éghető anyag kiszáradásának kérdése, és csak azután a szélé: {city} térségében a száradási időszak {summerMonths} tart, a nap pedig akár {maxElev}°-ig is felkúszik.",
    ],
    rain: [
      "{city} szélrendszere {belt}, és ez dönti el, hogyan érkezik ide általában a csapadék – a fenti radar a következő két órát mutatja, az öv a mögötte álló mintázatot.",
      "{lat} szélességen a záporok és a frontok itteni rendjét {belt} szabja meg, bármit tegyen is éppen egyetlen cella a radaron.",
      "{city} csapadékrendszerét {belt} határozza meg. Az évszakos eltolódások ennek az övnek a határát mozdítják el, nem pedig azt, ahogyan itt a csapadék keletkezik.",
    ],
    mountain: [
      "{city} a(z) {lat} szélességen fekszik, ahol egy nyári nap {maxDay} óra világosságot ad a korai induláshoz, egy téli nap pedig {minDay} órát – ez az a tervezési korlát, amely minden fagyási szint fölött ott van.",
      "{lat} szélességen a déli nap {maxElev}°-ig emelkedik, ami a nap felé forduló lejtőt sokkal jobban felmelegíti, mint azt a levegő hőmérséklete sejtetné; a világos idő az év során {minDay} és {maxDay} óra között ingadozik.",
      "A hűtést a magasság végzi, nagyjából 6,5 °C 1000 méterenként, a tervezést viszont a nappal hossza: {city} fölött nyár derekán {maxDay} óra, tél derekán {minDay} óra.",
    ],
    soaring: [
      "A termik napmotor: {lat} szélességen a déli nap {city} fölött a(z) {solsticeMonth} napfordulóján {maxElev}°-ig emelkedik, a nappal pedig {maxDay} óra hosszat tart – ez a felső határa annak, hogy mennyi felmelegedést kaphat egy vitorlázónap.",
      "{city} a(z) {lat} szélességen fekszik. Hogy meddig jut el itt egy termikes nap, azt a nap magassága szabja meg – legfeljebb {maxElev}°, napéjegyenlőségkor {eqElev}° – és az a {maxDay} óra nappali fény, amely alatt dolgoznia kell.",
      "{lat} szélességen a vitorlázószezon a napot követi: nyár derekán {maxDay} óra nappali fény, tél derekán {minDay} óra, a déli nap pedig a legmagasabb pontján {maxElev}°-ig kúszik fel.",
    ],
    confidence: [
      "{city} fölött {belt} a mérvadó, és éppen az, hogy egy hely melyik övbe esik, az egyik oka annak, hogy az előrejelzés a világ egyes részein hosszabb távra marad megbízható, mint máshol.",
      "{lat} szélességen az uralkodó cirkuláció {belt}; a fent látható szórás az, amit a modellek néhány napra előre kihoznak ebből a rendszerből.",
      "Hogy egy előrejelzés meddig tart ki, attól függ, mi hozza létre egyáltalán az időjárást. {city} fölött ez {belt}.",
    ],
    besttime: [
      "{city} a(z) {lat} szélességen fekszik, ahol a leghosszabb és a legrövidebb nap között {swing} óra a különbség – ez a legegyszerűbb mérőszáma annak, hogy milyen élesen tagolódik itt az év évszakokra.",
      "A(z) {lat} szélességen {city} fölött a déli nap magassága a(z) {solsticeMonth} napfordulóján {maxElev}°, napéjegyenlőségkor {eqElev}°; ez a sáv az a keret, amelyben az alábbi havi értékek elhelyezkednek.",
      "{city} térségében az év {maxDay} és {minDay} óra nappali fény között mozog – ez {swing} óra ingadozás, és minél nagyobb ez az eltérés, annál többet számít a hónap megválasztása.",
    ],
    flood: [
      "{city} fölött az uralkodó rendszer {belt}. Hogy egy folyó itt mennyi vizet visz, azt elsősorban ez a rendszer szabja meg – a csapadékrezsim, amely a folyót táplálja —, és csak azután az elmúlt néhány nap időjárása.",
      "{lat} szélességen az uralkodó cirkuláció {belt}; a fenti vízhozamadatok egy olyan folyó e heti leolvasatát adják, amelyet ez a mintázat táplál.",
      "{city} vízállása lassú válasz egy gyors kérdésre: {belt} – az az öv, amelybe a szélességi foka helyezi – dönti el, hogyan érkezik meg a víz egy éven át.",
    ],
    longrange: [
      "{lat} szélességen a nappali fény hossza az év során {swing} órát ingadozik, és egy 35 napos ablakban ez az évszakos sodródás is része annak, amit bármilyen hosszú távú jelzés mér.",
      "{city} a(z) {lat} szélességen fekszik. Egy 35 napos kitekintés ott évszakos menetre ül rá – nyár derekán {maxDay} óra nappali fény, tél derekán {minDay} óra —, és ezt a menetet a modellek pontosan ismerik.",
      "Minél távolabbra nyúlik egy előrejelzés, annál inkább évszak és annál kevésbé időjárás: {city} nappali fénye {minDay} és {maxDay} óra között mozog, és éppen ez a görbe az a rész, amelyet senkinek sem kell megjósolnia.",
    ],
    ski: [
      "{city} a(z) {lat} szélességen fekszik: tél derekán {minDay} óra a világos idő, nyár derekán {maxDay} – ez a keret veszi körül a felvonók nyitvatartását és minden hosszabb lesiklást.",
      "{lat} szélességen a déli nap napéjegyenlőségkor {eqElev}°-ig emelkedik {city} fölött, a legrövidebb nap pedig {minDay} óra hosszat tart – ezért tartják meg az árnyékos lejtők a havukat még jóval azután is, hogy a napnak fordulók már megpuhultak.",
      "A hó a főcím, a nappali fény a korlát: {lat} szélességen tél derekán {minDay} óra a világosság, a nyár csúcsán {maxDay}.",
    ],
    beach: [
      "{city} a(z) {lat} szélességen fekszik, ahol a déli nap a(z) {solsticeMonth} napfordulóján {maxElev}°-ig kúszik fel – ugyanez a szög áll a leégés kockázata és a víz évszakos felmelegedése mögött is.",
      "{lat} szélességen egy strandnap nyár derekán {maxDay} óra nappali fénnyel gazdálkodik, tél derekán {minDay} órával, a nap pedig akár {maxElev}°-ig is felér.",
      "A nap {city} fölött legfeljebb {maxElev}°-on delel, napéjegyenlőségkor pedig {eqElev}°-on áll; hogy a víz mennyire melegszik fel, ugyanezt a szöget követi, egy-két hónap késéssel.",
    ],
    surf: [
      "{city} a(z) {lat} szélességen fekszik, és az a szélrendszer, amelyen belül van, {belt} – ez állítja elő az erre a partra érkező hullámzást, bármit csinál is ma a helyi szél.",
      "{lat} szélességen az uralkodó cirkuláció {belt}; az itteni holt hullámzás messze a nyílt vízen keletkezik ennek a rendszernek a hatására, és napokkal később fut be.",
      "{city} hullámzását az a szélöv szabja meg, amelybe a szélességi foka helyezi: {belt} – a helyi szél arról dönt, milyen tisztán fut be a hullám, nem arról, hogy befut-e.",
    ],
    air: [
      "A levegőminőség éppúgy szellőzési kérdés, mint kibocsátási. A(z) {lat} szélességen az a keringés, amely {city} levegőjét átöblíti, {belt} – ez szabja meg, milyen gyorsan kerül el az, amit egy város a levegőbe juttat.",
      "Minden mérés mögött két állandó áll: a {city} fölötti uralkodó keringés {belt}, a déli nap pedig {solsticeMonth} táján {maxElev}°-ig emelkedik. Az első a szellőzést szabályozza, a második azt, milyen gyorsan alakítja a napfény a kipufogógázt ózonná.",
      "A nap {solsticeMonth} folyamán {maxElev}°-ra, a napéjegyenlőségek idején {eqElev}°-ra emelkedik {city} fölött, és ez a szög a fotokémiai szmog motorja. Szétteríti pedig az a rendszer, amelyben {city} a(z) {lat} szélességen fekszik, vagyis {belt}.",
    ],
    outdoor: [
      "A szabadban töltött időt {city} esetében előbb határolja be a nappali fény, mint az időjárás. A(z) {lat} szélességen a leghosszabb nap {maxDay} órán át tart, a legrövidebb {minDay} – {swing} órányi különbség, amely évről évre megismétlődik, bármit mond is az előrejelzés.",
      "A keret, amelybe itt minden terv beleillik, rögzített: {city} a(z) {lat} szélességen fekszik, így a használható fény az év legrövidebb napján {minDay} órától a leghosszabbon {maxDay} óráig terjed. {solsticeMonth} tájékán a legszélesebb az ablak, és ilyenkor az előrejelzés dönt a napról, nem az óra.",
      "A(z) {lat} szélességen a nappali fény {city} esetében {swing} órát ingadozik az év két vége között – az egyiken {minDay}, a másikon {maxDay}. Ez a szabadtéri terv azon része, amelyet senkinek sem kell megjósolnia; minden más az erre rárakódó időjárás.",
    ],
    tomorrow: [
      "Hogy holnap meddig kúszik fel éjszaka és délután között, azt a nap magassága dönti el, még a légtömeg előtt: a(z) {lat} szélességen a déli nap {solsticeMonth} táján {maxElev}°-ig, a napéjegyenlőségek idején {eqElev}°-ig emelkedik. Egy derült nap e tartomány tetején sokkal jobban felmelegszik, mint egy derült nap az alján.",
      "Egy nappal előre az a horizont, amellyel az előrejelzés a legjobban boldogul; magyarázatra így a keret marad: {city} a(z) {lat} szélességen fekszik, a nappal {minDay} és {maxDay} óra között tart, a déli nap pedig {maxElev}°-nál megáll. Ez a három szám szabja meg, mennyi hőt szedhet össze itt egyetlen nap.",
      "A holnap plafonja geometriai. {city} fölött a nap legfeljebb {maxElev}°-ig jut, a világosság pedig az évszaktól függően {minDay} és {maxDay} óra között tart – az időjárás azt dönti el, hol landol a nap e határokon belül, nem magukat a határokat.",
    ],
    weekend: [
      "Két egymás melletti nap gyakorlatilag ugyanazon a ponton áll az évben, így {city} esetében a szombatot a vasárnaptól az áthaladó időjárás választja el, nem az évszak. A keret mindkettő körül: {lat}, ahol a nappal az év során {minDay} és {maxDay} óra között tart.",
      "A hétvége a legrövidebb szakasz, amelyen az évszak gyakorlatilag állandó marad. A(z) {lat} szélességen a nappali fény {city} esetében {swing} órát ingadozik az év két vége között, egyetlen nappáron viszont ez a görbe alig mozdul – a kettő közti különbség tiszta időjárás.",
      "Mindkét nap ugyanazon az évszaki beállításon osztozik. {city} a(z) {lat} szélességen fekszik, ahol a nappal legfeljebb {maxDay}, legkevesebb {minDay} óra; {solsticeMonth} tájékán egy hétvége az egész év legszélesebb fényablakát kapja.",
    ],
    faq: [
      "Amit {city} időjárásáról kérdezni szoktak, jórészt arra vezethető vissza, hol fekszik a hely. A(z) {lat} szélességen a leghosszabb nap {maxDay} óra világosságot ad, a legrövidebb {minDay} órát, és ez az ingadozás az a keret, amelyet az alábbi válaszok töltenek ki.",
      "{city} a(z) {lat} szélességen fekszik, ahol az időjárás menetét {belt} rendezi. Az alábbi válaszok mögött végig ez a rendszer áll: ez szabja meg, milyen gyorsan vonul át a térségen az időjárás, és vele azt is, mennyivel előre lehet bármit megjósolni belőle.",
      "Az alábbi kérdésekre a válasz naponta változik, a körülöttük álló keret nem. {city} fölött a déli nap legfeljebb {maxElev}°-ig emelkedik, napéjegyenlőségkor {eqElev}°-on áll, a világos idő pedig {minDay} és {maxDay} óra között mozog.",
    ],
  },
  tr: {
    uv: [
      "{city} {lat} enleminde yer alır. {solsticeMonth} gündönümünde öğle güneşi ufkun {maxElev}° üzerine tırmanır, ekinoksta ise {eqElev}° yükseklikte durur – UV indeksinin tavanını hava sıcaklığı değil, güneşin açısı belirler.",
      "UV'nin burada ne kadar yükselebileceği geometriden çıkar: {lat} enleminde güneş en tepede {maxElev}°, ekinokslarda {eqElev}° yüksekliğe erişir ve en uzun gün {maxDay} saat sürer.",
      "En tepede güneş {city} üzerinde {maxElev}° yükseklikte durur; {solsticeMonth} gündönümü dolayında, gün ışığı {maxDay} saat sürerken – bu açı buradaki UV indeksinin tavanıdır.",
    ],
    solar: [
      "{city} şehrinde bir çatı sistemi yaz ortasında {maxDay} saat, kış ortasında {minDay} saat gün ışığıyla çalışır; öğle güneşi {maxElev}° yüksekliğe çıkar.",
      "Bu verim değerlerinin arkasındaki geometri: {lat} enleminde güneş {maxElev}° ile doruğa ulaşır ve gün uzunluğu yıl boyunca {maxDay} ile {minDay} saat arasında salınır.",
      "{city} şehrinde panel verimi güneşin açısını izler – {solsticeMonth} gündönümünde {maxElev}°, ekinoksta {eqElev}° – {minDay} ila {maxDay} saatlik bir gün ışığı aralığında.",
    ],
    wind: [
      "{city} {lat} enleminde yer alır ve burada bir türbinin gerçekte içinde çalıştığı rüzgâr sistemi {belt} – tek bir günün tahmini ne gösterirse göstersin, döndüğü zemin budur.",
      "{lat} enleminde egemen dolaşım {belt}; yukarıdaki göbek yüksekliği değerleri rastgele bir zeminin değil, tam da bu zeminin çevresinde salınır.",
      "{city} üzerinde belirleyici rüzgâr rejimi {belt}; enlemi şehri oraya yerleştirir – mevsimsel kaymalar sınırı oynatır, karakteri değil.",
    ],
    belts: ["ekvatoral durgunluk kuşağı", "alize kuşağı", "orta enlemlerin batı rüzgârları kuşağı", "kutupsal doğu rüzgârları kuşağı"],
    farming: [
      "Fotoperiyot, bir yetişme mevsiminin öteki yarısıdır: {lat} enleminde {city}, {solsticeMonth} gündönümünde {maxDay} saat gün ışığı alır, yılın öbür ucunda ise {minDay} saat.",
      "{city} {lat} enleminde yer alır; gün uzunluğu yıl boyunca {minDay} ile {maxDay} saat arasında değişir – toprak ne yaparsa yapsın, bir ürünün çalışmak zorunda olduğu ışık bütçesi budur.",
      "{city} şehrinde gün ışığı yaz ortasında {maxDay} saat ile kış ortasında {minDay} saat arasında salınır ve hangi uzun ve kısa gün bitkilerinin burada çiçek açabileceğini bu salınım belirler.",
    ],
    heat: [
      "{city} şehrinde sıcak mevsim {summerMonths} aylarına yayılır ve öğle güneşi bu sırada {maxElev}° yükseklikte durur – yukarıdaki nemli sıcaklık endekslerini besleyen de aynı geometridir.",
      "{lat} enleminde yılın sıcak yarısı {summerMonths} aylarına düşer ve güneş {maxElev}° ile doruğa çıkar; ısı stresi, işin içine nem girdiğinde o güneşin bir bedene yaptığı şeydir.",
      "{city} ısısını {summerMonths} arasında biriktirir; bunun için günde {maxDay} saate varan gün ışığı vardır – bedenin toparlanmaya fırsat bulup bulmayacağına ise geceler karar verir.",
    ],
    fire: [
      "{city} şehrinde yılın kurak, yangına yatkın yarısı {summerMonths} aylarında toplanır; güneş {maxElev}° yüksekliğe çıkar, {maxDay} saate varan gün ışığı da yanıcı maddenin üzerinde çalışır.",
      "{lat} enleminde {city} en uzun günlerini ({maxDay} saat) ve en yüksek güneşini ({maxElev}°) {summerMonths} aylarında görür – ince yanıcı maddenin nemini en hızlı kaybettiği pencere budur.",
      "Yangın koşulları, bir rüzgâr sorunu olmadan önce bir yanıcı madde kuruması sorunudur: {city} şehrinde kuruma mevsimi {summerMonths} aylarına denk gelir ve güneş {maxElev}° yüksekliğe kadar çıkar.",
    ],
    rain: [
      "{city} üzerinde yağmurun genellikle nasıl geldiğini belirleyen şey {belt}; yukarıdaki radar önümüzdeki iki saati gösterir, kuşak ise onların ardındaki düzeni.",
      "{lat} enleminde yağışı yöneten egemen dolaşım {belt}; buradaki sağanaklarla cepheler bu sisteme göre dizilir, radardaki tek bir hücre ne yaparsa yapsın.",
      "{city} üzerindeki yağmur rejiminin ait olduğu sistem {belt}. Mevsimsel kaymalar bu kuşağın sınırını oynatır, ama yağışın burada nasıl oluştuğunu değil.",
    ],
    mountain: [
      "{city} {lat} enleminde yer alır; bir yaz günü erken bir çıkış için {maxDay} saat, bir kış günü {minDay} saat ışık verir – her donma seviyesinin üzerinde duran planlama kısıtı budur.",
      "{lat} enleminde öğle güneşi {maxElev}° yüksekliğe erişir; güneşe bakan bir yamacı, hava sıcaklığının düşündürdüğünden çok daha fazla ısıtır. Gün ışığı yıl boyunca {minDay} ile {maxDay} saat arasında değişir.",
      "Soğutmayı yükseklik yapar – 1.000 metrede kabaca 6,5 °C – ama planlamayı gün uzunluğu belirler: {city} üzerinde yaz ortasında {maxDay} saat, kış ortasında {minDay} saat.",
    ],
    soaring: [
      "Termik, bir güneş motorudur: {lat} enleminde {city} üzerindeki öğle güneşi {solsticeMonth} gündönümünde {maxElev}° yüksekliğe çıkar ve gün {maxDay} saat sürer – bir termik gününün alabileceği ısınmanın tavanı budur.",
      "{city} {lat} enleminde yer alır. Bir termik gününün burada nereye kadar çıkabileceğini, güneşin eriştiği yükseklik – en iyi ihtimalle {maxElev}°, ekinoksta {eqElev}° – ve içinde çalışacağı {maxDay} saatlik gün ışığı sınırlar.",
      "{lat} enleminde termik sezon güneşi izler: yaz ortasında {maxDay} saat gün ışığına karşılık kış ortasında {minDay} saat; öğle güneşi ise en tepede {maxElev}° yüksekliğe tırmanır.",
    ],
    confidence: [
      "{city} şehrinin bağlı olduğu sistem {belt}; bir yerin hangi kuşağa düştüğü, bir tahminin dünyanın kimi yerlerinde başka yerlerine kıyasla daha ilerisine kadar güvenilir kalmasının nedenlerinden biridir.",
      "{lat} enleminde egemen dolaşım {belt}; yukarıdaki yayılım, modellerin birkaç gün ilerisi için bu sistemden çıkardığı sonuçtur.",
      "Bir tahminin ne kadar ilerisi için geçerli kaldığı, havayı en baştan neyin ürettiğine bağlıdır. {city} üzerinde bunu yapan {belt}.",
    ],
    besttime: [
      "{city} {lat} enleminde yer alır; burada en uzun gün ile en kısa gün arasındaki fark {swing} saattir – yılın burada mevsimlere ne kadar keskin bölündüğünün en yalın ölçüsü budur.",
      "{lat} enleminde öğle güneşi {city} üzerinde {solsticeMonth} gündönümünde {maxElev}°, ekinoksta {eqElev}° yüksekliğe erişir; aşağıda ay ay verilen değerler işte bu aralığın içine oturur.",
      "{city} şehrinde gün ışığı yılın bir ucunda {maxDay} saat, öbür ucunda {minDay} saat; aradaki salınım {swing} saattir ve bu fark büyüdükçe hangi ayın seçildiği daha çok önem kazanır.",
    ],
    flood: [
      "{city} için asıl sistem {belt}. Bir ırmağın burada ne taşıdığını önce o sistem – onu besleyen yağış rejimi – belirler; son birkaç günün havası ancak bundan sonra devreye girer.",
      "{lat} enleminde egemen dolaşım {belt}; yukarıdaki debi değerleri, bu düzenin beslediği bir ırmağın bu haftaki okumasıdır.",
      "{city} için su seviyeleri, hızlı bir soruya verilen yavaş bir yanıttır: suyun yıl içinde nasıl geldiğini, enleminin onu içine yerleştirdiği {belt} belirler.",
    ],
    longrange: [
      "{lat} enleminde yılın en uzun ve en kısa günleri arasında {swing} saatlik bir gün ışığı farkı vardır; 35 günlük bir pencerede bu mevsimsel kayma da uzun vadeli her sinyalin ölçtüğü şeyin bir parçasıdır.",
      "{city} {lat} enleminde yer alır. Buradaki 35 günlük görünüm, modellerin tam olarak bildiği mevsimsel bir seyrin üzerine oturur: yaz ortasında {maxDay} saat, kış ortasında {minDay} saat gün ışığı.",
      "Bir tahmin ne kadar ileriye giderse, içinde hava durumundan çok mevsim o kadar ağır basar: {city} şehrinde gün ışığı {minDay} ile {maxDay} saat arasında gidip gelir ve bu eğri, kimsenin tahmin etmesi gerekmeyen kısımdır.",
    ],
    ski: [
      "{city} {lat} enleminde yer alır: kış ortasında gün burada {minDay} saat ışık verir, yaz ortasında ise {maxDay} saat – lift saatlerini ve uzun inişleri çevreleyen çerçeve budur.",
      "{lat} enleminde ekinoksta öğle güneşi {city} üzerinde {eqElev}° yüksekliğe erişir ve en kısa gün {minDay} saat sürer; işte bu yüzden gölgedeki yamaçlar, güneşe dönük olanlar çoktan yumuşadıktan uzun süre sonra bile karını korur.",
      "Manşet kar, sınır ise gün ışığıdır: {lat} enleminde kış ortasında {minDay} saat ışık, yazın doruğunda {maxDay} saat.",
    ],
    beach: [
      "{city} {lat} enleminde yer alır; {solsticeMonth} gündönümünde öğle güneşi {maxElev}° yüksekliğe tırmanır – hem güneş yanığı riskinin hem de suyun mevsimlik sıcaklığının arkasındaki açı budur.",
      "{lat} enleminde bir plaj günü yaz ortasında {maxDay} saat, kış ortasında {minDay} saat gün ışığıyla geçer; güneş ise {maxElev}° kadar yükselir.",
      "{city} üzerinde güneş en yükseğinde {maxElev}°, ekinoksta ise {eqElev}° yüksekliktedir; suyun ne kadar ısınacağı da aynı açıyı, bir iki ay geriden izler.",
    ],
    surf: [
      "{city} {lat} enleminde yer alır ve bu kıyıya ulaşan ölü dalgayı üreten rüzgâr sistemi {belt} – bugün yerel rüzgâr ne yaparsa yapsın.",
      "{lat} enleminde egemen dolaşım {belt}; buradaki ölü dalga açık denizde çok uzaklarda bu sistem tarafından üretilir ve günler sonra kıyıya varır.",
      "{city} için dalga penceresini {belt} belirler – enlemin burayı içine yerleştirdiği kuşak budur; yerel rüzgâr ise sörfün ne kadar temiz geldiğine karar verir, gelip gelmediğine değil.",
    ],
    air: [
      "Hava kalitesi, emisyon kadar havalanma meselesidir. {lat} enleminde {city} şehrini yıkayan sirkülasyon {belt} – bir şehrin havaya bıraktığının ne kadar çabuk taşınıp gittiğini o belirler.",
      "Her ölçümün ardında iki sabit büyüklük durur: {city} üzerindeki hâkim sirkülasyon {belt} ve öğle güneşi burada {solsticeMonth} dolaylarında {maxElev}° yüksekliğe çıkar. Birincisi havalanmayı, ikincisi güneş ışığının egzozu ne kadar hızlı ozona çevirdiğini yönetir.",
      "Güneş {city} üzerinde {solsticeMonth} ayında {maxElev}°, ekinokslarda {eqElev}° yüksekliğe ulaşır ve bu açı fotokimyasal dumanın motorudur. Onu dağıtan ise {city} şehrinin {lat} enleminde içinde bulunduğu rejimdir, yani {belt}.",
    ],
    outdoor: [
      "{city} şehrinde açık havada geçirilen zamanı, hava durumundan önce gün ışığı sınırlar. {lat} enleminde en uzun gün {maxDay} saat, en kısa gün {minDay} saat sürer – tahmin ne derse desin her yıl yinelenen {swing} saatlik bir fark.",
      "Burada her planın içine oturduğu çerçeve sabittir: {city} {lat} enleminde yer alır, dolayısıyla kullanılabilir ışık yılın en kısa gününde {minDay} saatten en uzun gününde {maxDay} saate uzanır. {solsticeMonth} dolaylarında pencere en geniş hâlindedir ve o zaman güne saat değil tahmin karar verir.",
      "{lat} enleminde {city} şehrinde gün ışığı, yılın iki ucu arasında {swing} saat gidip gelir – birinde {minDay}, diğerinde {maxDay}. Bu, açık hava planının kimsenin tahmin etmesi gerekmeyen kısmıdır; gerisi bunun üstüne binen hava durumudur.",
    ],
    tomorrow: [
      "Yarının gece ile öğleden sonra arasında ne kadar yükseleceğine, hava kütlesinden önce güneşin yüksekliği karar verir: {lat} enleminde öğle güneşi {solsticeMonth} dolaylarında {maxElev}°, ekinokslarda {eqElev}° yüksekliğe çıkar. Bu aralığın üst ucundaki açık bir gün, alt ucundaki açık bir günden çok daha fazla ısınır.",
      "Bir gün ilerisi, bir tahminin en iyi başa çıktığı ufuktur; geriye açıklanacak olan çerçevedir: {city} {lat} enleminde yer alır, gün {minDay} ile {maxDay} saat arasında sürer ve öğle güneşi {maxElev}° derecede durur. Bu üç büyüklük, tek bir günün burada ne kadar ısı toplayabileceğini belirler.",
      "Yarının tavanı geometriktir. {city} üzerinde güneş en fazla {maxElev}° yükselir ve ışık, yılın hangi noktasına denk geldiğine göre {minDay} ile {maxDay} saat arasında sürer – hava durumu, günün bu sınırlar içinde nereye düşeceğine karar verir, sınırların kendisine değil.",
    ],
    weekend: [
      "Yan yana iki gün yılın neredeyse aynı noktasında durur; dolayısıyla {city} şehrinde cumartesiyi pazardan ayıran şey mevsim değil, geçip giden hava durumudur. İkisinin de çerçevesi: {lat} enlemi ve yıl boyunca {minDay} ile {maxDay} saat arasında değişen gün ışığı.",
      "Hafta sonu, mevsimin pratikte sabit kaldığı en kısa aralıktır. {lat} enleminde {city} şehrinde gün ışığı yılın iki ucu arasında {swing} saat gidip gelir, ama tek bir gün çiftinde bu eğri neredeyse kıpırdamaz – ikisi arasındaki fark saf hava durumudur.",
      "Her iki gün de aynı mevsim ayarını paylaşır. {city} {lat} enleminde yer alır; gün en uzun hâliyle {maxDay}, en kısa hâliyle {minDay} saattir ve {solsticeMonth} dolaylarında bir hafta sonu yılın en geniş ışık penceresini alır.",
    ],
    faq: [
      "{city} şehrinde hava durumu hakkında sorulanların çoğu, dönüp dolaşıp buranın nerede olduğuna varır. {lat} enleminde gün, kış ortasında {minDay} saatten yaz ortasında {maxDay} saate uzanır ve aşağıdaki her yanıtın içini doldurduğu çerçeve bu salınımdır.",
      "{city} {lat} enleminde, {belt} içinde yer alır. Aşağıdaki yanıtların tarif ettiği şey bu dolaşımdır: havanın buradan ne hızla geçtiğini, dolayısıyla ne kadar öncesinden tahmin edilebileceğini o belirler.",
      "Aşağıdaki soruların yanıtları günden güne değişir; onları çevreleyen çerçeve değişmez. {city} üzerinde öğle güneşi en tepede {maxElev}°, ekinokslarda {eqElev}° yüksekliğe erişir ve gün ışığı {minDay} ile {maxDay} saat arasında sürer.",
    ],
  },
  ar: {
    uv: [
      "تقع {city} عند خط عرض {lat}. عند انقلاب {solsticeMonth} ترتفع شمس الظهيرة إلى {maxElev}° فوق الأفق، وعند الاعتدال تقف على {eqElev}° — سقف مؤشر الأشعة فوق البنفسجية تحدّده زاوية الشمس لا درجة حرارة الهواء.",
      "مدى ارتفاع الأشعة فوق البنفسجية هنا ينبع من الهندسة: عند {lat} تبلغ الشمس في ذروتها {maxElev}° وعند الاعتدالين {eqElev}°، ويستمر أطول نهار {maxDay} ساعة.",
      "في ذروتها تقف الشمس على {maxElev}° فوق {city}، قرب انقلاب {solsticeMonth}، حين يدوم الضوء {maxDay} ساعة — وهذه الزاوية هي سقف مؤشر الأشعة فوق البنفسجية هنا.",
    ],
    solar: [
      "يعمل نظام على سطح في {city} بـ{maxDay} ساعة من ضوء النهار في أوج الصيف و{minDay} ساعة في أوج الشتاء، تحت شمس ظهيرة تبلغ {maxElev}°.",
      "الهندسة وراء أرقام الإنتاج هذه: عند {lat} تبلغ الشمس ذروتها عند {maxElev}°، ويتأرجح طول النهار على مدار العام بين {maxDay} و{minDay} ساعة.",
      "إنتاج الألواح في {city} يتبع زاوية الشمس — حتى {maxElev}° عند انقلاب {solsticeMonth} و{eqElev}° عند الاعتدال — ضمن مدى ضوء يمتد من {minDay} إلى {maxDay} ساعة.",
    ],
    wind: [
      "تقع {city} عند خط عرض {lat}، ونظام الرياح الذي تعمل فيه التوربينة هنا فعلياً هو {belt} — الخلفية التي تدور في مواجهتها، مهما أظهر توقّع يوم واحد.",
      "عند {lat} تكون الدورة السائدة هي {belt}؛ وقيم ارتفاع المحور أعلاه تتذبذب حول هذه الخلفية بالذات لا حول خلفية عشوائية.",
      "فوق {city} يكون نظام الرياح الحاكم هو {belt}، وهو ما يضعها فيه خط العرض — والانزياحات الموسمية تحرّك الحدّ لا الطابع.",
    ],
    belts: ["نطاق الهدوء الاستوائي", "نطاق الرياح التجارية", "نطاق الرياح الغربية في العروض المتوسطة", "نطاق الرياح الشرقية القطبية"],
    farming: [
      "طول النهار هو النصف الآخر من موسم النمو: عند {lat} تحصل {city} على {maxDay} ساعة من ضوء النهار عند انقلاب {solsticeMonth} و{minDay} ساعة في الطرف الآخر من العام.",
      "تقع {city} عند {lat}، حيث يتراوح طول النهار على مدار العام بين {minDay} و{maxDay} ساعة — وهي ميزانية الضوء التي على المحصول أن يدبّر أمره بها، مهما فعلت التربة.",
      "يتأرجح ضوء النهار في {city} بين {maxDay} ساعة في أوج الصيف و{minDay} ساعة في أوج الشتاء، وهذا التأرجح هو ما يحدّد أي محاصيل النهار الطويل والنهار القصير تزهر هنا أصلاً.",
    ],
    heat: [
      "يمتد موسم الحرّ في {city} {summerMonths}، حين تقف شمس الظهيرة على ارتفاع {maxElev}° — وهي الهندسة نفسها التي تغذّي مؤشرات الحرارة الرطبة أعلاه.",
      "عند {lat} يمتد نصف العام الدافئ {summerMonths} وتبلغ الشمس ذروتها عند {maxElev}°؛ والإجهاد الحراري هو ما تفعله تلك الشمس بالجسد حين تُضاف إليها الرطوبة.",
      "تجمع {city} حرارتها {summerMonths}، في نهارات يصل طولها إلى {maxDay} ساعة — والليالي هي التي تقرّر ما إذا كان الجسد سيجد فرصة للتعافي.",
    ],
    fire: [
      "في {city} يتركّز نصف العام الجافّ المعرّض للحرائق في الفترة {summerMonths}، حين تبلغ الشمس {maxElev}° ويعمل ما يصل إلى {maxDay} ساعة من ضوء النهار على الوقود النباتي.",
      "عند {lat} تنال {city} أطول نهاراتها ({maxDay} ساعة) وأعلى شمسها ({maxElev}°) خلال الفترة {summerMonths} — وهي النافذة التي يفقد فيها الوقود الخفيف رطوبته بأسرع ما يكون.",
      "طقس الحرائق مسألة جفاف الوقود قبل أن يكون مسألة رياح: في {city} يمتد موسم الجفاف {summerMonths}، والشمس ترتفع حتى {maxElev}°.",
    ],
    rain: [
      "النظام الذي يقرّر كيف يصل المطر إلى {city} عادةً هو {belt} — الرادار أعلاه يعرض الساعتين المقبلتين، وهذا النطاق يعرض النمط الكامن خلفهما.",
      "عند {lat} تكون الدورة السائدة هي {belt}؛ والزخّات والجبهات هنا ينظّمها هذا النظام، مهما فعلت خلية واحدة على الرادار.",
      "نظام المطر فوق {city} هو {belt}. الانزياحات الموسمية تحرّك حدّ هذا النطاق، لا الطريقة التي يتولّد بها الهطول هنا.",
    ],
    mountain: [
      "تقع {city} عند {lat}، حيث يمنح نهار الصيف {maxDay} ساعة من الضوء لانطلاقة مبكرة، ونهار الشتاء {minDay} ساعة — وهذا هو قيد التخطيط الذي يعلو أي مستوى تجمّد.",
      "عند {lat} تبلغ شمس الظهيرة {maxElev}°، وهي تسخّن المنحدر المواجه للشمس أكثر بكثير مما توحي به درجة حرارة الهواء؛ ويتراوح ضوء النهار على مدار العام بين {minDay} و{maxDay} ساعة.",
      "الارتفاع هو ما يبرّد — نحو 6.5 درجة مئوية لكل 1000 متر — أما طول النهار فهو ما يحكم التخطيط: {maxDay} ساعة في أوج الصيف فوق {city} و{minDay} ساعة في أوج الشتاء.",
    ],
    soaring: [
      "التيّار الحراري الصاعد محرّك تديره الشمس: عند {lat} ترتفع شمس الظهيرة فوق {city} إلى {maxElev}° عند انقلاب {solsticeMonth}، ويدوم النهار {maxDay} ساعة — وهذا هو سقف ما يناله يوم التحليق من تسخين.",
      "تقع {city} عند {lat}. وما يمكن أن يبلغه يوم تحليق هنا يحدّه ارتفاع الشمس — {maxElev}° في أفضل الأحوال و{eqElev}° عند الاعتدال — وتحدّه ساعات النهار المتاحة للعمل فيها: {maxDay} ساعة.",
      "عند {lat} يتبع موسم التحليق الشمس: {maxDay} ساعة من ضوء النهار في أوج الصيف مقابل {minDay} ساعة في أوج الشتاء، وشمس ظهيرة ترتفع في ذروتها إلى {maxElev}°.",
    ],
    confidence: [
      "النطاق الذي تقع فيه {city} هو {belt}، وانتماء المكان إلى نطاق بعينه أحد أسباب بقاء التوقّع موثوقاً لمدى أبعد في بعض أنحاء العالم دون غيرها.",
      "عند {lat} تكون الدورة السائدة هي {belt}؛ والتشتّت المعروض أعلاه هو ما تخرج به النماذج من هذه المنظومة بعد بضعة أيام.",
      "المدى الذي يصمد فيه التوقّع يتوقّف على ما يولّد الطقس في المقام الأول. وما يولّده فوق {city} هو {belt}.",
    ],
    besttime: [
      "تقع {city} عند {lat}، حيث يتأرجح طول النهار بمقدار {swing} ساعة بين أطول أيام السنة وأقصرها — وهو أبسط مقياس لحدّة انقسام العام هنا إلى فصول.",
      "عند {lat} ترتفع شمس الظهيرة فوق {city} إلى {maxElev}° عند انقلاب {solsticeMonth} وتقف على {eqElev}° عند الاعتدال؛ وهذا المدى هو الإطار الذي تندرج فيه الأرقام الشهرية أدناه.",
      "يتراوح ضوء النهار في {city} على مدار السنة بين {maxDay} ساعة و{minDay} ساعة — أي تأرجح مقداره {swing} ساعة؛ وكلما اتّسعت هذه الفجوة زادت أهمية اختيار الشهر.",
    ],
    flood: [
      "النظام الحاكم فوق {city} هو {belt}. وما يحمله نهر هنا يحدّده هذا النطاق أوّلاً — أي نظام الأمطار الذي يغذّيه — ولا يأتي دور طقس الأيام القليلة الماضية إلا بعده.",
      "عند {lat} تكون الدورة السائدة هي {belt}؛ وأرقام التصريف أعلاه هي قراءة هذا الأسبوع لنهر يغذّيه هذا النمط.",
      "منسوب المياه عند {city} جواب بطيء عن سؤال سريع: {belt} — وهو النطاق الذي يقع فيه خط العرض هنا — هو ما يقرّر كيف يصل الماء على مدار العام.",
    ],
    longrange: [
      "عند {lat} يتأرجح طول النهار على مدار العام بمقدار {swing} ساعة، وفي نافذة من 35 يوماً يكون هذا الانجراف الموسمي جزءاً مما تقيسه أي إشارة بعيدة المدى.",
      "تقع {city} عند خط عرض {lat}. والتوقّع الممتدّ 35 يوماً هنا يقوم فوق مسيرة موسمية تعرفها النماذج بدقّة تامّة: {maxDay} ساعة من ضوء النهار في أوج الصيف و{minDay} ساعة في أوج الشتاء.",
      "كلّما امتدّ التوقّع في الزمن، زاد فيه نصيب الفصول على نصيب الطقس: يتراوح ضوء النهار في {city} بين {minDay} و{maxDay} ساعة، وهذا المنحنى هو الجزء الذي لا يحتاج أحد إلى التنبّؤ به.",
    ],
    ski: [
      "تقع {city} عند خط عرض {lat}: في أوج الشتاء يمنح النهار {minDay} ساعة من الضوء، مقابل {maxDay} ساعة في أوج الصيف — وهذا هو الإطار الذي تتحرّك داخله ساعات المصاعد وأي نزول طويل.",
      "عند {lat} تبلغ شمس الظهيرة {eqElev}° فوق {city} في الاعتدال، ويستمر أقصر نهار {minDay} ساعة — ولهذا تحتفظ المنحدرات الظليلة بثلجها وقتًا طويلًا بعد أن يكون ثلج المنحدرات المواجهة للشمس قد لان.",
      "الثلج هو العنوان، وضوء النهار هو القيد: {minDay} ساعة من الضوء في أوج الشتاء عند خط عرض {lat}، و{maxDay} ساعة في ذروة الصيف.",
    ],
    beach: [
      "تقع {city} عند خط عرض {lat}، حيث ترتفع شمس الظهيرة إلى {maxElev}° عند انقلاب {solsticeMonth} — وهي الزاوية التي يقف خلفها خطر حروق الشمس ودفء الماء الموسمي معًا.",
      "عند {lat} يقوم يوم الشاطئ على {maxDay} ساعة من ضوء النهار في أوج الصيف و{minDay} ساعة في أوج الشتاء، بشمس تبلغ {maxElev}° في أعلى ارتفاعها.",
      "تبلغ الشمس فوق {city} ذروتها عند {maxElev}° وتقف على {eqElev}° عند الاعتدال؛ ودفء الماء يتبع الزاوية نفسها، متأخرًا عنها بشهر أو شهرين.",
    ],
    surf: [
      "تقع {city} عند خط عرض {lat}، ونظام الرياح الذي يصنع الموج الواصل إلى هذا الساحل هو {belt} — مهما فعلت الرياح المحلية اليوم.",
      "عند {lat} تكون الدورة السائدة هي {belt}؛ والموج الطويل هنا يولّده هذا النظام بعيدًا في عرض البحر، فيصل بعد أيام.",
      "ما يحدّد نافذة الموج عند {city} هو {belt}، وهو النطاق الذي يضعها فيه خط العرض — والرياح المحلية تقرّر إلى أي حدّ يصل الموج نظيفًا، لا ما إذا كان سيصل.",
    ],
    air: [
      "جودة الهواء مسألة تهوية بقدر ما هي مسألة انبعاثات. عند خط عرض {lat}، الدورة التي تغسل {city} هي {belt} — وهي التي تحدّد سرعة نقل ما تطلقه المدينة في الهواء بعيداً عنها.",
      "خلف كل قراءة تقف قيمتان ثابتتان: الدورة السائدة فوق {city} هي {belt}، وشمس الظهيرة ترتفع هنا إلى {maxElev}° نحو {solsticeMonth}. الأولى تحكم التهوية، والثانية سرعة تحويل ضوء الشمس لعوادم المحرّكات إلى أوزون.",
      "تبلغ الشمس {maxElev}° فوق {city} في {solsticeMonth} و{eqElev}° عند الاعتدالين، وهذه الزاوية هي محرّك الضباب الدخاني الكيميائي الضوئي. أما ما يبدّده فهو النظام الذي تقع فيه {city} عند {lat}، أي {belt}.",
    ],
    outdoor: [
      "الوقت في الهواء الطلق في {city} يحدّه ضوء النهار قبل أن يحدّه الطقس. عند {lat} يدوم أطول نهار {maxDay} ساعة وأقصره {minDay} ساعة — فارق {swing} ساعة يتكرّر كل عام مهما قال التوقّع.",
      "الإطار الذي تندرج فيه كل خطة هنا ثابت: {city} تقع عند {lat}، فالضوء القابل للاستخدام يمتد من {minDay} ساعة في أقصر أيام السنة إلى {maxDay} ساعة في أطولها. ونحو {solsticeMonth} تبلغ النافذة أوسع حالاتها، وعندئذٍ يقرّر التوقّع مجرى اليوم لا الساعة.",
      "عند {lat} يتأرجح ضوء النهار في {city} بمقدار {swing} ساعة بين طرفَي السنة — {minDay} عند أحدهما و{maxDay} عند الآخر. هذا هو الجزء من خطة الهواء الطلق الذي لا يحتاج أحد إلى التنبؤ به؛ وما عداه هو الطقس فوقه.",
    ],
    tomorrow: [
      "إلى أي مدى يرتفع الغد بين الليل وبعد الظهر يحدّده ارتفاع الشمس قبل الكتلة الهوائية: عند {lat} تبلغ شمس الظهيرة {maxElev}° نحو {solsticeMonth} و{eqElev}° عند الاعتدالين. ويسخن يوم صافٍ في أعلى هذا المدى أكثر بكثير من يوم صافٍ في أسفله.",
      "يوم واحد مقدّماً هو الأفق الذي يتقنه التوقّع أكثر من غيره، فيبقى شرح الإطار: {city} تقع عند {lat}، ويدوم النهار بين {minDay} و{maxDay} ساعة، وتتوقّف شمس الظهيرة عند {maxElev}°. هذه الثلاثة تحدّد كم من الحرارة يمكن ليوم واحد أن يجمعه هنا.",
      "سقف الغد هندسي. فوق {city} لا ترتفع الشمس أكثر من {maxElev}°، ويدوم الضوء بين {minDay} و{maxDay} ساعة بحسب موقع الغد من السنة — والطقس يقرّر أين يقع اليوم داخل هذه الحدود، لا الحدود نفسها.",
    ],
    weekend: [
      "يومان متجاوران يقعان عملياً عند النقطة نفسها من السنة، لذا فما يفصل السبت عن الأحد في {city} هو الطقس العابر لا الفصل. والإطار حولهما: {lat}، وضوء نهار يتراوح بين {minDay} و{maxDay} ساعة على مدار السنة.",
      "عطلة نهاية الأسبوع هي أقصر مدى يبقى الفصل عبره ثابتاً عملياً. عند {lat} يتأرجح ضوء النهار في {city} بمقدار {swing} ساعة بين طرفَي السنة، لكن على زوج واحد من الأيام يكاد هذا المنحنى لا يتحرّك — والفارق بين اليومين طقس خالص.",
      "يتشارك اليومان الضبط الفصلي نفسه. تقع {city} عند {lat}، حيث يبلغ النهار {maxDay} ساعة في أطول حالاته و{minDay} في أقصرها؛ ونحو {solsticeMonth} تحصل عطلة نهاية الأسبوع على أوسع نافذة ضوء في السنة كلها.",
    ],
    faq: [
      "معظم ما يُسأل عنه في طقس {city} يعود في النهاية إلى موقعها: فعند خط عرض {lat} يمتد النهار من {minDay} ساعة في أوج الشتاء إلى {maxDay} ساعة في أوج الصيف، وهذا التأرجح هو الإطار الذي تتحرّك داخله كل إجابة أدناه.",
      "تقع {city} عند خط عرض {lat}، داخل {belt}، وهذه الدورة هي ما تصفه الإجابات أدناه: فهي التي تحدّد سرعة مرور الطقس، ومعها مدى ما يمكن التنبّؤ به مسبقاً.",
      "الأسئلة أدناه تتبدّل مع اليوم، أما الإطار المحيط بها فثابت: فوق {city} تبلغ شمس الظهيرة {maxElev}° في ذروتها و{eqElev}° عند الاعتدالين، ويتراوح ضوء النهار بين {minDay} و{maxDay} ساعة.",
    ],
  },
  fa: {
    uv: [
      "{city} در عرض جغرافیایی {lat} قرار دارد. در انقلاب {solsticeMonth} خورشید نیمروز تا {maxElev}° بالای افق می‌رود و در اعتدال در {eqElev}° می‌ایستد — سقف شاخص فرابنفش را زاویهٔ خورشید تعیین می‌کند، نه دمای هوا.",
      "اینکه فرابنفش اینجا تا کجا بالا می‌رود از هندسه برمی‌آید: در {lat} خورشید در اوج به {maxElev}° و در اعتدال‌ها به {eqElev}° می‌رسد و بلندترین روز {maxDay} ساعت طول می‌کشد.",
      "در اوج، خورشید {maxElev}° بالای {city} می‌ایستد، نزدیک انقلاب {solsticeMonth}، هنگامی که روشنایی {maxDay} ساعت دوام می‌آورد — همین زاویه سقف شاخص فرابنفش اینجاست.",
    ],
    solar: [
      "یک سامانهٔ پشت‌بامی در {city} با {maxDay} ساعت روشنایی در اوج تابستان و {minDay} ساعت در اوج زمستان کار می‌کند، زیر خورشید نیمروزی که تا {maxElev}° بالا می‌آید.",
      "هندسهٔ پشت این ارقام بازدهی: در {lat} خورشید در {maxElev}° به اوج می‌رسد و طول روز در سال میان {maxDay} و {minDay} ساعت نوسان می‌کند.",
      "بازدهی پنل‌ها در {city} از زاویهٔ خورشید پیروی می‌کند — تا {maxElev}° در انقلاب {solsticeMonth} و {eqElev}° در اعتدال — در بازهٔ روشنایی {minDay} تا {maxDay} ساعت.",
    ],
    wind: [
      "{city} در عرض جغرافیایی {lat} قرار دارد و سامانهٔ بادی که یک توربین در اینجا واقعاً در آن کار می‌کند {belt} است — پس‌زمینه‌ای که در برابر آن می‌چرخد، هرچه پیش‌بینی یک روز نشان دهد.",
      "در {lat} گردش غالب {belt} است؛ مقادیر ارتفاع توپی در بالا دقیقاً حول همین پس‌زمینه نوسان می‌کنند، نه حول پس‌زمینه‌ای دلخواه.",
      "بر فراز {city} رژیم بادی حاکم {belt} است، همان که عرض جغرافیایی آن را در آن جای می‌دهد — جابه‌جایی‌های فصلی مرز را حرکت می‌دهند، نه سرشت را.",
    ],
    belts: ["کمربند آرامش استوایی", "کمربند بادهای تجاری", "کمربند بادهای غربی عرض‌های میانی", "کمربند بادهای شرقی قطبی"],
    farming: [
      "طول روز نیمهٔ دیگر فصل رویش است: در {lat}، {city} در انقلاب {solsticeMonth} {maxDay} ساعت روشنایی دارد و در سر دیگر سال {minDay} ساعت.",
      "{city} در {lat} جای دارد، جایی که طول روز در طول سال از {minDay} تا {maxDay} ساعت تغییر می‌کند — بودجهٔ نوری که یک کشت باید با آن سر کند، خاک هر کاری بکند.",
      "روشنایی روز در {city} میان {maxDay} ساعت در اوج تابستان و {minDay} ساعت در اوج زمستان نوسان می‌کند، و همین نوسان تعیین می‌کند کدام گیاهان روزبلند و روزکوتاه اینجا اصلاً به گل می‌نشینند.",
    ],
    heat: [
      "فصل گرما در {city} از {summerMonths} ادامه دارد، هنگامی که خورشید نیمروز در ارتفاع {maxElev}° می‌ایستد — همان هندسه‌ای که شاخص‌های گرمای مرطوب بالا را تغذیه می‌کند.",
      "در {lat} نیمهٔ گرم سال از {summerMonths} است و خورشید در {maxElev}° به اوج می‌رسد؛ تنش گرمایی همان کاری است که این خورشید با بدن می‌کند، وقتی رطوبت هم به آن افزوده شود.",
      "گرما در {city} از {summerMonths} انباشته می‌شود، در روزهایی که تا {maxDay} ساعت روشنایی دارند — و آنچه تعیین می‌کند که بدن فرصت بازیابی می‌یابد یا نه، شب‌هاست.",
    ],
    fire: [
      "نیمهٔ خشک و آتش‌خیز سال در {city} در بازهٔ {summerMonths} متمرکز است، وقتی خورشید به {maxElev}° می‌رسد و تا {maxDay} ساعت روشنایی روی سوخت گیاهی کار می‌کند.",
      "در {lat}، {city} بلندترین روزهایش ({maxDay} ساعت) و بالاترین خورشیدش ({maxElev}°) را از {summerMonths} دارد — همان پنجره‌ای که سوخت‌های ریز در آن سریع‌تر از هر زمان دیگر رطوبت از دست می‌دهند.",
      "هوای آتش‌سوزی پیش از آنکه مسئلهٔ باد باشد، مسئلهٔ خشک‌شدن سوخت است: در {city} فصل خشکی از {summerMonths} است، با خورشیدی که تا {maxElev}° بالا می‌رود.",
    ],
    rain: [
      "آنچه تعیین می‌کند باران معمولاً چگونه به {city} می‌رسد، {belt} است — رادار بالا دو ساعت آینده را نشان می‌دهد و این کمربند، الگوی پشت آن‌ها را.",
      "در {lat} گردش غالب {belt} است؛ رگبارها و جبهه‌های اینجا را همین سامانه سازمان می‌دهد، هرچه یک سلول تکی روی رادار بکند.",
      "رژیم بارش بر فراز {city}، {belt} است. جابه‌جایی‌های فصلی مرز این کمربند را حرکت می‌دهند، اما شیوهٔ تولید بارش در اینجا را نه.",
    ],
    mountain: [
      "{city} در {lat} جای دارد، جایی که یک روز تابستانی {maxDay} ساعت روشنایی برای یک شروع زودهنگام می‌دهد و یک روز زمستانی {minDay} ساعت — همان قید برنامه‌ریزی که بالاتر از هر تراز انجماد می‌نشیند.",
      "در {lat} خورشید نیمروز به {maxElev}° می‌رسد و دامنهٔ رو به آفتاب را بسیار بیش از آنچه دمای هوا نشان می‌دهد گرم می‌کند؛ روشنایی روز در طول سال از {minDay} تا {maxDay} ساعت است.",
      "خنک‌شدن کار ارتفاع است — حدود 6.5 درجهٔ سلسیوس در هر 1000 متر — اما برنامه‌ریزی کار طول روز است: {maxDay} ساعت در اوج تابستان بر فراز {city} و {minDay} ساعت در اوج زمستان.",
    ],
    soaring: [
      "جریان گرم صعودی موتوری است که خورشید آن را می‌راند: در {lat} خورشید نیمروز بر فراز {city} در انقلاب {solsticeMonth} به {maxElev}° می‌رسد و روز {maxDay} ساعت طول می‌کشد — و همین‌ها سقف گرمایی را تعیین می‌کنند که یک روز پرواز بادبانی می‌تواند به دست آورد.",
      "{city} در {lat} جای دارد. آنچه یک روز پرواز بادبانی اینجا می‌تواند به آن برسد، دو چیز محدودش می‌کند: ارتفاع خورشید — دست‌بالا {maxElev}° و در اعتدال {eqElev}° — و {maxDay} ساعت روشنایی که برای کار در اختیار دارد.",
      "در {lat} فصل پرواز بادبانی از خورشید پیروی می‌کند: {maxDay} ساعت روشنایی در اوج تابستان در برابر {minDay} ساعت در اوج زمستان؛ و خورشید نیمروز در بالاترین حالت خود به {maxElev}° می‌رسد.",
    ],
    confidence: [
      "کمربندی که {city} در آن جای دارد {belt} است؛ و اینکه یک مکان در کدام کمربند قرار بگیرد، یکی از دلایل آن است که پیش‌بینی در برخی نقاط جهان تا دورتر از نقاط دیگر قابل اتکا می‌ماند.",
      "در {lat} گردش غالب {belt} است؛ پراکندگی نشان‌داده‌شده در بالا برداشت مدل‌ها از همین سامانه برای چند روز آینده است.",
      "اینکه یک پیش‌بینی تا کجا دوام می‌آورد به این بستگی دارد که اصلاً چه چیزی هوا را پدید می‌آورد. بر فراز {city} آن چیز {belt} است.",
    ],
    besttime: [
      "{city} در {lat} جای دارد، جایی که طول روز میان بلندترین و کوتاه‌ترین روز سال {swing} ساعت نوسان می‌کند — ساده‌ترین سنجه برای اینکه مرز فصل‌ها اینجا تا چه اندازه پررنگ است.",
      "در {lat} خورشید نیمروز بر فراز {city} در انقلاب {solsticeMonth} به {maxElev}° و در اعتدال به {eqElev}° می‌رسد؛ همین بازه قابی است که ارقام ماه‌به‌ماه زیر در آن می‌نشینند.",
      "روشنایی روز در {city} در طول سال میان {maxDay} و {minDay} ساعت در نوسان است — نوسانی به اندازهٔ {swing} ساعت؛ و هرچه این فاصله بازتر باشد، انتخاب ماه بیشتر اهمیت پیدا می‌کند.",
    ],
    flood: [
      "سامانه‌ای که بر {city} حاکم است، {belt} است. آنچه را رودی در اینجا حمل می‌کند، پیش از هر چیز همین سامانه تعیین می‌کند — یعنی رژیم بارشی که آن را تغذیه می‌کند — و تنها پس از آن، نوبت به هوای چند روز گذشته می‌رسد.",
      "در {lat} گردش غالب {belt} است؛ ارقام دبی در بالا خوانش این هفته از رودی است که همین الگو آن را تغذیه می‌کند.",
      "سطح آب در {city} پاسخی کند به پرسشی تند است: {belt} — همان کمربندی که عرض جغرافیایی این نقطه در آن می‌افتد — تعیین می‌کند که آب در طول یک سال چگونه می‌رسد.",
    ],
    longrange: [
      "در {lat} طول روز در گذر سال {swing} ساعت نوسان می‌کند، و در پنجره‌ای 35 روزه همین رانش فصلی بخشی از چیزی است که هر سیگنال بلندمدتی اندازه می‌گیرد.",
      "{city} در عرض جغرافیایی {lat} جای دارد. یک چشم‌انداز 35 روزه در آنجا بر سیری فصلی سوار است که مدل‌ها آن را دقیق می‌شناسند: {maxDay} ساعت روشنایی در اوج تابستان و {minDay} ساعت در اوج زمستان.",
      "هرچه پیش‌بینی دورتر برود، سهم فصل در آن بیشتر می‌شود و سهم هوا کمتر: روشنایی روز در {city} میان {minDay} و {maxDay} ساعت در نوسان است، و همین منحنی همان بخشی است که کسی نیازی به پیش‌بینی‌اش ندارد.",
    ],
    ski: [
      "{city} در عرض جغرافیایی {lat} جای دارد: در اوج زمستان روز {minDay} ساعت روشنایی می‌دهد، در برابر {maxDay} ساعت در اوج تابستان — همان قابی که ساعت کار تله‌سیژها و هر سرازیری بلند در آن می‌گنجد.",
      "در {lat} خورشید نیمروز بالای {city} در اعتدال به {eqElev}° می‌رسد و کوتاه‌ترین روز {minDay} ساعت طول می‌کشد؛ به همین دلیل است که شیب‌های سایه‌گیر برفشان را مدت‌ها پس از نرم‌شدن شیب‌های آفتاب‌رو نگه می‌دارند.",
      "برف تیتر ماجراست و روشنایی روز، قید آن: {minDay} ساعت روشنایی در اوج زمستان در عرض {lat}، و {maxDay} ساعت در اوج تابستان.",
    ],
    beach: [
      "{city} در عرض جغرافیایی {lat} جای دارد، جایی که خورشید نیمروز در انقلاب {solsticeMonth} تا {maxElev}° بالا می‌رود — همان زاویه‌ای که هم پشت خطر آفتاب‌سوختگی است و هم پشت گرمای فصلی آب.",
      "در {lat} یک روز ساحلی با {maxDay} ساعت روشنایی در اوج تابستان و {minDay} ساعت در اوج زمستان می‌گذرد، زیر خورشیدی که تا {maxElev}° بالا می‌آید.",
      "خورشید بر فراز {city} در {maxElev}° به اوج می‌رسد و در اعتدال {eqElev}° می‌ایستد؛ گرم‌شدن آب هم از همان زاویه پیروی می‌کند، یکی دو ماه عقب‌تر از آن.",
    ],
    surf: [
      "{city} در عرض جغرافیایی {lat} جای دارد و سامانهٔ بادی که خیزابِ این ساحل را می‌سازد {belt} است — فارغ از اینکه باد محلی امروز چه کند.",
      "در {lat} گردش غالب {belt} است؛ خیزاب اینجا را همین سامانه دور از ساحل پدید می‌آورد و چند روز بعد از راه می‌رسد.",
      "پنجرهٔ خیزاب در {city} را {belt} تعیین می‌کند؛ همان کمربندی که عرض جغرافیایی این نقطه را در آن جای می‌دهد — باد محلی تصمیم می‌گیرد موج چقدر تمیز برسد، نه اینکه اصلاً برسد یا نه.",
    ],
    air: [
      "کیفیت هوا به همان اندازه که مسئلهٔ انتشار است، مسئلهٔ تهویه هم هست. در عرض {lat}، گردشی که {city} را می‌شوید {belt} است — همان است که تعیین می‌کند آنچه شهر به هوا می‌فرستد چقدر سریع دوباره برده می‌شود.",
      "پشت هر عدد دو کمیت ثابت ایستاده است: گردش غالب بر فراز {city} {belt} است و خورشید نیم‌روز اینجا حوالی {solsticeMonth} تا {maxElev}° بالا می‌رود. اولی تهویه را اداره می‌کند و دومی سرعتی را که نور خورشید دود اگزوز را به ازن تبدیل می‌کند.",
      "خورشید در {solsticeMonth} تا {maxElev}° بر فراز {city} و در اعتدالین تا {eqElev}° می‌رسد و همین زاویه موتور مه‌دود نورشیمیایی است. آنچه آن را پراکنده می‌کند سامانه‌ای است که {city} در عرض {lat} در آن قرار دارد، یعنی {belt}.",
    ],
    outdoor: [
      "زمان بیرون از خانه در {city} پیش از آنکه هوا محدودش کند، روشنایی روز محدودش می‌کند. در عرض {lat} بلندترین روز {maxDay} ساعت و کوتاه‌ترین روز {minDay} ساعت طول می‌کشد — اختلافی {swing} ساعته که هر سال تکرار می‌شود، پیش‌بینی هرچه بگوید.",
      "قابی که هر برنامه‌ای اینجا در آن جا می‌گیرد ثابت است: {city} در عرض {lat} است، پس نور قابل استفاده از {minDay} ساعت در کوتاه‌ترین روز سال تا {maxDay} ساعت در بلندترین روز کشیده می‌شود. حوالی {solsticeMonth} این پنجره از همیشه بازتر است و آنگاه پیش‌بینی است که دربارهٔ روز تصمیم می‌گیرد، نه ساعت.",
      "در عرض {lat} روشنایی روز در {city} میان دو سر سال {swing} ساعت نوسان می‌کند — {minDay} ساعت در یک سر و {maxDay} ساعت در سر دیگر. این همان بخشی از برنامهٔ بیرون است که هیچ‌کس لازم نیست پیش‌بینی‌اش کند؛ باقی، هوایی است که روی آن می‌نشیند.",
    ],
    tomorrow: [
      "اینکه فردا میان شب و بعدازظهر تا کجا بالا برود، پیش از تودهٔ هوا ارتفاع خورشید تعیین می‌کند: در عرض {lat} خورشید نیم‌روز حوالی {solsticeMonth} به {maxElev}° و در اعتدالین به {eqElev}° می‌رسد. یک روز صاف در بالای این بازه بسیار شدیدتر از یک روز صاف در پایین آن گرم می‌شود.",
      "یک روز پیش‌رو افقی است که پیش‌بینی بهتر از هر بازهٔ دیگری از پس آن برمی‌آید؛ پس آنچه برای توضیح می‌ماند قاب است: {city} در عرض {lat} است، روز میان {minDay} و {maxDay} ساعت طول می‌کشد و خورشید نیم‌روز روی {maxElev}° می‌ایستد. همین سه کمیت تعیین می‌کنند یک روز اینجا چقدر گرما می‌تواند جمع کند.",
      "سقف فردا هندسی است. بر فراز {city} خورشید حداکثر تا {maxElev}° بالا می‌رود و روشنایی بسته به اینکه فردا کجای سال بیفتد میان {minDay} و {maxDay} ساعت است — هوا تعیین می‌کند روز درون این حدود کجا بنشیند، نه خودِ حدود را.",
    ],
    weekend: [
      "دو روز کنار هم عملاً در یک نقطهٔ سال قرار دارند، پس آنچه در {city} شنبه را از یکشنبه جدا می‌کند هوای در گذر است، نه فصل. قاب پیرامون هر دو: {lat} و روشنایی روزی که در طول سال میان {minDay} و {maxDay} ساعت در نوسان است.",
      "آخر هفته کوتاه‌ترین بازه‌ای است که فصل در سراسر آن عملاً ثابت می‌ماند. در عرض {lat} روشنایی روز در {city} میان دو سر سال {swing} ساعت نوسان می‌کند، اما روی یک جفت روز این منحنی به‌سختی تکان می‌خورد — تفاوت میان آن دو، تماماً هواست.",
      "هر دو روز یک تنظیم فصلی مشترک دارند. {city} در عرض {lat} است، جایی که روز در بلندترین حالت {maxDay} و در کوتاه‌ترین حالت {minDay} ساعت است؛ حوالی {solsticeMonth} یک آخر هفته پهن‌ترین پنجرهٔ نور کل سال را می‌گیرد.",
    ],
    faq: [
      "بیشتر آنچه مردم دربارهٔ هوای {city} می‌پرسند، سرانجام به جایی بازمی‌گردد که این نقطه روی نقشه دارد. در عرض {lat} طول روز از {minDay} ساعت در اوج زمستان تا {maxDay} ساعت در اوج تابستان کشیده می‌شود، و همین نوسان قابی است که پاسخ‌های زیر آن را پر می‌کنند.",
      "{city} در عرض جغرافیایی {lat} جای دارد، درون {belt}. آنچه پاسخ‌های زیر توصیفش می‌کنند همین گردش است: تعیین می‌کند هوا با چه سرعتی از اینجا می‌گذرد و در پی آن، تا چند روز جلوتر می‌توان آن را پیش‌بینی کرد.",
      "پرسش‌های زیر با هر روز عوض می‌شوند؛ قابی که آن‌ها را در بر گرفته نه. بر فراز {city} خورشید نیمروز در اوج به {maxElev}° و در اعتدال‌ها به {eqElev}° می‌رسد و روشنایی روز میان {minDay} و {maxDay} ساعت در نوسان است.",
    ],
  },
  ja: {
    uv: [
      "{city}は緯度{lat}に位置します。{solsticeMonth}の至の頃、南中高度は{maxElev}度に達し、分の頃は{eqElev}度です。UVインデックスの上限を決めるのは気温ではなく、この太陽高度です。",
      "ここでUVがどこまで上がりうるかは幾何学で決まります。緯度{lat}では太陽は最高で{maxElev}度、分の頃で{eqElev}度まで上がり、最も長い日の昼間は{maxDay}時間です。",
      "太陽が最も高くなるとき、{city}の上空{maxElev}度に達します。{solsticeMonth}の至の前後、昼間が{maxDay}時間続く時期で、この高度がここでのUVインデックスの上限です。",
    ],
    solar: [
      "{city}の屋根置きシステムは、真夏に{maxDay}時間、真冬に{minDay}時間の昼光で稼働し、南中高度は{maxElev}度に達します。",
      "この発電量の背後にある幾何学：緯度{lat}では太陽は{maxElev}度で南中し、昼の長さは年間を通じて{maxDay}時間から{minDay}時間の間で変化します。",
      "{city}のパネル出力は太陽高度に従います。{solsticeMonth}の至で最高{maxElev}度、分の頃で{eqElev}度、昼光は{minDay}時間から{maxDay}時間の幅です。",
    ],
    wind: [
      "{city}は緯度{lat}に位置し、ここで風車が実際に置かれている風系は{belt}です。一日の予報が何を示そうと、これがその背景になります。",
      "緯度{lat}の卓越循環は{belt}です。上のハブ高度の値は、任意の背景ではなくまさにこの背景の周りで変動します。",
      "{city}の上空を支配する風系は{belt}で、緯度がこの地をそこに置いています。季節の移動は境界を動かしますが、性格までは変えません。",
    ],
    belts: ["赤道無風帯", "貿易風帯", "中緯度偏西風帯", "極東風帯"],
    farming: [
      "日長は生育期のもう半分です。緯度{lat}の{city}では、{solsticeMonth}の至の頃に{maxDay}時間、年の反対側では{minDay}時間の昼光があります。",
      "{city}は緯度{lat}にあり、昼の長さは年間で{minDay}時間から{maxDay}時間まで動きます。土壌が何をしようと、作物が使える光の予算はこれです。",
      "{city}の昼光は真夏の{maxDay}時間から真冬の{minDay}時間まで振れ、この振れ幅が長日植物と短日植物のどれがここで花を咲かせられるかを決めます。",
    ],
    heat: [
      "{city}の暑熱期は{summerMonths}で、南中高度が{maxElev}度に達する時期にあたります。上に並ぶ湿熱指標を押し上げているのも、この同じ幾何学です。",
      "{lat}では暖候期が{summerMonths}にあたり、太陽は最高で{maxElev}度まで上がります。暑熱ストレスとは、そこに湿度が加わったとき、その日射が体に及ぼす作用のことです。",
      "{city}が熱を蓄えるのは{summerMonths}で、そのあいだ昼間は最長{maxDay}時間続きます。体が回復できるかどうかを決めるのは、そのあとの夜です。",
    ],
    fire: [
      "{city}で乾燥し火災が起きやすくなるのは{summerMonths}を中心とする時期です。太陽は{maxElev}度まで上がり、最長{maxDay}時間の日差しが可燃物を乾かしていきます。",
      "{lat}にある{city}で、一年で最も長い昼（{maxDay}時間）と最も高い太陽（{maxElev}度）がそろうのは{summerMonths}です。細かい可燃物が最も速く水分を失う時期がここにあたります。",
      "火災気象は、風の問題である前にまず可燃物の乾燥の問題です。{city}で乾燥が進むのは{summerMonths}で、太陽が{maxElev}度の高さまで上がる時期です。",
    ],
    rain: [
      "{city}が置かれている風系は{belt}であり、ここに雨がどう訪れるかを決めているのもこの風系です。上のレーダーはこれからの2時間を、この帯はその背後にあるパターンを示します。",
      "{lat}の卓越循環は{belt}です。レーダー上で一つのセルがどう振る舞おうと、ここのにわか雨や前線を組み立てているのはこの循環です。",
      "{city}上空の降水の型が属するのは{belt}です。季節の移動が動かすのはこの帯の境界であって、ここで雨がつくられる仕組みではありません。",
    ],
    mountain: [
      "{city}は{lat}にあり、夏の一日は早立ちに使える明るさを{maxDay}時間、冬の一日は{minDay}時間もたらします。どの0℃高度よりも先に効いてくる、計画上の制約です。",
      "{lat}では南中高度が{maxElev}度に達し、日の当たる斜面は気温から想像するよりずっと暖まります。昼の長さは年間で{minDay}時間から{maxDay}時間の幅です。",
      "冷やすのは高度で、目安は1,000メートルあたり約6.5℃です。ただし計画を決めるのは昼の長さで、{city}では真夏に{maxDay}時間、真冬に{minDay}時間になります。",
    ],
    soaring: [
      "サーマルは太陽が動かすエンジンです。{lat}にある{city}では、{solsticeMonth}の至の頃に南中高度が{maxElev}度に達し、昼間は{maxDay}時間続きます。ソアリングの一日が受け取れる加熱量の上限は、ここで決まります。",
      "{city}は{lat}に位置します。ここでサーマルの一日がどこまで届くかは、太陽がどこまで上がるか（最高で{maxElev}度、分の頃で{eqElev}度）と、その太陽が働ける{maxDay}時間の昼間、その二つに縛られます。",
      "{lat}では、ソアリングのシーズンは太陽に従います。昼間は真夏の{maxDay}時間に対して真冬は{minDay}時間、南中高度は最も高いときで{maxElev}度まで上がります。",
    ],
    confidence: [
      "{city}が属する風系は{belt}です。世界のある場所では予報が他の場所より先まで信頼できますが、その理由の一つが、その地がどの帯に入っているかです。",
      "{lat}の卓越循環は{belt}です。上に示したばらつきは、数日先のその風系をモデルがどう読んだかを表しています。",
      "予報がどれだけ先まで持つかは、そもそもその天気を生み出しているものによります。{city}の上空でそれにあたるのは{belt}です。",
    ],
    besttime: [
      "{city}は{lat}に位置し、昼の長さは最も長い日と最も短い日とで{swing}時間の幅があります。この地の一年がどれだけくっきりと季節に分かれるかを測る、最も素直な物差しです。",
      "{lat}にある{city}の上空で、南中高度は{solsticeMonth}の至の頃に{maxElev}度、分の頃には{eqElev}度に達します。以下の月ごとの数字は、この幅の中に収まっています。",
      "{city}の一年は、昼間{maxDay}時間と{minDay}時間のあいだを行き来します。振れ幅は{swing}時間で、この差が大きいほど、どの月を選ぶかが効いてきます。",
    ],
    flood: [
      "{city}が属する風系は{belt}です。ここで川が運ぶ水の量をまず決めるのはこの風系、つまりその川に水をもたらす降水の型であって、直近数日の天気が効いてくるのはそのあとです。",
      "{lat}の卓越循環は{belt}です。上に並ぶ流量の数値は、この循環に支えられた川を今週の時点で読み取ったものです。",
      "{city}の水位は、速い問いに返ってくる遅い答えです。{belt}、つまりその緯度が属する風系が、一年を通じて水がどう届くかを決めています。",
    ],
    longrange: [
      "{lat}では一年のうちに昼の長さが{swing}時間の幅で振れます。35日という期間で見れば、この季節的な移り変わり自体が、長期の信号が測っているものの一部です。",
      "{city}は{lat}にあります。ここでの35日予報は、真夏の昼が{maxDay}時間、真冬の昼が{minDay}時間という季節の歩みの上に乗っており、この歩みだけはモデルが正確に知っています。",
      "予報は先へ行くほど、天気というより季節の話になります。{city}の昼の長さは{minDay}時間から{maxDay}時間のあいだを動き、この曲線だけは誰も予測する必要がありません。",
    ],
    ski: [
      "{city}は{lat}に位置します。真冬の昼間は{minDay}時間、真夏は{maxDay}時間。リフトの運行時間も、長い一本の滑走も、この明るさの枠の中に収まります。",
      "{lat}の{city}では、分の頃の南中高度が{eqElev}度、最も短い日の昼間が{minDay}時間です。日向の斜面が緩んだあとも日陰の斜面が長く雪を保つのは、このためです。",
      "見出しになるのは雪ですが、制約になるのは日照です。{lat}では真冬の明るい時間が{minDay}時間、盛夏には{maxDay}時間になります。",
    ],
    beach: [
      "{city}は{lat}に位置し、{solsticeMonth}の至の頃、南中高度は{maxElev}度に達します。日焼けのリスクも、海水が季節とともに温まる度合いも、背後にあるのはこの角度です。",
      "{lat}のビーチの一日は、真夏で{maxDay}時間、真冬で{minDay}時間の昼光の上に成り立ち、太陽は最も高いときで{maxElev}度に達します。",
      "{city}の太陽は最高で{maxElev}度に達し、分の頃は{eqElev}度です。海水がどこまで温まるかも同じ角度に従い、そこから1、2か月遅れてついてきます。",
    ],
    surf: [
      "{city}は{lat}に位置し、この地が属する風系は{belt}です。この海岸に届くうねりを作っているのはこの風系であり、今日の現地の風が何をしていようと変わりません。",
      "{lat}の卓越循環は{belt}です。ここのグラウンドスウェルを生むのは、はるか沖合のこの風系で、届くのは数日後になります。",
      "{city}にうねりが入る窓を決めているのは{belt}です。緯度がこの地をその帯の中に置いています。現地の風が決めるのは、うねりが届くかどうかではなく、どれだけ整った形で届くかです。",
    ],
    air: [
      "大気質は排出量の問題であると同時に、換気の問題でもあります。緯度{lat}で{city}を洗い流す循環は{belt}です。都市が大気に出したものがどれだけ速く運び去られるかは、これが決めます。",
      "どの測定値の背後にも二つの固定要素があります。{city}上空の卓越循環は{belt}で、南中高度は{solsticeMonth}ごろに{maxElev}°まで上がります。前者は換気を、後者は日光が排ガスをどれだけ速くオゾンに変えるかを左右します。",
      "太陽は{solsticeMonth}に{city}の上空{maxElev}°、分点には{eqElev}°まで達し、この角度が光化学スモッグの原動力です。それを拡散させるのは、緯度{lat}にある{city}が置かれた循環、すなわち{belt}です。",
    ],
    outdoor: [
      "{city}での屋外の時間は、天気に区切られる前に日照に区切られます。緯度{lat}では最も長い日が{maxDay}時間、最も短い日が{minDay}時間で、予報が何を示そうと毎年繰り返される{swing}時間の差です。",
      "ここでのあらゆる計画が収まる枠は動きません。{city}は緯度{lat}にあり、使える光は一年で最も短い日の{minDay}時間から最も長い日の{maxDay}時間まで広がります。{solsticeMonth}ごろに窓は最も広くなり、そのときは時計ではなく予報が一日を決めます。",
      "緯度{lat}では、{city}の日照は一年の両端の間で{swing}時間振れます——一方が{minDay}時間、他方が{maxDay}時間です。屋外計画のうち誰も予測する必要のない部分がこれで、残りはその上に載る天気です。",
    ],
    tomorrow: [
      "明日が夜から午後にかけてどこまで上がるかは、気団よりも先に太陽高度が決めます。緯度{lat}では南中高度が{solsticeMonth}ごろに{maxElev}°、分点には{eqElev}°になります。この幅の上端にある晴天日は、下端の晴天日よりはるかに強く昇温します。",
      "一日先は予報が最も得意とする範囲です。残る説明は枠組みになります。{city}は緯度{lat}にあり、昼の長さは{minDay}〜{maxDay}時間、南中高度は最大{maxElev}°です。この三つが、一日でどれだけ熱を蓄えられるかを決めます。",
      "明日の上限は幾何学的なものです。{city}の上空で太陽は最高でも{maxElev}°までしか上がらず、明日が一年のどこに当たるかによって明るい時間は{minDay}〜{maxDay}時間になります。天気が決めるのはその範囲内のどこに落ち着くかであって、範囲そのものではありません。",
    ],
    weekend: [
      "隣り合う二日は一年のほぼ同じ位置にあります。ですから{city}で土曜と日曜を分けるのは通り過ぎる天気であって、季節ではありません。両日を包む枠組みは緯度{lat}、そして一年を通じて{minDay}〜{maxDay}時間の日照です。",
      "週末は、季節が実質的に一定とみなせる最短の期間です。緯度{lat}では{city}の日照が一年の両端の間で{swing}時間振れますが、たった二日ではこの曲線はほとんど動きません。二日の違いは、まるごと天気です。",
      "二日は同じ季節設定を共有します。{city}は緯度{lat}にあり、昼は最長{maxDay}時間、最短{minDay}時間です。{solsticeMonth}ごろの週末は、一年で最も広い光の窓を得ます。",
    ],
    faq: [
      "{city}の天気について尋ねられることの多くは、結局この地がどこにあるかに行き着きます。緯度{lat}では昼の長さが真冬の{minDay}時間から真夏の{maxDay}時間まで動き、以下の答えはどれも、この振れ幅という枠の中身を埋めていくものです。",
      "{city}は緯度{lat}に位置し、{belt}の内側にあります。以下の答えが描いているのはこの循環で、天気がどれだけ速く通り過ぎるかを決め、それがそのまま、どこまで先まで読めるかにつながります。",
      "以下の問いへの答えは日ごとに変わりますが、それを囲む枠組みは変わりません。{city}の上空で南中高度は最も高いときに{maxElev}度、春分・秋分の頃には{eqElev}度に達し、昼の長さは{minDay}時間から{maxDay}時間のあいだを動きます。",
    ],
  },
  zh: {
    uv: [
      "{city}位于纬度{lat}。{solsticeMonth}的至日，正午太阳升至地平线以上{maxElev}度，分日则为{eqElev}度——决定紫外线指数上限的是太阳高度角，而非气温。",
      "此地紫外线能有多强，由几何决定：在{lat}，太阳最高可达{maxElev}度，分日为{eqElev}度，最长的一天白昼{maxDay}小时。",
      "太阳最高时位于{city}上空{maxElev}度，约在{solsticeMonth}的至日前后，此时白昼长{maxDay}小时——这一高度角就是当地紫外线指数的上限。",
    ],
    solar: [
      "{city}的屋顶系统在盛夏可用{maxDay}小时日照、隆冬{minDay}小时，正午太阳高度可达{maxElev}度。",
      "这些发电量数字背后的几何：在{lat}，太阳在{maxElev}度处到达最高点，全年昼长在{maxDay}小时与{minDay}小时之间摆动。",
      "{city}的组件出力随太阳高度角变化——{solsticeMonth}至日最高{maxElev}度，分日{eqElev}度——昼长跨度为{minDay}至{maxDay}小时。",
    ],
    wind: [
      "{city}位于纬度{lat}，风机在这里真正身处的风系是{belt}——无论单日预报如何，这就是它运转的背景。",
      "在纬度{lat}，盛行环流是{belt}；上方轮毂高度的数值正是围绕这一背景波动，而非围绕任意背景。",
      "{city}上空起支配作用的风况是{belt}，纬度把它放在这里——季节位移移动的是边界，而不是性格。",
    ],
    belts: ["赤道无风带", "信风带", "中纬度西风带", "极地东风带"],
    farming: [
      "光周期是生长季的另一半：在纬度{lat}，{city}在{solsticeMonth}的至日有{maxDay}小时日照，在一年的另一端则为{minDay}小时。",
      "{city}位于纬度{lat}，全年昼长在{minDay}至{maxDay}小时之间——无论土壤如何，这就是作物可支配的光照预算。",
      "{city}的昼光在盛夏{maxDay}小时与隆冬{minDay}小时之间摆动，正是这一摆幅决定了哪些长日照与短日照作物能在此开花。",
    ],
    heat: [
      "{city}的高温季集中在{summerMonths}，此时正午太阳高度可达{maxElev}度——把上方那些湿热指数抬高的，正是同一套几何。",
      "在{lat}，一年中偏暖的半年落在{summerMonths}，太阳最高可达{maxElev}度；所谓热应激，就是这样的日照在加上湿度之后对人体产生的作用。",
      "{city}积攒热量的时段是{summerMonths}，其间每天最多有{maxDay}小时白昼可用——而身体能否恢复，取决于夜间。",
    ],
    fire: [
      "{city}一年中干燥易燃的半年以{summerMonths}为中心，此时太阳升至{maxElev}度，最长{maxDay}小时的白昼持续作用于可燃物。",
      "在{lat}，{city}的白昼最长（{maxDay}小时）、太阳高度最高（{maxElev}度）的时段都落在{summerMonths}——细小可燃物失水最快的窗口就在其中。",
      "火险天气首先是可燃物失水的问题，其次才是风的问题：{city}的干燥季为{summerMonths}，其间太阳高度可达{maxElev}度。",
    ],
    rain: [
      "{city}所处的风系是{belt}，此地的雨通常以何种方式到来，正由它决定——上方雷达给出的是未来两小时，这条风带给出的则是这两小时背后的模式。",
      "在{lat}，盛行环流是{belt}；无论雷达上的某个单体一时如何表现，此地的阵雨与锋面都由这一系统组织起来。",
      "支配{city}上空降水格局的是{belt}。季节位移改变的是这条风带的边界，而不是此地降水生成的方式。",
    ],
    mountain: [
      "{city}位于{lat}：夏日有{maxDay}小时光照可用于早出发，冬日则只有{minDay}小时——这个规划上的约束，排在任何零度层高度之前。",
      "在{lat}，正午太阳高度可达{maxElev}度，向阳坡面被晒热的程度远超气温所示；全年昼长在{minDay}至{maxDay}小时之间。",
      "降温靠海拔——每上升1,000米约6.5摄氏度——但决定行程安排的是昼长：{city}盛夏{maxDay}小时，隆冬{minDay}小时。",
    ],
    soaring: [
      "热气流是一台以太阳为动力的发动机：在{lat}的{city}上空，正午太阳于{solsticeMonth}的至日升至{maxElev}度，白昼长{maxDay}小时——滑翔的一天所能得到的加热量，上限就在这里。",
      "{city}位于{lat}。此地的热气流一天里能达到什么程度，受限于太阳升得有多高——最高{maxElev}度，分日为{eqElev}度——以及它可供利用的{maxDay}小时白昼。",
      "在{lat}，滑翔季随太阳而动：盛夏白昼{maxDay}小时，隆冬{minDay}小时，正午太阳最高升至{maxElev}度。",
    ],
    confidence: [
      "{city}所处的风系是{belt}；而一地落在哪一条风带里，正是预报在世界上有些地方能可靠地看得更远、在另一些地方却不能的原因之一。",
      "在{lat}，盛行环流是{belt}；上方显示的离散度，就是模式对数日之后的这一系统作出的判读。",
      "预报能管多远，取决于天气最初由什么生成。在{city}上空，那就是{belt}。",
    ],
    besttime: [
      "{city}位于{lat}，最长的一天与最短的一天之间，昼长相差{swing}小时——要衡量此地的一年被季节切分得有多分明，这是最朴素的一把尺子。",
      "在{lat}的{city}上空，正午太阳在{solsticeMonth}的至日达到{maxElev}度，分日为{eqElev}度；下面逐月的数字，就落在这一区间里。",
      "{city}的一年在{maxDay}小时白昼与{minDay}小时之间往复，摆幅{swing}小时；这个差距越大，选哪个月份就越要紧。",
    ],
    flood: [
      "{city}所处的风系是{belt}。河流在此挟带多少水量，首先由这一系统决定——也就是补给它的那套降水格局——其后才轮到最近几天的天气。",
      "在{lat}，盛行环流是{belt}；上方的流量数字，是一条由这一环流补给的河流在本周的读数。",
      "{city}的水位，是对一个快问题给出的慢答案：{belt}——它的纬度所在的那条风带——决定了一年之中水以何种方式到来。",
    ],
    longrange: [
      "在{lat}，一年之内昼长的摆幅是{swing}小时；放在35天的窗口里看，这段季节性推移本身就是任何长期信号所测量的一部分。",
      "{city}位于{lat}。当地的35天展望叠在季节的进程之上——盛夏{maxDay}小时白昼，隆冬{minDay}小时——而这段进程恰恰是模型确切知道的部分。",
      "预报看得越远，其中属于季节的成分就越多、属于天气的成分就越少：{city}的白昼在{minDay}至{maxDay}小时之间往复，而这条曲线正是无人需要预测的那部分。",
    ],
    ski: [
      "{city}位于{lat}：隆冬时白昼{minDay}小时，盛夏则有{maxDay}小时——缆车的运行时段，以及任何一趟长距离滑降，都被框在这段光照之内。",
      "在{lat}，分日正午的太阳在{city}上空升至{eqElev}度，最短的一天白昼{minDay}小时；背阴坡的雪能在向阳坡变软之后仍留存很久，原因正在于此。",
      "上头条的是雪，真正的约束却是白昼：在{lat}，隆冬有{minDay}小时光照，盛夏则有{maxDay}小时。",
    ],
    beach: [
      "{city}位于{lat}，{solsticeMonth}的至日，正午太阳升至{maxElev}度——晒伤风险与海水随季节回暖的程度，背后都是这个角度。",
      "在{lat}，海滩上的一天建立在盛夏{maxDay}小时、隆冬{minDay}小时的白昼之上，太阳最高可达{maxElev}度。",
      "{city}上空的太阳最高{maxElev}度，分日为{eqElev}度；海水能暖到什么程度也随同一角度而来，只是要晚一两个月。",
    ],
    surf: [
      "{city}位于{lat}，它真正身处的风系是{belt}——为这段海岸制造涌浪的正是这一风系，无论今天当地的风在做什么。",
      "在{lat}，盛行环流是{belt}；此处的长周期涌浪由这一系统在远海生成，数日之后才抵达。",
      "决定{city}涌浪窗口的是{belt}，纬度把这里放进了这条风带——当地的风决定浪来得干不干净，而不是来不来。",
    ],
    air: [
      "空气质量既是排放问题，也同样是通风问题。在纬度 {lat}，冲刷{city}的环流是{belt}——一座城市排入空气中的东西多快被带走，由它决定。",
      "每一个读数背后都有两个固定量：{city}上空的盛行环流是{belt}，正午太阳在{solsticeMonth}前后升到 {maxElev}°。前者决定通风，后者决定阳光把尾气变成臭氧的速度。",
      "太阳在{solsticeMonth}升到{city}上空 {maxElev}°，二分点时为 {eqElev}°，这个角度正是光化学烟雾的引擎。把它吹散的，是{city}在纬度 {lat} 所处的环流，也就是{belt}。",
    ],
    outdoor: [
      "在{city}，户外时间先被日照长度限定，然后才轮到天气。在纬度 {lat}，最长的一天有 {maxDay} 小时，最短的只有 {minDay} 小时——无论预报怎么说，每年都会重复的 {swing} 小时之差。",
      "这里每一个计划所处的框架是固定的：{city}位于纬度 {lat}，可用的光从一年最短一天的 {minDay} 小时延伸到最长一天的 {maxDay} 小时。{solsticeMonth}前后窗口最宽，那时决定一天的是预报而不是钟表。",
      "在纬度 {lat}，{city}的日照在一年的两端之间摆动 {swing} 小时——一端 {minDay} 小时，另一端 {maxDay} 小时。这是户外计划中谁都不必预测的部分，其余的都是叠加在它之上的天气。",
    ],
    tomorrow: [
      "明天从夜里到午后能爬多高，先由太阳高度决定，其次才是气团。在纬度 {lat}，正午太阳在{solsticeMonth}前后达到 {maxElev}°，二分点时为 {eqElev}°。位于这个区间上端的晴天，升温远比下端的晴天猛烈。",
      "提前一天是预报最拿手的时段，剩下要解释的就是框架：{city}位于纬度 {lat}，白昼在 {minDay} 到 {maxDay} 小时之间，正午太阳最高停在 {maxElev}°。这三个量决定了这里一天最多能积攒多少热量。",
      "明天的上限是几何的。{city}上空的太阳最高只到 {maxElev}°，白昼视明天落在一年的哪个位置而在 {minDay} 到 {maxDay} 小时之间。天气决定这一天落在这些界限中的哪个位置，而不是界限本身。",
    ],
    weekend: [
      "相邻两天几乎处在一年中的同一位置，因此在{city}把周六和周日分开的是过境的天气，而不是季节。两天共同的框架是纬度 {lat}，以及全年在 {minDay} 到 {maxDay} 小时之间的日照。",
      "周末是季节几乎可以视为不变的最短跨度。在纬度 {lat}，{city}的日照在一年的两端之间摆动 {swing} 小时，但在一对相邻的日子上，这条曲线几乎纹丝不动——两天之差完全来自天气。",
      "两天共享同一套季节设定。{city}位于纬度 {lat}，白昼最长 {maxDay} 小时、最短 {minDay} 小时；{solsticeMonth}前后的周末，会拿到一年中最宽的光照窗口。",
    ],
    faq: [
      "关于{city}天气的问题，多数最终都回到它所处的位置上。在纬度 {lat}，白昼在隆冬的 {minDay} 小时与盛夏的 {maxDay} 小时之间摆动，下面的每一个答案都是在这段摆幅之内展开的。",
      "{city}位于纬度 {lat}，落在{belt}里。下面的答案所描述的正是这套环流：它决定天气过境的快慢，也因此决定其中任何一段能提前多久被预见。",
      "下面的问题随每一天而变，它们背后的框架却不变：{city}上空的正午太阳最高升至 {maxElev}°，二分点时为 {eqElev}°，白昼则在 {minDay} 与 {maxDay} 小时之间往复。",
    ],
  },
  ko: {
    uv: [
      "{city}은(는) 위도 {lat}에 있습니다. {solsticeMonth} 지점 무렵 정오의 태양은 지평선 위 {maxElev}도까지 오르고, 분점에는 {eqElev}도에 섭니다. 자외선 지수의 상한을 정하는 것은 기온이 아니라 이 태양 고도입니다.",
      "이곳의 자외선이 어디까지 오를 수 있는지는 기하학에서 나옵니다. 위도 {lat}에서 태양은 최고 {maxElev}도, 분점에는 {eqElev}도까지 오르며, 가장 긴 날의 낮은 {maxDay}시간입니다.",
      "태양이 가장 높을 때 {city} 상공 {maxElev}도에 이릅니다. {solsticeMonth} 지점 무렵, 낮이 {maxDay}시간 이어지는 시기이며, 이 고도가 이곳 자외선 지수의 천장입니다.",
    ],
    solar: [
      "{city}의 지붕 설비는 한여름 {maxDay}시간, 한겨울 {minDay}시간의 낮 빛으로 가동되며, 정오의 태양은 {maxElev}도까지 오릅니다.",
      "이 발전량 수치 뒤의 기하학: 위도 {lat}에서 태양은 {maxElev}도에서 남중하고, 낮 길이는 한 해 동안 {maxDay}시간에서 {minDay}시간 사이를 오갑니다.",
      "{city}의 패널 출력은 태양 고도를 따릅니다({solsticeMonth} 지점에 최고 {maxElev}도, 분점에 {eqElev}도). 낮 길이는 {minDay}시간에서 {maxDay}시간까지입니다.",
    ],
    wind: [
      "{city}은(는) 위도 {lat}에 있고, 이곳의 풍력 터빈이 실제로 놓인 바람 체계는 {belt}입니다. 하루치 예보가 무엇을 보여주든 이것이 배경입니다.",
      "위도 {lat}의 우세 순환은 {belt}입니다. 위의 허브 높이 값들은 임의의 배경이 아니라 바로 이 배경을 중심으로 변동합니다.",
      "{city} 상공을 지배하는 바람 체계는 {belt}이며, 위도가 이곳을 그 안에 놓습니다. 계절 이동은 경계를 옮길 뿐 성격을 바꾸지는 않습니다.",
    ],
    belts: ["적도 무풍대", "무역풍대", "중위도 편서풍대", "극동풍대"],
    farming: [
      "일장은 생육기의 나머지 절반입니다. 위도 {lat}의 {city}은(는) {solsticeMonth} 지점에 {maxDay}시간, 한 해의 반대편에서는 {minDay}시간의 낮 빛을 받습니다.",
      "{city}은(는) 위도 {lat}에 있으며 낮 길이는 한 해 동안 {minDay}시간에서 {maxDay}시간까지 움직입니다. 토양이 어떻든 작물이 쓸 수 있는 빛의 예산은 이것입니다.",
      "{city}의 낮 빛은 한여름 {maxDay}시간과 한겨울 {minDay}시간 사이를 오가며, 바로 이 진폭이 어떤 장일 작물과 단일 작물이 이곳에서 꽃을 피울 수 있는지를 정합니다.",
    ],
    heat: [
      "{city}의 무더위 기간은 {summerMonths}이며, 이때 정오의 태양은 {maxElev}도 높이에 섭니다. 위의 습열 지수들을 밀어 올리는 것도 바로 이 기하학입니다.",
      "{lat}에서 한 해의 따뜻한 절반은 {summerMonths}에 놓이고, 태양은 최고 {maxElev}도까지 오릅니다. 온열 스트레스란 거기에 습도가 더해졌을 때 그 햇빛이 몸에 미치는 작용입니다.",
      "{city}에서 열이 쌓이는 시기는 {summerMonths}이고, 그사이 낮은 길게는 {maxDay}시간까지 이어집니다. 몸이 회복할 기회를 얻는지 아닌지를 정하는 것은 밤입니다.",
    ],
    fire: [
      "{city}에서 건조해 불이 나기 쉬운 시기는 {summerMonths}을 중심으로 합니다. 태양은 {maxElev}도까지 오르고, 길게는 {maxDay}시간에 이르는 낮이 가연물에 작용합니다.",
      "{lat}에 놓인 {city}에서 가장 긴 낮({maxDay}시간)과 가장 높은 태양 고도({maxElev}도)가 겹치는 때가 {summerMonths}입니다. 가는 가연물이 수분을 가장 빨리 잃는 구간이 바로 여기입니다.",
      "산불 기상은 바람의 문제이기 이전에 가연물이 마르는 문제입니다. {city}의 건조한 시기는 {summerMonths}이고, 이때 태양은 {maxElev}도 높이까지 올라섭니다.",
    ],
    rain: [
      "{city}이(가) 놓인 바람 체계는 {belt}이고, 이곳에 비가 대개 어떤 식으로 오는지를 정하는 것이 바로 이 체계입니다. 위의 레이더는 앞으로 두 시간을, 이 체계는 그 두 시간 뒤에 놓인 패턴을 보여줍니다.",
      "{lat}의 우세 순환은 {belt}입니다. 레이더 위의 개별 셀이 어떻게 움직이든, 이곳의 소나기와 전선을 짜 맞추는 것은 이 체계입니다.",
      "{city} 상공의 강수 체제가 속한 곳은 {belt}입니다. 계절 이동이 옮기는 것은 그 경계일 뿐, 이곳에서 비가 만들어지는 방식은 아닙니다.",
    ],
    mountain: [
      "{city}은(는) {lat}에 있고, 여름날은 이른 출발에 쓸 빛을 {maxDay}시간, 겨울날은 {minDay}시간 내어줍니다. 어떤 결빙 고도보다도 앞서는 계획상의 제약이 바로 이것입니다.",
      "{lat}에서 정오의 태양은 {maxElev}도까지 오르며, 햇빛을 마주한 사면은 기온에서 짐작하는 것보다 훨씬 더 데워집니다. 낮 길이는 한 해 동안 {minDay}시간에서 {maxDay}시간 사이를 오갑니다.",
      "식히는 것은 고도의 몫입니다(1,000미터당 대략 6.5℃). 그러나 계획을 정하는 것은 낮 길이의 몫입니다. {city}의 낮은 한여름에 {maxDay}시간, 한겨울에 {minDay}시간입니다.",
    ],
    soaring: [
      "상승 기류는 태양이 돌리는 엔진입니다. {lat}에 있는 {city} 상공에서 정오의 태양은 {solsticeMonth} 지점에 {maxElev}도까지 오르고, 낮은 {maxDay}시간 이어집니다. 하루의 활공이 받을 수 있는 가열량의 천장이 여기서 정해집니다.",
      "{city}은(는) {lat}에 있습니다. 이곳의 상승 기류가 하루 동안 어디까지 닿을 수 있는지는 태양이 얼마나 높이 오르는지(최고 {maxElev}도, 분점에는 {eqElev}도)와 그 태양이 일할 수 있는 {maxDay}시간의 낮에 의해 한정됩니다.",
      "{lat}에서 활공 시즌은 태양을 따릅니다. 낮은 한여름 {maxDay}시간에서 한겨울 {minDay}시간까지이고, 정오의 태양은 가장 높을 때 {maxElev}도까지 오릅니다.",
    ],
    confidence: [
      "{city}이(가) 놓인 바람 체계는 {belt}입니다. 한 지역이 어느 바람대에 속하는지는, 세계의 어떤 곳에서는 예보가 더 먼 앞날까지 믿을 만하고 다른 곳에서는 그렇지 않은 이유 가운데 하나입니다.",
      "{lat}의 우세 순환은 {belt}입니다. 위에 표시된 산포는 며칠 뒤의 그 체계를 모델들이 어떻게 읽어 냈는지를 보여줍니다.",
      "예보가 얼마나 먼 앞날까지 버티는지는 애초에 그 날씨를 무엇이 만들어 내는지에 달려 있습니다. {city} 상공에서 그것은 {belt}입니다.",
    ],
    besttime: [
      "{city}은(는) {lat}에 있고, 낮 길이는 가장 긴 날과 가장 짧은 날 사이에서 {swing}시간만큼 움직입니다. 이곳의 한 해가 계절로 얼마나 뚜렷하게 나뉘는지를 재는 가장 소박한 잣대입니다.",
      "{lat}에 있는 {city} 상공에서 정오의 태양은 {solsticeMonth} 지점에 {maxElev}도, 분점에는 {eqElev}도에 이릅니다. 아래의 달별 수치는 이 폭 안에 놓여 있습니다.",
      "{city}의 한 해는 낮 {maxDay}시간과 {minDay}시간 사이를 오갑니다. 진폭은 {swing}시간이고, 그 간격이 넓을수록 어느 달을 고르느냐가 더 중요해집니다.",
    ],
    flood: [
      "{city}이(가) 놓인 바람 체계는 {belt}입니다. 여기서 강이 실어 나르는 물의 양을 먼저 정하는 것은 이 체계, 곧 그 강에 물을 대는 강수 체제이며, 최근 며칠의 날씨가 작용하는 것은 그다음입니다.",
      "{lat}의 우세 순환은 {belt}입니다. 위의 유량 수치는 이 순환이 물을 대는 강을 이번 주 시점에서 읽어 낸 값입니다.",
      "{city}의 수위는 빠른 물음에 돌아오는 느린 답입니다. {belt}, 곧 그 위도가 속한 바람 체계가 한 해에 걸쳐 물이 어떤 식으로 도착하는지를 정합니다.",
    ],
    longrange: [
      "{lat}에서는 한 해 동안 낮의 길이가 {swing}시간만큼 오르내리며, 35일이라는 구간을 놓고 보면 이 계절적 흐름 자체가 장기 신호가 재고 있는 것의 일부입니다.",
      "{city}은(는) {lat}에 있습니다. 이곳의 35일 전망은 한여름 낮 {maxDay}시간, 한겨울 {minDay}시간이라는 계절의 진행 위에 얹혀 있으며, 이 진행만큼은 모델이 정확히 알고 있습니다.",
      "예보가 멀리 나아갈수록 그 안에서 날씨보다 계절이 차지하는 몫이 커집니다. {city}의 낮 길이는 {minDay}시간에서 {maxDay}시간 사이를 오가고, 이 곡선이야말로 아무도 예측할 필요가 없는 부분입니다.",
    ],
    ski: [
      "{city}은(는) {lat}에 있습니다. 한겨울의 낮은 {minDay}시간, 한여름의 낮은 {maxDay}시간이며, 리프트 운행 시간도, 긴 활강 한 번도 모두 이 빛의 테두리 안에 들어갑니다.",
      "{lat}의 {city} 상공에서 분점 무렵 정오의 태양은 {eqElev}도에 이르고, 가장 짧은 날의 낮은 {minDay}시간입니다. 양지 사면의 눈이 물러진 뒤에도 응달 사면이 눈을 오래 붙들고 있는 이유가 여기에 있습니다.",
      "제목이 되는 것은 눈이지만, 제약이 되는 것은 낮의 길이입니다. {lat}에서 빛은 한겨울에 {minDay}시간, 한여름 절정에 {maxDay}시간입니다.",
    ],
    beach: [
      "{city}은(는) {lat}에 있고, {solsticeMonth} 지점 무렵 정오의 태양은 {maxElev}도까지 오릅니다. 일광 화상 위험도, 바닷물이 계절에 따라 데워지는 정도도 그 각도에서 비롯됩니다.",
      "{lat}에서 해변의 하루는 한여름 {maxDay}시간, 한겨울 {minDay}시간의 낮 빛 위에 놓이며, 태양은 최고 {maxElev}도까지 올라갑니다.",
      "{city} 상공의 태양은 최고 {maxElev}도에 이르고, 분점에는 {eqElev}도에 섭니다. 바닷물이 얼마나 따뜻해지는지도 같은 각도를 따르되, 한두 달 뒤처져 따라옵니다.",
    ],
    surf: [
      "{city}은(는) {lat}에 있으며, 이곳이 속한 바람 체계는 {belt}입니다. 이 해안에 닿는 너울을 만드는 것이 바로 그 체계이며, 오늘 현지 바람이 어떻든 달라지지 않습니다.",
      "{lat}의 우세 순환은 {belt}입니다. 이곳의 장주기 너울을 만드는 것은 먼바다의 그 체계이고, 너울이 닿는 것은 며칠 뒤입니다.",
      "{city}에 너울이 닿는 창은 {belt}가 정합니다. 위도가 이곳을 들여놓은 바로 그 체계입니다. 현지 바람이 정하는 것은 파도가 오느냐가 아니라 얼마나 깨끗하게 오느냐입니다.",
    ],
    air: [
      "대기질은 배출량의 문제인 만큼 환기의 문제이기도 합니다. 위도 {lat}에서 {city}을(를) 씻어내는 순환은 {belt}입니다. 도시가 공기 중에 내보낸 것이 얼마나 빨리 실려 나가는지는 이것이 정합니다.",
      "모든 측정값 뒤에는 두 가지 고정된 요소가 있습니다. {city} 상공의 우세 순환은 {belt}이고, 정오의 태양은 {solsticeMonth}경 {maxElev}°까지 올라갑니다. 앞의 것은 환기를, 뒤의 것은 햇빛이 배기가스를 얼마나 빨리 오존으로 바꾸는지를 좌우합니다.",
      "태양은 {solsticeMonth}에 {city} 상공 {maxElev}°, 분점에는 {eqElev}°까지 이르며, 이 각도가 광화학 스모그의 원동력입니다. 그것을 흩어놓는 것은 위도 {lat}의 {city}이(가) 놓인 체계, 곧 {belt}입니다.",
    ],
    outdoor: [
      "{city}에서 야외에서 보내는 시간은 날씨에 앞서 낮의 길이에 묶입니다. 위도 {lat}에서 가장 긴 날은 {maxDay}시간, 가장 짧은 날은 {minDay}시간이며, 예보가 무엇을 말하든 해마다 되풀이되는 {swing}시간의 차이입니다.",
      "여기서 모든 계획이 들어앉는 틀은 고정되어 있습니다. {city}은(는) 위도 {lat}에 있어 쓸 수 있는 빛은 한 해 가장 짧은 날의 {minDay}시간부터 가장 긴 날의 {maxDay}시간까지 이릅니다. {solsticeMonth}경 창은 가장 넓어지고, 그때는 시계가 아니라 예보가 하루를 결정합니다.",
      "위도 {lat}에서 {city}의 낮 길이는 한 해의 두 끝 사이에서 {swing}시간을 오갑니다. 한쪽은 {minDay}시간, 다른 쪽은 {maxDay}시간입니다. 야외 계획에서 아무도 예측할 필요가 없는 부분이 이것이고, 나머지는 그 위에 얹히는 날씨입니다.",
    ],
    tomorrow: [
      "내일이 밤과 오후 사이에 어디까지 오르는지는 기단보다 먼저 태양 고도가 정합니다. 위도 {lat}에서 정오의 태양은 {solsticeMonth}경 {maxElev}°, 분점에는 {eqElev}°까지 올라갑니다. 이 범위의 위쪽에 놓인 맑은 날은 아래쪽의 맑은 날보다 훨씬 강하게 데워집니다.",
      "하루 앞은 예보가 가장 잘 다루는 시간대입니다. 그래서 남는 설명은 틀입니다. {city}은(는) 위도 {lat}에 있고, 낮은 {minDay}~{maxDay}시간이며, 정오의 태양은 최대 {maxElev}°에서 멈춥니다. 이 셋이 하루가 여기서 얼마나 열을 모을 수 있는지를 정합니다.",
      "내일의 천장은 기하학적입니다. {city} 상공에서 태양은 최대 {maxElev}°까지만 오르고, 내일이 한 해의 어디에 놓이느냐에 따라 밝은 시간은 {minDay}~{maxDay}시간입니다. 날씨가 정하는 것은 그 한계 안에서 하루가 어디에 떨어지는지이지, 한계 자체가 아닙니다.",
    ],
    weekend: [
      "나란한 두 날은 한 해에서 사실상 같은 지점에 있습니다. 그래서 {city}에서 토요일과 일요일을 가르는 것은 지나가는 날씨이지 계절이 아닙니다. 두 날을 감싸는 틀은 위도 {lat}, 그리고 한 해에 걸쳐 {minDay}~{maxDay}시간에 이르는 낮의 길이입니다.",
      "주말은 계절이 사실상 일정하다고 볼 수 있는 가장 짧은 구간입니다. 위도 {lat}에서 {city}의 낮 길이는 한 해의 두 끝 사이에서 {swing}시간을 오가지만, 단 이틀 사이에 그 곡선은 거의 움직이지 않습니다. 두 날의 차이는 전부 날씨입니다.",
      "두 날은 같은 계절 설정을 공유합니다. {city}은(는) 위도 {lat}에 있어 낮이 가장 길 때 {maxDay}시간, 가장 짧을 때 {minDay}시간입니다. {solsticeMonth}경의 주말은 한 해에서 가장 넓은 빛의 창을 얻습니다.",
    ],
    faq: [
      "{city}의 날씨를 두고 사람들이 묻는 것은 대개 이곳이 어디에 놓여 있는지로 돌아옵니다. 위도 {lat}에서 낮 길이는 한겨울 {minDay}시간에서 한여름 {maxDay}시간까지 이르며, 아래의 답들이 저마다 채워 넣는 테두리가 바로 이 진폭입니다.",
      "{city}은(는) 위도 {lat}에 있고, 이곳이 속한 바람 체계는 {belt}입니다. 아래의 답들이 실제로 서술하는 것은 이 순환입니다. 날씨가 얼마나 빠르게 지나가는지, 그리고 그것을 얼마나 먼 앞날까지 내다볼 수 있는지를 정하는 것이 이 순환이기 때문입니다.",
      "아래 물음들에 대한 답은 날마다 달라지지만, 그 답을 감싸는 틀은 그대로입니다. {city} 상공에서 정오의 태양은 가장 높을 때 {maxElev}도, 분점에는 {eqElev}도에 이르고, 낮 길이는 {minDay}시간에서 {maxDay}시간 사이를 오갑니다.",
    ],
  },
  vi: {
    uv: [
      "{city} nằm ở vĩ độ {lat}. Vào ngày chí tháng {solsticeMonth}, mặt trời giữa trưa lên tới {maxElev}° trên đường chân trời, còn vào ngày phân là {eqElev}° — trần của chỉ số UV do góc mặt trời quyết định, không phải nhiệt độ không khí.",
      "UV ở đây có thể lên tới đâu là do hình học: ở vĩ độ {lat}, mặt trời đạt {maxElev}° lúc cao nhất và {eqElev}° vào các ngày phân, còn ngày dài nhất kéo dài {maxDay} giờ.",
      "Lúc cao nhất, mặt trời ở {maxElev}° trên {city}, quanh ngày chí tháng {solsticeMonth}, khi ban ngày kéo dài {maxDay} giờ — góc đó chính là trần của chỉ số UV ở đây.",
    ],
    solar: [
      "Một hệ thống trên mái ở {city} làm việc với {maxDay} giờ ban ngày giữa mùa hè và {minDay} giờ giữa mùa đông, dưới mặt trời giữa trưa lên tới {maxElev}°.",
      "Hình học đằng sau những con số sản lượng này: ở vĩ độ {lat}, mặt trời lên cao nhất {maxElev}° và độ dài ngày dao động trong năm giữa {maxDay} và {minDay} giờ.",
      "Sản lượng tấm pin ở {city} bám theo góc mặt trời — tới {maxElev}° vào ngày chí tháng {solsticeMonth} và {eqElev}° vào ngày phân — trong khoảng ban ngày từ {minDay} đến {maxDay} giờ.",
    ],
    wind: [
      "{city} nằm ở vĩ độ {lat}, và hệ gió mà một tua-bin ở đây thực sự làm việc trong đó là {belt} — cái nền mà nó quay trên đó, dù dự báo của một ngày có cho thấy gì.",
      "Ở vĩ độ {lat}, hoàn lưu thịnh hành là {belt}; các giá trị ở độ cao trục phía trên dao động quanh chính cái nền ấy chứ không phải một cái nền bất kỳ.",
      "Trên {city}, chế độ gió chi phối là {belt}, nơi vĩ độ đặt thành phố vào — các dịch chuyển theo mùa làm xê dịch ranh giới chứ không đổi bản chất.",
    ],
    belts: ["đai lặng gió xích đạo", "đai gió mậu dịch", "đai gió tây ôn đới", "đai gió đông cực"],
    farming: [
      "Quang chu kỳ là nửa còn lại của một vụ mùa: ở vĩ độ {lat}, {city} có {maxDay} giờ ban ngày vào ngày chí tháng {solsticeMonth} và {minDay} giờ ở đầu kia của năm.",
      "{city} nằm ở vĩ độ {lat}, nơi độ dài ngày chạy từ {minDay} đến {maxDay} giờ trong năm — đó là ngân sách ánh sáng mà cây trồng phải xoay xở, dù đất có ra sao.",
      "Ánh sáng ban ngày ở {city} dao động giữa {maxDay} giờ giữa mùa hè và {minDay} giờ giữa mùa đông, và chính biên độ ấy quyết định cây ngày dài hay ngày ngắn nào mới ra hoa được ở đây.",
    ],
    heat: [
      "Mùa nóng ở {city} kéo dài từ {summerMonths}, khi mặt trời giữa trưa đứng ở độ cao {maxElev}° — cũng chính hình học đó làm nặng thêm các chỉ số nóng ẩm phía trên.",
      "Ở vĩ độ {lat}, nửa ấm của năm nằm trong khoảng {summerMonths} và mặt trời lên cao nhất {maxElev}°; căng thẳng nhiệt chính là điều mặt trời ấy làm với cơ thể một khi có thêm độ ẩm.",
      "{city} tích nhiệt từ {summerMonths}, với tối đa {maxDay} giờ ban ngày để làm việc đó — và chính ban đêm mới quyết định cơ thể có kịp hồi phục hay không.",
    ],
    fire: [
      "Nửa năm khô và dễ cháy ở {city} tập trung vào khoảng {summerMonths}, khi mặt trời đạt {maxElev}° và tối đa {maxDay} giờ ban ngày tác động lên vật liệu cháy.",
      "Ở vĩ độ {lat}, {city} có những ngày dài nhất ({maxDay} giờ) và mặt trời cao nhất ({maxElev}°) trong khoảng {summerMonths} — cửa sổ thời gian mà vật liệu cháy mịn mất ẩm nhanh nhất.",
      "Thời tiết cháy rừng trước hết là chuyện vật liệu cháy bị hong khô, rồi mới là chuyện gió: ở {city}, mùa khô kéo dài từ {summerMonths}, với mặt trời lên cao tới {maxElev}°.",
    ],
    rain: [
      "Điều quyết định mưa ở {city} thường đến theo cách nào chính là {belt} — radar phía trên cho thấy hai giờ tới, còn đai gió ấy cho thấy khuôn mẫu đứng sau chúng.",
      "Ở vĩ độ {lat}, hoàn lưu thịnh hành là {belt}; mưa rào và các front ở đây do hệ thống ấy tổ chức, bất kể một ô mây đơn lẻ trên radar đang làm gì.",
      "Chế độ mưa trên {city} thuộc về {belt}. Các dịch chuyển theo mùa làm xê dịch ranh giới của đai đó, chứ không đổi cách mưa được sinh ra ở đây.",
    ],
    mountain: [
      "{city} nằm ở vĩ độ {lat}, nơi một ngày mùa hè cho {maxDay} giờ ánh sáng để khởi hành sớm, còn một ngày mùa đông cho {minDay} giờ — ràng buộc về kế hoạch nằm bên trên mọi mực đóng băng.",
      "Ở vĩ độ {lat}, mặt trời giữa trưa đạt {maxElev}°, làm một sườn dốc hướng nắng ấm lên nhiều hơn hẳn so với những gì nhiệt độ không khí gợi ra; trong năm, ban ngày kéo dài từ {minDay} đến {maxDay} giờ.",
      "Độ cao lo phần hạ nhiệt — khoảng 6,5 °C mỗi 1.000 m — còn độ dài ngày lo phần lập kế hoạch: {maxDay} giờ giữa mùa hè trên {city} và {minDay} giờ giữa mùa đông.",
    ],
    soaring: [
      "Một dòng thăng là cỗ máy chạy bằng mặt trời: ở vĩ độ {lat}, mặt trời giữa trưa trên {city} lên tới {maxElev}° vào ngày chí {solsticeMonth}, và ngày kéo dài {maxDay} giờ — đó là trần của lượng đốt nóng mà một ngày bay lượn có thể nhận được.",
      "{city} nằm ở vĩ độ {lat}. Giới hạn của một ngày có dòng thăng ở đây nằm ở độ cao của mặt trời — cao nhất {maxElev}°, còn vào ngày phân là {eqElev}° — và ở {maxDay} giờ ban ngày mà nó có để làm việc.",
      "Ở vĩ độ {lat}, mùa bay lượn đi theo mặt trời: {maxDay} giờ ban ngày giữa mùa hè so với {minDay} giờ giữa mùa đông; còn mặt trời giữa trưa, lúc cao nhất, lên tới {maxElev}°.",
    ],
    confidence: [
      "Đai hoàn lưu mà {city} nằm trong đó là {belt}, và việc một nơi thuộc đai nào là một trong những lý do khiến dự báo ở một số nơi trên thế giới giữ được độ tin cậy xa hơn ở những nơi khác.",
      "Ở vĩ độ {lat}, hoàn lưu thịnh hành là {belt}; độ phân tán hiển thị phía trên là những gì các mô hình rút ra được từ hệ ấy sau vài ngày.",
      "Dự báo giữ được đến bao xa phụ thuộc vào cái sinh ra thời tiết ngay từ đầu. Trên {city}, cái đó là {belt}.",
    ],
    besttime: [
      "{city} nằm ở vĩ độ {lat}, nơi độ dài ngày chênh nhau {swing} giờ giữa ngày dài nhất và ngày ngắn nhất — thước đo giản dị nhất cho việc năm ở đây phân thành các mùa rạch ròi đến mức nào.",
      "Ở vĩ độ {lat}, mặt trời giữa trưa trên {city} lên tới {maxElev}° vào ngày chí {solsticeMonth} và {eqElev}° vào ngày phân; khoảng ấy chính là cái khung cho các con số theo từng tháng bên dưới.",
      "Một năm ở {city} chạy từ {maxDay} giờ ban ngày xuống {minDay} giờ — biên độ {swing} giờ, và khoảng cách ấy càng rộng thì việc chọn tháng nào càng quan trọng.",
    ],
    flood: [
      "Ở {city}, hệ thống chi phối chính là {belt}. Lượng nước mà một dòng sông ở đây mang theo trước hết do hệ thống ấy định đoạt — tức chế độ mưa nuôi nó — rồi mới đến thời tiết của vài ngày vừa qua.",
      "Ở vĩ độ {lat}, hoàn lưu thịnh hành là {belt}; các con số lưu lượng phía trên là những gì tuần này đọc được từ một dòng sông do khuôn mẫu ấy nuôi.",
      "Mực nước ở {city} là câu trả lời chậm cho một câu hỏi nhanh: {belt}, cái đai ứng với vĩ độ nơi này, mới là thứ quyết định nước đến như thế nào trong suốt một năm.",
    ],
    longrange: [
      "Ở vĩ độ {lat}, độ dài ngày trong năm dao động tới {swing} giờ, và trong một cửa sổ 35 ngày, chính sự dịch chuyển theo mùa ấy là một phần của những gì mọi tín hiệu dài hạn đang đo.",
      "{city} nằm ở vĩ độ {lat}. Một dự báo 35 ngày ở đó nằm chồng lên một tiến trình theo mùa — {maxDay} giờ ban ngày giữa mùa hè, {minDay} giờ giữa mùa đông — mà các mô hình biết chính xác.",
      "Dự báo càng đi xa thì phần mùa trong đó càng lấn phần thời tiết: độ dài ngày ở {city} chạy từ {minDay} đến {maxDay} giờ, và đường cong ấy chính là phần không ai phải dự báo.",
    ],
    ski: [
      "{city} nằm ở vĩ độ {lat}: giữa mùa đông, ngày ở đó cho {minDay} giờ ánh sáng, so với {maxDay} giờ giữa mùa hè — đó là cái khung bao quanh giờ chạy cáp treo và mọi pha đổ dốc dài.",
      "Ở vĩ độ {lat}, mặt trời giữa trưa trên {city} lên tới {eqElev}° vào ngày phân, còn ngày ngắn nhất kéo dài {minDay} giờ — vì thế những sườn khuất nắng giữ tuyết rất lâu sau khi các sườn hướng nắng đã nhão đi.",
      "Tuyết là tiêu đề, còn ánh sáng ban ngày là giới hạn: {minDay} giờ ánh sáng giữa mùa đông ở vĩ độ {lat}, và {maxDay} giờ vào cao điểm mùa hè.",
    ],
    beach: [
      "{city} nằm ở vĩ độ {lat}, nơi mặt trời giữa trưa lên tới {maxElev}° vào ngày chí tháng {solsticeMonth} — chính góc ấy đứng sau cả nguy cơ cháy nắng lẫn độ ấm theo mùa của làn nước.",
      "Ở vĩ độ {lat}, một ngày ở biển có {maxDay} giờ ban ngày giữa mùa hè và {minDay} giờ giữa mùa đông, với mặt trời lên cao tới {maxElev}°.",
      "Mặt trời trên {city} đạt đỉnh ở {maxElev}° và đứng ở {eqElev}° vào ngày phân; nước ấm lên tới đâu cũng bám theo chính góc ấy, chỉ chậm hơn chừng một hai tháng.",
    ],
    surf: [
      "{city} nằm ở vĩ độ {lat}, và hệ gió tạo ra sóng lừng đổ vào bờ biển này là {belt} — dù gió địa phương hôm nay có làm gì đi nữa.",
      "Ở vĩ độ {lat}, hoàn lưu thịnh hành là {belt}; sóng lừng ở đây do chính hệ ấy sinh ra ngoài khơi xa và phải vài ngày sau mới tới.",
      "Cửa sổ sóng lừng ở {city} do {belt} định đoạt, cái đai mà vĩ độ đặt điểm lướt sóng này vào — gió địa phương quyết định sóng vào bờ sạch mịn đến đâu, chứ không quyết định sóng có vào hay không.",
    ],
    air: [
      "Chất lượng không khí là chuyện thông thoáng không kém gì chuyện phát thải. Ở vĩ độ {lat}, hoàn lưu rửa trôi {city} là {belt} — chính nó quyết định những gì một thành phố thải vào không khí được mang đi nhanh đến đâu.",
      "Sau mỗi số đo là hai đại lượng cố định: hoàn lưu chiếm ưu thế trên {city} là {belt}, và mặt trời giữa trưa ở đây lên tới {maxElev}° vào khoảng {solsticeMonth}. Cái đầu chi phối sự thông thoáng, cái sau chi phối tốc độ ánh nắng biến khí thải thành ozon.",
      "Mặt trời đạt {maxElev}° trên {city} vào {solsticeMonth} và {eqElev}° vào các điểm phân, và góc đó chính là động cơ của sương mù quang hóa. Thứ phát tán nó là chế độ mà {city} nằm trong đó ở vĩ độ {lat}, tức {belt}.",
    ],
    outdoor: [
      "Thời gian ngoài trời ở {city} bị giới hạn bởi ánh sáng ban ngày trước khi bị giới hạn bởi thời tiết. Ở vĩ độ {lat}, ngày dài nhất kéo dài {maxDay} giờ còn ngày ngắn nhất {minDay} giờ — chênh lệch {swing} giờ lặp lại mỗi năm, dù dự báo có nói gì.",
      "Khung mà mọi kế hoạch ở đây nằm trong đó là cố định: {city} ở vĩ độ {lat}, nên ánh sáng dùng được trải từ {minDay} giờ vào ngày ngắn nhất năm đến {maxDay} giờ vào ngày dài nhất. Quanh {solsticeMonth}, cửa sổ rộng nhất, và khi đó quyết định một ngày là dự báo chứ không phải đồng hồ.",
      "Ở vĩ độ {lat}, ánh sáng ban ngày tại {city} dao động {swing} giờ giữa hai đầu của năm — {minDay} giờ ở đầu này, {maxDay} giờ ở đầu kia. Đó là phần của một kế hoạch ngoài trời mà không ai phải dự báo; phần còn lại là thời tiết đặt lên trên.",
    ],
    tomorrow: [
      "Ngày mai leo được đến đâu giữa đêm và buổi chiều là do độ cao mặt trời quyết định trước cả khối khí: ở vĩ độ {lat}, mặt trời giữa trưa đạt {maxElev}° vào khoảng {solsticeMonth} và {eqElev}° vào các điểm phân. Một ngày quang mây ở đầu trên của khoảng đó nóng lên mạnh hơn hẳn một ngày quang mây ở đầu dưới.",
      "Một ngày phía trước là tầm dự báo xử lý tốt nhất; thứ còn lại cần giải thích là cái khung: {city} nằm ở vĩ độ {lat}, ngày dài từ {minDay} đến {maxDay} giờ, và mặt trời giữa trưa dừng ở {maxElev}°. Ba con số đó ấn định lượng nhiệt mà một ngày ở đây có thể tích được.",
      "Trần của ngày mai là hình học. Trên {city}, mặt trời cao nhất chỉ tới {maxElev}°, và ánh sáng kéo dài từ {minDay} đến {maxDay} giờ tùy ngày mai rơi vào đâu trong năm — thời tiết quyết định ngày rơi vào chỗ nào bên trong các giới hạn ấy, chứ không quyết định chính các giới hạn.",
    ],
    weekend: [
      "Hai ngày liền kề nằm gần như cùng một điểm trong năm, nên thứ tách thứ Bảy khỏi Chủ nhật ở {city} là thời tiết đi qua chứ không phải mùa. Khung bao quanh cả hai: vĩ độ {lat}, với ánh sáng ban ngày từ {minDay} đến {maxDay} giờ suốt cả năm.",
      "Cuối tuần là khoảng ngắn nhất mà mùa gần như không đổi. Ở vĩ độ {lat}, ánh sáng ban ngày tại {city} dao động {swing} giờ giữa hai đầu của năm, nhưng trên một cặp ngày duy nhất, đường cong ấy hầu như không nhúc nhích — khác biệt giữa hai ngày là thời tiết, chỉ vậy.",
      "Cả hai ngày dùng chung một thiết lập mùa. {city} ở vĩ độ {lat}, nơi ngày dài nhất {maxDay} giờ và ngắn nhất {minDay} giờ; quanh {solsticeMonth}, một cuối tuần nhận được cửa sổ ánh sáng rộng nhất cả năm.",
    ],
    faq: [
      "Phần lớn những gì người ta hỏi về thời tiết ở {city} rốt cuộc đều quay về vị trí của nó. Ở vĩ độ {lat}, ngày chạy từ {minDay} giờ giữa mùa đông đến {maxDay} giờ giữa mùa hè, và mọi câu trả lời bên dưới đều điền vào cái khung ấy.",
      "{city} nằm ở vĩ độ {lat}, bên trong {belt}. Chính hoàn lưu ấy là thứ các câu trả lời bên dưới đang mô tả: nó quyết định thời tiết đi qua đây nhanh đến đâu, và theo đó là có thể dự báo trước được bao xa.",
      "Các câu hỏi bên dưới thay đổi theo từng ngày; cái khung bao quanh chúng thì không. Trên {city}, mặt trời giữa trưa lên tới {maxElev}° lúc cao nhất và {eqElev}° vào các ngày phân, còn ban ngày kéo dài từ {minDay} đến {maxDay} giờ.",
    ],
  },
};
