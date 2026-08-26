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
    shearStrong: "Built-up or wooded ground brakes the lowest layer of the air hard, and it shows here: the hub sees {ratio}× the surface wind, which by the cube law is {cube}× the energy. That factor is why the rotor is up there.",
    shearWeak: "{city} is an exposed site: the hub sees only {ratio}× the surface wind, so height buys less here than inland — {cube}× the energy rather than the four- or fivefold a sheltered site gains.",
    elevationHigh: "{city} sits at {elev} above sea level, so a {height} hub stands that much higher into the flow again — and thinner air at altitude carries less energy per cubic metre at the same speed.",
    elevationLow: "At {elev} above sea level {city} is effectively at the surface of the air column, and a {height} hub is the whole of its head start.",
    oneDirection: "The week's wind comes from one quarter — {dir}, within {spread}° across the forecast days. A site with a prevailing direction is one a turbine can be laid out for.",
    shiftingDirections: "The wind at {city} does not settle on a quarter this week: the daily dominant directions spread over {spread}°, so the flow is being steered by passing systems rather than by one prevailing regime.",
    steadyWeek: "Output holds steady across the {days} forecast days — between {lo} and {hi} of nameplate, a spread narrow enough that no single day carries the week.",
    swingyWeek: "The week is all or nothing: {hi} of nameplate on its best day against {lo} on its worst, across {days} days. Storage and grid balancing exist for exactly this shape.",
  },
  de: {
    compass: ["Norden", "Nordosten", "Osten", "Südosten", "Süden", "Südwesten", "Westen", "Nordwesten"],
    shearStrong: "Bebauter oder bewaldeter Grund bremst die unterste Luftschicht stark, und das zeigt sich hier: Die Nabe sieht das {ratio}-Fache des Bodenwinds, nach dem Kubikgesetz also das {cube}-Fache an Energie. Dieser Faktor ist der Grund, warum der Rotor dort oben steht.",
    shearWeak: "{city} ist ein freier Standort: Die Nabe sieht nur das {ratio}-Fache des Bodenwinds, Höhe bringt hier also weniger als im Binnenland – das {cube}-Fache an Energie statt des Vier- bis Fünffachen an einem geschützten Ort.",
    elevationHigh: "{city} liegt {elev} über dem Meer, eine {height}-Nabe steht also noch einmal so viel höher in der Strömung – und dünnere Luft trägt bei gleicher Geschwindigkeit weniger Energie je Kubikmeter.",
    elevationLow: "Mit {elev} über dem Meer liegt {city} praktisch am Fuß der Luftsäule, und eine {height}-Nabe ist der ganze Vorsprung, den der Standort hat.",
    oneDirection: "Der Wind der Woche kommt aus einer Ecke – aus {dir}, innerhalb von {spread}° über die Vorhersagetage. Ein Standort mit vorherrschender Richtung lässt sich planen.",
    shiftingDirections: "Der Wind in {city} legt sich diese Woche auf keine Richtung fest: Die täglichen Hauptrichtungen streuen über {spread}°, die Strömung wird also von durchziehenden Systemen gesteuert und nicht von einem Regime.",
    steadyWeek: "Die Erzeugung bleibt über die {days} Vorhersagetage gleichmäßig – zwischen {lo} und {hi} der Nennleistung, ein Abstand, bei dem kein einzelner Tag die Woche trägt.",
    swingyWeek: "Die Woche ist alles oder nichts: {hi} der Nennleistung am besten Tag gegen {lo} am schwächsten, über {days} Tage. Für genau diese Form gibt es Speicher und Netzausgleich.",
  },
};
