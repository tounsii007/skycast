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
// DIESES MODUL IST SERVERSEITIG — und das ist der Kern des Umbaus vom 12.10.2026.
//
// Bis dahin stand hier das Gegenteil („this module is imported by CLIENT components
// (ViewIntro/ViewFaq), so it must stay free of any server-only import"), und genau das war der
// Mangel: `view-seo.ts` zieht neun Sprachkorpora mit 2,1 MB Quelltext nach sich
// (`view-seo-locales` 746 KB, `new-views-` 553 KB, `flood-` 161 KB, `solar-` 116 KB,
// `fire-` 103 KB, `windenergy-` 102 KB, `confidence-` 100 KB, `uv-` 95 KB,
// `climate-risk-hub-l10n`), und weil `ViewIntro`/`ViewFaq` `"use client"` waren, ging das
// Ganze als geteiltes Chunk von **616 KiB brotli / 1.927 KiB roh** (genau 630.518 bzw.
// 1.972.768 B, `/_next/static/chunks/08jty9e26pmhn.js`) in das HTML JEDER
// Ansichtsseite — gemessen, siehe docs/pagespeed-plan-2026-10-12.md, B3/B13. In derselben
// ausgelieferten Datei standen der deutsche UV-Absatz, der japanische, der russische und der
// kroatische Surf-Text; ein Besucher laedt ~34 Fassungen, um EINE zu lesen.
//
// Seither reichen die Seiten den fertigen Text als Prop herein: `viewIntro(view, lang)` und
// `viewFaqItems(view, lang)` laufen auf dem SERVER, die lokalisierte Prosa steht unveraendert
// im SSR-HTML (das ist die SEO-Zusage der /<lang>/<view>-Seiten, am ausgelieferten HTML
// nachgeprueft), und die Korpora erreichen den Browser nicht mehr. Die un-praefixierten
// Ansichten holen eine abweichende App-Sprache nach dem Mounten ueber
// `/api/view-seo/<locale>` nach — eine Sprachscheibe statt aller.
//
// Die Typen liegen in `./view-seo-types` (client-sicher) und werden hier nur
// weiter-exportiert, damit die vielen bestehenden Importstellen unveraendert bleiben.
// `view-seo-leak.guard.test.ts` verfolgt den Importgraphen rueckwaerts und besteht auf NULL
// Pfaden von einem Korpus zu einem `"use client"`-Modul.
import "server-only";

export type {
  ViewIntroGroup,
  ViewIntroContent,
  ViewFaqItem,
  ViewSeoSlice,
} from "./view-seo-types";
import type { ViewIntroContent, ViewFaqItem, ViewSeoSlice } from "./view-seo-types";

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
        lead: "Die Solar-Prognose übersetzt die neuesten Einstrahlungsmodelle in das, was PV-Betreiber wirklich zum Planen brauchen: wie viel eine Dachanlage heute erzeugt, wie viel die Wolken gegenüber einem klaren Himmel kosten und in welchen Stunden sich der Eigenverbrauch großer Lasten lohnt. Jede Kennzahl ist pro kWp normiert und skaliert damit auf jede Anlagengröße; alle Werte kommen live von Open-Meteo – weltweit aus Vorhersagemodellen, ergänzt um EUMETSAT/JMA-Satelliteneinstrahlung, wo verfügbar. Drei Themen:",
        groups: [
          { label: "Ertrag & Verluste", text: "Heute erwartete Produktion pro kWp, das dahinterliegende Klarhimmel-Potenzial und der Prozentsatz, den die Wolken abziehen – die eine Zahl, die verrät, ob heute ein guter Solartag ist." },
          { label: "Eigenverbrauch", text: "Die Stunde mit der Spitzenleistung und das beste zusammenhängende Zeitfenster, um E-Auto, Waschmaschine oder Warmwasser direkt aus der Sonne statt aus dem Netz zu betreiben." },
          { label: "Nowcast & Ausblick", text: "Ein satellitengestützter Beobachtet-vs-Prognose-Wert, wo abgedeckt, plus ein 7-Tage-Produktionsausblick, damit sonnige und trübe Tage auf einen Blick sichtbar sind." },
        ],
      },
    },
    faq: {
      en: [
        { q: "How much electricity will my solar panels produce today?", a: "The page shows today's expected yield as kWh per kWp of installed capacity — the standard “specific yield” figure. Multiply it by your array size (e.g. a 6 kWp roof) to estimate your kWh. It is modelled from live irradiance for an optimally oriented fixed array at a typical performance ratio, so treat it as a well-grounded estimate, not a meter reading." },
        { q: "What is the clear-sky index and cloud loss?", a: "The clear-sky index compares the actual solar irradiance with what a completely clear sky would deliver at the same moment. “Cloud loss” is the flip side over the day: the percentage of potential yield the clouds are removing. A low cloud loss means a strong solar day." },
        { q: "When is the best time to use solar power today?", a: "The best-window figure highlights the contiguous hours of peak output — the stretch to run an EV charger, dishwasher, washing machine or hot-water heater directly off your panels and maximise self-consumption instead of drawing from the grid." },
        { q: "Where does the solar data come from?", a: "Irradiance and the PV estimates are computed from numerical weather models via Open-Meteo, worldwide. Where satellite coverage exists (Europe, Africa, Asia and Oceania) an observed EUMETSAT/JMA irradiance nowcast is layered on for an observed-versus-forecast read; North America currently has no satellite radiation coverage, so it uses the forecast models only." },
      ],
      de: [
        { q: "Wie viel Strom erzeugen meine Solarmodule heute?", a: "Die Seite zeigt den heute erwarteten Ertrag als kWh pro kWp installierter Leistung – die übliche Kennzahl „spezifischer Ertrag“. Multipliziere sie mit deiner Anlagengröße (z. B. 6 kWp), um deine kWh zu schätzen. Berechnet aus der Live-Einstrahlung für eine optimal ausgerichtete Anlage mit typischem Performance Ratio – also eine fundierte Schätzung, kein Zählerstand." },
        { q: "Was sind Klarhimmel-Index und Wolkenverlust?", a: "Der Klarhimmel-Index vergleicht die tatsächliche Einstrahlung mit dem, was ein völlig klarer Himmel im selben Moment liefern würde. Der „Wolkenverlust“ ist die Kehrseite über den Tag: der Prozentsatz des möglichen Ertrags, den die Wolken wegnehmen. Ein geringer Wolkenverlust bedeutet einen starken Solartag." },
        { q: "Wann ist heute die beste Zeit, Solarstrom zu nutzen?", a: "Der Bestzeit-Wert hebt die zusammenhängenden Stunden der Spitzenleistung hervor – der Zeitraum, um E-Auto, Geschirrspüler, Waschmaschine oder Warmwasser direkt aus den Modulen zu betreiben und den Eigenverbrauch statt des Netzbezugs zu maximieren." },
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
        lead: "Bergwetter dreht sich vor allem um die Höhe: Im Tal kann es mild sein, während am Gipfel ein Schneesturm tobt. Diese Ansicht liest die Nullgradgrenze (0-°C-Isotherme), eine modellierte Schneefallgrenze sowie Temperatur und Wind je Höhenband über dem Ort – jede Höhe stammt aus der geopotentiellen Höhe des Modells, ist also das reale Niveau statt einer festen Annahme. Alles von Open-Meteo, weltweit. Drei Dinge zum Prüfen:",
        groups: [
          { label: "Null- & Schneefallgrenze", text: "Die Höhe der 0-°C-Grenze und die Höhe, in der Niederschlag in Schnee übergeht – die zwei Zahlen, die entscheiden, ob es oben regnet oder schneit, und wo die Schneegrenze heute liegt." },
          { label: "Bedingungen nach Höhe", text: "Temperatur und Wind je Band von der Ortshöhe bis in hochalpine Lagen – so liest du die Bedingungen genau in der Höhe, in die du willst." },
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
        { q: "Was ist die Nullgradgrenze und warum ist sie wichtig?", a: "Die Nullgradgrenze ist die Höhe der 0-°C-Isotherme. Darüber liegen die Temperaturen unter dem Gefrierpunkt und Niederschlag fällt als Schnee; darunter regnet es. In den Bergen entscheidet sie über die Schneegrenze, die Lawinenlage und ob ein Weg vereist ist – oft die nützlichste Einzelzahl." },
        { q: "Wie wird die Temperatur in der Höhe ermittelt?", a: "Sie stammt aus den Druckflächen-Feldern des Wettermodells, und die genaue Höhe jedes Bandes ist die geopotentielle Höhe des Modells für diese Druckfläche – die reale Höhe dieses Niveaus heute, keine feste Höhengradienten-Annahme. Deshalb verschieben sich die Bandhöhen von Tag zu Tag leicht." },
        { q: "Ist das eine Prognose für einen bestimmten Gipfel?", a: "Es ist das Höhenprofil über dem Ort: Bedingungen auf Ortshöhe plus jedes höhere Band. Für einen bestimmten Gipfel lies das Band nahe seiner Höhe. Alles ist modellgestützte Orientierung von Open-Meteo, über den Tag aktualisiert." },
      ],
    },
  },
  nowcast: {
    app: {
      name: "Rain Nowcast",
      path: "/rain-nowcast",
      description:
        "Short-range rain nowcast for any location worldwide: whether it's raining right now, when rain is expected to start and stop, the peak intensity, and an hourly chance-of-rain outlook — built on Open-Meteo's 15-minute precipitation series.",
      features: [
        "Is it raining right now?",
        "Minute-by-minute (15-min) precipitation timeline",
        "Rain start & stop times",
        "Peak rain intensity",
        "Hourly chance of rain",
      ],
    },
    intro: {
      en: {
        lead: "A rain nowcast answers one very practical question: do I need an umbrella in the next hour or two? This view reads Open-Meteo's 15-minute precipitation series to tell you whether it's raining right now, roughly when rain is expected to start or stop, how heavy it gets, and the hour-by-hour chance of rain after that. Worldwide, and it falls back to the hourly forecast where the fine-grained data isn't published. Three things to check:",
        groups: [
          { label: "Is it raining now?", text: "A clear status read for this moment, with the current intensity — light, moderate or heavy — and the precipitation rate in mm/h." },
          { label: "Start & stop timing", text: "The 15-minute timeline shows when the next rain is expected to begin and when it should ease off, with markers on the bars so the timing is obvious at a glance." },
          { label: "Hourly chance of rain", text: "An hour-by-hour rain-probability outlook that extends the picture further into the day once the 2-hour nowcast window runs out." },
        ],
      },
      de: {
        lead: "Ein Regen-Nowcast beantwortet eine sehr praktische Frage: Brauche ich in der nächsten Stunde oder zwei einen Regenschirm? Diese Ansicht liest die 15-Minuten-Niederschlagsreihe von Open-Meteo und zeigt, ob es gerade regnet, wann Regen etwa beginnt oder aufhört, wie stark er wird und die stündliche Regenwahrscheinlichkeit danach. Weltweit – und wo die feinen Daten fehlen, greift die Stundenprognose. Drei Dinge zum Prüfen:",
        groups: [
          { label: "Regnet es jetzt?", text: "Ein klarer Status für diesen Moment, mit der aktuellen Intensität – leicht, mäßig oder stark – und der Niederschlagsrate in mm/h." },
          { label: "Beginn & Ende", text: "Die 15-Minuten-Zeitleiste zeigt, wann der nächste Regen einsetzen und wann er nachlassen soll – mit Markern an den Balken, damit die Zeit auf einen Blick sichtbar ist." },
          { label: "Stündliche Regenwahrscheinlichkeit", text: "Ein stündlicher Ausblick auf die Regenwahrscheinlichkeit, der das Bild weiter in den Tag verlängert, sobald das 2-Stunden-Nowcast-Fenster endet." },
        ],
      },
    },
    faq: {
      en: [
        { q: "Will it rain in the next hour?", a: "That's exactly what a nowcast is for. The status tile tells you whether rain is falling right now, and if it's dry, the timeline estimates how many minutes until rain is expected to start. Beyond two hours, use the hourly chance-of-rain bars." },
        { q: "How accurate is the timing?", a: "Short-range timing is usually good to within 10–20 minutes but can shift, especially with convective showers and thunderstorms that form and dissipate quickly. Treat the start and stop times as a best estimate and re-check as the moment approaches." },
        { q: "Why does it sometimes show an hourly view instead of 15-minute steps?", a: "The 15-minute precipitation series isn't published for every model or region. Where it's missing, the view degrades gracefully to the hourly precipitation forecast so you still get a usable nowcast." },
      ],
      de: [
        { q: "Regnet es in der nächsten Stunde?", a: "Genau dafür ist ein Nowcast da. Die Status-Kachel zeigt, ob gerade Regen fällt, und wenn es trocken ist, schätzt die Zeitleiste, in wie vielen Minuten Regen erwartet wird. Über zwei Stunden hinaus helfen die stündlichen Regenwahrscheinlichkeits-Balken." },
        { q: "Wie genau sind die Zeitangaben?", a: "Kurzfrist-Zeitangaben stimmen meist auf 10–20 Minuten genau, können sich aber verschieben – besonders bei konvektiven Schauern und Gewittern, die schnell entstehen und wieder vergehen. Nimm Beginn und Ende als beste Schätzung und prüfe sie erneut, wenn der Zeitpunkt näher rückt." },
        { q: "Warum wird manchmal eine Stundenansicht statt 15-Minuten-Schritten gezeigt?", a: "Die 15-Minuten-Niederschlagsreihe wird nicht für jedes Modell oder jede Region veröffentlicht. Wo sie fehlt, wechselt die Ansicht sauber zur Stunden-Niederschlagsprognose, damit du trotzdem einen brauchbaren Nowcast erhältst." },
      ],
    },
  },
  soaring: {
    app: {
      name: "Soaring Forecast",
      path: "/soaring-weather",
      description:
        "Thermal soaring forecast for any location worldwide: the convective boundary-layer height (thermal top), CAPE and lifted-index instability, the best thermal window of the day, cumulus cloud base and wind at the 10 m / 925 hPa / 850 hPa flight levels.",
      features: [
        "Convective boundary-layer height (thermal top)",
        "Thermal strength from boundary layer & instability",
        "CAPE & lifted index",
        "Best thermal window of the day",
        "Cumulus cloud base & wind at flight levels",
      ],
    },
    intro: {
      en: {
        lead: "Soaring is all about the air that rises. This view reads the convective boundary-layer height — how high thermals can carry a glider or paraglider before the lift dies out — together with how unstable the air is (CAPE and the lifted index), the cumulus cloud base that caps the useful band, and the wind at the levels you actually fly. Everything is computed live from Open-Meteo, worldwide. Three things to check:",
        groups: [
          { label: "Thermal top & strength", text: "The boundary-layer height is the ceiling thermals climb to; paired with instability it gives a quick weak-to-strong read on how high and how punchy the lift will be today." },
          { label: "Best window", text: "Thermals build as the ground warms and fade towards evening — the page picks out the best contiguous window of the day and its peak height so you can plan when to launch." },
          { label: "Wind aloft", text: "Wind at the surface and at the 925 and 850 hPa levels, so you can judge drift and whether the day is workable or blown out at height." },
        ],
      },
      de: {
        lead: "Beim Streckenfliegen zählt die aufsteigende Luft. Diese Ansicht liest die Höhe der konvektiven Grenzschicht – wie hoch die Thermik einen Segelflieger oder Gleitschirm trägt, bevor der Aufwind endet – zusammen mit der Instabilität der Luft (CAPE und Lifted Index), der Cumulus-Wolkenbasis, die das nutzbare Band deckelt, und dem Wind auf den tatsächlichen Flugniveaus. Alles live aus Open-Meteo berechnet, weltweit. Drei Dinge zum Prüfen:",
        groups: [
          { label: "Thermik-Obergrenze & Stärke", text: "Die Grenzschichthöhe ist die Decke, bis zu der die Thermik trägt; zusammen mit der Instabilität ergibt sie eine schnelle Einschätzung von schwach bis stark, wie hoch und kräftig der Aufwind heute wird." },
          { label: "Bestes Fenster", text: "Thermik baut sich mit der Erwärmung des Bodens auf und lässt gegen Abend nach – die Seite hebt das beste zusammenhängende Tagesfenster samt Maximalhöhe hervor, damit sich der Start planen lässt." },
          { label: "Höhenwind", text: "Wind am Boden und auf den Niveaus 925 und 850 hPa, um Versatz einzuschätzen und ob der Tag fliegbar oder in der Höhe zu windig ist." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What makes a good soaring day?", a: "A deep convective boundary layer (high thermal top) paired with enough instability so thermals are buoyant, moderate winds so they are not torn apart, and a cloud base high enough to give a useful working band. This view shows all four so you can judge the day at a glance." },
        { q: "What is the boundary-layer height and why does it matter?", a: "It is the depth of air being stirred by rising thermals — in practice the ceiling a thermal can carry you to before the lift dies out. A higher boundary layer means higher climbs and more glide between thermals, which is why it is the headline number for soaring." },
        { q: "Where does the soaring data come from?", a: "The boundary-layer height, CAPE, lifted index and winds aloft are computed from numerical weather models via Open-Meteo, worldwide. It is model guidance updated through the day — always cross-check the official aviation and site forecast before flying." },
      ],
      de: [
        { q: "Was macht einen guten Thermiktag aus?", a: "Eine mächtige konvektive Grenzschicht (hohe Thermik-Obergrenze) zusammen mit genug Instabilität, damit die Thermik trägt, mäßiger Wind, der sie nicht zerreißt, und eine ausreichend hohe Wolkenbasis für ein nutzbares Arbeitsband. Diese Ansicht zeigt alle vier Faktoren auf einen Blick." },
        { q: "Was ist die Grenzschichthöhe und warum ist sie wichtig?", a: "Es ist die Mächtigkeit der von aufsteigender Thermik durchmischten Luftschicht – praktisch die Decke, bis zu der dich eine Thermik trägt, bevor der Aufwind endet. Eine höhere Grenzschicht bedeutet höhere Steigflüge und mehr Gleitreserve zwischen den Bärten, deshalb ist sie die Kennzahl Nummer eins fürs Streckenfliegen." },
        { q: "Woher stammen die Thermik-Daten?", a: "Grenzschichthöhe, CAPE, Lifted Index und Höhenwind werden weltweit aus numerischen Wettermodellen über Open-Meteo berechnet. Es ist modellgestützte Orientierung, über den Tag aktualisiert – vor dem Fliegen stets die offizielle Flug- und Platzvorhersage gegenprüfen." },
      ],
    },
  },
  heatstress: {
    app: {
      name: "Heat Stress",
      path: "/heat-stress",
      description:
        "Heat-stress forecast for any location worldwide: the apparent (feels-like) temperature, the wet-bulb temperature and relative humidity, fused into a WBGT-near heat-stress level (none → extreme), with an hour-by-hour timeline, a 5-day outlook and health advice.",
      features: [
        "Apparent (feels-like) temperature",
        "Wet-bulb temperature",
        "WBGT-near heat-stress level (0–4)",
        "Hour-by-hour heat-stress timeline",
        "5-day heat-stress outlook & health advice",
      ],
    },
    intro: {
      en: {
        lead: "Heat is dangerous less because of the number on the thermometer than because of what it does to the body — and that depends on humidity. This view reads the apparent (feels-like) temperature and the wet-bulb temperature, the figure that decides how well sweating can still cool you, and fuses them into a near-WBGT heat-stress level from none to extreme. All from Open-Meteo, worldwide. Three things to check:",
        groups: [
          { label: "Feels-like vs wet-bulb", text: "The apparent temperature folds in humidity, wind and sun; the wet-bulb temperature is the hard physiological limit — the point past which sweating can no longer cool the body. Together they say how the heat actually feels and how risky it is." },
          { label: "Hour-by-hour level", text: "A colour-coded heat-stress level for every hour of the day, so you can see when it crosses from moderate into high or extreme and time activity around the cooler windows." },
          { label: "Outlook & advice", text: "A 5-day outlook of daily peak heat stress plus health advice tuned to each level — hydration, shade and when to stay indoors." },
        ],
      },
      de: {
        lead: "Hitze ist weniger wegen der Zahl auf dem Thermometer gefährlich als wegen ihrer Wirkung auf den Körper – und die hängt von der Luftfeuchte ab. Diese Ansicht liest die gefühlte Temperatur und die Feuchtkugeltemperatur, die Kennzahl dafür, wie gut Schwitzen noch kühlen kann, und fasst beides zu einem WBGT-nahen Hitzestress-Grad von kein bis extrem zusammen. Alles von Open-Meteo, weltweit. Drei Dinge zum Prüfen:",
        groups: [
          { label: "Gefühlt vs. Feuchtkugel", text: "Die gefühlte Temperatur berücksichtigt Feuchte, Wind und Sonne; die Feuchtkugeltemperatur ist die harte physiologische Grenze – der Punkt, ab dem Schwitzen den Körper nicht mehr kühlen kann. Zusammen zeigen sie, wie sich die Hitze wirklich anfühlt und wie riskant sie ist." },
          { label: "Grad je Stunde", text: "Ein farbcodierter Hitzestress-Grad für jede Stunde des Tages, damit sichtbar wird, wann er von mäßig in hoch oder extrem wechselt – und Aktivitäten um die kühleren Fenster gelegt werden können." },
          { label: "Ausblick & Rat", text: "Ein 5-Tage-Ausblick des täglichen Hitzestress-Höchstwerts plus auf jeden Grad abgestimmte Gesundheitshinweise – Trinken, Schatten und wann man drinnen bleiben sollte." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What is the difference between feels-like and wet-bulb temperature?", a: "The feels-like (apparent) temperature is how hot it seems once humidity, wind and sun are folded in — a comfort figure. The wet-bulb temperature is a physical limit: the coolest the body can get by sweating in the current humidity. High humidity pushes the wet-bulb up and cripples sweat cooling, which is why it, not the air temperature, drives real heat danger." },
        { q: "What does the heat-stress level mean?", a: "It is a near-WBGT scale from none through moderate, high and very high to extreme, derived mainly from the wet-bulb temperature (or the feels-like temperature where wet-bulb is unavailable). Higher levels mean the body sheds heat less effectively, so exertion becomes risky sooner — each level comes with matching health advice." },
        { q: "Where does the heat-stress data come from?", a: "Apparent and wet-bulb temperatures, humidity and UV are computed from numerical weather models via Open-Meteo, worldwide, and the heat-stress level is derived from them. Everything is model guidance updated through the day, not a substitute for official heat warnings." },
      ],
      de: [
        { q: "Was ist der Unterschied zwischen gefühlter und Feuchtkugeltemperatur?", a: "Die gefühlte (apparente) Temperatur beschreibt, wie heiß es wirkt, sobald Feuchte, Wind und Sonne einbezogen sind – ein Komfortwert. Die Feuchtkugeltemperatur ist eine physikalische Grenze: die tiefste Temperatur, die der Körper durch Schwitzen bei der aktuellen Luftfeuchte erreichen kann. Hohe Luftfeuchte treibt die Feuchtkugel nach oben und lähmt die Schweißkühlung – deshalb bestimmt sie, nicht die Lufttemperatur, die eigentliche Hitzegefahr." },
        { q: "Was bedeutet der Hitzestress-Grad?", a: "Es ist eine WBGT-nahe Skala von kein über mäßig, hoch und sehr hoch bis extrem, überwiegend aus der Feuchtkugeltemperatur abgeleitet (bzw. aus der gefühlten Temperatur, wo keine Feuchtkugel vorliegt). Höhere Grade bedeuten, dass der Körper Wärme schlechter abgibt, sodass Anstrengung früher riskant wird – zu jedem Grad gibt es passende Gesundheitshinweise." },
        { q: "Woher stammen die Hitzestress-Daten?", a: "Gefühlte und Feuchtkugeltemperatur, Luftfeuchte und UV werden weltweit aus numerischen Wettermodellen über Open-Meteo berechnet, und der Hitzestress-Grad wird daraus abgeleitet. Alles ist modellgestützte Orientierung, über den Tag aktualisiert – kein Ersatz für amtliche Hitzewarnungen." },
      ],
    },
  },
  farming: {
    app: {
      name: "Farming Weather",
      path: "/farming-weather",
      description:
        "Agricultural weather for any location worldwide: soil temperature and soil moisture by depth, reference evapotranspiration (ET0 FAO) and precipitation, a 7-day rain-minus-demand water balance, plus a spray window and frost watch.",
      features: [
        "Soil temperature by depth (0–54 cm)",
        "Soil moisture by depth (0–81 cm)",
        "Reference evapotranspiration (ET0 FAO)",
        "7-day water balance (rain minus demand)",
        "Spray window & frost watch",
      ],
    },
    intro: {
      en: {
        lead: "Farming weather is about the root zone, not just the sky: how warm and how wet the soil is, and whether rain is keeping up with what the crop transpires. This view reads soil temperature and moisture at several depths, the reference evapotranspiration (ET0, the crop water demand) and precipitation, then works out the 7-day water balance — all from Open-Meteo, worldwide. Three things to check:",
        groups: [
          { label: "Soil profile", text: "Soil temperature and moisture from the surface down to 81 cm, so you can see whether the seedbed is warm enough to sow and how well the root zone is charged with water." },
          { label: "Water balance", text: "Reference ET0 versus rainfall over the next 7 days — the rain-minus-demand balance that decides whether the soil is drying out and irrigation is needed, or fields are staying wet." },
          { label: "Spray & frost", text: "A rough spray and field-work window from wind and rain, plus a frost watch for the nights ahead, so drift, wash-off and cold damage are visible at a glance." },
        ],
      },
      de: {
        lead: "Agrarwetter dreht sich um die Wurzelzone, nicht nur um den Himmel: wie warm und wie feucht der Boden ist und ob der Regen mit dem Schritt hält, was die Kultur verdunstet. Diese Ansicht liest Bodentemperatur und -feuchte in mehreren Tiefen, die Referenzverdunstung (ET0, den Wasserbedarf der Pflanzen) und den Niederschlag und berechnet daraus die 7-Tage-Wasserbilanz – alles von Open-Meteo, weltweit. Drei Dinge zum Prüfen:",
        groups: [
          { label: "Bodenprofil", text: "Bodentemperatur und -feuchte von der Oberfläche bis 81 cm – so siehst du, ob das Saatbett warm genug zum Säen ist und wie gut die Wurzelzone mit Wasser gefüllt ist." },
          { label: "Wasserbilanz", text: "Referenz-ET0 gegenüber Niederschlag in den nächsten 7 Tagen – die Bilanz aus Regen minus Bedarf, die entscheidet, ob der Boden austrocknet und Bewässerung nötig ist oder die Felder nass bleiben." },
          { label: "Spritzen & Frost", text: "Ein grobes Spritz- und Feldarbeitsfenster aus Wind und Regen sowie eine Frostwache für die kommenden Nächte, damit Abdrift, Abwaschung und Kälteschäden auf einen Blick sichtbar sind." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What does soil temperature and moisture by depth tell me?", a: "Surface layers react quickly to sun and rain, while deeper layers (down to 81 cm) change slowly and show the true water reserve in the root zone. Soil temperature at seeding depth decides whether seeds germinate; deep moisture tells you how much buffer the crop has before it feels drought." },
        { q: "How is the water balance calculated?", a: "It is total precipitation minus reference evapotranspiration (ET0 FAO) summed over the 7-day outlook. ET0 is the crop water demand from the weather model; when rain falls short of it the balance is negative and the soil dries, when rain exceeds it the balance is positive and fields recharge." },
        { q: "Is this a substitute for scouting my own fields?", a: "No. It is model guidance from Open-Meteo — soil, ET0 and rain for the location's grid cell, updated through the day. Local soil type, slope, drainage and crop stage change the real picture, so use it to plan and always confirm on the ground." },
      ],
      de: [
        { q: "Was sagen mir Bodentemperatur und -feuchte nach Tiefe?", a: "Die oberen Schichten reagieren schnell auf Sonne und Regen, während tiefere Schichten (bis 81 cm) sich langsam ändern und die echte Wasserreserve in der Wurzelzone zeigen. Die Bodentemperatur in Saattiefe entscheidet über die Keimung; die Tiefenfeuchte zeigt, wie viel Puffer die Kultur hat, bevor sie Trockenheit spürt." },
        { q: "Wie wird die Wasserbilanz berechnet?", a: "Sie ist der Gesamtniederschlag minus die Referenzverdunstung (ET0 FAO), summiert über den 7-Tage-Ausblick. ET0 ist der Wasserbedarf der Pflanzen aus dem Wettermodell; bleibt der Regen dahinter zurück, ist die Bilanz negativ und der Boden trocknet, übersteigt der Regen ihn, ist die Bilanz positiv und die Felder füllen sich auf." },
        { q: "Ersetzt das die Kontrolle der eigenen Felder?", a: "Nein. Es ist modellgestützte Orientierung von Open-Meteo – Boden, ET0 und Regen für die Rasterzelle des Orts, über den Tag aktualisiert. Lokaler Bodentyp, Hangneigung, Dränage und Entwicklungsstadium ändern das reale Bild, also zum Planen nutzen und stets vor Ort prüfen." },
      ],
    },
  },
  surf: {
    app: {
      name: "Surf Forecast",
      path: "/surf-weather",
      description:
        "Surf and marine forecast for any coast worldwide: significant wave height and period, the swell split from the local wind-wave, wave direction and sea-surface temperature, plus a 5-day wave outlook and a coarse surf-quality read.",
      features: [
        "Significant wave height & period",
        "Swell vs wind-wave split",
        "Wave direction (compass)",
        "Sea-surface temperature",
        "5-day wave outlook & surf-quality rating",
      ],
    },
    intro: {
      en: {
        lead: "The surf forecast reads the marine model for a coastline and separates the parts of the sea that matter to a surfer: the clean long-period swell that makes rideable waves, the local wind-wave chop sitting on top of it, and the water temperature that decides your wetsuit. Every figure is live from Open-Meteo's marine model, worldwide along the coasts. Three things to check:",
        groups: [
          { label: "Waves & quality", text: "Significant wave height and period plus a coarse surf-quality read — long-period, moderate-height swell scores best, flat water or short wind chop scores low." },
          { label: "Swell vs wind-wave", text: "The groundswell height and period split from the locally wind-driven wave, so you can tell clean surf from blown-out chop at a glance." },
          { label: "Direction & temperature", text: "Wave direction on a compass and the sea-surface temperature, plus a 5-day wave outlook so the incoming swell is visible ahead of time." },
        ],
      },
      de: {
        lead: "Die Surf-Vorhersage liest das Marine-Modell für eine Küste und trennt die Teile des Seegangs, die für Surfer zählen: die saubere langperiodische Dünung, die reitbare Wellen macht, die lokale Windsee-Kabbelung darüber und die Wassertemperatur, die über den Neoprenanzug entscheidet. Alle Werte kommen live aus dem Open-Meteo-Marine-Modell, weltweit entlang der Küsten. Drei Dinge zum Prüfen:",
        groups: [
          { label: "Wellen & Qualität", text: "Signifikante Wellenhöhe und -periode plus eine grobe Surf-Qualitäts-Einschätzung – langperiodische Dünung mittlerer Höhe schneidet am besten ab, flaches Wasser oder kurze Windkabbelung am schlechtesten." },
          { label: "Dünung vs. Windsee", text: "Höhe und Periode der Grunddünung, getrennt von der lokal windgetriebenen Welle, damit du sauberen Surf auf einen Blick von zerblasener Kabbelung unterscheidest." },
          { label: "Richtung & Temperatur", text: "Wellenrichtung auf dem Kompass und die Wassertemperatur, dazu ein 5-Tage-Wellen-Ausblick, damit anrückende Dünung frühzeitig sichtbar ist." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What makes a good surf forecast reading?", a: "Look for a decent wave height paired with a long period. A 1.5 m swell at 14 seconds is clean, powerful surf; the same height at 5 seconds is short, messy wind-wave. The swell-versus-wind-wave split shows how much of the sea is organised groundswell." },
        { q: "What is the difference between swell and wind-wave?", a: "Swell is long-period energy that has travelled from distant storms and arrives as clean, ordered waves — the good surf. Wind-wave is short-period chop raised by the local wind on top of it. A higher swell share means cleaner, more surfable waves." },
        { q: "Where does the surf data come from?", a: "Wave height, period, swell, wind-wave, direction and sea-surface temperature come from the Open-Meteo marine model, updated through the day. It covers coastlines and the open ocean, so inland points show no data." },
      ],
      de: [
        { q: "Was macht eine gute Surf-Vorhersage aus?", a: "Achte auf eine ordentliche Wellenhöhe zusammen mit einer langen Periode. Eine 1,5-m-Dünung bei 14 Sekunden ist sauberer, kräftiger Surf; dieselbe Höhe bei 5 Sekunden ist kurze, unruhige Windsee. Die Aufteilung in Dünung und Windsee zeigt, wie viel des Seegangs geordnete Grunddünung ist." },
        { q: "Was ist der Unterschied zwischen Dünung und Windsee?", a: "Dünung ist langperiodische Energie, die von fernen Stürmen gereist ist und als saubere, geordnete Wellen ankommt – der gute Surf. Windsee ist kurzperiodische Kabbelung, die der lokale Wind darüber erzeugt. Ein höherer Dünungsanteil bedeutet sauberere, surfbarere Wellen." },
        { q: "Woher stammen die Surf-Daten?", a: "Wellenhöhe, Periode, Dünung, Windsee, Richtung und Wassertemperatur stammen aus dem Open-Meteo-Marine-Modell, über den Tag aktualisiert. Es deckt Küsten und den offenen Ozean ab, daher zeigen Binnenorte keine Daten." },
      ],
    },
  },
  windenergy: {
    app: {
      name: "Wind Energy",
      path: "/wind-energy",
      description:
        "Wind-energy weather for any location worldwide: wind speed and direction at 10/80/120/180 m, gusts, and an estimated capacity factor for a generic onshore turbine from a standard power curve, plus a 7-day generation outlook.",
      features: [
        "Hub-height wind (10/80/120/180 m)",
        "Vertical wind profile (shear)",
        "Turbine power curve & capacity factor",
        "Gusts & dominant direction",
        "7-day generation outlook",
      ],
    },
    intro: {
      en: {
        lead: "Wind energy is all about the wind at hub height, not at the ground: a modern turbine's rotor sits 100–180 m up, where the wind is stronger and steadier than the breeze you feel. This view reads the wind speed and direction at 10, 80, 120 and 180 m, then runs the hub-height wind through a generic onshore turbine's power curve to estimate a capacity factor. Every figure is live from Open-Meteo, worldwide. Three things to check:",
        groups: [
          { label: "Wind profile by height", text: "Wind speed at each level from 10 m up to 180 m — the vertical shear that shows why turbines are tall and how much stronger the wind is at the rotor than at the surface." },
          { label: "Power curve & capacity factor", text: "Where the current hub-height wind sits on a turbine's power curve: nothing below the cut-in speed, a steep cubic climb to rated output, full output on the plateau, and a shutdown above the cut-out speed." },
          { label: "Generation outlook", text: "A 7-day outlook of the daily mean capacity factor and hub wind, so windy, high-yield spells and calms are visible at a glance." },
        ],
      },
      de: {
        lead: "Windenergie hängt am Wind in Nabenhöhe, nicht am Boden: Der Rotor einer modernen Anlage sitzt in 100–180 m Höhe, wo der Wind stärker und stetiger weht als die Brise, die man am Boden spürt. Diese Ansicht liest Windgeschwindigkeit und -richtung in 10, 80, 120 und 180 m und schickt den Nabenhöhen-Wind durch die Leistungskurve einer generischen Onshore-Anlage, um einen Kapazitätsfaktor zu schätzen. Alle Werte kommen live von Open-Meteo, weltweit. Drei Dinge zum Prüfen:",
        groups: [
          { label: "Windprofil nach Höhe", text: "Windgeschwindigkeit je Ebene von 10 m bis 180 m – die vertikale Scherung, die zeigt, warum Anlagen so hoch sind und um wie viel stärker der Wind am Rotor als am Boden weht." },
          { label: "Leistungskurve & Kapazitätsfaktor", text: "Wo der aktuelle Nabenhöhen-Wind auf der Leistungskurve liegt: nichts unterhalb der Einschaltgeschwindigkeit, ein steiler kubischer Anstieg zur Nennleistung, volle Leistung auf dem Plateau und Abschaltung oberhalb der Abschaltgeschwindigkeit." },
          { label: "Ertrags-Ausblick", text: "Ein 7-Tage-Ausblick auf den täglichen mittleren Kapazitätsfaktor und Nabenwind, damit windige Ertragsphasen und Flauten auf einen Blick sichtbar sind." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What is a capacity factor?", a: "It is the share of a turbine's nameplate output it actually produces, given the wind. At 40% the turbine is generating 40% of its maximum. It comes from running the hub-height wind through a generic power curve: below ~3 m/s there is nothing, output climbs steeply to rated at ~12 m/s, and above ~25 m/s the turbine shuts down to protect itself." },
        { q: "Why use the wind at 120 m rather than at the surface?", a: "A turbine's rotor sweeps roughly 100–180 m up, where the wind is markedly stronger than at the 10 m level a weather app usually shows — because friction with the ground slows the surface wind. Wind power scales with the cube of speed, so that difference is decisive, which is why this view reads the wind at hub height." },
        { q: "Is this tied to a specific wind farm?", a: "No — it is a generic modern onshore turbine power curve applied to the model wind at this location, so it is an indicative capacity factor, not the output of a particular machine. A real farm's turbines, hub height and siting would shift the numbers, but the profile and outlook still show when the wind is good." },
      ],
      de: [
        { q: "Was ist ein Kapazitätsfaktor?", a: "Er ist der Anteil der Nennleistung, den eine Anlage bei gegebenem Wind tatsächlich erzeugt. Bei 40 % liefert die Anlage 40 % ihres Maximums. Er entsteht, indem der Nabenhöhen-Wind durch eine generische Leistungskurve läuft: unter ~3 m/s nichts, steiler Anstieg bis zur Nennleistung bei ~12 m/s, und über ~25 m/s schaltet die Anlage zum Selbstschutz ab." },
        { q: "Warum der Wind in 120 m statt am Boden?", a: "Der Rotor einer Anlage überstreicht rund 100–180 m Höhe, wo der Wind deutlich stärker weht als in den 10 m, die eine Wetter-App meist zeigt – weil die Reibung am Boden den bodennahen Wind bremst. Windleistung skaliert mit der dritten Potenz der Geschwindigkeit, daher ist dieser Unterschied entscheidend, und diese Ansicht liest den Wind in Nabenhöhe." },
        { q: "Bezieht sich das auf einen bestimmten Windpark?", a: "Nein – es ist die Leistungskurve einer generischen modernen Onshore-Anlage, angewandt auf den Modellwind an diesem Ort, also ein indikativer Kapazitätsfaktor, nicht die Leistung einer konkreten Maschine. Anlagentyp, Nabenhöhe und Standort eines echten Parks würden die Zahlen verschieben, doch Profil und Ausblick zeigen weiterhin, wann der Wind gut ist." },
      ],
    },
  },
  confidence: {
    app: {
      name: "Forecast Confidence",
      path: "/forecast-confidence",
      description:
        "How reliable is the forecast? This view reads the Open-Meteo GEFS ensemble — a whole set of model members — and measures the spread between them: a temperature uncertainty cone, rain probability from member agreement, and a day-by-day confidence rating for any location worldwide.",
      features: [
        "Ensemble spread (member agreement)",
        "Temperature uncertainty cone (p10–p90)",
        "Rain probability from members",
        "Day-by-day confidence rating",
        "Global GEFS ensemble coverage",
      ],
    },
    intro: {
      en: {
        lead: "Every forecast is a best guess, and some days it is a surer guess than others. Instead of one model run, this view reads a whole ensemble of members — slightly different starting points run in parallel — and measures how much they agree. When the members cluster tightly the forecast is reliable; when they fan out, treat it with caution. All from the Open-Meteo GEFS ensemble, worldwide. Three things to check:",
        groups: [
          { label: "Confidence & spread", text: "A high/medium/low confidence read for the coming days, from the spread between ensemble members — the p10–p90 range of the daily high. A tight range means the models agree; a wide one means real uncertainty." },
          { label: "Temperature uncertainty cone", text: "The median daily high and low with a shaded band showing the p10–p90 member range, so you can see exactly which days are nailed down and which are still open." },
          { label: "Rain agreement", text: "The share of members that produce a wet day — a probability straight from model agreement rather than a single run, plus the median rainfall the ensemble expects." },
        ],
      },
      de: {
        lead: "Jede Vorhersage ist eine beste Schätzung – an manchen Tagen eine sicherere als an anderen. Statt eines einzelnen Modelllaufs liest diese Ansicht ein ganzes Ensemble von Membern – leicht unterschiedliche Startpunkte, parallel gerechnet – und misst, wie stark sie übereinstimmen. Liegen die Member eng beieinander, ist die Vorhersage verlässlich; fächern sie auf, ist Vorsicht geboten. Alles aus dem Open-Meteo-GEFS-Ensemble, weltweit. Drei Dinge zum Prüfen:",
        groups: [
          { label: "Konfidenz & Streuung", text: "Eine Hoch/Mittel/Niedrig-Konfidenz für die kommenden Tage, aus der Streuung zwischen den Membern – dem p10–p90-Bereich der Tageshöchsttemperatur. Ein enger Bereich heißt Übereinstimmung; ein weiter echte Unsicherheit." },
          { label: "Temperatur-Unsicherheitskorridor", text: "Die mediane Tageshöchst- und Tiefsttemperatur mit einem schattierten Band für den p10–p90-Member-Bereich – so sieht man genau, welche Tage feststehen und welche noch offen sind." },
          { label: "Regen-Übereinstimmung", text: "Der Anteil der Member, die einen nassen Tag erzeugen – eine Wahrscheinlichkeit direkt aus der Modellübereinstimmung statt aus einem Einzellauf, plus der vom Ensemble erwartete mediane Niederschlag." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What is a weather ensemble?", a: "Instead of running the forecast model once, an ensemble runs it many times from slightly different starting conditions, giving a set of plausible outcomes (members). If the members agree, the atmosphere is predictable and confidence is high; if they diverge, small differences are growing fast and the forecast is genuinely uncertain. This view uses the GEFS ensemble via Open-Meteo." },
        { q: "How should I read the confidence rating?", a: "It comes from the spread of the daily high across ensemble members — the p10–p90 range. A spread under ~2.5 °C is high confidence, up to ~5 °C is medium, and wider than that is low. High confidence means the number is trustworthy; low means treat the headline forecast as one of several plausible outcomes." },
        { q: "Is the rain probability the same as on a normal forecast?", a: "It is derived the honest way: the share of ensemble members that produce a wet day at this location. A 70% probability means roughly 7 in 10 members rain — a direct measure of model agreement, not a single run's yes/no. The median expected rainfall is shown alongside it." },
      ],
      de: [
        { q: "Was ist ein Wetter-Ensemble?", a: "Statt das Vorhersagemodell einmal zu rechnen, rechnet ein Ensemble es vielfach aus leicht unterschiedlichen Anfangsbedingungen und liefert eine Menge plausibler Ergebnisse (Member). Stimmen die Member überein, ist die Atmosphäre vorhersagbar und die Konfidenz hoch; divergieren sie, wachsen kleine Unterschiede schnell und die Vorhersage ist wirklich unsicher. Diese Ansicht nutzt das GEFS-Ensemble über Open-Meteo." },
        { q: "Wie lese ich die Konfidenz-Bewertung?", a: "Sie stammt aus der Streuung der Tageshöchsttemperatur über die Ensemble-Member – dem p10–p90-Bereich. Eine Streuung unter ~2,5 °C ist hohe Konfidenz, bis ~5 °C mittlere, breiter niedrige. Hohe Konfidenz heißt, die Zahl ist verlässlich; niedrige heißt, die Kernvorhersage ist eines von mehreren plausiblen Ergebnissen." },
        { q: "Ist die Regenwahrscheinlichkeit dieselbe wie in einer normalen Vorhersage?", a: "Sie wird ehrlich abgeleitet: als Anteil der Ensemble-Member, die an diesem Ort einen nassen Tag erzeugen. 70 % bedeutet, rund 7 von 10 Membern lassen es regnen – ein direktes Maß der Modellübereinstimmung, nicht das Ja/Nein eines Einzellaufs. Der mediane erwartete Niederschlag steht daneben." },
      ],
    },
  },
  fire: {
    app: {
      name: "Fire Weather",
      path: "/fire-weather",
      description:
        "Wildfire-danger weather for any location worldwide: a derived 0–100 fire-danger score from heat, low humidity, wind and days since rain, with the driving ingredients and a 7-day outlook. Model guidance, not an official fire warning.",
      features: [
        "0–100 fire-danger score & named bands",
        "Heat, humidity, wind & dryness ingredients",
        "Days since meaningful rain",
        "Vapour-pressure deficit",
        "7-day fire-danger outlook",
      ],
    },
    intro: {
      en: {
        lead: "Wildfires start and spread when four things line up: heat, dry air, wind and vegetation that has not seen rain for a while. There is no single ready-made index for it, so this view combines those ingredients into an interpretable 0–100 fire-danger score for any location, shows each ingredient behind it, and projects the danger over the coming week. It is model guidance to understand conditions — not an official fire warning. Three things to check:",
        groups: [
          { label: "Fire-danger score", text: "A 0–100 score with named bands from low to extreme, built from the heat, low humidity, wind and dryness that drive fire behaviour — so one number tells you how primed the conditions are today." },
          { label: "The ingredients", text: "The values behind the score: temperature, the day's minimum humidity, the peak wind, the vapour-pressure deficit (how thirsty the air is) and how many days it has been since meaningful rain." },
          { label: "7-day outlook", text: "The fire-danger score projected across the coming week, with the dryness carried forward, so a building fire-weather spell is visible before it peaks." },
        ],
      },
      de: {
        lead: "Waldbrände entstehen und breiten sich aus, wenn vier Dinge zusammenkommen: Hitze, trockene Luft, Wind und Vegetation, die länger keinen Regen gesehen hat. Dafür gibt es keinen fertigen Einzelindex, daher fasst diese Ansicht diese Zutaten zu einem verständlichen 0–100-Waldbrandgefahr-Wert für jeden Ort zusammen, zeigt jede Zutat dahinter und projiziert die Gefahr über die kommende Woche. Es ist modellgestützte Orientierung zum Verständnis der Lage – keine amtliche Warnung. Drei Dinge zum Prüfen:",
        groups: [
          { label: "Waldbrandgefahr-Wert", text: "Ein 0–100-Wert mit benannten Stufen von gering bis extrem, gebildet aus Hitze, niedriger Luftfeuchte, Wind und Trockenheit, die das Brandverhalten treiben – so sagt eine Zahl, wie angespannt die Lage heute ist." },
          { label: "Die Zutaten", text: "Die Werte hinter dem Gefahrenwert: Temperatur, die Tages-Mindestfeuchte, die Spitzenwindgeschwindigkeit, das Sättigungsdefizit (wie trocken die Luft ist) und wie viele Tage seit nennenswertem Regen vergangen sind." },
          { label: "7-Tage-Ausblick", text: "Der Waldbrandgefahr-Wert über die kommende Woche projiziert, mit fortgeschriebener Trockenheit, damit eine aufbauende Brandwetter-Phase sichtbar wird, bevor sie ihren Höhepunkt erreicht." },
        ],
      },
    },
    faq: {
      en: [
        { q: "How is the fire-danger score worked out?", a: "It combines the ingredients that drive wildfire behaviour into a 0–100 score: low relative humidity, strong wind, high temperature and antecedent dryness (days since meaningful rain), with a wet day sharply lowering it. It is a transparent, interpretable measure — heavier weight on humidity and wind — rather than an official agency index." },
        { q: "Is this an official fire warning?", a: "No. It is model guidance derived from Open-Meteo forecast data to help you understand fire-weather conditions. Official fire danger ratings and bans come from national agencies (for example a fire service or forestry authority) and always take precedence. Never make safety or burning decisions from this page alone." },
        { q: "Why does 'days since rain' matter so much?", a: "Fuel moisture is what decides whether vegetation ignites and carries fire. A long dry spell dries out grass, brush and litter regardless of the day's weather, so the danger keeps climbing even on a calm day — which is why the score carries the days-since-rain dryness forward through the outlook." },
      ],
      de: [
        { q: "Wie wird der Waldbrandgefahr-Wert ermittelt?", a: "Er fasst die Zutaten, die das Brandverhalten treiben, zu einem 0–100-Wert zusammen: niedrige Luftfeuchte, starker Wind, hohe Temperatur und vorangehende Trockenheit (Tage seit nennenswertem Regen), wobei ein nasser Tag ihn stark senkt. Es ist ein transparentes, nachvollziehbares Maß – mit stärkerem Gewicht auf Feuchte und Wind – kein amtlicher Behördenindex." },
        { q: "Ist das eine amtliche Waldbrandwarnung?", a: "Nein. Es ist modellgestützte Orientierung aus Open-Meteo-Vorhersagedaten, um die Brandwetterlage zu verstehen. Amtliche Waldbrandstufen und Verbote kommen von nationalen Stellen (etwa Feuerwehr oder Forstbehörde) und haben immer Vorrang. Triff niemals Sicherheits- oder Feuerentscheidungen allein anhand dieser Seite." },
        { q: "Warum ist die Zeit seit dem letzten Regen so wichtig?", a: "Die Brennstofffeuchte entscheidet, ob Vegetation entzündet und Feuer trägt. Eine lange Trockenphase trocknet Gras, Gestrüpp und Streu aus, unabhängig vom Tageswetter, sodass die Gefahr selbst an einem ruhigen Tag weiter steigt – deshalb schreibt der Wert die Trockenheit aus den Tagen seit Regen im Ausblick fort." },
      ],
    },
  },
  uv: {
    app: {
      name: "UV Index",
      path: "/uv-index",
      description:
        "UV-index and sun-safety forecast for any location worldwide: the UV index now and its clear-sky reference, today's peak UV and the time it is reached, the sun-protection window, and a 7-day daily-maximum UV outlook with the WHO colour bands.",
      features: [
        "UV index now + WHO band",
        "Today's peak UV & time",
        "Clear-sky UV reference",
        "Sun-protection window (UV ≥ 3)",
        "7-day daily-maximum UV outlook",
      ],
    },
    intro: {
      en: {
        lead: "The UV index tells you how strong the sun's ultraviolet radiation is — the part that burns skin and eyes — on a scale where 3+ already warrants protection and 8+ is intense. This view reads the UV index now, the clear-sky reference, today's peak and when it hits, the hours you should protect your skin, and the coming week's daily maxima, all on the WHO colour scale. All from Open-Meteo, worldwide. Three things to check:",
        groups: [
          { label: "UV now & band", text: "The current UV index with its WHO band (low → extreme) and the matching sun-safety advice, plus the clear-sky value so you can see how much cloud is currently taking off." },
          { label: "Peak & protection window", text: "Today's highest UV and the local time it is reached, and the protection window — the span of hours the UV sits at 3 or above, when shade, sunscreen, a hat and sunglasses are worth it." },
          { label: "7-day outlook", text: "The daily-maximum UV for the week ahead on the colour scale, so a run of intense-sun days is easy to plan around." },
        ],
      },
      de: {
        lead: "Der UV-Index sagt, wie stark die ultraviolette Sonnenstrahlung ist – der Teil, der Haut und Augen verbrennt – auf einer Skala, auf der bereits ab 3 Schutz nötig ist und ab 8 die Strahlung intensiv wird. Diese Ansicht liest den UV-Index jetzt, den Klarhimmel-Wert, das Tagesmaximum und wann es erreicht wird, die Stunden, in denen du deine Haut schützen solltest, und die Tagesmaxima der kommenden Woche – alles auf der WHO-Farbskala. Alles von Open-Meteo, weltweit. Drei Dinge zum Prüfen:",
        groups: [
          { label: "UV jetzt & Stufe", text: "Der aktuelle UV-Index mit seiner WHO-Stufe (gering → extrem) und dem passenden Sonnenschutz-Hinweis, plus dem Klarhimmel-Wert, damit du siehst, wie viel die Wolken gerade wegnehmen." },
          { label: "Maximum & Schutzfenster", text: "Das heutige UV-Maximum und die Ortszeit, zu der es erreicht wird, sowie das Schutzfenster – die Zeitspanne, in der der UV-Index bei 3 oder darüber liegt und Schatten, Sonnencreme, Hut und Sonnenbrille lohnen." },
          { label: "7-Tage-Ausblick", text: "Das tägliche UV-Maximum der kommenden Woche auf der Farbskala, damit sich eine Phase intensiver Sonne leicht einplanen lässt." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What UV index means I need sun protection?", a: "From UV 3 (moderate) upward the WHO advises protection: shade around midday, sunscreen, a hat and sunglasses. At 6–7 (high) and especially 8+ (very high to extreme) unprotected skin can burn quickly, so limit midday sun. The page marks the protection window — the hours UV sits at 3 or above today." },
        { q: "Why is the UV index high even when it feels cool?", a: "UV depends on the sun's angle and the ozone layer, not on temperature. A cool, clear spring day at altitude or the coast can carry a higher UV index than a hazy hot afternoon — which is why UV, not warmth, is the right guide for sun protection. Snow, sand and water also reflect UV and raise exposure." },
        { q: "What is the clear-sky UV value?", a: "It is the UV index the sky would deliver with no cloud at all. Comparing it with the actual UV shows how much cloud is currently reducing it — a big gap means cloud is taking the edge off, while on a clear day the two match and the full UV reaches the ground." },
      ],
      de: [
        { q: "Ab welchem UV-Index brauche ich Sonnenschutz?", a: "Ab UV 3 (mäßig) empfiehlt die WHO Schutz: Schatten um die Mittagszeit, Sonnencreme, Hut und Sonnenbrille. Bei 6–7 (hoch) und besonders ab 8 (sehr hoch bis extrem) verbrennt ungeschützte Haut schnell, also die Mittagssonne meiden. Die Seite markiert das Schutzfenster – die Stunden, in denen der UV-Index heute bei 3 oder darüber liegt." },
        { q: "Warum ist der UV-Index hoch, obwohl es sich kühl anfühlt?", a: "UV hängt vom Sonnenstand und der Ozonschicht ab, nicht von der Temperatur. Ein kühler, klarer Frühlingstag in den Bergen oder an der Küste kann einen höheren UV-Index tragen als ein diesiger heißer Nachmittag – deshalb ist UV, nicht die Wärme, der richtige Maßstab für den Sonnenschutz. Schnee, Sand und Wasser reflektieren UV zusätzlich." },
        { q: "Was ist der Klarhimmel-UV-Wert?", a: "Es ist der UV-Index, den der Himmel ganz ohne Wolken liefern würde. Der Vergleich mit dem tatsächlichen UV zeigt, wie viel die Wolken gerade wegnehmen – eine große Differenz heißt, Wolken dämpfen die Strahlung, während an einem klaren Tag beide übereinstimmen und das volle UV den Boden erreicht." },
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
        lead: "Die Flugwetter-Ansicht verdichtet die Vorhersage für einen Flugplatz oder beliebige Koordinaten auf die Signale, die ein Pilot vor dem Flug durchgeht – die Flugkategorie, ihre Ursache und den Wind, in dem tatsächlich gelandet wird. Jeder Wert wird live aus dem neuesten Modelllauf über Open-Meteo berechnet und in drei Themen gruppiert:",
        groups: [
          { label: "Flugkategorie", text: "VFR, MVFR, IFR oder LIFR aus geschätzter Wolkenuntergrenze und Sicht – angezeigt wird stets der einschränkendere der beiden Werte." },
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
        { q: "Wie werden Untergrenze und Sicht geschätzt?", a: "Sie stammen aus numerischen Wettermodell-Daten über Open-Meteo – Wolkenbasis-Höhe und horizontale Sicht für deinen genauen Ort. Es sind Modellschätzungen zur Planung, kein beobachtetes METAR des Flugplatzes." },
        { q: "Ersetzt das ein amtliches Flugwetter-Briefing?", a: "Nein. Es ist eine Planungshilfe aus Vorhersagemodellen. Hol dir vor dem Flug stets das amtliche METAR-, TAF- und NOTAM-Briefing deiner Luftfahrtbehörde ein." },
        { q: "Woher stammen die Daten und wie oft werden sie aktualisiert?", a: "Sie werden aus numerischen Wettermodell-Daten über Open-Meteo berechnet und aktualisieren sich automatisch; jeder Wert spiegelt den neuesten verfügbaren Modelllauf für deinen gewählten Ort wider." },
        { q: "Was ist ein METAR?", a: "Ein METAR ist eine codierte, beobachtete Wettermeldung eines Flughafens, meist stündlich aktualisiert, mit Wind, Sicht, Bewölkung, Temperatur, Taupunkt und Druck. Dieses Board ist eine modellbasierte Planungshilfe, kein METAR – lies vor dem Flug stets das amtliche METAR." },
        { q: "Was ist ein TAF?", a: "Ein TAF (Terminal Aerodrome Forecast) ist die amtliche Flughafen-Vorhersage, meist über 24–30 Stunden, für erwarteten Wind, Sicht, Wetter und Bewölkung. Wie das METAR stammt es von deiner Luftfahrtbehörde; dieses Board ergänzt es um einen modellbasierten Ausblick." },
      ],
    },
  },
  climate: {
    app: {
      name: "Climate & Averages",
      description:
        "Climate averages for any place: the mean temperature and rainfall of every month, the warming trend, how many hot days and frost days a typical year brings, and the warmest, coldest and wettest single days on record — the long-term backdrop behind today's forecast.",
      features: [
        "Monthly mean temperature normals",
        "Typical monthly rainfall",
        "Warmest, coldest & wettest days on record",
        "Long-term climate context vs today",
      ],
    },
    intro: {
      en: {
        lead: "The climate view shows the long-term averages for a place — what a typical month looks like, not just the next few days. It is the backdrop that tells you whether today is unusually warm, wet or calm, and it is built from decades of reanalysis data. Three themes:",
        groups: [
          { label: "Temperature normals", text: "The mean temperature of every month across the year, so you can see the seasonal shape of a place at a glance." },
          { label: "Rainfall & wet months", text: "Typical precipitation for every month, so the wet and the dry part of the year stand out — key for planning trips and outdoor work." },
          { label: "Records & threshold days", text: "The warmest, coldest and wettest single days of the baseline period, plus how many hot days, frost days and tropical nights a typical year brings." },
        ],
      },
      de: {
        lead: "Die Klima-Ansicht zeigt die langfristigen Mittelwerte eines Orts – wie ein typischer Monat aussieht, nicht nur die nächsten Tage. Sie ist der Hintergrund, der verrät, ob es heute ungewöhnlich warm, nass oder ruhig ist, und beruht auf Jahrzehnten von Reanalyse-Daten. Drei Themen:",
        groups: [
          { label: "Temperatur-Normalwerte", text: "Die mittlere Temperatur jedes Monats übers Jahr – die saisonale Form eines Orts auf einen Blick." },
          { label: "Niederschlag & nasse Monate", text: "Typischer Niederschlag für jeden Monat, sodass der nasse und der trockene Abschnitt des Jahres hervortreten – wichtig für Reisen und Arbeiten im Freien." },
          { label: "Rekorde & Kenntage", text: "Der wärmste, kälteste und nasseste einzelne Tag des Referenzzeitraums, dazu wie viele heiße Tage, Frosttage und Tropennächte ein typisches Jahr bringt." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What are climate normals?", a: "Climate normals are long-term averages — typically over about 30 years — of temperature, rainfall and other variables for a place. They describe the usual conditions for each month, as opposed to a specific forecast." },
        { q: "How is this different from the forecast?", a: "The forecast predicts the actual weather for the coming days; the climate view shows the typical, averaged conditions for each month. Use the climate view to plan months ahead and the forecast for the days ahead." },
        { q: "Where does the climate data come from?", a: "It is derived from ERA5 reanalysis data via Open-Meteo — a record that combines decades of observations and model output into a consistent long-term series for any coordinate." },
      ],
      de: [
        { q: "Was sind Klima-Normalwerte?", a: "Klima-Normalwerte sind langfristige Mittelwerte – typischerweise über rund 30 Jahre – von Temperatur, Niederschlag und weiteren Größen für einen Ort. Sie beschreiben die üblichen Bedingungen jedes Monats, nicht eine konkrete Vorhersage." },
        { q: "Wie unterscheidet sich das von der Vorhersage?", a: "Die Vorhersage sagt das tatsächliche Wetter der kommenden Tage voraus; die Klima-Ansicht zeigt die typischen, gemittelten Bedingungen je Monat. Nutze die Klima-Ansicht zur Planung Monate im Voraus und die Vorhersage für die nächsten Tage." },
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
          { label: "Heat & comfort", text: "Hot days, tropical nights and cooling-versus-heating demand — how much hotter, and how the seasonal energy balance tips from heating towards cooling." },
          { label: "Water & drought", text: "Annual precipitation, the longest dry spell, heavy-rain days and topsoil moisture — the swing between too little and too much water." },
          { label: "Frost & growing season", text: "Frost days and the length of the growing season, the two shifts that most change gardening, agriculture and pests." },
        ],
      },
      de: {
        lead: "Die Klimarisiko-Ansicht ist ein vorausschauendes Profil für eine Stadt: nicht die letzten Jahrzehnte, sondern wie sich das Alltagsklima bis 2050 voraussichtlich verändert. Sie vergleicht eine Referenzperiode 1991–2020 mit einer Projektion 2021–2050 aus einem herunterskalierten CMIP6-Klimamodell und bewertet jeden Indikator – für Reisende, Immobilieninteressenten, Gartenbesitzer, Energieplanung und Städtevergleiche. Drei Themen:",
        groups: [
          { label: "Hitze & Komfort", text: "Hitzetage, Tropennächte und Kühl- gegenüber Heizbedarf – wie viel heißer es wird und wie die saisonale Energiebilanz vom Heizen zum Kühlen kippt." },
          { label: "Wasser & Trockenheit", text: "Jahresniederschlag, längste Trockenperiode, Starkregentage und Bodenfeuchte – das Pendeln zwischen zu wenig und zu viel Wasser." },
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
        { q: "Was zeigt das Klimarisiko-Profil?", a: "Es vergleicht zwei 30-Jahres-Klimafenster eines Orts – eine Referenzperiode 1991–2020 und eine Projektion 2021–2050 – und bewertet, wie sich zentrale Indikatoren (Hitze, Tropennächte, Trockenheit, Starkregen, Frost, Kühl- und Heizbedarf, Vegetationsperiode und Bodenfeuchte) bis zur Jahrhundertmitte verschieben." },
        { q: "Ist das eine Vorhersage?", a: "Nein. Es ist eine Klimaprojektion, keine Wettervorhersage. Sie zeigt ein plausibles Szenario der Jahrhundertmitte aus einem physikalischen Klimamodell; lies Richtung und relative Stärke jeder Verschiebung als Signal, nicht die exakte Zahl eines einzelnen Jahres." },
        { q: "Woher stammen die Daten?", a: "Aus der herunterskalierten CMIP6-Klima-API von Open-Meteo – hochauflösende (~20 km) regionale Klimamodelle von 1950 bis 2050. Die Indikatoren folgen den etablierten ETCCDI-Schwellentag- und WMO-Gradtag-Definitionen." },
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
        lead: "Die Verlaufs-Ansicht blickt auf die jüngsten Wochen Wetter eines Orts zurück – die tatsächlich eingetretenen Höchst-, Tiefstwerte und Niederschläge, mit den herausragenden wärmsten, kältesten und nassesten Tagen. Sie liefert den Kontext, ob die vergangene Phase ungewöhnlich war und worauf die Vorhersage aufbaut. Drei Themen:",
        groups: [
          { label: "Höchst- & Tiefstwerte", text: "Der jüngste Verlauf täglicher Höchst- und Tiefsttemperaturen für deinen genauen Ort – die letzten Wochen auf einen Blick." },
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
        { q: "Wie weit reicht der Wetterverlauf zurück?", a: "Diese Ansicht konzentriert sich auf die jüngsten Wochen des täglichen Wetters für deinen Ort und hebt die wärmsten, kältesten und nassesten Tage dieses Zeitraums hervor, sodass du siehst, wie die jüngste Phase verlief." },
        { q: "Sind das gemessene oder modellierte Daten?", a: "Die Werte stammen aus Reanalyse – einer Kombination aus Beobachtungen und einem Wettermodell, die einen konsistenten Datensatz für beliebige Koordinaten erzeugt, auch dort, wo keine Station existierte. Es ist die beste verfügbare Schätzung des tatsächlich Geschehenen." },
        { q: "Woher stammen die Daten?", a: "Die historischen Werte stammen aus dem Reanalyse-Archiv über Open-Meteo für deinen genauen Ort." },
      ],
    },
  },
  hourly: {
    app: {
      name: "Hourly Forecast",
      description:
        "48-hour hourly weather: temperature, feels-like, rain probability and amount, wind, gusts, pressure, humidity, cloud cover, visibility and UV for every hour, with a full table and CSV, JSON, XML or PDF export.",
      features: [
        "48 hours of temperature & feels-like",
        "Hourly rain probability & amount",
        "Wind, gusts, pressure, humidity & UV each hour",
        "Full table with CSV, JSON, XML & PDF export",
      ],
    },
    intro: {
      en: {
        lead: "The hourly view breaks the next 48 hours down hour by hour — the resolution you need to time a commute, a run or an outdoor job around the rain and wind. A compact strip leads for a quick browse; a full, exportable table follows with every field. Three themes:",
        groups: [
          { label: "Temperature by hour", text: "Actual and feels-like temperature for each of the next 48 hours, so you can see exactly when it warms up or cools off." },
          { label: "Rain timing", text: "Hour-by-hour rain probability and amount — the difference between getting caught out and waiting ten minutes." },
          { label: "Wind & export", text: "Wind speed and gusts per hour, plus pressure, humidity, cloud cover, visibility and UV in the full table — exportable as CSV, JSON, XML or PDF for your own analysis." },
        ],
      },
      de: {
        lead: "Die Stunden-Ansicht schlüsselt die nächsten 48 Stunden Stunde für Stunde auf – die Auflösung, die man braucht, um Pendeln, Laufen oder Arbeiten im Freien um Regen und Wind herum zu timen. Ein kompakter Streifen führt für den schnellen Blick; eine vollständige, exportierbare Tabelle folgt mit allen Feldern. Drei Themen:",
        groups: [
          { label: "Temperatur je Stunde", text: "Tatsächliche und gefühlte Temperatur für jede der nächsten 48 Stunden – so siehst du genau, wann es wärmer oder kühler wird." },
          { label: "Regen-Timing", text: "Regenwahrscheinlichkeit und -menge Stunde für Stunde – der Unterschied zwischen Nasswerden und zehn Minuten warten." },
          { label: "Wind & Export", text: "Windgeschwindigkeit und Böen pro Stunde, dazu Luftdruck, Luftfeuchte, Bewölkung, Sichtweite und UV in der vollständigen Tabelle – exportierbar als CSV, JSON, XML oder PDF für eigene Auswertungen." },
        ],
      },
    },
    faq: {
      en: [
        { q: "How many hours does the hourly forecast cover?", a: "It covers the next 48 hours in one-hour steps, with temperature, feels-like, rain probability and amount, wind, gusts, pressure, humidity, cloud cover, visibility and the UV index for each hour." },
        { q: "Can I export the hourly data?", a: "Yes. The full hourly table exports as CSV, JSON, XML or PDF, so you can open the values in a spreadsheet, feed them into your own analysis or print them." },
        { q: "How often does it update?", a: "It refreshes automatically from the latest numerical weather-model run via Open-Meteo for your exact location." },
      ],
      de: [
        { q: "Wie viele Stunden umfasst die Stundenvorhersage?", a: "Sie umfasst die nächsten 48 Stunden in Ein-Stunden-Schritten, mit Temperatur, gefühlter Temperatur, Regenwahrscheinlichkeit und -menge, Wind, Böen, Luftdruck, Luftfeuchte, Bewölkung, Sichtweite und UV-Index je Stunde." },
        { q: "Kann ich die Stundendaten exportieren?", a: "Ja. Die vollständige Stundentabelle lässt sich als CSV, JSON, XML oder PDF exportieren – zum Öffnen in einer Tabellenkalkulation, für eigene Auswertungen oder zum Ausdrucken." },
        { q: "Wie oft wird aktualisiert?", a: "Sie aktualisiert sich automatisch aus dem neuesten numerischen Wettermodell-Lauf über Open-Meteo für deinen genauen Ort." },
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
        lead: "Die Langzeit-Ansicht erweitert den Ausblick auf 35 Tage für deinen Ort mithilfe eines Ensembles – vieler Modellläufe zugleich – und zeigt entscheidend, wie sicher er ist. Ein sich weitender Konfidenz-Trichter macht klar, dass das ferne Ende ein Signal ist, kein Versprechen, sodass du planen kannst, ohne den letzten Wochen zu sehr zu vertrauen. Drei Themen:",
        groups: [
          { label: "35-Tage-Trend", text: "Ensemble-Temperaturtrend bis 35 Tage – so siehst du die Form der kommenden Wochen statt einer einzelnen deterministischen Linie." },
          { label: "Niederschlags-Ausblick", text: "Die Nass-/Trocken-Tendenz über den Zeitraum, um länger anhaltende Regen- oder ruhige Phasen früh zu erkennen." },
          { label: "Konfidenz", text: "Ein Trichter, der mit der Vorlaufzeit breiter wird und ehrlich zeigt, wo der Ausblick belastbar ist und wo nur ein Trend." },
        ],
      },
    },
    faq: {
      en: [
        { q: "How reliable is a 35-day forecast?", a: "The first several days are the most reliable; accuracy decreases with lead time. That is why the view shows an ensemble with a confidence cone that widens towards day 35 — treat the far end as a trend, not a precise prediction." },
        { q: "What does the confidence cone mean?", a: "It visualises forecast uncertainty: a narrow band means the ensemble members largely agree, a wide band means they diverge. The band naturally widens the further out the outlook reaches." },
        { q: "Where does the data come from?", a: "The ensemble trend is computed from numerical weather-model data via Open-Meteo and refreshes automatically for your exact location." },
      ],
      de: [
        { q: "Wie zuverlässig ist eine 35-Tage-Vorhersage?", a: "Die ersten Tage sind am zuverlässigsten; die Genauigkeit nimmt mit der Vorlaufzeit ab. Deshalb zeigt die Ansicht ein Ensemble mit einem Konfidenz-Trichter, der sich zu Tag 35 hin weitet – behandle das ferne Ende als Trend, nicht als präzise Vorhersage." },
        { q: "Was bedeutet der Konfidenz-Trichter?", a: "Er visualisiert die Vorhersage-Unsicherheit: ein schmales Band heißt weitgehende Übereinstimmung der Ensemble-Mitglieder, ein breites Band Divergenz. Das Band weitet sich naturgemäß, je weiter der Ausblick reicht." },
        { q: "Woher stammen die Daten?", a: "Der Ensemble-Trend wird aus numerischen Wettermodell-Daten über Open-Meteo berechnet und aktualisiert sich automatisch für deinen genauen Ort." },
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
        lead: "Die Wetterkarte legt animiertes Niederschlagsradar sowie Ebenen für Wind, Temperatur und Wolken auf eine interaktive, weltweite Grundkarte, die du verschieben und zoomen kannst. Kartenstil und Wetter-Overlay sind unabhängig, und jede Ansicht ist ein teilbarer Link – schick jemandem genau die Karte, die du siehst. Drei Themen:",
        groups: [
          { label: "Overlays", text: "Animiertes Niederschlagsradar sowie Ebenen für Wind, Temperatur und Wolken, die du über jede Region einschalten kannst, um das Muster zu sehen, nicht nur einen Punkt." },
          { label: "Städte", text: "Städte-Marker mit Live-Bedingungen – so dient die Karte zugleich als schneller Mehr-Städte-Blick." },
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
        { q: "Welche Ebenen kann die Wetterkarte zeigen?", a: "Sie legt animiertes Niederschlagsradar sowie Ebenen für Wind, Temperatur und Wolken auf eine interaktive weltweite Grundkarte, mit Städte-Markern für Live-Bedingungen. Kartenstil und Wetter-Overlay sind unabhängige Achsen, die du frei kombinieren kannst." },
        { q: "Kann ich eine bestimmte Kartenansicht teilen?", a: "Ja. Der gewählte Stil, das Overlay und die markierten Städte stehen in der URL, sodass du einen Link speichern oder senden kannst, der genau dieselbe Karte wieder öffnet." },
        { q: "Woher stammen die Kartendaten?", a: "Die Wetterebenen und die Werte an den Städte-Markern werden aus numerischen Wettermodell-Daten über Open-Meteo berechnet; die Grundkarte ist eine übliche Vektorkarte." },
        { q: "Ist das echtes Radar oder eine Vorhersage?", a: "Die Niederschlagsschicht ist eine modellbasierte, radarähnliche Analyse und nicht der Rohabtast einer einzelnen nationalen Radarstation – sie wird aus globalen Wettermodellen (Open-Meteo) berechnet, was konsistente, weltweite Abdeckung liefert. Für das offizielle Radarmosaik eines bestimmten Landes nutze den dortigen Wetterdienst." },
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
          { label: "Der dominante Schadstoff", text: "Der einzelne Schadstoff, der den Index am höchsten treibt – meist Feinstaub PM2,5, Ozon oder Stickstoffdioxid – damit du weißt, was du tatsächlich einatmest." },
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
        { q: "Was ist der Europäische Luftqualitätsindex?", a: "Der Europäische Luftqualitätsindex (EAQI) fasst die wichtigsten Schadstoffe – Feinstaub, Ozon, Stickstoffdioxid und Schwefeldioxid – zu einer einzigen Stufe von gut bis extrem schlecht zusammen, bestimmt vom Schadstoff in der schlechtesten Klasse, sodass du einen klaren Gesundheitswert erhältst." },
        { q: "Welche Schadstoffe beeinflussen die Luftqualität am stärksten?", a: "Feinstaub (PM2,5), bodennahes Ozon und Stickstoffdioxid sind meist die größten Treiber. Die Ansicht zeigt jeden einzeln und hebt den dominanten Schadstoff hervor, der den Gesamtindex bestimmt." },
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
        lead: "The flood-risk view turns the GloFAS hydrological model into a plain read on the river running through a place: how high it is flowing right now, how that compares with its own history, and whether the ensemble forecast is heading towards flood levels. It is model guidance for early awareness — never a substitute for an official warning. Three things to check:",
        groups: [
          { label: "Where the river stands", text: "The current simulated discharge against the seasonal normal and its full historical range, so you can see at a glance whether the river is low, normal or running high." },
          { label: "Where it is heading", text: "The 7-, 30- and 90-day trend plus the 50-member ensemble spread, so a rising river and a widening band of uncertainty are both visible." },
          { label: "The flood context", text: "Seasonal flood risk judged against the 2-, 5- and 20-year return levels estimated from the model's own history — with official warnings kept clearly separate and paramount." },
        ],
      },
      de: {
        lead: "Die Hochwasserrisiko-Ansicht übersetzt das GloFAS-Hydrologiemodell in eine klare Aussage über den Fluss eines Ortes: wie hoch er gerade führt, wie das im Vergleich zu seiner Geschichte ist und ob die Ensemble-Prognose auf Hochwasserniveaus zusteuert. Es ist eine modellgestützte Orientierung zur Früherkennung – niemals ein Ersatz für eine amtliche Warnung. Drei Dinge zum Prüfen:",
        groups: [
          { label: "Wo der Fluss steht", text: "Der aktuelle simulierte Abfluss gegenüber dem saisonalen Mittel und der gesamten historischen Spanne – auf einen Blick erkennbar, ob der Fluss niedrig, normal oder hoch führt." },
          { label: "Wohin er sich entwickelt", text: "Der 7-, 30- und 90-Tage-Trend sowie die Spanne des 50-köpfigen Ensembles, sodass ein steigender Fluss und eine wachsende Unsicherheit beide sichtbar werden." },
          { label: "Der Hochwasser-Kontext", text: "Das saisonale Hochwasserrisiko gemessen an den aus der Modellgeschichte geschätzten 2-, 5- und 20-jährlichen Wiederkehrniveaus – amtliche Warnungen bleiben klar getrennt und vorrangig." },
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
        { q: "Ersetzt dies amtliche Hochwasserwarnungen?", a: "Nein. Diese Ansicht zeigt den simulierten Flussabfluss aus dem GloFAS-Modell zur Einordnung und Früherkennung. Amtliche Hochwasserwarnungen, Evakuierungsanordnungen und Sicherheitsentscheidungen kommen stets von deiner nationalen Hochwasserbehörde und dem Katastrophenschutz und haben Vorrang." },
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
        lead: "Die Flusswetter-Ansicht zeigt, wie voll der Fluss eines Ortes führt und wie das im Vergleich zu seinem normalen Jahresrhythmus ist. Sie liest das GloFAS-Hydrologiemodell – dieselben Daten wie die Hochwasser-Ansicht –, jedoch auf den alltäglichen Abfluss statt auf das Hochwasserrisiko ausgerichtet. Drei Dinge zum Prüfen:",
        groups: [
          { label: "Wie voll er führt", text: "Der aktuelle Abfluss in Kubikmetern pro Sekunde gegenüber dem saisonalen Mittel – ein durch Regen angeschwollener oder durch Dürre abgesenkter Fluss ist sofort erkennbar." },
          { label: "Trend & Ausblick", text: "Der 7-, 30- und 90-Tage-Trend und die Ensemble-Prognosespanne zeigen, ob der Abfluss steigt, fällt oder gleich bleibt und wie sicher das Modell ist." },
          { label: "Der Jahresrhythmus", text: "Der monatliche Abflussverlauf aus der historischen Aufzeichnung – wann Hoch- und Niedrigwassersaison für genau diesen Fluss liegen." },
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
        { q: "Was ist Flussabfluss?", a: "Der Flussabfluss ist das Wasservolumen, das jede Sekunde einen Punkt passiert, gemessen in Kubikmetern pro Sekunde (m³/s). Er steigt mit Regen und Schneeschmelze und sinkt in Trockenphasen – ein direktes Maß dafür, wie voll der Fluss läuft." },
        { q: "Ist das ein amtlicher Flusspegel?", a: "Nein. Die Werte werden vom GloFAS-Hydrologiemodell über Open-Meteo simuliert, nicht an einem physischen Pegel gemessen. Sie sind weltweit konsistent und täglich aktualisiert; für amtliche Pegel und Warnungen wende dich an deinen nationalen hydrologischen Dienst." },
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
          { label: "Heutige Risikostufe", text: "Jede Pollenart wird von niedrig bis sehr hoch eingestuft – rohe Pollenzahlen werden zu einem klaren Allergierisiko auf einen Blick." },
          { label: "Die nächsten Tage", text: "Ein Mehrtages-Ausblick zeigt, ob die Belastung steigt oder nachlässt – ideal, um Medikamente, Wäsche und Outdoor-Pläne zu timen." },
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
        { q: "Welche Pollenarten deckt die Vorhersage ab?", a: "Erfasst werden die wichtigsten Allergiepollen – Gräser, Birke, Erle, Beifuß, Ambrosia und Olive – jeweils mit eigener Konzentration und Risikostufe, da Menschen unterschiedlich auf verschiedene Pflanzen reagieren." },
        { q: "Wie wird die Pollen-Risikostufe bestimmt?", a: "Die Pollenkonzentrationen des CAMS-Europa-Modells werden in niedrig, mäßig, hoch und sehr hoch eingeteilt, sodass du ein handlungsrelevantes Risiko erhältst statt einer schwer deutbaren Rohzahl." },
        { q: "Wo ist der Pollenflug verfügbar?", a: "Die Pollendaten stammen aus dem CAMS-Europa-Ensemble, daher ist die Abdeckung in Europa am stärksten; außerhalb dieses Gebiets wird die Vorhersage nicht angezeigt statt geraten." },
      ],
    },
  },
  outlook: {
    app: {
      name: "Country Weather Forecast Map",
      path: "/weather-map-forecast",
      description:
        "An interactive country-wide weather map: temperature, precipitation, cloud and wind overlays with a today / tomorrow / day-after selector and a three-day forecast — highs, lows, conditions and rain chance — for any country, with shareable per-country, per-day URLs.",
      features: [
        "Country-wide interactive weather map",
        "Temperature, rain, cloud & wind overlays",
        "Today, tomorrow & day-after selector",
        "3-day forecast: highs, lows & rain chance",
        "Shareable per-country, per-day URLs",
      ],
    },
    intro: {
      en: {
        lead: "The forecast-map view shows a whole country's weather on one interactive map — switch between temperature, precipitation, cloud and wind, step through today, tomorrow and the day after, and read a three-day forecast for the country below. Each country and day has its own shareable URL. Three themes:",
        groups: [
          { label: "Country map & overlays", text: "The whole country as one map, with temperature, rain, cloud and wind overlays you can switch between to see the pattern at a glance." },
          { label: "Three-day forecast", text: "Highs, lows, conditions and rain chance for today, tomorrow and the day after — the map and the cards move together as you change the day." },
          { label: "Shareable links", text: "Each country and day has its own URL (e.g. /weather-map-forecast/<country>/tomorrow), so a specific map can be bookmarked or sent." },
        ],
      },
      de: {
        lead: "Die Vorhersage-Karte zeigt das Wetter eines ganzen Landes auf einer interaktiven Karte – wechsle zwischen Temperatur, Niederschlag, Wolken und Wind, blättere durch heute, morgen und übermorgen und lies darunter die Drei-Tage-Vorhersage für das Land. Jedes Land und jeder Tag hat eine eigene teilbare URL. Drei Themen:",
        groups: [
          { label: "Landeskarte & Ebenen", text: "Das ganze Land als eine Karte, mit umschaltbaren Ebenen für Temperatur, Regen, Wolken und Wind, sodass das Muster auf einen Blick sichtbar wird." },
          { label: "Drei-Tage-Vorhersage", text: "Höchst-, Tiefstwerte, Bedingungen und Regenwahrscheinlichkeit für heute, morgen und übermorgen – Karte und Kacheln wechseln gemeinsam, wenn du den Tag änderst." },
          { label: "Teilbare Links", text: "Jedes Land und jeder Tag hat eine eigene URL (z. B. /weather-map-forecast/<land>/tomorrow), sodass eine bestimmte Karte gespeichert oder gesendet werden kann." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What does this view show?", a: "It shows a country-wide weather map you can switch between temperature, precipitation, cloud and wind, plus a three-day forecast — today, tomorrow and the day after — with each day's highs, lows, conditions and rain chance for the whole country." },
        { q: "Can I link to a specific country and day?", a: "Yes. The map uses shareable URLs like /weather-map-forecast/<country> and /weather-map-forecast/<country>/tomorrow, so any country-and-day view can be bookmarked or shared." },
        { q: "How far ahead does the forecast go?", a: "The map and cards cover the next three days — today, tomorrow and the day after. For a longer horizon use the long-range forecast, and for live rain radar use the weather map." },
      ],
      de: [
        { q: "Was zeigt diese Ansicht?", a: "Sie zeigt eine landesweite Wetterkarte, die du zwischen Temperatur, Niederschlag, Wolken und Wind umschalten kannst, dazu eine Drei-Tage-Vorhersage – heute, morgen und übermorgen – mit Höchst-, Tiefstwerten, Bedingungen und Regenwahrscheinlichkeit je Tag für das ganze Land." },
        { q: "Kann ich auf ein bestimmtes Land und einen Tag verlinken?", a: "Ja. Die Karte nutzt teilbare URLs wie /weather-map-forecast/<land> und /weather-map-forecast/<land>/tomorrow, sodass jede Land-und-Tag-Ansicht gespeichert oder geteilt werden kann." },
        { q: "Wie weit reicht die Vorhersage?", a: "Karte und Kacheln decken die nächsten drei Tage ab – heute, morgen und übermorgen. Für einen längeren Zeitraum nutze die Langfristprognose, für Live-Regenradar die Wetterkarte." },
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
        lead: "Die Unwetter-Ansicht bündelt amtliche Warnungen nationaler Wetterdienste und eine modellbasierte Risiko-Einschätzung für deinen Ort, sodass ein Blick genügt, um zu wissen, ob die kommenden Stunden Aufmerksamkeit brauchen. Sie führt mit aktiven Warnungen, dann das zugrunde liegende Sturm-, Wind- und Hitzerisiko. Drei Themen:",
        groups: [
          { label: "Amtliche Warnungen", text: "Aktive Warnungen von nationalen Diensten (DWD, NWS, JMA sowie MeteoAlarm in Europa), mit Schwere und dem abgedeckten Zeitfenster." },
          { label: "Sturm- & Windrisiko", text: "Eine modellbasierte Einschätzung von Gewitterenergie und Sturmschadenpotenzial – so siehst du Risiko wachsen, bevor eine Warnung ergeht." },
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
        { q: "Woher stammen die amtlichen Wetterwarnungen?", a: "Warnungen stammen von nationalen Diensten – DWD (Deutschland), NWS (USA), JMA (Japan) und MeteoAlarm in Europa – mit abgeleiteten Signalen anderswo. Jede Warnung zeigt ihre Schwere und das abgedeckte Zeitfenster." },
        { q: "Ist das ein amtlicher Warndienst?", a: "Es bündelt und zeigt amtliche Warnungen zusammen mit einer modellbasierten Risiko-Einschätzung an einer Stelle, doch für lebenswichtige Entscheidungen folge stets den Hinweisen deines nationalen Wetterdienstes und der örtlichen Behörden." },
        { q: "Wie oft wird aktualisiert?", a: "Es aktualisiert sich automatisch für deinen Ort, ruft die neuesten Warnungen ab und berechnet das modellbasierte Risiko aus dem neuesten Modelllauf neu." },
        { q: "Was bedeuten die Warnstufen Gelb, Orange und Rot?", a: "Die meisten europäischen Dienste nutzen eine vierstufige Farbskala. Grün bedeutet, es ist keine besondere Aufmerksamkeit nötig. Gelb heißt aufmerksam sein – das Wetter kann den Alltag beeinträchtigen. Orange heißt vorbereitet sein auf gefährliches Wetter mit möglichen Schäden und Störungen. Rot heißt handeln – es werden sehr gefährliche, potenziell lebensbedrohliche Bedingungen erwartet. Die Farbe spiegelt wider, wie schwer und wie wahrscheinlich das Ereignis ist." },
        { q: "Was sollte ich bei einer roten Unwetterwarnung tun?", a: "Eine rote Warnung steht für extremes, potenziell lebensbedrohliches Wetter. Vermeide Reisen und Aufenthalte im Freien, folge den Anweisungen der örtlichen Behörden und deines Wetterdienstes, sichere lose Gegenstände und meide überflutete Straßen, die Küste bei Sturm sowie Bäume und Stromleitungen bei starkem Wind." },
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
          { label: "Best right now", text: "Live “best weather today” quick picks across cities, beaches and ski resorts, so a great-weather destination surfaces instantly." },
          { label: "Compare", text: "Put candidate destinations side by side on the conditions that matter for a trip — warmth, sunshine and rain." },
          { label: "Nearby & explore", text: "Discover places near a point of interest, ranked by how pleasant the weather is for being outdoors." },
        ],
      },
      de: {
        lead: "Die Reise-Ansicht beantwortet eine andere Frage als eine normale Vorhersage: nicht, wie das Wetter hier ist, sondern wo es gerade gut ist. Sie rankt Städte, Strände und Skigebiete nach Live-Bedingungen und lässt dich Kandidaten vergleichen, sodass das Ziel zu dir kommt. Drei Themen:",
        groups: [
          { label: "Gerade am besten", text: "Live-Schnellauswahl „bestes Wetter heute“ über Städte, Strände und Skigebiete, sodass ein Schönwetter-Ziel sofort auftaucht." },
          { label: "Vergleichen", text: "Kandidaten-Ziele nebeneinander bei den Größen, die für eine Reise zählen – Wärme, Sonne und Regen." },
          { label: "In der Nähe & entdecken", text: "Entdecke Orte rund um ein Ziel, sortiert danach, wie angenehm das Wetter für draußen ist." },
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
        { q: "Wie entscheidet die Reise-Ansicht, wo das Wetter am besten ist?", a: "Sie rankt Städte, Strände und Skigebiete nach Live-Bedingungen – Wärme, Sonne, Regen und Wind – mit denselben numerischen Wettermodellen wie die Vorhersage, sodass das Ranking die aktuelle Lage widerspiegelt, nicht Mittelwerte." },
        { q: "Kann ich Ziele vergleichen?", a: "Ja. Du kannst Kandidaten-Ziele nebeneinander bei den reise-relevanten Größen betrachten und Orte in der Nähe sehen, gerankt danach, wie angenehm sie gerade sind." },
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
        lead: "The weather copilot lets you ask about the forecast in plain language — “do I need an umbrella this afternoon?”, “best day to paint the fence this week?” — and answers from live model data instead of making you read a chart. Three themes:",
        groups: [
          { label: "Ask anything", text: "Natural-language questions about temperature, rain, wind or the best time for an activity, answered directly." },
          { label: "Grounded answers", text: "Responses are based on the same live numerical weather-model data as the rest of the app, not guesswork." },
          { label: "Recommendations", text: "Practical suggestions for the day — when to head out, what to bring — derived from the current forecast." },
        ],
      },
      de: {
        lead: "Der Wetter-Copilot lässt dich in normaler Sprache nach der Vorhersage fragen – „brauche ich heute Nachmittag einen Schirm?“, „bester Tag diese Woche zum Zaunstreichen?“ – und antwortet aus Live-Modelldaten, statt dich ein Diagramm lesen zu lassen. Drei Themen:",
        groups: [
          { label: "Alles fragen", text: "Fragen in natürlicher Sprache zu Temperatur, Regen, Wind oder dem besten Zeitpunkt für eine Aktivität, direkt beantwortet." },
          { label: "Fundierte Antworten", text: "Antworten beruhen auf denselben Live-Wettermodell-Daten wie der Rest der App, nicht auf Raten." },
          { label: "Empfehlungen", text: "Praktische Vorschläge für den Tag – wann losgehen, was mitnehmen – aus der aktuellen Vorhersage abgeleitet." },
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
        { q: "Was kann ich den Wetter-Copiloten fragen?", a: "Frag in normaler Sprache alles zur Vorhersage – ob du einen Schirm brauchst, den besten Tag für eine Arbeit im Freien, wann der Wind nachlässt – und er antwortet direkt aus Live-Modelldaten für deinen Ort." },
        { q: "Beruhen die Antworten auf echten Vorhersagedaten?", a: "Ja. Der Copilot stützt sich auf dieselben numerischen Wettermodell-Daten (über Open-Meteo) wie der Rest der App, sodass Antworten die tatsächliche aktuelle Vorhersage widerspiegeln, nicht generische Vermutungen." },
        { q: "Gibt er auch Empfehlungen?", a: "Neben direkten Antworten zeigt er praktische Empfehlungen für deinen Tag – etwa das beste Zeitfenster zum Rausgehen – aus der aktuellen Vorhersage abgeleitet." },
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
import { NEW_VIEWS_VIEW_LOCALES } from "./new-views-view-locales";
import { WINDENERGY_VIEW_LOCALES } from "./windenergy-view-locales";
import { CONFIDENCE_VIEW_LOCALES } from "./confidence-view-locales";
import { FIRE_VIEW_LOCALES } from "./fire-view-locales";
import { UV_VIEW_LOCALES } from "./uv-view-locales";

// Merge the native flood-risk / river-weather hub intro + FAQ translations (all 32 non-EN/DE
// SEO languages) into the shared L10N tables so isViewTranslated() + viewIntro()/viewFaqItems()
// resolve them like any other view. EN + DE live inline in VIEW_SEO above.
for (const [lang, byView] of Object.entries(FLOOD_VIEW_INTRO)) {
  VIEW_INTRO_L10N[lang] = { ...(VIEW_INTRO_L10N[lang] ?? {}), ...byView };
}
for (const [lang, byView] of Object.entries(FLOOD_VIEW_FAQ)) {
  VIEW_FAQ_L10N[lang] = { ...(VIEW_FAQ_L10N[lang] ?? {}), ...byView };
}

// Native hub intro + FAQ translations of the 6 new pro-Open-Meteo views (mountain/nowcast/
// soaring/heatstress/farming/surf) across all 32 non-EN/DE SEO languages. EN + DE inline above.
for (const [lang, byView] of Object.entries(NEW_VIEWS_VIEW_LOCALES)) {
  for (const [view, { intro, faq }] of Object.entries(byView)) {
    (VIEW_INTRO_L10N[lang] ??= {})[view] = intro;
    (VIEW_FAQ_L10N[lang] ??= {})[view] = faq;
  }
}

// Native hub intro + FAQ translations of the /wind-energy view across the 32 non-EN/DE languages.
for (const [lang, { intro, faq }] of Object.entries(WINDENERGY_VIEW_LOCALES)) {
  (VIEW_INTRO_L10N[lang] ??= {}).windenergy = intro;
  (VIEW_FAQ_L10N[lang] ??= {}).windenergy = faq;
}

// Native hub intro + FAQ translations of the /forecast-confidence view across the 32 languages.
for (const [lang, { intro, faq }] of Object.entries(CONFIDENCE_VIEW_LOCALES)) {
  (VIEW_INTRO_L10N[lang] ??= {}).confidence = intro;
  (VIEW_FAQ_L10N[lang] ??= {}).confidence = faq;
}

// Native hub intro + FAQ translations of the /fire-weather view across the 32 languages.
for (const [lang, { intro, faq }] of Object.entries(FIRE_VIEW_LOCALES)) {
  (VIEW_INTRO_L10N[lang] ??= {}).fire = intro;
  (VIEW_FAQ_L10N[lang] ??= {}).fire = faq;
}

// Native hub intro + FAQ translations of the /uv-index view across the 32 languages.
for (const [lang, { intro, faq }] of Object.entries(UV_VIEW_LOCALES)) {
  (VIEW_INTRO_L10N[lang] ??= {}).uv = intro;
  (VIEW_FAQ_L10N[lang] ??= {}).uv = faq;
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

// ---------------------------------------------------------------------------------------------
// DIE NACH SPRACHE GESCHNITTENE SCHEIBE — fuer /api/view-seo/<locale>.
//
// Nur die un-praefixierten Ansichten brauchen sie: dort steht Englisch im SSR-HTML, und wenn
// die gespeicherte App-Sprache eine andere ist, holt `ViewIntro` nach dem Mounten die Scheibe
// dieser EINEN Sprache nach. Auf /<lang>/<view> passiert hier nichts — dort loest der Server
// auf, und ein Nachladen waere eine Hydrations-Abweichung (und im SEO-Fall englischer Text, wo
// vorher der uebersetzte stand).
//
// Die Scheibe traegt Intro UND FAQ jeder Ansicht. Die FAQ wird heute nirgends clientseitig
// nachgeholt (jede FAQ-Aufrufstelle ist serverseitig auf ihre Sprache festgelegt), gehoert aber
// in die Antwort, weil sonst die Route ihren Namen nicht einhaelt und der naechste Umbau sie
// zweimal anfassen muesste.
import { SEO_LANGS } from "./i18n-seo";

/** Jede Sprache, fuer die eine Scheibe ausgeliefert wird: Englisch plus jede SEO-Sprache. */
export const VIEW_SEO_SLICE_LANGS: string[] = ["en", ...SEO_LANGS];

/** Intro + FAQ aller Ansichten in EINER Sprache, mit demselben Rueckfall wie die Zugriffe oben. */
export function viewSeoSlice(lang: string): ViewSeoSlice {
  const intro: Record<string, ViewIntroContent> = {};
  const faq: Record<string, ViewFaqItem[]> = {};
  for (const key of Object.keys(VIEW_SEO)) {
    const i = viewIntro(key, lang);
    if (i) intro[key] = i;
    const f = viewFaqItems(key, lang);
    if (f.length) faq[key] = f;
  }
  return { lang, intro, faq };
}
