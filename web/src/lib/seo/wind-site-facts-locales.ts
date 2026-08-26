// Sentence templates for the derived wind-site facts (wind-site-facts.ts).
//
// A language that is missing here does not get the paragraph — the same rule
// compare-climate-facts-locales follows, for the same reason: one English paragraph inside a
// localized page is worse than none.
//
// PLACEHOLDERS, per kind:
//   shearStrong / shearWeak    {city} {hub} {surface} {height} {ratio}
//   elevationHigh / elevationLow {city} {elev} {height}
//   oneDirection               {city} {dir} {spread}
//   shiftingDirections         {city} {spread}
//   steadyWeek / swingyWeek    {city} {hi} {lo} {days}
//
// `compass` holds the eight points in the order N, NE, E, SE, S, SW, W, NW — each language in
// whatever form its own `oneDirection` sentence needs, so no caller has to inflect a direction.
import type { WindSiteFactDict } from "./wind-site-facts";

type Entry = WindSiteFactDict & { compass: string[] };

export const WIND_SITE_FACT_DATA: Record<string, Entry> = {
  en: {
    compass: ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"],
    shearStrong: "The ground brakes the wind hard here: {surface} at 10 m against {hub} at {height}, a factor of {ratio}. That is what built-up or wooded ground does to the lowest layer of the atmosphere, and it is the reason a rotor is put where it is.",
    shearWeak: "Little separates the two heights at {city} — {surface} at 10 m against {hub} at {height}, a factor of {ratio}. An exposed site barely brakes the surface wind, so a low rotor loses less here than it would inland.",
    elevationHigh: "{city} sits at {elev} above sea level, so a {height} hub stands that much higher into the flow again — and thinner air at altitude carries less energy per cubic metre at the same speed.",
    elevationLow: "At {elev} above sea level {city} is effectively at the surface of the air column, and a {height} hub is the whole of its head start.",
    oneDirection: "The week's wind comes from one quarter — {dir}, within {spread}° across the forecast days. A site with a prevailing direction is one a turbine can be laid out for.",
    shiftingDirections: "The wind at {city} does not settle on a quarter this week: the daily dominant directions spread over {spread}°, so the flow is being steered by passing systems rather than by one prevailing regime.",
    steadyWeek: "Output holds steady across the {days} forecast days — between {lo} and {hi} of nameplate, a spread narrow enough that no single day carries the week.",
    swingyWeek: "The week is all or nothing: {hi} of nameplate on its best day against {lo} on its worst, across {days} days. Storage and grid balancing exist for exactly this shape.",
  },
  de: {
    compass: ["Norden", "Nordosten", "Osten", "Südosten", "Süden", "Südwesten", "Westen", "Nordwesten"],
    shearStrong: "Der Boden bremst den Wind hier stark: {surface} in 10 m gegen {hub} in {height}, also Faktor {ratio}. Genau das macht bebautes oder bewaldetes Gelände mit der untersten Luftschicht – und genau deshalb steht ein Rotor dort, wo er steht.",
    shearWeak: "Zwischen den beiden Höhen liegt in {city} wenig – {surface} in 10 m gegen {hub} in {height}, Faktor {ratio}. Ein freier Standort bremst den bodennahen Wind kaum, ein niedriger Rotor verliert hier also weniger als im Binnenland.",
    elevationHigh: "{city} liegt {elev} über dem Meer, eine {height}-Nabe steht also noch einmal so viel höher in der Strömung – und dünnere Luft trägt bei gleicher Geschwindigkeit weniger Energie je Kubikmeter.",
    elevationLow: "Mit {elev} über dem Meer liegt {city} praktisch am Fuß der Luftsäule, und eine {height}-Nabe ist der ganze Vorsprung, den der Standort hat.",
    oneDirection: "Der Wind der Woche kommt aus einer Ecke – aus {dir}, innerhalb von {spread}° über die Vorhersagetage. Ein Standort mit vorherrschender Richtung lässt sich planen.",
    shiftingDirections: "Der Wind in {city} legt sich diese Woche auf keine Richtung fest: Die täglichen Hauptrichtungen streuen über {spread}°, die Strömung wird also von durchziehenden Systemen gesteuert und nicht von einem Regime.",
    steadyWeek: "Die Erzeugung bleibt über die {days} Vorhersagetage gleichmäßig – zwischen {lo} und {hi} der Nennleistung, ein Abstand, bei dem kein einzelner Tag die Woche trägt.",
    swingyWeek: "Die Woche ist alles oder nichts: {hi} der Nennleistung am besten Tag gegen {lo} am schwächsten, über {days} Tage. Für genau diese Form gibt es Speicher und Netzausgleich.",
  },
};
