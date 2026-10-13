import type { PageLang } from "@/lib/seo/i18n-seo";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { CurrentHero } from "@/components/dashboard/CurrentHero";
import { TodayInsights } from "@/components/dashboard/TodayInsights";
import { HourlyStrip } from "@/components/dashboard/HourlyStrip";
import { TenDay } from "@/components/dashboard/TenDay";
import {
  AirQualityCard,
} from "@/components/dashboard/Metrics";
import { OverviewAlerts } from "@/components/home/OverviewAlerts";
import { OverviewRadar } from "@/components/home/OverviewRadar";
import { WeatherAlertsOptIn } from "@/components/shell/WeatherAlertsOptIn";
import { DashboardGate } from "@/components/dashboard/DashboardGate";
import { OverviewMotion } from "@/components/home/OverviewMotion";
// Below-the-fold, link-less visual cards are lazy client chunks (see home-lazy) → out of the
// initial homepage bundle + the initial hydration burst. Same skeleton height, so no layout shift.
// SunriseSunset + NextHours (#6.3) join StatsChart/Copilot/Travel/WorldMetros here — the deepest
// below-fold cards, taken out of the critical-path hydration to lower mobile TBT/main-thread.
import { StatsChartLazy, CopilotRecommendationsLazy, WorldMetrosLazy, SunriseSunsetCardDesktop, NextHoursTempCardLazy, NextHoursPrecipCardLazy } from "@/components/home/home-lazy";
import { CitySurroundings } from "@/components/dashboard/CitySurroundings";
import { NearbyCities } from "@/components/dashboard/NearbyCities";
import { ShownCitiesProvider } from "@/lib/shown-cities";
import { AdBanner, AdRectangle, AdMobileBanner, AdSidebar } from "@/components/ads";
import { SeedLocationProvider } from "@/lib/location-context";
import { ForecastProvider } from "@/lib/forecast-context";
// Built server-side so the heavy travel-data arrays stay out of the client bundle;
// only the minimal pool rows cross to the client TravelCard as props.
import type { GeoPlace, Forecast } from "@/lib/types";

/**
 * The homepage dashboard, shared by `/` (English x-default) and `/<lang>` (localized twin).
 *
 * Extracted so the two routes cannot drift: the board itself is client-rendered and localizes
 * itself after hydration, but the sr-only H1 is SSR text — and it was English on every localized
 * home URL, which is precisely the text a search result shows. (`home.intro` stood here too,
 * wortgleich mit dem sichtbaren Absatz in `HomeExplore`; siehe die Begruendung an der H1.)
 */
export function HomeBody({ lang, seedPlace, seedForecast }: { lang: PageLang; seedPlace?: GeoPlace; seedForecast?: Forecast }) {
  const board = (
    <OverviewMotion>
    <DashboardGate>
    {/* `data-still` marks this board for the phone-sized still-mode rule in globals.css; the
        OverviewMotion wrapper below does the framer-motion half. Both are scoped to the overview
        deliberately — DashboardGate is shared with /hourly-weather. */}
    <div data-still="1" className="grid content-start gap-4 pb-6">
      {/* NUR DIE H1 — `home.intro` STEHT SCHON SICHTBAR IM DOKUMENT.

          Gemessen am 13.10.2026 am ausgelieferten HTML von `/` und `/de`: der Einleitungssatz
          kam in ECHTEN Absaetzen genau zweimal vor — hier unsichtbar und in `HomeExplore`
          sichtbar, wortgleich. (Die 16 Vorkommen, die eine rohe Zaehlung findet, sind zu 11 die
          RSC-Nutzlast in `<script>` und zu 3 die drei `<meta>`-Beschreibungen; die zaehlen
          nicht.) Ein wortgleicher Satz zweimal auf derselben Seite ist genau das Muster, das der
          AdSense-Bescheid vom 02.10.2026 „minderwertige Inhalte" nennt, und auf der Startseite
          steht es an der sichtbarsten Stelle, die die Domain hat.

          Fuer Vorleseprogramme geht nichts verloren: der Satz bleibt auf der Seite, nur eben im
          Dokumentfluss statt zusaetzlich versteckt. Die H1 bleibt hier, weil die Gestaltung der
          Uebersicht keine sichtbare traegt. */}
      <header className="sr-only">
        <h1>{ps(lang, "home.h1")}</h1>
      </header>
    {/* DIE SEITENSPALTE IST 300 PX BREIT, NICHT EIN DRITTEL.
 
        Sie war ein Drittel (`lg:grid-cols-3` + `lg:col-span-2`), und das ist die Breite, die
        uebrig bleibt — nicht die, die hineinmuss. Bei 1024 px sind drei Spuren je 240 px, die
        Anzeige in dieser Spalte ist aber eine feste 300x600-Einheit (lib/ads/adConfig:
        `fixed: { width: 300, height: 600 }`, `fullWidthResponsive: false`). 300 in 240 laeuft
        ueber: gemessen am 21.09.2026 ragte die Startseite bei 1024 px um 36 px aus dem Bild,
        bei 1180 px noch in die Seitenpolsterung hinein, und erst ab rund 1190 px passte es.
 
        `minmax(0,1fr) 300px` dreht die Reihenfolge um: die Anzeige bekommt ihre Breite, die
        Hauptspalte den Rest — und der Rest ist groesser als zwei Drittel waren (bei 1440 px
        868 statt 784 px), was §22 ohnehin will: der Hero ist die Hauptsache.
 
        `minmax(0,...)` und nicht `1fr` allein: die automatische Mindestbreite eines
        Rasterelements ist sonst seine min-content-Breite, und die Hauptspalte traegt die
        Stundenleiste. Siehe HourlyForecast. */}
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="grid content-start gap-4">
        <CurrentHero />
        {/* WARNUNGEN direkt unter dem Hero (§28), in der HAUPTspalte.

            Sie standen in der Seitenspalte. Auf dem Desktop war das eine gute Stelle; auf dem
            Telefon kommt die Seitenspalte hinter der ganzen Hauptspalte, also nach Hero,
            Stundenleiste, Anzeige, 16 Tagen und drei weiteren Karten — die Warnung stand dort
            rund zweitausend Pixel unter der Temperatur.

            Die frueher hier stehende Entwarnungskarte ("keine aktiven Warnungen") faellt damit
            weg. §28 verlangt sie nicht, und eine Karte, die an jedem ruhigen Tag nichts sagt,
            ist die Art Flaeche, die dieses Haus sonst ausraeumt. */}
        <OverviewAlerts />
        {/* REIHENFOLGE NACH §42: Hero, Warnungen, STUNDENLEISTE, dann Heute.
            Bisher stand "Heute" vor der Stundenleiste — gemessen auf dem Telefon begann die
            Vorhersage damit erst bei 931 px. §24 sagt dazu: "Der Nutzer darf nicht 700-900 px
            scrollen muessen, bevor die eigentliche Vorhersage beginnt", und §42 listet die
            Mobilreihenfolge ausdruecklich mit Hourly vor Today. */}
        {/* Compact, interactive hourly glance. The detailed 48-hour TABLE now lives
            on its own /hourly view (nav: "Hourly forecast") so the overview stays
            scannable. */}
        <HourlyStrip />
        <TodayInsights />
        {/* Das Niederschlagsmodul (§29) — und zwar NUR, wenn es etwas zu sehen gibt. Die
            Entscheidung faellt in lib/weather/precip-context: es regnet jetzt, es faengt in
            den naechsten drei Stunden an, oder es gewittert. An einem klaren Tag rendert es
            nichts. */}
        <OverviewRadar />
        {/* Ad — between the hourly forecast and the 10-day/metrics block. Never
            over the hero or live weather data; hidden on mobile (see the inline
            mobile banner before the footer instead). */}
        <AdBanner />
        {/* TenDay + the metric stack sit side-by-side on small/large screens but
            STACK at `lg`, where the main column is narrower (3-col with the nav),
            so the gauge metric cards keep a comfortable width instead of cramping.
            `items-start`: when one column is shorter (the 16-day list has fewer
            rows than the metric stack — and far fewer on the MET Norway fallback,
            which forecasts ~10 days, not 15) it sizes to its content instead of
            stretching to the taller column and showing a tall empty card tail. */}
        <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {/* Left cell: the 16-day list + a rectangle ad that fills the free
              space beneath it (the list is shorter than the metric stack beside
              it). Tablet/desktop only — hidden on mobile. */}
          <div className="grid content-start gap-4">
            <TenDay />
            <AdRectangle />
          </div>
          <div className="grid content-start gap-4">
            {/* NUR NOCH die Luftqualität als Tacho.

                UV, Wind, Luftfeuchte, Luftdruck und Sicht standen hier ein ZWEITES Mal —
                dieselben Werte, die die Kachelreihe im Hero darüber schon zeigt, nur als
                Tacho (Befund vom 31.08.2026: „die Fläche ist trotzdem zweimal ausgegeben").

                Die Kachelreihe ist die Leitform, nicht die Tachokarten. Sie steht weiter
                oben, zeigt alle sieben Größen auf einen Blick statt je eine pro Karte, und
                sie trägt bereits Band, Beschreibung und eine eigene Visualisierung je Größe
                (Kompass, Ring, Sparkline, Skala). Was die Tachokarten VORAUS hatten, ist je
                Größe genau eine Angabe — und die steht jetzt in der zugehörigen Kachel
                (siehe CurrentHero): Wind-Tagesspanne, UV-Schutzhinweis, barometrische
                Tendenz und Sicht-Tagesspanne. Die Feuchte-Karte hatte nichts Eigenes —
                ihr Schwüle-Wort sagt die Taupunkt-Kachel längst, und mit vier Stufen
                statt drei. Es geht nichts verloren.

                Die Luftqualität BLEIBT: sie kommt aus einer eigenen Quelle, hat keine
                Hero-Kachel und trägt mit PM2.5/PM10/O₃ drei Werte, die sonst nirgends
                stehen. Sie ist keine Dopplung, sondern die einzige Darstellung. */}
            <AirQualityCard />
            {/* A 48h temperature ribbon + a 24h rain-probability timeline fill the
                space beside the tall 16-day list with glanceable, non-redundant
                data (the dashboard had no compact hourly heatmap or precip bars). */}
            <NextHoursTempCardLazy />
            <NextHoursPrecipCardLazy />
          </div>
        </div>
        <StatsChartLazy />
        {/* A SECOND mobile-only ad mid-dashboard — this is a long overview, so
            phones show 2 ads (this + the one before the footer). Hidden ≥sm, where
            the banner + rectangle already provide the tablet/desktop coverage. */}
        <AdMobileBanner />
      </div>

      {/* Sidebar column — ordered most→least urgent: warnings, then the
          outdoor-conditions advice (score gauge + what-to-wear / health / pollen /
          activities; sunrise/sunset omitted — its own card follows), then sun
          times, then the travel ranking. */}
      <div className="grid content-start gap-4">
        <WeatherAlertsOptIn />
        <CopilotRecommendationsLazy showSun={false} pollenElsewhere />
        <SunriseSunsetCardDesktop />
        {/* The 300×600 skyscraper was rejected here once because it overhung the sidebar. That
            objection no longer holds: with the alerts, opt-in, copilot advice and sun-times cards
            the column now measures ~2680 px on a 1440-wide desktop — as tall as the main column,
            367 px wide. It sits mid-column rather than at the end so it is inside the reading
            path, and it carries the highest eCPM of any format we place. */}
        <AdSidebar />
        {/* KEINE Reiseziel-Rangliste mehr auf der Uebersicht. Sie war mit 848 px der groesste
            Block der Seitenspalte (Telefon, 04.09.2026) und brachte elf Filter-Chips —
            Weltweit/Europa/In der Naehe plus sieben Sortierungen — in eine 367 px schmale
            Spalte, fuer eine Funktion, die niemand sucht, wenn er das Wetter seines Ortes
            aufruft.
            Verloren geht nichts: /travel-weather ist dieselbe Funktion in ganzer Breite, mit
            Karten statt Zeilen, und steht als „Reisewetter" in der Hauptnavigation. Die
            Komponente bleibt im Bestand (zwei Waechter lesen ihren Pfad), nur eingebunden ist
            sie hier nicht mehr — mitsamt den grossen Reisedaten-Arrays, die sie als einer von
            zwei Laufzeit-Importeuren in das Startseiten-Buendel zog. */}
        {/* The sidebar carries a SINGLE unit — the 300×600 skyscraper above (highest eCPM
            of any format we place). A second 300×250 below the travel card was removed: it
            sat far down the column with only the travel card between it and the skyscraper,
            competing for the same lower-fold impressions, and pushed the desktop homepage to
            5 ads. One skyscraper keeps the sidebar clean and the desktop total at 4. */}
      </div>
    </div>
    {/* The three suggestion lists share a registry so no city is offered twice: surroundings
        and nearby register what they show; the worldwide strip drops any coinciding metro. */}
    <ShownCitiesProvider>
      {/* EINE KARTE, DREI SPUREN.

          Die drei Reihen standen als drei eigene Karten untereinander und sahen dabei
          gleich aus: Ueberschrift, eine Zeile Chips, fertig. Auf dem Telefon kosteten sie
          zusammen 414 px fuer neun Chips (gemessen 27.09.2026 bei 390 px: 3 x 138 px, je
          drei Chips) — drei Kartenrahmen fuer eine einzige Aufgabe, naemlich "andere Orte".

          Jede Spur behaelt ihre eigene h2 und damit dieselbe Gliederung wie zuvor, und alle
          Links bleiben im HTML: hinter Reitern waeren zwei Drittel davon verschwunden, und
          die Links sind der Grund, warum diese Reihen ueberhaupt da sind.

          `empty:hidden` ist kein Schmuck: alle drei Bauteile geben `null` zurueck, wenn sie
          nichts zu zeigen haben (kein Ort gewaehlt, keine Nachbarn gefunden). Ohne die Regel
          bliebe dann eine leere Glaskarte stehen. `divide-y` zeichnet die Trennlinien rein
          ueber CSS, also ohne zusaetzliche Knoten, die `:empty` wieder brechen wuerden. */}
      <div className="grid rounded-3xl glass p-5 divide-y divide-border empty:hidden [&>*]:py-4 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0">
        {/* Surroundings FIRST — the selected city's immediate area (closest villages /
            suburbs / districts, 0–25 km) with live temps, nearest-first and unfiltered. */}
        <CitySurroundings asLane />
        {/* Cities nearby — the complementary outer ring (25–70 km); click switches the
            live city. Lazy (dynamic world-cities import). */}
        <NearbyCities asLane />
        {/* …plus a rotating set of famous world metropolises (different dozen each page
            load) so the overview always offers somewhere new to explore, not just nearby —
            excluding any already shown above. */}
        <WorldMetrosLazy asLane />
      </div>
    </ShownCitiesProvider>
    {/* Final ad before the footer: a wide banner on tablet/desktop, an inline
        mobile banner on phones (never sticky — the bottom nav stays clear). */}
    <AdBanner />
    <AdMobileBanner />
    </div>
    </DashboardGate>
    </OverviewMotion>
  );

  // Seed the homepage-scoped location + forecast providers with the server-fetched anchor so the
  // board SSRs real content (the hero LCP element paints server-side); the client then refines to
  // the visitor's place. A missing seed (anchor fetch failed) falls back to today's fully
  // client-gated behaviour — no regression.
  return seedPlace && seedForecast ? (
    <SeedLocationProvider seedPlace={seedPlace}>
      <ForecastProvider initialForecast={seedForecast}>{board}</ForecastProvider>
    </SeedLocationProvider>
  ) : (
    board
  );
}
