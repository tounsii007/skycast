/**
 * DER WETTER-HERO (§3) — eine Flaeche, die Ort, Wetter und Atmosphaere zusammen zeigt, statt
 * sieben gleichwertiger Datenkarten nebeneinander.
 *
 * SERVER-KOMPONENTE, und das ist keine Stilfrage. Auf der Ortsseite ist die Temperatur das
 * LCP-Element und der H1 steht daneben; beides muss im ausgelieferten HTML stehen, nicht nach
 * der Hydration erscheinen. §2 sagt es ausdruecklich: keine Wetterinformation, die heute
 * serverseitig da ist, darf clientseitig nachgeladen werden. Foto, Wettersymbol und aufklappbare
 * Metriken sind kleine Client-Inseln; ihre Werte stehen bereits im ausgelieferten HTML.
 *
 * BESCHRIFTUNGSGETRIEBEN. Der Hero uebersetzt nichts selbst und formatiert keine Einheiten. Er
 * bekommt fertige Zeichenketten. Der Grund steht in der Projektgeschichte: die Uebersicht ist
 * ein Client-Baum mit `useLocale()`, die Ortsseite ein Server-Baum mit `seoDict(lang)` — eine
 * Komponente, die sich selbst uebersetzt, muesste eine von beiden Welten waehlen, und die
 * andere bekaeme englischen SSR-Text. Dass der Aufrufer auch die WERTE formatiert, faellt
 * dabei mit ab: die Uebersicht kennt die Einheitenwahl des Besuchers, die Ortsseite rechnet
 * metrisch, und keine der beiden Regeln muss hier noch einmal stehen.
 *
 * SCHICHTEN, von unten nach oben (§4/§5):
 *   1. Wetterverlauf        — immer da, sofort, ohne Netz
 *   2. Foto                 — optional, blendet darueber ein
 *   3. Deko-Ebene           — Sonne/Mond/Regen/Blitz, rein dekorativ
 *   4. Schutzverlauf        — macht die Grundflaeche unter dem Text lesbar
 *   5. Inhalt               — Ort, Temperatur, Zustand, Glas-Metriken, Quellenangabe
 */
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { WeatherHeroPhoto } from "./WeatherHeroPhoto";
import { WeatherHeroDecor } from "./WeatherHeroDecor";
import { WeatherHeroMetrics } from "./WeatherHeroMetrics";
import { LocationImageCredit } from "@/components/location/LocationImageCredit";
import { heroSurface, type WeatherTheme } from "@/lib/weather/themes";
import { HERO_SIZES } from "@/lib/images/variants";
import type { HeroResolution } from "@/lib/images/types";
import type { ReactNode } from "react";

/** Eine Kennzahl in der Glasleiste. Wert und Beschriftung kommen fertig vom Aufrufer. */
export interface HeroMetric {
  key: string;
  label: string;
  value: string;
  /** Eine Zeile darunter ("Ruhig", "Schwül") — optional, faellt auf schmalen Ansichten weg. */
  note?: string;
  icon: ReactNode;
}

export interface WeatherHeroProps {
  /** Der Ortsname, gross und zuerst. */
  place: string;
  /** "Hessen, Deutschland" — bereits zusammengesetzt und lokalisiert. */
  placeContext?: string;
  /** Datum + Ortszeit, fertig formatiert. */
  /** Die Ortszeit — Text oder die laufende Uhr (components/weather/LiveClock). */
  timeLabel?: ReactNode;
  /** Vor dem Ortsnamen, z. B. eine Flagge. */
  flag?: ReactNode;

  /** Die Temperatur, fertig formatiert ("16°" oder "16"). */
  temperature: string;
  /**
   * Die Einheit als EIGENER, kleinerer Zusatz ("°C").
   *
   * Getrennt von der Zahl, weil sie nicht in derselben Groesse stehen soll: 96 px "°C" neben
   * 96 px "16" liest sich als Teil der Zahl. Wer die Einheit lieber an der Zahl haengen hat
   * (die Ortsseite tut das, sie schreibt "16°"), laesst das Feld weg.
   */
  temperatureUnit?: string;
  /** Lokalisierter Wetterzustand ("Bewölkt"). */
  condition: string;
  /** "Gefühlt 16°" — komplett, inklusive Beschriftung. */
  feelsLike?: string;
  /** Tageshoechstwert, fertig ("22°"). */
  high?: string;
  low?: string;
  /** Zugaengliche Namen fuer die beiden Pfeile — sonst liest ein Screenreader "Pfeil hoch 22". */
  highLabel?: string;
  lowLabel?: string;

  /** WMO-Code + Tageszeit fuer das animierte Symbol. */
  weatherCode: number;
  isDay: boolean;
  /** Nur fuer die Symbolvariante (heisse Sonne, wehende Streifen). */
  rawTemperature?: number;
  windSpeed?: number;

  theme: WeatherTheme;
  hero: HeroResolution;
  metrics: HeroMetric[];
  /** Localized toggle for secondary metrics on small screens. */
  mobileDetailsLabel?: string;
  mobileDetailsOpenLabel?: string;

  /** "Blick auf Marburg, Deutschland" — der ALT-Text des Fotos (§39). */
  photoAlt?: string;
  /** Lokalisierte Quellenangabe: "Foto: {name} · {provider}". */
  creditLabel?: (photographer: string, provider: string) => string;

  /**
   * Steht dieser Hero oberhalb des Falzes? Dann laedt das Foto mit Vorrang und ohne
   * Einblenden. Auf beiden heutigen Einsatzstellen ist das so — der Schalter existiert fuer
   * kuenftige, tiefer stehende Heroes.
   */
  priority?: boolean;
  /** Compact overview layout; detail pages retain their full scene. */
  compact?: boolean;

  /** Warnung, Radar-Vorschau o. ae. — direkt unter den Metriken, noch im Hero. */
  children?: ReactNode;

  /**
   * Die Ueberschriftsebene des Ortsnamens.
   *
   * Die Ortsseite hat ihren H1 bereits (aus `t.h1`, derselbe String, der in webPageLd, placeLd,
   * der OG-Karte und dem speakable-Graphen steht) — dort ist der Ortsname im Hero ein `div`,
   * kein zweiter H1. Die Uebersicht traegt ihren H1 sr-only im HomeBody, dort ist es ein `h2`.
   * §41: "Nicht mehrere konkurrierende H1 erzeugen."
   */
  as?: "h1" | "h2" | "div";
}

export function WeatherHero({
  place,
  placeContext,
  timeLabel,
  flag,
  temperature,
  temperatureUnit,
  condition,
  feelsLike,
  high,
  low,
  highLabel,
  lowLabel,
  weatherCode,
  isDay,
  rawTemperature,
  windSpeed,
  theme,
  hero,
  metrics,
  mobileDetailsLabel,
  mobileDetailsOpenLabel,
  photoAlt,
  creditLabel,
  priority = true,
  compact = false,
  children,
  as: HeadingTag = "h2",
}: WeatherHeroProps) {
  const hasPhoto = hero.type === "photo" && !!hero.src;
  const surface = heroSurface(theme, hasPhoto);

  return (
    <section
      // `isolate` macht den Hero zu einem eigenen Stapelkontext — sonst kann ein Popover aus
      // einer benachbarten Glaskarte darunter verschwinden (der Befund hinter
      // glass-stacking-context-popover).
      data-weather-hero
      className={`@container relative isolate min-w-0 overflow-hidden rounded-[28px] ${compact ? "" : "min-h-[320px] sm:min-h-[470px] lg:min-h-[440px] xl:min-h-[500px]"}`}
      style={{
        // Der Verlauf steht IM style, nicht als Klasse: er kommt aus einer Datentabelle und
        // Tailwind kann achtzehn Verlaeufe nicht statisch kennen.
        //
        // `backgroundImage`, NICHT `background`. Die Kurzform neben `backgroundColor` am
        // selben Element ist ein Mischmasch aus Kurz- und Langform, und React warnt zu Recht
        // davor ("mixing shorthand and non-shorthand properties … can lead to styling bugs"):
        // aendert sich beim Neuzeichnen nur eine der beiden, kann die andere mit
        // zurueckgesetzt werden. Ein Verlauf IST ein Hintergrundbild, also ist die Langform
        // hier ohnehin die richtige Angabe.
        backgroundImage: theme.background,
        // Platzhalterfarbe des Fotos, solange es laedt — sie liegt UNTER dem Verlauf und
        // traegt nur, wo er durchscheint.
        backgroundColor: hero.dominantColor || undefined,
      }}
    >
      {/* 1 — der Verlauf liegt schon auf der Sektion selbst (siehe style). */}

      {/* 2 — das Foto. */}
      {hasPhoto && (
        <WeatherHeroPhoto
          // Neues Bild = neuer Ladezustand: ohne Key blieben `failed`/`loaded` des alten
          // Ortes stehen und das neue Foto (samt Nachweis) kaeme nie bzw. sofort.
          key={hero.src}
          src={hero.src!}
          srcSet={hero.srcSet ?? ""}
          sizes={HERO_SIZES}
          objectPosition={hero.objectPosition ?? "center"}
          filter={theme.photoFilter}
          alt={photoAlt ?? ""}
          priority={priority}
        />
      )}

      {/* 3 — die Wetter-Deko. Rein dekorativ, also aus dem Screenreader heraus. */}
      <WeatherHeroDecor asset={theme.asset} accent={surface.accent} hasPhoto={hasPhoto} />

      {/* 4 — der Schutzverlauf. Ohne ihn saesse der Text bei clearDay auf #71D2FF: 1,54 : 1. */}
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: surface.overlay }} />

      {/* 5 — der Inhalt. */}
      <div
        className={`relative flex min-h-0 flex-col justify-between ${compact ? "gap-2 p-4 sm:p-5" : "gap-2 p-4 sm:gap-6 sm:min-h-[470px] sm:p-7 lg:min-h-[440px] xl:min-h-[500px]"}`}
        style={{ color: surface.primaryText }}
      >
        {/* Bei weniger als 20rem Kartenbreite stehen Ort und Zeit UNTEREINANDER. Nebeneinander nimmt die Zeitangabe
            rund 100 der 280 nutzbaren Pixel, und der Ortsname bekommt den Rest: gemessen am
            20.09.2026 bei 320 px brach "Marburg" dadurch zu "Marbur / g". Ein Ortsname, der
            mitten im Wort umbricht, ist kein Platzproblem mehr, sondern sieht nach Fehler aus. */}
        <div className="flex flex-col items-start justify-between gap-1 @min-[20rem]:flex-row @min-[20rem]:gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              {flag}
              {/* `hyphens-auto` statt `break-words`: der Browser trennt dann an den Fugen der
                  Seitensprache ("Fried-richs-hafen") statt an einer beliebigen Stelle. */}
              <HeadingTag className="min-w-0 text-[1.375rem] font-semibold leading-tight tracking-tight text-balance hyphens-auto sm:text-[1.625rem] lg:text-[1.875rem]">
                {place}
              </HeadingTag>
            </div>
            {placeContext && (
              <p className="mt-0.5 break-words text-sm" style={{ color: surface.secondaryText }}>
                {placeContext}
              </p>
            )}
          </div>
          {timeLabel && (
            <p
              // KEIN `shrink-0` mehr. Mit einer langen Zeitangabe ("Sonntag, 20. September ·
              // 22:04 Ortszeit") nahm sie sich ihre volle Breite und schob dem Ortsnamen den
              // Rest zu — gemessen am 20.09.2026 auf der Uebersicht bei 390 px, wo "Marburg"
              // und die Zeit einander ueberlappten. Jetzt darf sie schrumpfen und umbrechen,
              // und sie nimmt hoechstens 45 % der Zeile: der Ort ist die wichtigere Angabe.
              className="min-w-0 max-w-full shrink text-start text-xs leading-tight @min-[20rem]:max-w-[45%] @min-[20rem]:text-end sm:text-sm"
              style={{ color: surface.secondaryText }}
              suppressHydrationWarning
            >
              {timeLabel}
            </p>
          )}
        </div>

        {/* Temperatur + Zustand links, Symbol rechts — die Anordnung der Vorlage.

            `items-start`, nicht `items-center`: zentriert stand das Symbol in der Mitte der
            GANZEN linken Spalte (Temperatur, Zustand, Gefuehlt, Hoch/Tief) und rutschte damit
            weit unter die Zahl, mitten ins Foto. Oben ausgerichtet steht es neben der
            Temperatur, zu der es gehoert (Wunsch des Betreibers, 21.09.2026). */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div
              // 320 px: bei 96 px Schriftgrad und einem dreistelligen Wert ("-12°") reicht die
              // Breite nicht mehr. `max-[359px]` faengt genau die Klasse Geraete ab, die §25
              // meint, ohne die uebrigen kleiner zu machen.
              className={`tnum font-light leading-[0.9] tracking-tight ${compact ? "text-[64px] sm:text-[76px]" : "text-[76px] max-[359px]:text-[64px] sm:text-[88px] lg:text-[84px] xl:text-[96px]"}`}
              dir="ltr"
            >
              {temperature}
              {temperatureUnit && (
                // `dir="ltr"` am Kasten: sonst dreht Flex die Reihenfolge auf ar/fa um und die
                // Einheit stuende LINKS von der Zahl.
                <span className="ms-1 align-top text-xl font-medium" style={{ color: surface.secondaryText }}>
                  {temperatureUnit}
                </span>
              )}
            </div>
            {/* §33: Zustand 20-26 px. 19 lag knapp darunter. */}
            <div className="mt-2 text-[20px] font-medium leading-tight sm:text-[23px]">{condition}</div>
            {feelsLike && (
              <div className="mt-0.5 text-sm" style={{ color: surface.secondaryText }}>
                {feelsLike}
              </div>
            )}
            {(high || low) && (
              <div className="mt-2 flex items-center gap-3 text-[15px] font-medium sm:text-base">
                {high && (
                  <span className="inline-flex items-center gap-1">
                    {/* Der Pfeil ist Dekoration; die Bedeutung traegt das sr-only-Wort, sonst
                        liest ein Screenreader "Pfeil nach oben 22 Grad". §39: wichtige
                        Informationen nicht ausschliesslich ueber Form/Farbe. */}
                    <ArrowUp />
                    {highLabel && <span className="sr-only">{highLabel}</span>}
                    <span className="tnum">{high}</span>
                  </span>
                )}
                {low && (
                  <span className="inline-flex items-center gap-1" style={{ color: surface.secondaryText }}>
                    <ArrowDown />
                    {lowLabel && <span className="sr-only">{lowLabel}</span>}
                    <span className="tnum">{low}</span>
                  </span>
                )}
              </div>
            )}
          </div>

          <AnimatedWeatherIcon
            code={weatherCode}
            isDay={isDay}
            temp={rawTemperature}
            windSpeed={windSpeed}
            glow
            label={condition}
            className="aspect-square h-auto w-[28%] max-w-36 shrink-0"
          />
        </div>

        <div className="@container space-y-1 sm:space-y-3">
          {/* Die Glasleiste: zwei Spalten auf dem Telefon (§23), ab Tablet so viele, wie Werte da
              sind — siehe `WeatherHeroMetrics`. */}
          {metrics.length > 0 && <WeatherHeroMetrics metrics={metrics} surface={surface} detailsLabel={mobileDetailsLabel} openDetailsLabel={mobileDetailsOpenLabel} />}

          {children}

          {/* Der Nachweis gehoert zum FOTO, nicht zur Aufloesung: er erscheint erst, wenn
              WeatherHeroPhoto das Bild geladen meldet (data-hero-credit, anfangs opacity-0
              bei reserviertem Platz — kein Sprung), und verschwindet bei Fehler/Timeout.
              Ohne Foto (Verlauf) gibt es gar keinen. */}
          {hasPhoto && hero.attribution && creditLabel && (
            <div data-hero-credit className="opacity-0 transition-opacity duration-500">
              <LocationImageCredit
                attribution={hero.attribution}
                label={creditLabel}
                color={surface.secondaryText}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* Zwei winzige Inline-SVG statt zweier lucide-Importe: sie sind hier rein dekorativ
   (die Bedeutung traegt der sr-only-Text daneben) und sparen dem Server-Bundel den
   Barrel-Import. */
function ArrowUp() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 13V3M4 7l4-4 4 4" />
    </svg>
  );
}

function ArrowDown() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3v10M4 9l4 4 4-4" />
    </svg>
  );
}
