// Shared SEO content registry for the interactive APP-VIEW pages (/aviation, /map,
// /hourly, /severe, …). These views share /pro's problem: the live board is a client
// component (often geolocation-gated) that renders only skeletons in SSR, so the page
// ships almost no crawlable content and no structured data.
//
// This registry supplies, per view: a WebApplication node (softwareAppLd), a short
// crawlable intro (lead + metric-group cards) and a compact FAQ — rendered SERVER-side
// / outside any load gate by ViewJsonLd + ViewIntro + ViewFaq. Copy is editorial prose
// kept OUT of the i18n-coverage gate (like pro-faq): English is canonical, other langs
// are added in batches and fall back to English. The app-views are client-localized
// (a /de/<view> URL serves SSR-identical English HTML consolidated via a self-canonical
// to /<view>), so English SSR copy is the correct indexable surface.
//
// NOTE: this module is imported by CLIENT components (ViewIntro/ViewFaq), so it must
// stay free of any server-only import (e.g. ./jsonld → ./locations pulls in the
// server-only place dataset). The WebApplication node is assembled in ViewJsonLd (a
// server component) from viewApp() below, not here.

export interface ViewIntroGroup {
  label: string;
  text: string;
}
export interface ViewIntroContent {
  lead: string;
  groups: ViewIntroGroup[];
}
export interface ViewFaqItem {
  q: string;
  a: string;
}
export interface ViewSeoEntry {
  /** WebApplication node fields. path defaults to `/<key>`. */
  app: { name: string; description: string; features: string[]; path?: string };
  /** Localized intro copy, keyed by lang. `en` is required. */
  intro: Record<string, ViewIntroContent>;
  /** Localized FAQ, keyed by lang. `en` is required. Empty array = no FAQ block. */
  faq: Record<string, ViewFaqItem[]>;
}

export const VIEW_SEO: Record<string, ViewSeoEntry> = {
  solar: {
    app: {
      name: "Solar Forecast",
      path: "/solar-weather",
      description:
        "Solar power forecast for any location: live solar irradiance, today's expected PV yield per kWp, cloud-caused losses, the best window for self-consumption, a 7-day production outlook and — where satellites cover — an observed-vs-forecast nowcast.",
      features: [
        "Live solar irradiance (GHI, DNI, diffuse, on-panel)",
        "Expected PV yield per kWp & cloud losses",
        "Best self-consumption window",
        "7-day production outlook",
        "Satellite observed-vs-forecast nowcast (where covered)",
      ],
    },
    intro: {
      en: {
        lead: "The solar forecast turns the latest irradiance models into what a PV owner actually needs to plan: how much a rooftop array will make today, how much the clouds are costing versus a clear sky, and the hours worth timing heavy loads around. Every figure is normalised per kWp so it scales to any array, and comes live from Open-Meteo — global forecast models everywhere, with EUMETSAT/JMA satellite irradiance layered on where it is available. Three themes:",
        groups: [
          { label: "Yield & losses", text: "Today's expected production per kWp, the clear-sky potential behind it and the percentage the clouds are shaving off — the single number that tells you whether today is a good solar day." },
          { label: "Self-consumption", text: "The peak-output hour and the best contiguous window to run an EV charger, washing machine or hot-water heater directly off the sun instead of the grid." },
          { label: "Nowcast & outlook", text: "A satellite observed-vs-forecast reading where covered, plus a 7-day production outlook so you can see the sunny and dull days ahead at a glance." },
        ],
      },
      de: {
        lead: "Die Solar-Prognose übersetzt die neuesten Einstrahlungsmodelle in das, was PV-Betreiber wirklich zum Planen brauchen: wie viel eine Dachanlage heute erzeugt, wie viel die Wolken gegenüber einem klaren Himmel kosten und in welchen Stunden sich der Eigenverbrauch großer Lasten lohnt. Jede Kennzahl ist pro kWp normiert und skaliert damit auf jede Anlagengröße; alle Werte kommen live von Open-Meteo — weltweit aus Vorhersagemodellen, ergänzt um EUMETSAT/JMA-Satelliteneinstrahlung, wo verfügbar. Drei Themen:",
        groups: [
          { label: "Ertrag & Verluste", text: "Heute erwartete Produktion pro kWp, das dahinterliegende Klarhimmel-Potenzial und der Prozentsatz, den die Wolken abziehen — die eine Zahl, die verrät, ob heute ein guter Solartag ist." },
          { label: "Eigenverbrauch", text: "Die Stunde mit der Spitzenleistung und das beste zusammenhängende Zeitfenster, um E-Auto, Waschmaschine oder Warmwasser direkt aus der Sonne statt aus dem Netz zu betreiben." },
          { label: "Nowcast & Ausblick", text: "Ein satellitengestützter Beobachtet-vs-Prognose-Wert, wo abgedeckt, plus ein 7-Tage-Produktionsausblick, damit sonnige und trübe Tage auf einen Blick sichtbar sind." },
        ],
      },
    },
    faq: {
      en: [
        { q: "How much electricity will my solar panels produce today?", a: "The page shows today's expected yield as kWh per kWp of installed capacity — the standard \"specific yield\" figure. Multiply it by your array size (e.g. a 6 kWp roof) to estimate your kWh. It is modelled from live irradiance for an optimally-oriented fixed array at a typical performance ratio, so treat it as a well-grounded estimate, not a meter reading." },
        { q: "What is the clear-sky index and cloud loss?", a: "The clear-sky index compares the actual solar irradiance with what a completely clear sky would deliver at the same moment. \"Cloud loss\" is the flip side over the day: the percentage of potential yield the clouds are removing. A low cloud loss means a strong solar day." },
        { q: "When is the best time to use solar power today?", a: "The best-window figure highlights the contiguous hours of peak output — the stretch to run an EV charger, dishwasher, washing machine or hot-water heater directly off your panels and maximise self-consumption instead of drawing from the grid." },
        { q: "Where does the solar data come from?", a: "Irradiance and the PV estimates are computed from numerical weather models via Open-Meteo, worldwide. Where satellite coverage exists (Europe, Africa, Asia and Oceania) an observed EUMETSAT/JMA irradiance nowcast is layered on for an observed-versus-forecast read; North America currently has no satellite radiation coverage, so it uses the forecast models only." },
      ],
      de: [
        { q: "Wie viel Strom erzeugen meine Solarmodule heute?", a: "Die Seite zeigt den heute erwarteten Ertrag als kWh pro kWp installierter Leistung — die übliche „spezifische Ertrags\"-Kennzahl. Multiplizieren Sie sie mit Ihrer Anlagengröße (z. B. 6 kWp), um Ihre kWh zu schätzen. Berechnet aus der Live-Einstrahlung für eine optimal ausgerichtete Anlage mit typischem Performance Ratio — also eine fundierte Schätzung, kein Zählerstand." },
        { q: "Was sind Klarhimmel-Index und Wolkenverlust?", a: "Der Klarhimmel-Index vergleicht die tatsächliche Einstrahlung mit dem, was ein völlig klarer Himmel im selben Moment liefern würde. Der „Wolkenverlust\" ist die Kehrseite über den Tag: der Prozentsatz des möglichen Ertrags, den die Wolken wegnehmen. Ein geringer Wolkenverlust bedeutet einen starken Solartag." },
        { q: "Wann ist heute die beste Zeit, Solarstrom zu nutzen?", a: "Der Bestzeit-Wert hebt die zusammenhängenden Stunden der Spitzenleistung hervor — der Zeitraum, um E-Auto, Geschirrspüler, Waschmaschine oder Warmwasser direkt aus den Modulen zu betreiben und den Eigenverbrauch statt des Netzbezugs zu maximieren." },
        { q: "Woher stammen die Solardaten?", a: "Einstrahlung und PV-Schätzungen werden weltweit aus numerischen Wettermodellen über Open-Meteo berechnet. Wo Satellitenabdeckung besteht (Europa, Afrika, Asien, Ozeanien), wird ein beobachteter EUMETSAT/JMA-Einstrahlungs-Nowcast für einen Beobachtet-vs-Prognose-Vergleich ergänzt; Nordamerika hat derzeit keine Satelliten-Strahlungsabdeckung und nutzt nur die Vorhersagemodelle." },
      ],
    },
  },
  mountain: {
    app: {
      name: "Mountain Weather",
      path: "/mountain-weather",
      description:
        "Mountain and altitude weather for any location worldwide: the freezing-level height, a modelled snow line, and temperature and wind at each altitude band (real heights from the model's geopotential height), plus a 7-day snowfall outlook.",
      features: [
        "Freezing-level height (0 °C isotherm)",
        "Snow line",
        "Temperature & wind at each altitude band",
        "Real band heights from geopotential height",
        "7-day snowfall & temperature outlook",
      ],
    },
    intro: {
      en: {
        lead: "Mountain weather is really about altitude: a valley can be mild while the summit is in a blizzard. This view reads the freezing-level height (the 0 °C isotherm), a modelled snow line, and the temperature and wind at each altitude band above the location — every band's height taken from the model's geopotential height, so it is the real level rather than a fixed lapse-rate guess. All from Open-Meteo, worldwide. Three things to check:",
        groups: [
          { label: "Freezing & snow line", text: "The height of the 0 °C level and the altitude at which falling precipitation turns to snow — the two numbers that decide whether it is rain or snow up high, and where the snow line sits today." },
          { label: "Conditions by altitude", text: "Temperature and wind at each band from the location's own elevation up to high-alpine levels, so you can read the conditions at the height you are actually heading for." },
          { label: "Snowfall outlook", text: "A 7-day snowfall and temperature outlook so incoming snow and cold spells are visible at a glance." },
        ],
      },
      de: {
        lead: "Bergwetter dreht sich vor allem um die Höhe: Im Tal kann es mild sein, während am Gipfel ein Schneesturm tobt. Diese Ansicht liest die Nullgradgrenze (0-°C-Isotherme), eine modellierte Schneefallgrenze sowie Temperatur und Wind je Höhenband über dem Ort — jede Höhe stammt aus der geopotentiellen Höhe des Modells, ist also das reale Niveau statt einer festen Annahme. Alles von Open-Meteo, weltweit. Drei Dinge zum Prüfen:",
        groups: [
          { label: "Null- & Schneefallgrenze", text: "Die Höhe der 0-°C-Grenze und die Höhe, in der Niederschlag in Schnee übergeht — die zwei Zahlen, die entscheiden, ob es oben regnet oder schneit, und wo die Schneegrenze heute liegt." },
          { label: "Bedingungen nach Höhe", text: "Temperatur und Wind je Band von der Ortshöhe bis in hochalpine Lagen — so liest du die Bedingungen genau in der Höhe, in die du willst." },
          { label: "Schneefall-Ausblick", text: "Ein 7-Tage-Schneefall- und Temperatur-Ausblick, damit anrückender Schnee und Kälteeinbrüche auf einen Blick sichtbar sind." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What is the freezing level and why does it matter?", a: "The freezing level is the altitude of the 0 °C isotherm. Above it, temperatures are below freezing and falling precipitation is snow; below it, it is rain. In the mountains it decides the snow line, avalanche conditions and whether a trail is icy — so it is often the single most useful number." },
        { q: "How is the temperature at altitude worked out?", a: "It comes from the weather model's pressure-level fields, and each band's exact height is the model's geopotential height for that pressure level — the real altitude of that level today, not a fixed lapse-rate assumption. That is why the bands' heights shift a little from day to day." },
        { q: "Is this a forecast for a specific summit?", a: "It is the altitude profile above the location: conditions at the place's own elevation plus each higher band. For a specific peak, read the band nearest its summit height. Everything is model guidance from Open-Meteo, updated through the day." },
      ],
      de: [
        { q: "Was ist die Nullgradgrenze und warum ist sie wichtig?", a: "Die Nullgradgrenze ist die Höhe der 0-°C-Isotherme. Darüber liegen die Temperaturen unter dem Gefrierpunkt und Niederschlag fällt als Schnee; darunter regnet es. In den Bergen entscheidet sie über die Schneegrenze, die Lawinenlage und ob ein Weg vereist ist — oft die nützlichste Einzelzahl." },
        { q: "Wie wird die Temperatur in der Höhe ermittelt?", a: "Sie stammt aus den Druckflächen-Feldern des Wettermodells, und die genaue Höhe jedes Bandes ist die geopotentielle Höhe des Modells für diese Druckfläche — die reale Höhe dieses Niveaus heute, keine feste Höhengradienten-Annahme. Deshalb verschieben sich die Bandhöhen von Tag zu Tag leicht." },
        { q: "Ist das eine Prognose für einen bestimmten Gipfel?", a: "Es ist das Höhenprofil über dem Ort: Bedingungen auf Ortshöhe plus jedes höhere Band. Für einen bestimmten Gipfel lies das Band nahe seiner Höhe. Alles ist modellgestützte Orientierung von Open-Meteo, über den Tag aktualisiert." },
      ],
    },
  },
  aviation: {
    app: {
      name: "Aviation Weather",
      path: "/aviation-weather",
      description:
        "Aviation weather board: flight category (VFR/MVFR/IFR/LIFR), cloud ceiling, visibility, surface and crosswind, gusts and QNH pressure for airports and any coordinate.",
      features: [
        "Flight category VFR / MVFR / IFR / LIFR",
        "Cloud ceiling & visibility",
        "Surface wind, gusts & crosswind",
        "QNH pressure & density-altitude context",
      ],
    },
    intro: {
      en: {
        lead: "The aviation weather view distils the forecast for an airport or any coordinate into the signals a pilot briefs before a flight — the flight category, what is driving it, and the wind you will actually land in. Every value is computed live from the latest model run via Open-Meteo and grouped into three themes:",
        groups: [
          { label: "Flight category", text: "VFR, MVFR, IFR or LIFR derived from the estimated cloud ceiling and visibility — the board always shows the more limiting of the two." },
          { label: "Ceiling & visibility", text: "Cloud base height and horizontal visibility, the two inputs that decide whether a flight stays visual or needs instruments." },
          { label: "Wind & pressure", text: "Surface wind and gusts with a runway crosswind context, plus QNH pressure for altimeter setting." },
        ],
      },
      de: {
        lead: "Die Flugwetter-Ansicht verdichtet die Vorhersage für einen Flugplatz oder beliebige Koordinaten auf die Signale, die ein Pilot vor dem Flug briefingt — die Flugkategorie, ihre Ursache und den Wind, in dem tatsächlich gelandet wird. Jeder Wert wird live aus dem neuesten Modelllauf über Open-Meteo berechnet und in drei Themen gruppiert:",
        groups: [
          { label: "Flugkategorie", text: "VFR, MVFR, IFR oder LIFR aus geschätzter Wolkenuntergrenze und Sicht — angezeigt wird stets der einschränkendere der beiden Werte." },
          { label: "Untergrenze & Sicht", text: "Wolkenbasis-Höhe und horizontale Sicht, die beiden Größen, die über Sicht- oder Instrumentenflug entscheiden." },
          { label: "Wind & Druck", text: "Bodenwind und Böen mit Seitenwind-Kontext für die Piste, dazu QNH-Druck für die Höhenmesser-Einstellung." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What do the flight categories VFR, MVFR, IFR and LIFR mean?", a: "They classify flying conditions from the estimated cloud ceiling and visibility: VFR is clear, MVFR is marginal, IFR requires instruments and LIFR is the most restrictive. The board always shows the more limiting of the two." },
        { q: "How are the ceiling and visibility estimated?", a: "They come from numerical weather-model output via Open-Meteo — cloud base height and horizontal visibility for your exact location. They are model estimates for planning, not an observed METAR from the airport." },
        { q: "Does this replace an official aviation weather briefing?", a: "No. It is a planning aid computed from forecast models. Always obtain the official METAR, TAF and NOTAM briefing from your aviation authority before flight." },
        { q: "Where does the data come from and how often is it updated?", a: "It is computed from numerical weather-model data via Open-Meteo and refreshes automatically, reflecting the latest available model run for your chosen location." },
        { q: "What is a METAR?", a: "A METAR is a coded, observed weather report issued by an airport, typically updated hourly, covering wind, visibility, cloud, temperature, dew point and pressure. This board is a model-based planning aid, not a METAR — always read the official METAR before flight." },
        { q: "What is a TAF?", a: "A TAF (Terminal Aerodrome Forecast) is an airport's official forecast, usually covering 24–30 hours, of expected wind, visibility, weather and cloud. Like the METAR it comes from your aviation authority; this board complements it with a model-based outlook." },
      ],
      de: [
        { q: "Was bedeuten die Flugkategorien VFR, MVFR, IFR und LIFR?", a: "Sie klassifizieren die Flugbedingungen aus geschätzter Wolkenuntergrenze und Sicht: VFR ist frei, MVFR grenzwertig, IFR erfordert Instrumente und LIFR ist am stärksten eingeschränkt. Angezeigt wird stets der einschränkendere der beiden Werte." },
        { q: "Wie werden Untergrenze und Sicht geschätzt?", a: "Sie stammen aus numerischen Wettermodell-Daten über Open-Meteo — Wolkenbasis-Höhe und horizontale Sicht für Ihren genauen Ort. Es sind Modellschätzungen zur Planung, kein beobachtetes METAR des Flugplatzes." },
        { q: "Ersetzt das ein amtliches Flugwetter-Briefing?", a: "Nein. Es ist eine Planungshilfe aus Vorhersagemodellen. Holen Sie vor dem Flug stets das amtliche METAR-, TAF- und NOTAM-Briefing Ihrer Luftfahrtbehörde ein." },
        { q: "Woher stammen die Daten und wie oft werden sie aktualisiert?", a: "Sie werden aus numerischen Wettermodell-Daten über Open-Meteo berechnet und aktualisieren sich automatisch; jeder Wert spiegelt den neuesten verfügbaren Modelllauf für Ihren gewählten Ort wider." },
        { q: "Was ist ein METAR?", a: "Ein METAR ist eine codierte, beobachtete Wettermeldung eines Flughafens, meist stündlich aktualisiert, mit Wind, Sicht, Bewölkung, Temperatur, Taupunkt und Druck. Dieses Board ist eine modellbasierte Planungshilfe, kein METAR — lesen Sie vor dem Flug stets das amtliche METAR." },
        { q: "Was ist ein TAF?", a: "Ein TAF (Terminal Aerodrome Forecast) ist die amtliche Flughafen-Vorhersage, meist über 24–30 Stunden, für erwarteten Wind, Sicht, Wetter und Bewölkung. Wie das METAR stammt es von Ihrer Luftfahrtbehörde; dieses Board ergänzt es um einen modellbasierten Ausblick." },
      ],
    },
  },
  climate: {
    app: {
      name: "Climate & Averages",
      description:
        "Climate averages for any place: monthly normal highs and lows, typical rainfall and the warmest, coldest and wettest months — the long-term backdrop behind today's forecast.",
      features: [
        "Monthly normal high & low temperatures",
        "Typical monthly rainfall",
        "Warmest, coldest & wettest months",
        "Long-term climate context vs today",
      ],
    },
    intro: {
      en: {
        lead: "The climate view shows the long-term averages for a place — what a typical month looks like, not just the next few days. It is the backdrop that tells you whether today is unusually warm, wet or calm, and it is built from decades of reanalysis data. Three themes:",
        groups: [
          { label: "Temperature normals", text: "Average monthly high and low temperatures across the year, so you can see the seasonal shape of a place at a glance." },
          { label: "Rainfall & wet months", text: "Typical precipitation per month and which months are driest and wettest — key for planning trips and outdoor work." },
          { label: "Best months", text: "The warmest, coldest and rainiest months surfaced directly, so the year's extremes are obvious without reading a chart." },
        ],
      },
      de: {
        lead: "Die Klima-Ansicht zeigt die langfristigen Mittelwerte eines Orts — wie ein typischer Monat aussieht, nicht nur die nächsten Tage. Sie ist der Hintergrund, der verrät, ob es heute ungewöhnlich warm, nass oder ruhig ist, und beruht auf Jahrzehnten von Reanalyse-Daten. Drei Themen:",
        groups: [
          { label: "Temperatur-Normalwerte", text: "Durchschnittliche monatliche Höchst- und Tiefsttemperaturen übers Jahr — die saisonale Form eines Orts auf einen Blick." },
          { label: "Niederschlag & nasse Monate", text: "Typischer Niederschlag pro Monat und welche Monate am trockensten bzw. nassesten sind — wichtig für Reisen und Arbeiten im Freien." },
          { label: "Beste Monate", text: "Wärmster, kältester und nassester Monat direkt hervorgehoben, damit die Extreme des Jahres ohne Diagramm ersichtlich sind." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What are climate normals?", a: "Climate normals are long-term averages — typically over about 30 years — of temperature, rainfall and other variables for a place. They describe the usual conditions for each month, as opposed to a specific forecast." },
        { q: "How is this different from the forecast?", a: "The forecast predicts the actual weather for the coming days; the climate view shows the typical, averaged conditions for each month. Use the climate view to plan months ahead and the forecast for the days ahead." },
        { q: "Where does the climate data come from?", a: "It is derived from reanalysis data (ERA5) via Open-Meteo, which combines decades of observations and model output into a consistent long-term record for any coordinate." },
      ],
      de: [
        { q: "Was sind Klima-Normalwerte?", a: "Klima-Normalwerte sind langfristige Mittelwerte — typischerweise über rund 30 Jahre — von Temperatur, Niederschlag und weiteren Größen für einen Ort. Sie beschreiben die üblichen Bedingungen jedes Monats, nicht eine konkrete Vorhersage." },
        { q: "Wie unterscheidet sich das von der Vorhersage?", a: "Die Vorhersage sagt das tatsächliche Wetter der kommenden Tage voraus; die Klima-Ansicht zeigt die typischen, gemittelten Bedingungen je Monat. Nutzen Sie die Klima-Ansicht zur Planung Monate im Voraus und die Vorhersage für die nächsten Tage." },
        { q: "Woher stammen die Klimadaten?", a: "Sie werden aus Reanalyse-Daten (ERA5) über Open-Meteo abgeleitet, die Jahrzehnte von Beobachtungen und Modelldaten zu einem konsistenten Langzeit-Datensatz für beliebige Koordinaten verbinden." },
      ],
    },
  },
  "climate-risk": {
    app: {
      name: "Climate Risk Profile",
      path: "/climate-risk",
      description:
        "City climate-change risk profile to 2050: how heat, tropical nights, drought, heavy rain, frost, cooling and heating demand, growing season and soil moisture are projected to shift, from downscaled CMIP6 climate models.",
      features: [
        "Heat & tropical-night trend to 2050",
        "Drought, heavy-rain & precipitation outlook",
        "Cooling vs heating energy demand",
        "Growing season & soil-moisture shift",
      ],
    },
    intro: {
      en: {
        lead: "The climate-risk view is a forward-looking profile for a city: instead of the last few decades, it shows how the everyday climate is projected to change by 2050. It compares a 1991–2020 baseline against a 2021–2050 projection from a downscaled CMIP6 climate model and grades each indicator — for travellers, home-buyers, gardeners, energy planning and city comparisons. Three themes:",
        groups: [
          { label: "Heat & comfort", text: "Hot days, tropical nights and cooling-versus-heating demand — how much hotter, and how the seasonal energy balance tips from heating toward cooling." },
          { label: "Water & drought", text: "Annual precipitation, the longest dry spell, heavy-rain days and topsoil moisture — the swing between too little and too much water." },
          { label: "Frost & growing season", text: "Frost days and the length of the growing season, the two shifts that most change gardening, agriculture and pests." },
        ],
      },
      de: {
        lead: "Die Klimarisiko-Ansicht ist ein vorausschauendes Profil für eine Stadt: nicht die letzten Jahrzehnte, sondern wie sich das Alltagsklima bis 2050 voraussichtlich verändert. Sie vergleicht eine Referenzperiode 1991–2020 mit einer Projektion 2021–2050 aus einem herunterskalierten CMIP6-Klimamodell und bewertet jeden Indikator — für Reisende, Immobilieninteressenten, Gartenbesitzer, Energieplanung und Städtevergleiche. Drei Themen:",
        groups: [
          { label: "Hitze & Komfort", text: "Hitzetage, Tropennächte und Kühl- gegenüber Heizbedarf — wie viel heißer es wird und wie die saisonale Energiebilanz vom Heizen zum Kühlen kippt." },
          { label: "Wasser & Trockenheit", text: "Jahresniederschlag, längste Trockenperiode, Starkregentage und Bodenfeuchte — das Pendeln zwischen zu wenig und zu viel Wasser." },
          { label: "Frost & Vegetation", text: "Frosttage und die Länge der Vegetationsperiode, die beiden Verschiebungen, die Garten, Landwirtschaft und Schädlinge am stärksten verändern." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What does the climate-risk profile show?", a: "It compares two 30-year climate windows for a place — a 1991–2020 baseline and a 2021–2050 projection — and grades how key indicators (heat, tropical nights, drought, heavy rain, frost, cooling and heating demand, growing season and soil moisture) are set to shift by mid-century." },
        { q: "Is this a forecast?", a: "No. It is a climate projection, not a weather forecast. It shows a plausible mid-century scenario from a physical climate model; read the direction and relative strength of each shift as the signal, not the exact number for a given year." },
        { q: "Where does the data come from?", a: "From Open-Meteo's downscaled CMIP6 climate API — high-resolution (~20 km) regional climate models running from 1950 to 2050. Indicators follow standard ETCCDI threshold-day and WMO degree-day definitions." },
        { q: "Who is this useful for?", a: "Travellers weighing a destination's future summers, home-buyers and renters assessing a location, gardeners and growers planning for a longer season, and anyone sizing heating or cooling for the decades ahead." },
      ],
      de: [
        { q: "Was zeigt das Klimarisiko-Profil?", a: "Es vergleicht zwei 30-Jahres-Klimafenster eines Orts — eine Referenzperiode 1991–2020 und eine Projektion 2021–2050 — und bewertet, wie sich zentrale Indikatoren (Hitze, Tropennächte, Trockenheit, Starkregen, Frost, Kühl- und Heizbedarf, Vegetationsperiode und Bodenfeuchte) bis zur Jahrhundertmitte verschieben." },
        { q: "Ist das eine Vorhersage?", a: "Nein. Es ist eine Klimaprojektion, keine Wettervorhersage. Sie zeigt ein plausibles Szenario der Jahrhundertmitte aus einem physikalischen Klimamodell; lesen Sie Richtung und relative Stärke jeder Verschiebung als Signal, nicht die exakte Zahl eines einzelnen Jahres." },
        { q: "Woher stammen die Daten?", a: "Aus der herunterskalierten CMIP6-Klima-API von Open-Meteo — hochauflösende (~20 km) regionale Klimamodelle von 1950 bis 2050. Die Indikatoren folgen den etablierten ETCCDI-Schwellentag- und WMO-Gradtag-Definitionen." },
        { q: "Für wen ist das nützlich?", a: "Für Reisende, die die künftigen Sommer eines Ziels abwägen, für Immobilieninteressenten und Mieter zur Standortbewertung, für Gartenbesitzer, die mit einer längeren Saison planen, und für alle, die Heizung oder Kühlung für die kommenden Jahrzehnte dimensionieren." },
      ],
    },
  },
  history: {
    app: {
      name: "Weather History",
      path: "/weather-history",
      description:
        "Recent weather history for any place: the last weeks of daily highs, lows and rainfall, plus the warmest, coldest and wettest days of the period.",
      features: [
        "Recent daily high & low temperatures",
        "Rainfall over the last weeks",
        "Warmest, coldest & wettest days",
        "Location-based, reanalysis-backed",
      ],
    },
    intro: {
      en: {
        lead: "The history view looks back over the recent weeks of weather for a place — the daily highs, lows and rainfall that actually occurred, with the standout warmest, coldest and wettest days surfaced. It is the context for whether the past stretch was unusual and what the forecast is building on. Three themes:",
        groups: [
          { label: "Daily highs & lows", text: "The recent run of daily high and low temperatures for your exact location, so the last few weeks are laid out at a glance." },
          { label: "Rainfall", text: "How much rain actually fell over the period, to judge whether it has been a wet or dry spell." },
          { label: "Standout days", text: "The warmest, coldest and wettest days of the period surfaced directly, without hunting through a chart." },
        ],
      },
      de: {
        lead: "Die Verlaufs-Ansicht blickt auf die jüngsten Wochen Wetter eines Orts zurück — die tatsächlich eingetretenen Höchst-, Tiefstwerte und Niederschläge, mit den herausragenden wärmsten, kältesten und nassesten Tagen. Sie liefert den Kontext, ob die vergangene Phase ungewöhnlich war und worauf die Vorhersage aufbaut. Drei Themen:",
        groups: [
          { label: "Höchst- & Tiefstwerte", text: "Der jüngste Verlauf täglicher Höchst- und Tiefsttemperaturen für Ihren genauen Ort — die letzten Wochen auf einen Blick." },
          { label: "Niederschlag", text: "Wie viel Regen im Zeitraum tatsächlich fiel, um eine nasse oder trockene Phase einzuschätzen." },
          { label: "Auffällige Tage", text: "Die wärmsten, kältesten und nassesten Tage des Zeitraums direkt hervorgehoben, ohne ein Diagramm zu durchsuchen." },
        ],
      },
    },
    faq: {
      en: [
        { q: "How far back does the weather history go?", a: "This view focuses on the recent weeks of daily weather for your location, highlighting the warmest, coldest and wettest days of that period so you can see how the recent stretch played out." },
        { q: "Is this measured or modelled data?", a: "The values come from reanalysis — a blend of observations and a weather model that produces a consistent record for any coordinate, even where no station existed. It is the best available estimate of what actually happened." },
        { q: "Where does the data come from?", a: "Historical values are provided via Open-Meteo's reanalysis archive for your exact location." },
      ],
      de: [
        { q: "Wie weit reicht der Wetterverlauf zurück?", a: "Diese Ansicht konzentriert sich auf die jüngsten Wochen des täglichen Wetters für Ihren Ort und hebt die wärmsten, kältesten und nassesten Tage dieses Zeitraums hervor, sodass Sie sehen, wie die jüngste Phase verlief." },
        { q: "Sind das gemessene oder modellierte Daten?", a: "Die Werte stammen aus Reanalyse — einer Kombination aus Beobachtungen und einem Wettermodell, die einen konsistenten Datensatz für beliebige Koordinaten erzeugt, auch dort, wo keine Station existierte. Es ist die beste verfügbare Schätzung des tatsächlich Geschehenen." },
        { q: "Woher stammen die Daten?", a: "Die historischen Werte stammen aus dem Reanalyse-Archiv über Open-Meteo für Ihren genauen Ort." },
      ],
    },
  },
  hourly: {
    app: {
      name: "Hourly Forecast",
      description:
        "48-hour hourly weather: temperature, feels-like, rain probability and amount, wind and gusts for every hour, with a full table and CSV export.",
      features: [
        "48 hours of temperature & feels-like",
        "Hourly rain probability & amount",
        "Wind, gusts & direction each hour",
        "Full table with CSV export",
      ],
    },
    intro: {
      en: {
        lead: "The hourly view breaks the next 48 hours down hour by hour — the resolution you need to time a commute, a run or an outdoor job around the rain and wind. A compact strip leads for a quick browse; a full, exportable table follows with every field. Three themes:",
        groups: [
          { label: "Temperature by hour", text: "Actual and feels-like temperature for each of the next 48 hours, so you can see exactly when it warms up or cools off." },
          { label: "Rain timing", text: "Hour-by-hour rain probability and amount — the difference between getting caught out and waiting ten minutes." },
          { label: "Wind & export", text: "Wind speed, gusts and direction per hour, plus a CSV export of the full table for your own analysis." },
        ],
      },
      de: {
        lead: "Die Stunden-Ansicht schlüsselt die nächsten 48 Stunden Stunde für Stunde auf — die Auflösung, die man braucht, um Pendeln, Laufen oder Arbeiten im Freien um Regen und Wind herum zu timen. Ein kompakter Streifen führt für den schnellen Blick; eine vollständige, exportierbare Tabelle folgt mit allen Feldern. Drei Themen:",
        groups: [
          { label: "Temperatur je Stunde", text: "Tatsächliche und gefühlte Temperatur für jede der nächsten 48 Stunden — so sehen Sie genau, wann es wärmer oder kühler wird." },
          { label: "Regen-Timing", text: "Regenwahrscheinlichkeit und -menge Stunde für Stunde — der Unterschied zwischen Nasswerden und zehn Minuten warten." },
          { label: "Wind & Export", text: "Windgeschwindigkeit, Böen und Richtung pro Stunde, dazu ein CSV-Export der vollständigen Tabelle für eigene Auswertungen." },
        ],
      },
    },
    faq: {
      en: [
        { q: "How many hours does the hourly forecast cover?", a: "It covers the next 48 hours in one-hour steps, with temperature, feels-like, rain probability and amount, wind, gusts and direction for each hour." },
        { q: "Can I export the hourly data?", a: "Yes. The full hourly table includes a CSV export so you can open the values in a spreadsheet or feed them into your own analysis." },
        { q: "How often does it update?", a: "It refreshes automatically from the latest numerical weather-model run via Open-Meteo for your exact location." },
      ],
      de: [
        { q: "Wie viele Stunden umfasst die Stundenvorhersage?", a: "Sie umfasst die nächsten 48 Stunden in Ein-Stunden-Schritten, mit Temperatur, gefühlter Temperatur, Regenwahrscheinlichkeit und -menge, Wind, Böen und Richtung je Stunde." },
        { q: "Kann ich die Stundendaten exportieren?", a: "Ja. Die vollständige Stundentabelle bietet einen CSV-Export, sodass Sie die Werte in einer Tabellenkalkulation öffnen oder in eigene Auswertungen einspeisen können." },
        { q: "Wie oft wird aktualisiert?", a: "Sie aktualisiert sich automatisch aus dem neuesten numerischen Wettermodell-Lauf über Open-Meteo für Ihren genauen Ort." },
      ],
    },
  },
  longrange: {
    app: {
      name: "Long-Range Forecast",
      path: "/long-range-forecast",
      description:
        "The long-range 35-day weather outlook for your location: ensemble temperature and precipitation trends with a confidence cone that widens as the forecast reaches further out.",
      features: [
        "35-day ensemble temperature trend",
        "Precipitation outlook",
        "Confidence cone (uncertainty grows with range)",
        "Warm / cold / wet spells at a glance",
      ],
    },
    intro: {
      en: {
        lead: "The long-range view extends the outlook to 35 days for your location using an ensemble — many model runs at once — and, crucially, shows how confident it is. A widening confidence cone makes clear that the far end is a signal, not a promise, so you can plan without over-trusting the last weeks. Three themes:",
        groups: [
          { label: "35-day trend", text: "Ensemble temperature trend out to 35 days, so you can see the shape of the weeks ahead rather than a single deterministic line." },
          { label: "Precipitation outlook", text: "The wet-and-dry tendency across the range, to spot extended rainy or settled spells early." },
          { label: "Confidence", text: "A cone that widens with lead time, honestly showing where the outlook is firm and where it is only a trend." },
        ],
      },
      de: {
        lead: "Die Langzeit-Ansicht erweitert den Ausblick auf 35 Tage für Ihren Ort mithilfe eines Ensembles — vieler Modellläufe zugleich — und zeigt entscheidend, wie sicher er ist. Ein sich weitender Konfidenz-Trichter macht klar, dass das ferne Ende ein Signal ist, kein Versprechen, sodass Sie planen können, ohne den letzten Wochen zu sehr zu vertrauen. Drei Themen:",
        groups: [
          { label: "35-Tage-Trend", text: "Ensemble-Temperaturtrend bis 35 Tage — so sehen Sie die Form der kommenden Wochen statt einer einzelnen deterministischen Linie." },
          { label: "Niederschlags-Ausblick", text: "Die Nass-/Trocken-Tendenz über den Zeitraum, um länger anhaltende Regen- oder ruhige Phasen früh zu erkennen." },
          { label: "Konfidenz", text: "Ein Trichter, der mit der Vorlaufzeit breiter wird und ehrlich zeigt, wo der Ausblick belastbar ist und wo nur ein Trend." },
        ],
      },
    },
    faq: {
      en: [
        { q: "How reliable is a 35-day forecast?", a: "The first several days are the most reliable; accuracy decreases with lead time. That is why the view shows an ensemble with a confidence cone that widens toward day 35 — treat the far end as a trend, not a precise prediction." },
        { q: "What does the confidence cone mean?", a: "It visualises forecast uncertainty: a narrow band means the ensemble members largely agree, a wide band means they diverge. The band naturally widens the further out the outlook reaches." },
        { q: "Where does the data come from?", a: "The ensemble trend is computed from numerical weather-model data via Open-Meteo and refreshes automatically for your exact location." },
      ],
      de: [
        { q: "Wie zuverlässig ist eine 35-Tage-Vorhersage?", a: "Die ersten Tage sind am zuverlässigsten; die Genauigkeit nimmt mit der Vorlaufzeit ab. Deshalb zeigt die Ansicht ein Ensemble mit einem Konfidenz-Trichter, der sich zu Tag 35 hin weitet — behandeln Sie das ferne Ende als Trend, nicht als präzise Vorhersage." },
        { q: "Was bedeutet der Konfidenz-Trichter?", a: "Er visualisiert die Vorhersage-Unsicherheit: ein schmales Band heißt weitgehende Übereinstimmung der Ensemble-Mitglieder, ein breites Band Divergenz. Das Band weitet sich naturgemäß, je weiter der Ausblick reicht." },
        { q: "Woher stammen die Daten?", a: "Der Ensemble-Trend wird aus numerischen Wettermodell-Daten über Open-Meteo berechnet und aktualisiert sich automatisch für Ihren genauen Ort." },
      ],
    },
  },
  map: {
    app: {
      name: "Weather Map",
      path: "/weather-map",
      description:
        "Interactive weather map: animated precipitation radar plus wind, temperature and cloud overlays on a global basemap, with city markers and shareable deep links.",
      features: [
        "Animated precipitation radar",
        "Wind, temperature & cloud overlays",
        "Interactive pan & zoom (WebGL)",
        "Shareable ?style & ?overlay deep links",
      ],
    },
    intro: {
      en: {
        lead: "The weather map puts precipitation, temperature and other layers on an interactive, worldwide basemap you can pan and zoom. Basemap style and weather overlay are independent, and every view is a shareable link — send a friend the exact map you are looking at. Three themes:",
        groups: [
          { label: "Overlays", text: "Animated precipitation radar plus wind, temperature and cloud layers you can switch on over any region to see the pattern, not just a single point." },
          { label: "Cities", text: "City markers with live conditions so the map doubles as a quick multi-city glance." },
          { label: "Shareable views", text: "Style, overlay and highlighted cities are encoded in the URL, so any map state can be bookmarked or shared." },
        ],
      },
      de: {
        lead: "Die Wetterkarte legt animiertes Niederschlagsradar sowie Wind-, Temperatur- und Wolkenschichten auf eine interaktive, weltweite Grundkarte, die Sie verschieben und zoomen können. Kartenstil und Wetter-Overlay sind unabhängig, und jede Ansicht ist ein teilbarer Link — schicken Sie jemandem genau die Karte, die Sie sehen. Drei Themen:",
        groups: [
          { label: "Overlays", text: "Animiertes Niederschlagsradar sowie Wind-, Temperatur- und Wolkenschichten, die Sie über jede Region einschalten können, um das Muster zu sehen, nicht nur einen Punkt." },
          { label: "Städte", text: "Städte-Marker mit Live-Bedingungen — so dient die Karte zugleich als schneller Mehr-Städte-Blick." },
          { label: "Teilbare Ansichten", text: "Stil, Overlay und markierte Städte stehen in der URL, sodass jeder Kartenzustand als Lesezeichen gespeichert oder geteilt werden kann." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What layers can the weather map show?", a: "It overlays animated precipitation radar plus wind, temperature and cloud layers on an interactive worldwide basemap, with city markers for live conditions. Basemap style and weather overlay are independent axes you can combine freely." },
        { q: "Can I share a specific map view?", a: "Yes. The chosen style, overlay and highlighted cities are stored in the URL, so you can bookmark or send a link that reopens the exact same map." },
        { q: "Where does the map data come from?", a: "Weather layers and city conditions are computed from numerical weather-model data via Open-Meteo; the basemap is a standard vector map." },
        { q: "Is this real radar or a forecast?", a: "The precipitation layer is a model-based, radar-style analysis rather than the raw sweep of a single national radar station — it is computed from global weather models (Open-Meteo), which gives consistent, worldwide coverage. For the official radar mosaic of a specific country, use that nation's meteorological service." },
      ],
      de: [
        { q: "Welche Schichten kann die Wetterkarte zeigen?", a: "Sie legt animiertes Niederschlagsradar sowie Wind-, Temperatur- und Wolkenschichten auf eine interaktive weltweite Grundkarte, mit Städte-Markern für Live-Bedingungen. Kartenstil und Wetter-Overlay sind unabhängige Achsen, die Sie frei kombinieren können." },
        { q: "Kann ich eine bestimmte Kartenansicht teilen?", a: "Ja. Der gewählte Stil, das Overlay und die markierten Städte stehen in der URL, sodass Sie einen Link speichern oder senden können, der genau dieselbe Karte wieder öffnet." },
        { q: "Woher stammen die Kartendaten?", a: "Wetterschichten und Städte-Bedingungen werden aus numerischen Wettermodell-Daten über Open-Meteo berechnet; die Grundkarte ist eine übliche Vektorkarte." },
        { q: "Ist das echtes Radar oder eine Vorhersage?", a: "Die Niederschlagsschicht ist eine modellbasierte, radarähnliche Analyse und nicht der Rohabtast einer einzelnen nationalen Radarstation — sie wird aus globalen Wettermodellen (Open-Meteo) berechnet, was konsistente, weltweite Abdeckung liefert. Für das offizielle Radarmosaik eines bestimmten Landes nutzen Sie den dortigen Wetterdienst." },
      ],
    },
  },
  "air-quality": {
    app: {
      name: "Air Quality",
      description:
        "Air quality for any city: the European Air Quality Index plus live PM2.5, PM10, NO₂, O₃ and SO₂ concentrations, with a clear health read and a 24-hour trend.",
      features: [
        "European Air Quality Index (EAQI)",
        "PM2.5, PM10, NO₂, O₃ & SO₂ levels",
        "Plain-language health guidance",
        "24-hour pollutant trend",
      ],
    },
    intro: {
      en: {
        lead: "The air quality view turns raw pollutant readings into a single, health-focused index, so you can decide at a glance whether to open the windows, go for a run or keep sensitive family members indoors. It leads with the overall index, then the pollutant driving it. Three things to check:",
        groups: [
          { label: "The overall index", text: "The European Air Quality Index bands the air from good to extremely poor, combining all the major pollutants into one number you can act on." },
          { label: "The dominant pollutant", text: "The single pollutant pushing the index highest — usually PM2.5, ozone or nitrogen dioxide — so you know what you are actually breathing." },
          { label: "The 24-hour trend", text: "How the air has changed over the last day, so you can tell whether conditions are clearing or getting worse." },
        ],
      },
      de: {
        lead: "Die Luftqualitäts-Ansicht macht aus rohen Schadstoffwerten einen einzigen, gesundheitsorientierten Index, damit du auf einen Blick entscheidest, ob du lüften, joggen oder empfindliche Familienmitglieder drinnen lassen solltest. Sie führt mit dem Gesamtindex, dann dem treibenden Schadstoff. Drei Dinge zum Prüfen:",
        groups: [
          { label: "Der Gesamtindex", text: "Der Europäische Luftqualitätsindex stuft die Luft von gut bis extrem schlecht ein und fasst alle wichtigen Schadstoffe zu einer handlungsrelevanten Zahl zusammen." },
          { label: "Der dominante Schadstoff", text: "Der einzelne Schadstoff, der den Index am höchsten treibt — meist Feinstaub PM2.5, Ozon oder Stickstoffdioxid — damit du weißt, was du tatsächlich einatmest." },
          { label: "Der 24-Stunden-Trend", text: "Wie sich die Luft im letzten Tag verändert hat, sodass du erkennst, ob es besser oder schlechter wird." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What is the European Air Quality Index?", a: "The European Air Quality Index (EAQI) combines the main pollutants — particulate matter, ozone, nitrogen dioxide and sulphur dioxide — into a single band from good to extremely poor, set by the pollutant in the worst class, so you get one clear health read." },
        { q: "Which pollutants affect air quality the most?", a: "Fine particulate matter (PM2.5), ground-level ozone and nitrogen dioxide are usually the biggest drivers. The view shows each one and highlights the dominant pollutant setting the overall index." },
        { q: "Where does the air quality data come from?", a: "It is drawn from the CAMS European air-quality model via Open-Meteo, which provides consistent, global model-based estimates rather than relying on a single nearby monitoring station." },
      ],
      de: [
        { q: "Was ist der Europäische Luftqualitätsindex?", a: "Der Europäische Luftqualitätsindex (EAQI) fasst die wichtigsten Schadstoffe — Feinstaub, Ozon, Stickstoffdioxid und Schwefeldioxid — zu einer einzigen Stufe von gut bis extrem schlecht zusammen, bestimmt vom Schadstoff in der schlechtesten Klasse, sodass du einen klaren Gesundheitswert erhältst." },
        { q: "Welche Schadstoffe beeinflussen die Luftqualität am stärksten?", a: "Feinstaub (PM2.5), bodennahes Ozon und Stickstoffdioxid sind meist die größten Treiber. Die Ansicht zeigt jeden einzeln und hebt den dominanten Schadstoff hervor, der den Gesamtindex bestimmt." },
        { q: "Woher stammen die Luftqualitätsdaten?", a: "Sie stammen aus dem CAMS-Europa-Luftqualitätsmodell über Open-Meteo, das konsistente, globale modellbasierte Schätzungen liefert, statt sich auf eine einzelne nahe Messstation zu verlassen." },
      ],
    },
  },
  "flood-risk": {
    app: {
      name: "Flood Risk",
      description:
        "River flood risk for any place worldwide: current simulated discharge, deviation from the seasonal normal, 7/30/90-day trend, the GloFAS ensemble spread, seasonal flood risk and historical return levels — model guidance, not an official warning.",
      features: [
        "Current river discharge vs. the seasonal normal",
        "7 / 30 / 90-day trend & ensemble spread",
        "Seasonal flood risk from GloFAS return levels",
        "Historical percentiles (1990s–2024 record)",
      ],
    },
    intro: {
      en: {
        lead: "The flood-risk view turns the GloFAS hydrological model into a plain read on the river running through a place: how high it is flowing right now, how that compares with its own history, and whether the ensemble forecast is heading toward flood levels. It is model guidance for early awareness — never a substitute for an official warning. Three things to check:",
        groups: [
          { label: "Where the river stands", text: "The current simulated discharge against the seasonal normal and its full historical range, so you can see at a glance whether the river is low, normal or running high." },
          { label: "Where it is heading", text: "The 7-, 30- and 90-day trend plus the 50-member ensemble spread, so a rising river and a widening band of uncertainty are both visible." },
          { label: "The flood context", text: "Seasonal flood risk judged against the 2-, 5- and 20-year return levels estimated from the model's own history — with official warnings kept clearly separate and paramount." },
        ],
      },
      de: {
        lead: "Die Hochwasserrisiko-Ansicht übersetzt das GloFAS-Hydrologiemodell in eine klare Aussage über den Fluss eines Ortes: wie hoch er gerade führt, wie das im Vergleich zu seiner Geschichte ist und ob die Ensemble-Prognose auf Hochwasserniveaus zusteuert. Es ist eine modellgestützte Orientierung zur Früherkennung — niemals ein Ersatz für eine amtliche Warnung. Drei Dinge zum Prüfen:",
        groups: [
          { label: "Wo der Fluss steht", text: "Der aktuelle simulierte Abfluss gegenüber dem saisonalen Mittel und der gesamten historischen Spanne — auf einen Blick erkennbar, ob der Fluss niedrig, normal oder hoch führt." },
          { label: "Wohin er sich entwickelt", text: "Der 7-, 30- und 90-Tage-Trend sowie die Spanne des 50-köpfigen Ensembles, sodass ein steigender Fluss und eine wachsende Unsicherheit beide sichtbar werden." },
          { label: "Der Hochwasser-Kontext", text: "Das saisonale Hochwasserrisiko gemessen an den aus der Modellgeschichte geschätzten 2-, 5- und 20-jährlichen Wiederkehrniveaus — amtliche Warnungen bleiben klar getrennt und vorrangig." },
        ],
      },
    },
    faq: {
      en: [
        { q: "Does this replace official flood warnings?", a: "No. This view shows simulated river discharge from the GloFAS model for context and early awareness. Official flood warnings, evacuation orders and safety decisions always come from your national flood authority and civil-protection service and take precedence." },
        { q: "How is the flood risk worked out?", a: "It compares the near-term ensemble forecast against 2-, 5- and 20-year flood return levels estimated from the river's own multi-decade record. A plausible flow reaching a return level within the next month raises the risk band." },
        { q: "Which rivers and places are covered?", a: "Any place worldwide with a modelled river channel nearby. Readings snap to the nearest GloFAS main-channel cell, so a town a few kilometres from a river still gets that river's discharge." },
      ],
      de: [
        { q: "Ersetzt dies amtliche Hochwasserwarnungen?", a: "Nein. Diese Ansicht zeigt den simulierten Flussabfluss aus dem GloFAS-Modell zur Einordnung und Früherkennung. Amtliche Hochwasserwarnungen, Evakuierungsanordnungen und Sicherheitsentscheidungen kommen stets von Ihrer nationalen Hochwasserbehörde und dem Katastrophenschutz und haben Vorrang." },
        { q: "Wie wird das Hochwasserrisiko ermittelt?", a: "Es vergleicht die kurzfristige Ensemble-Prognose mit den 2-, 5- und 20-jährlichen Wiederkehrniveaus, die aus der jahrzehntelangen Aufzeichnung des Flusses geschätzt werden. Erreicht ein plausibler Abfluss im nächsten Monat ein Wiederkehrniveau, steigt die Risikostufe." },
        { q: "Welche Flüsse und Orte sind abgedeckt?", a: "Jeder Ort weltweit mit einem modellierten Flusslauf in der Nähe. Die Werte rasten auf die nächste GloFAS-Hauptlaufzelle ein, sodass auch ein Ort einige Kilometer vom Fluss dessen Abfluss erhält." },
      ],
    },
  },
  "river-weather": {
    app: {
      name: "River Weather",
      description:
        "River conditions for any place worldwide: current discharge, flow versus the seasonal normal, 7/30/90-day trend, the GloFAS ensemble forecast and the monthly flow pattern from a multi-decade record.",
      features: [
        "Current river discharge (m³/s)",
        "Flow vs. seasonal normal & historical percentile",
        "50-member ensemble forecast spread",
        "Monthly high-water / low-water pattern",
      ],
    },
    intro: {
      en: {
        lead: "The river-weather view shows how full the river running through a place is flowing, and how that compares with its normal rhythm through the year. It reads the GloFAS hydrological model — the same data behind the flood view — but framed around everyday flow rather than flood risk. Three things to check:",
        groups: [
          { label: "How full it is running", text: "The current discharge in cubic metres per second against the seasonal normal, so a river swollen by rain or drawn down by drought is immediately clear." },
          { label: "The trend & outlook", text: "The 7-, 30- and 90-day trend and the ensemble forecast spread, so you can see whether flows are rising, falling or steady and how confident the model is." },
          { label: "The yearly rhythm", text: "The month-by-month flow pattern from the historical record — when high-water and low-water seasons fall for this particular river." },
        ],
      },
      de: {
        lead: "Die Flusswetter-Ansicht zeigt, wie voll der Fluss eines Ortes führt und wie das im Vergleich zu seinem normalen Jahresrhythmus ist. Sie liest das GloFAS-Hydrologiemodell — dieselben Daten wie die Hochwasser-Ansicht —, jedoch auf den alltäglichen Abfluss statt auf das Hochwasserrisiko ausgerichtet. Drei Dinge zum Prüfen:",
        groups: [
          { label: "Wie voll er führt", text: "Der aktuelle Abfluss in Kubikmetern pro Sekunde gegenüber dem saisonalen Mittel — ein durch Regen angeschwollener oder durch Dürre abgesenkter Fluss ist sofort erkennbar." },
          { label: "Trend & Ausblick", text: "Der 7-, 30- und 90-Tage-Trend und die Ensemble-Prognosespanne zeigen, ob der Abfluss steigt, fällt oder gleich bleibt und wie sicher das Modell ist." },
          { label: "Der Jahresrhythmus", text: "Der monatliche Abflussverlauf aus der historischen Aufzeichnung — wann Hoch- und Niedrigwassersaison für genau diesen Fluss liegen." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What is river discharge?", a: "River discharge is the volume of water passing a point every second, measured in cubic metres per second (m³/s). It rises with rain and snowmelt and falls in dry spells, so it is a direct measure of how full the river is running." },
        { q: "Is this an official river gauge?", a: "No. The figures are simulated by the GloFAS hydrological model via Open-Meteo, not read from a physical gauge. They are consistent worldwide and updated daily, but for official levels and warnings consult your national hydrological service." },
        { q: "How far ahead does the forecast go?", a: "The GloFAS ensemble runs out to about seven months. The view shows the near-term spread in detail and uses the full horizon for the seasonal pattern, with uncertainty widening the further ahead you look." },
      ],
      de: [
        { q: "Was ist Flussabfluss?", a: "Der Flussabfluss ist das Wasservolumen, das jede Sekunde einen Punkt passiert, gemessen in Kubikmetern pro Sekunde (m³/s). Er steigt mit Regen und Schneeschmelze und sinkt in Trockenphasen — ein direktes Maß dafür, wie voll der Fluss läuft." },
        { q: "Ist das ein amtlicher Flusspegel?", a: "Nein. Die Werte werden vom GloFAS-Hydrologiemodell über Open-Meteo simuliert, nicht an einem physischen Pegel gemessen. Sie sind weltweit konsistent und täglich aktualisiert; für amtliche Pegel und Warnungen wenden Sie sich an Ihren nationalen hydrologischen Dienst." },
        { q: "Wie weit reicht die Prognose?", a: "Das GloFAS-Ensemble reicht bis etwa sieben Monate. Die Ansicht zeigt die kurzfristige Spanne im Detail und nutzt den vollen Horizont für den saisonalen Verlauf, wobei die Unsicherheit mit der Vorlaufzeit wächst." },
      ],
    },
  },
  pollen: {
    app: {
      name: "Pollen Forecast",
      description:
        "Pollen forecast for any place in Europe: grass, birch, alder, mugwort, ragweed and olive pollen with a clear low-to-high allergy risk and a multi-day outlook.",
      features: [
        "Grass, birch, alder, mugwort, ragweed & olive pollen",
        "Low → very high allergy-risk banding",
        "Multi-day pollen outlook",
        "Powered by the CAMS European model",
      ],
    },
    intro: {
      en: {
        lead: "The pollen forecast shows how much pollen from the main allergenic plants is in the air, so hay-fever sufferers can plan the day around the count instead of being caught out. It covers Europe using the CAMS air-quality model. Three things to check:",
        groups: [
          { label: "Which pollen is high", text: "Grass, birch, alder, mugwort, ragweed and olive pollen are tracked separately, so you can see exactly which allergen is driving your symptoms today." },
          { label: "Today's risk level", text: "Each pollen type is banded from low to very high, turning raw grain counts into an at-a-glance allergy risk you can act on." },
          { label: "The days ahead", text: "A multi-day outlook shows whether the count is rising or easing, so you can time medication, laundry and outdoor plans." },
        ],
      },
      de: {
        lead: "Der Pollenflug zeigt, wie viel Pollen der wichtigsten Allergiepflanzen in der Luft ist, damit Heuschnupfen-Geplagte den Tag nach der Belastung planen können, statt überrascht zu werden. Er deckt Europa über das CAMS-Luftqualitätsmodell ab. Drei Dinge zum Prüfen:",
        groups: [
          { label: "Welcher Pollen ist hoch", text: "Gräser-, Birken-, Erlen-, Beifuß-, Ambrosia- und Olivenpollen werden getrennt erfasst, sodass du genau siehst, welches Allergen deine Symptome heute treibt." },
          { label: "Heutige Risikostufe", text: "Jede Pollenart wird von niedrig bis sehr hoch eingestuft — rohe Pollenzahlen werden zu einem klaren Allergierisiko auf einen Blick." },
          { label: "Die nächsten Tage", text: "Ein Mehrtages-Ausblick zeigt, ob die Belastung steigt oder nachlässt — ideal, um Medikamente, Wäsche und Outdoor-Pläne zu timen." },
        ],
      },
    },
    faq: {
      en: [
        { q: "Which pollen types does the forecast cover?", a: "It tracks the main allergenic pollens — grass, birch, alder, mugwort, ragweed and olive — each with its own concentration and risk level, because different people react to different plants." },
        { q: "How is the pollen risk level worked out?", a: "Grain concentrations from the CAMS European model are banded into low, moderate, high and very high, so you get an actionable risk rather than a raw number that is hard to interpret." },
        { q: "Where is the pollen forecast available?", a: "Pollen data comes from the CAMS European ensemble, so coverage is strongest across Europe; outside that domain the forecast is not shown rather than guessed." },
      ],
      de: [
        { q: "Welche Pollenarten deckt die Vorhersage ab?", a: "Erfasst werden die wichtigsten Allergiepollen — Gräser, Birke, Erle, Beifuß, Ambrosia und Olive — jeweils mit eigener Konzentration und Risikostufe, da Menschen unterschiedlich auf verschiedene Pflanzen reagieren." },
        { q: "Wie wird die Pollen-Risikostufe bestimmt?", a: "Die Pollenkonzentrationen des CAMS-Europa-Modells werden in niedrig, mäßig, hoch und sehr hoch eingeteilt, sodass du ein handlungsrelevantes Risiko erhältst statt einer schwer deutbaren Rohzahl." },
        { q: "Wo ist der Pollenflug verfügbar?", a: "Die Pollendaten stammen aus dem CAMS-Europa-Ensemble, daher ist die Abdeckung in Europa am stärksten; außerhalb dieses Gebiets wird die Vorhersage nicht angezeigt statt geraten." },
      ],
    },
  },
  outlook: {
    app: {
      name: "16-Day Country Outlook",
      path: "/weather-map-forecast",
      description:
        "A country-wide 16-day weather outlook: daily highs, lows, conditions and rain chance as a shareable heatmap for any country and day.",
      features: [
        "Country-wide 16-day heatmap",
        "Daily highs, lows & conditions",
        "Rain chance per day",
        "Shareable per-country, per-day URLs",
      ],
    },
    intro: {
      en: {
        lead: "The outlook view gives a whole country's next 16 days at a glance — a heatmap of daily highs, lows, conditions and rain chance, with a shareable URL for each country and day. It is the view for deciding when and where a trip works, not just what today holds. Three themes:",
        groups: [
          { label: "16-day heatmap", text: "The fortnight ahead laid out as a colour heatmap, so warm and cold spells across the country jump out immediately." },
          { label: "Daily detail", text: "Highs, lows, conditions and rain chance for each day, without losing the big picture." },
          { label: "Shareable links", text: "Each country and day has its own URL (e.g. /outlook/<country>/tomorrow), so a specific outlook can be bookmarked or sent." },
        ],
      },
      de: {
        lead: "Die Outlook-Ansicht zeigt die nächsten 16 Tage eines ganzen Landes auf einen Blick — eine Heatmap aus täglichen Höchst-, Tiefstwerten, Bedingungen und Regenchance, mit teilbarer URL je Land und Tag. Es ist die Ansicht, um zu entscheiden, wann und wo eine Reise passt, nicht nur was heute ansteht. Drei Themen:",
        groups: [
          { label: "16-Tage-Heatmap", text: "Die kommenden zwei Wochen als Farb-Heatmap, sodass warme und kalte Phasen im ganzen Land sofort auffallen." },
          { label: "Tagesdetail", text: "Höchst-, Tiefstwerte, Bedingungen und Regenchance je Tag, ohne das Gesamtbild zu verlieren." },
          { label: "Teilbare Links", text: "Jedes Land und jeder Tag hat eine eigene URL (z. B. /outlook/<land>/tomorrow), sodass ein bestimmter Ausblick gespeichert oder gesendet werden kann." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What does the 16-day outlook show?", a: "It shows a country-wide heatmap of the next 16 days — daily highs, lows, conditions and rain chance — so you can compare days and regions at a glance rather than one location at a time." },
        { q: "Can I link to a specific country and day?", a: "Yes. The outlook uses shareable URLs like /outlook/<country> and /outlook/<country>/tomorrow, so any country-and-day view can be bookmarked or shared." },
        { q: "How reliable is the far end of the outlook?", a: "As with any extended forecast, the first days are most reliable and confidence decreases toward day 16. Treat the later days as a trend for planning rather than a precise prediction." },
      ],
      de: [
        { q: "Was zeigt der 16-Tage-Ausblick?", a: "Er zeigt eine landesweite Heatmap der nächsten 16 Tage — tägliche Höchst-, Tiefstwerte, Bedingungen und Regenchance — sodass Sie Tage und Regionen auf einen Blick vergleichen können statt einen Ort nach dem anderen." },
        { q: "Kann ich auf ein bestimmtes Land und einen Tag verlinken?", a: "Ja. Der Ausblick nutzt teilbare URLs wie /outlook/<land> und /outlook/<land>/tomorrow, sodass jede Land-und-Tag-Ansicht gespeichert oder geteilt werden kann." },
        { q: "Wie zuverlässig ist das ferne Ende des Ausblicks?", a: "Wie bei jeder erweiterten Vorhersage sind die ersten Tage am zuverlässigsten und die Sicherheit nimmt zu Tag 16 hin ab. Behandeln Sie die späteren Tage als Trend zur Planung, nicht als präzise Vorhersage." },
      ],
    },
  },
  severe: {
    app: {
      name: "Severe Weather & Alerts",
      path: "/severe-weather",
      description:
        "Severe weather and official warnings: active alerts from national agencies plus storm, wind and heat risk for your location.",
      features: [
        "Official alerts (DWD, NWS, JMA, MeteoAlarm)",
        "Storm, wind & heat risk",
        "Severity and validity windows",
        "Location-based, auto-refreshing",
      ],
    },
    intro: {
      en: {
        lead: "The severe weather view brings together official warnings from national meteorological agencies and a model-based risk read for your location, so a single glance tells you whether the hours ahead need attention. It leads with active alerts, then the underlying storm, wind and heat risk. Three themes:",
        groups: [
          { label: "Official alerts", text: "Active warnings sourced from national agencies (DWD, NWS, JMA and MeteoAlarm across Europe), with severity and the time window they cover." },
          { label: "Storm & wind risk", text: "A model-based read of thunderstorm energy and damaging-wind potential, so you see risk building before a warning is issued." },
          { label: "Heat & more", text: "Heat stress and other hazard signals that complement the official alerts for a fuller picture." },
        ],
      },
      de: {
        lead: "Die Unwetter-Ansicht bündelt amtliche Warnungen nationaler Wetterdienste und eine modellbasierte Risiko-Einschätzung für Ihren Ort, sodass ein Blick genügt, um zu wissen, ob die kommenden Stunden Aufmerksamkeit brauchen. Sie führt mit aktiven Warnungen, dann das zugrunde liegende Sturm-, Wind- und Hitzerisiko. Drei Themen:",
        groups: [
          { label: "Amtliche Warnungen", text: "Aktive Warnungen von nationalen Diensten (DWD, NWS, JMA sowie MeteoAlarm in Europa), mit Schwere und dem abgedeckten Zeitfenster." },
          { label: "Sturm- & Windrisiko", text: "Eine modellbasierte Einschätzung von Gewitterenergie und Sturmschadenpotenzial — so sehen Sie Risiko wachsen, bevor eine Warnung ergeht." },
          { label: "Hitze & mehr", text: "Hitzestress und weitere Gefahrensignale, die die amtlichen Warnungen zu einem vollständigeren Bild ergänzen." },
        ],
      },
    },
    faq: {
      en: [
        { q: "Where do the official weather warnings come from?", a: "Alerts are sourced from national agencies — DWD (Germany), NWS (USA), JMA (Japan) and MeteoAlarm across Europe — with derived signals elsewhere. Each alert shows its severity and the time window it covers." },
        { q: "Is this an official warning service?", a: "It aggregates and displays official warnings alongside a model-based risk read for convenience, but for life-safety decisions always follow the guidance of your national weather service and local authorities." },
        { q: "How often does it update?", a: "It refreshes automatically for your location, pulling the latest alerts and recomputing the model-based risk from the newest weather-model run." },
        { q: "What do the yellow, orange and red weather warning levels mean?", a: "Most European services use a four-colour scale. Green means no particular awareness is needed. Yellow means be aware — the weather could disrupt everyday activities. Orange means be prepared for dangerous weather that can cause damage and disruption. Red means take action — very dangerous, potentially life-threatening conditions are expected. The colour reflects how severe and how likely the event is." },
        { q: "What should I do during a red weather warning?", a: "A red warning signals extreme, potentially life-threatening weather. Avoid travel and time outdoors, follow the instructions of local authorities and your national weather service, secure loose objects, and stay away from flooded roads, the coast during storms and trees or power lines in high winds." },
      ],
      de: [
        { q: "Woher stammen die amtlichen Wetterwarnungen?", a: "Warnungen stammen von nationalen Diensten — DWD (Deutschland), NWS (USA), JMA (Japan) und MeteoAlarm in Europa — mit abgeleiteten Signalen anderswo. Jede Warnung zeigt ihre Schwere und das abgedeckte Zeitfenster." },
        { q: "Ist das ein amtlicher Warndienst?", a: "Es bündelt und zeigt amtliche Warnungen zusammen mit einer modellbasierten Risiko-Einschätzung zur Bequemlichkeit, aber für lebenswichtige Entscheidungen folgen Sie stets den Hinweisen Ihres nationalen Wetterdienstes und der örtlichen Behörden." },
        { q: "Wie oft wird aktualisiert?", a: "Es aktualisiert sich automatisch für Ihren Ort, ruft die neuesten Warnungen ab und berechnet das modellbasierte Risiko aus dem neuesten Modelllauf neu." },
        { q: "Was bedeuten die Warnstufen Gelb, Orange und Rot?", a: "Die meisten europäischen Dienste nutzen eine vierstufige Farbskala. Grün bedeutet, es ist keine besondere Aufmerksamkeit nötig. Gelb heißt aufmerksam sein — das Wetter kann den Alltag beeinträchtigen. Orange heißt vorbereitet sein auf gefährliches Wetter mit möglichen Schäden und Störungen. Rot heißt handeln — es werden sehr gefährliche, potenziell lebensbedrohliche Bedingungen erwartet. Die Farbe spiegelt wider, wie schwer und wie wahrscheinlich das Ereignis ist." },
        { q: "Was sollte ich bei einer roten Unwetterwarnung tun?", a: "Eine rote Warnung steht für extremes, potenziell lebensbedrohliches Wetter. Vermeiden Sie Reisen und Aufenthalte im Freien, folgen Sie den Anweisungen der örtlichen Behörden und Ihres Wetterdienstes, sichern Sie lose Gegenstände und meiden Sie überflutete Straßen, die Küste bei Sturm sowie Bäume und Stromleitungen bei starkem Wind." },
      ],
    },
  },
  travel: {
    app: {
      name: "Travel Weather",
      path: "/travel-weather",
      description:
        "Travel weather explorer: find where the weather is best right now across cities, beaches and ski resorts, and compare destinations for your trip.",
      features: [
        "Best weather right now (cities, beaches, ski)",
        "Compare destinations side by side",
        "Nearby places and quick picks",
        "Trip-friendly comfort ranking",
      ],
    },
    intro: {
      en: {
        lead: "The travel view answers a different question from a normal forecast: not what the weather is here, but where it is good right now. It ranks cities, beaches and ski resorts by live conditions and lets you compare candidates, so the destination comes to you. Three themes:",
        groups: [
          { label: "Best right now", text: "Live \"best weather today\" quick picks across cities, beaches and ski resorts, so a great-weather destination surfaces instantly." },
          { label: "Compare", text: "Put candidate destinations side by side on the conditions that matter for a trip — warmth, sunshine and rain." },
          { label: "Nearby & explore", text: "Discover places near a point of interest, ranked by how pleasant the weather is for being outdoors." },
        ],
      },
      de: {
        lead: "Die Reise-Ansicht beantwortet eine andere Frage als eine normale Vorhersage: nicht, wie das Wetter hier ist, sondern wo es gerade gut ist. Sie rankt Städte, Strände und Skigebiete nach Live-Bedingungen und lässt Sie Kandidaten vergleichen, sodass das Ziel zu Ihnen kommt. Drei Themen:",
        groups: [
          { label: "Gerade am besten", text: "Live-Schnellauswahl „bestes Wetter heute“ über Städte, Strände und Skigebiete, sodass ein Schönwetter-Ziel sofort auftaucht." },
          { label: "Vergleichen", text: "Kandidaten-Ziele nebeneinander bei den Größen, die für eine Reise zählen — Wärme, Sonne und Regen." },
          { label: "In der Nähe & entdecken", text: "Entdecken Sie Orte nahe einem Interessenpunkt, gerankt danach, wie angenehm das Wetter für draußen ist." },
        ],
      },
    },
    faq: {
      en: [
        { q: "How does the travel view decide where the weather is best?", a: "It ranks cities, beaches and ski resorts by live conditions — warmth, sunshine, rain and wind — using the same numerical weather models as the forecast, so the ranking reflects the current situation, not averages." },
        { q: "Can I compare destinations?", a: "Yes. You can place candidate destinations side by side on the conditions that matter for a trip and see nearby places ranked by how pleasant they are right now." },
        { q: "Where does the data come from?", a: "All conditions and rankings are computed from numerical weather-model data via Open-Meteo and refresh automatically." },
      ],
      de: [
        { q: "Wie entscheidet die Reise-Ansicht, wo das Wetter am besten ist?", a: "Sie rankt Städte, Strände und Skigebiete nach Live-Bedingungen — Wärme, Sonne, Regen und Wind — mit denselben numerischen Wettermodellen wie die Vorhersage, sodass das Ranking die aktuelle Lage widerspiegelt, nicht Mittelwerte." },
        { q: "Kann ich Ziele vergleichen?", a: "Ja. Sie können Kandidaten-Ziele nebeneinander bei den reise-relevanten Größen betrachten und Orte in der Nähe sehen, gerankt danach, wie angenehm sie gerade sind." },
        { q: "Woher stammen die Daten?", a: "Alle Bedingungen und Rankings werden aus numerischen Wettermodell-Daten über Open-Meteo berechnet und aktualisieren sich automatisch." },
      ],
    },
  },
  copilot: {
    app: {
      name: "Weather Copilot",
      path: "/weather-copilot",
      description:
        "An AI weather assistant: ask plain-language questions about the forecast and get direct answers plus practical recommendations for your day.",
      features: [
        "Plain-language weather questions",
        "Direct answers from live forecast data",
        "Practical day recommendations",
        "Grounded in numerical weather models",
      ],
    },
    intro: {
      en: {
        lead: "The weather copilot lets you ask about the forecast in plain language — \"do I need an umbrella this afternoon?\", \"best day to paint the fence this week?\" — and answers from live model data instead of making you read a chart. Alongside answers it surfaces practical recommendations for your day. Three themes:",
        groups: [
          { label: "Ask anything", text: "Natural-language questions about temperature, rain, wind or the best time for an activity, answered directly." },
          { label: "Grounded answers", text: "Responses are based on the same live numerical weather-model data as the rest of the app, not guesswork." },
          { label: "Recommendations", text: "Practical suggestions for the day — when to head out, what to bring — derived from the current forecast." },
        ],
      },
      de: {
        lead: "Der Wetter-Copilot lässt Sie in normaler Sprache nach der Vorhersage fragen — „brauche ich heute Nachmittag einen Schirm?“, „bester Tag diese Woche zum Zaunstreichen?“ — und antwortet aus Live-Modelldaten, statt Sie ein Diagramm lesen zu lassen. Neben Antworten zeigt er praktische Empfehlungen für Ihren Tag. Drei Themen:",
        groups: [
          { label: "Alles fragen", text: "Fragen in natürlicher Sprache zu Temperatur, Regen, Wind oder dem besten Zeitpunkt für eine Aktivität, direkt beantwortet." },
          { label: "Fundierte Antworten", text: "Antworten beruhen auf denselben Live-Wettermodell-Daten wie der Rest der App, nicht auf Raten." },
          { label: "Empfehlungen", text: "Praktische Vorschläge für den Tag — wann losgehen, was mitnehmen — aus der aktuellen Vorhersage abgeleitet." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What can I ask the weather copilot?", a: "Ask anything about the forecast in plain language — whether you need an umbrella, the best day for an outdoor task, when the wind eases — and it answers directly from live model data for your location." },
        { q: "Are the answers based on real forecast data?", a: "Yes. The copilot is grounded in the same numerical weather-model data (via Open-Meteo) as the rest of the app, so answers reflect the actual current forecast rather than generic guesses." },
        { q: "Does it give recommendations too?", a: "Alongside direct answers it surfaces practical recommendations for your day — such as the best window to head out — derived from the current forecast." },
      ],
      de: [
        { q: "Was kann ich den Wetter-Copiloten fragen?", a: "Fragen Sie in normaler Sprache alles zur Vorhersage — ob Sie einen Schirm brauchen, den besten Tag für eine Arbeit im Freien, wann der Wind nachlässt — und er antwortet direkt aus Live-Modelldaten für Ihren Ort." },
        { q: "Beruhen die Antworten auf echten Vorhersagedaten?", a: "Ja. Der Copilot stützt sich auf dieselben numerischen Wettermodell-Daten (über Open-Meteo) wie der Rest der App, sodass Antworten die tatsächliche aktuelle Vorhersage widerspiegeln, nicht generische Vermutungen." },
        { q: "Gibt er auch Empfehlungen?", a: "Neben direkten Antworten zeigt er praktische Empfehlungen für Ihren Tag — etwa das beste Zeitfenster zum Rausgehen — aus der aktuellen Vorhersage abgeleitet." },
      ],
    },
  },
};

// English + German live inline above (source + primary). Every other language lives in
// view-seo-locales.ts as one contiguous per-language block, so adding a language is a
// single edit. The accessors below resolve inline → l10n → base language → English.
import { VIEW_INTRO_L10N, VIEW_FAQ_L10N } from "./view-seo-locales";
import { SOLAR_VIEW_LOCALES } from "./solar-view-locales";

// The /solar-weather hub's native intro + FAQ per language live in their own dedicated file
// (added in one pass); fold them into the shared l10n records so the accessors below resolve
// them exactly like every other view. EN + DE stay inline in VIEW_SEO.solar above.
for (const [lang, m] of Object.entries(SOLAR_VIEW_LOCALES)) {
  (VIEW_INTRO_L10N[lang] ??= {}).solar = m.intro;
  (VIEW_FAQ_L10N[lang] ??= {}).solar = m.faq;
}

import { CR_HUB_INTRO, CR_HUB_FAQ } from "./climate-risk-hub-l10n";

// The climate-risk hub intro/faq are translated in their own generated file (32 langs); merge them
// into the per-language L10N maps at load so isViewTranslated + the accessors treat them uniformly.
for (const [lang, intro] of Object.entries(CR_HUB_INTRO)) (VIEW_INTRO_L10N[lang] ??= {})["climate-risk"] = intro;
for (const [lang, faq] of Object.entries(CR_HUB_FAQ)) (VIEW_FAQ_L10N[lang] ??= {})["climate-risk"] = faq;
import { FLOOD_VIEW_INTRO, FLOOD_VIEW_FAQ } from "./flood-view-locales";

// Merge the native flood-risk / river-weather hub intro + FAQ translations (all 32 non-EN/DE
// SEO languages) into the shared L10N tables so isViewTranslated() + viewIntro()/viewFaqItems()
// resolve them like any other view. EN + DE live inline in VIEW_SEO above.
for (const [lang, byView] of Object.entries(FLOOD_VIEW_INTRO)) {
  VIEW_INTRO_L10N[lang] = { ...(VIEW_INTRO_L10N[lang] ?? {}), ...byView };
}
for (const [lang, byView] of Object.entries(FLOOD_VIEW_FAQ)) {
  VIEW_FAQ_L10N[lang] = { ...(VIEW_FAQ_L10N[lang] ?? {}), ...byView };
}

/** Intro copy for a view + locale, falling back to the base language then English. */
export function viewIntro(key: string, lang: string): ViewIntroContent | null {
  const e = VIEW_SEO[key];
  if (!e) return null;
  const base = lang.split("-")[0];
  return (
    e.intro[lang] ??
    VIEW_INTRO_L10N[lang]?.[key] ??
    e.intro[base] ??
    VIEW_INTRO_L10N[base]?.[key] ??
    e.intro.en
  );
}

/** FAQ items for a view + locale (English fallback). Empty array if none. */
export function viewFaqItems(key: string, lang: string): ViewFaqItem[] {
  const e = VIEW_SEO[key];
  if (!e) return [];
  const base = lang.split("-")[0];
  return (
    e.faq[lang] ??
    VIEW_FAQ_L10N[lang]?.[key] ??
    e.faq[base] ??
    VIEW_FAQ_L10N[base]?.[key] ??
    e.faq.en
  );
}

/** True when the view's intro AND FAQ are NATIVELY translated for `lang` (inline en/de
 *  or a VIEW_*_L10N block) — i.e. NOT just an English fallback. Drives per-locale
 *  indexability: a natively translated /<lang>/<view> is a self-canonical, indexable
 *  page; an untranslated one must canonicalise back to the English /<view> so Google
 *  never indexes duplicate English content under a foreign prefix (mirrors the maps
 *  /<lang>/maps/<layer> policy). `en` is always considered translated. */
export function isViewTranslated(key: string, lang: string): boolean {
  if (lang === "en" || lang === "en-US") return true;
  const e = VIEW_SEO[key];
  if (!e) return false;
  const base = lang.split("-")[0];
  const hasIntro = !!(e.intro[lang] || VIEW_INTRO_L10N[lang]?.[key] || e.intro[base] || VIEW_INTRO_L10N[base]?.[key]);
  const hasFaq = !!(e.faq[lang] || VIEW_FAQ_L10N[lang]?.[key] || e.faq[base] || VIEW_FAQ_L10N[base]?.[key]);
  return hasIntro && hasFaq;
}

/** WebApplication fields for a view (consumed by ViewJsonLd, a server component). */
export function viewApp(key: string): { name: string; description: string; path: string; features: string[] } | null {
  const e = VIEW_SEO[key];
  if (!e) return null;
  return { name: e.app.name, description: e.app.description, path: e.app.path ?? `/${key}`, features: e.app.features };
}
