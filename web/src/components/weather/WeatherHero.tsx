/**
 * DER WETTER-HERO (§3) — eine Flaeche, die Ort, Wetter und Atmosphaere zusammen zeigt, statt
 * sieben gleichwertiger Datenkarten nebeneinander.
 *
 * SERVER-KOMPONENTE, und das ist keine Stilfrage. Auf der Ortsseite ist die Temperatur das
 * LCP-Element und der H1 steht daneben; beides muss im ausgelieferten HTML stehen, nicht nach
 * der Hydration erscheinen. §2 sagt es ausdruecklich: keine Wetterinformation, die heute
 * serverseitig da ist, darf clientseitig nachgeladen werden. Die einzige Client-Insel ist das
 * Foto (Einblenden + Fehlerfall) und das animierte Wettersymbol, das schon vorher eine war.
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
  photoAlt,
  creditLabel,
  priority = true,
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
      className="relative isolate overflow-hidden rounded-[28px] min-h-[430px] sm:min-h-[470px] lg:min-h-[440px] xl:min-h-[500px]"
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
          src={hero.src!}
          srcSet={hero.srcSet ?? ""}
          sizes={HERO_SIZES}
          objectPosition={hero.objectPosition ?? "center"}
          filter={theme.photoFilter}
          // NIE LEER, auch wenn die Aufrufstelle nichts mitgibt: `photoAlt` ist optional, und
          // ein Foto mit `alt=""` meldet Bing Webmasters als fehlendes Attribut (03.10.2026,
          // dieselbe Eigenheit wie bei den Flaggen und den Kartenkacheln). Heute uebergeben
          // alle drei Aufrufstellen einen Text, und `hasPhoto` prueft dieselbe Bedingung wie
          // sie — die Luecke ist also die naechste Aufrufstelle, nicht der Bestand. `place`
          // ist Pflicht und fertig lokalisiert, und der Ort ist, was das Foto zeigt (§39).
          alt={photoAlt?.trim() || place}
          priority={priority}
        />
      )}

      {/* 3 — die Wetter-Deko. Rein dekorativ, also aus dem Screenreader heraus. */}
      <WeatherHeroDecor asset={theme.asset} accent={surface.accent} hasPhoto={hasPhoto} />

      {/* 4 — der Schutzverlauf. Ohne ihn saesse der Text bei clearDay auf #71D2FF: 1,54 : 1. */}
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: surface.overlay }} />

      {/* 5 — der Inhalt. */}
      <div
        className="relative flex min-h-0 flex-col justify-between gap-4 p-4 sm:gap-6 sm:min-h-[470px] sm:p-7 lg:min-h-[440px] xl:min-h-[500px]"
        style={{ color: surface.primaryText }}
      >
        {/* Unter 360 px stehen Ort und Zeit UNTEREINANDER. Nebeneinander nimmt die Zeitangabe
            rund 100 der 280 nutzbaren Pixel, und der Ortsname bekommt den Rest: gemessen am
            20.09.2026 bei 320 px brach "Marburg" dadurch zu "Marbur / g". Ein Ortsname, der
            mitten im Wort umbricht, ist kein Platzproblem mehr, sondern sieht nach Fehler aus. */}
        <div className="flex items-start justify-between gap-4 max-[359px]:flex-col max-[359px]:gap-1">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              {flag}
              {/* `hyphens-auto` statt `break-words`: der Browser trennt dann an den Fugen der
                  Seitensprache ("Fried-richs-hafen") statt an einer beliebigen Stelle. */}
              <HeadingTag className="min-w-0 text-[22px] font-semibold leading-tight tracking-tight text-balance hyphens-auto sm:text-[26px] lg:text-[30px]">
                {place}
              </HeadingTag>
            </div>
            {placeContext && (
              <p className="mt-0.5 text-[13px] sm:text-sm" style={{ color: surface.secondaryText }}>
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
              className="max-w-[45%] shrink text-end text-[13px] leading-tight max-[359px]:max-w-full max-[359px]:text-start sm:text-sm"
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
              className="tnum text-[76px] font-light leading-[0.9] tracking-tight max-[359px]:text-[64px] sm:text-[88px] lg:text-[84px] xl:text-[96px]"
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
              <div className="mt-0.5 text-[13px] sm:text-sm" style={{ color: surface.secondaryText }}>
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
            className="size-24 shrink-0 max-[359px]:size-20 sm:size-32 lg:size-28 xl:size-36"
          />
        </div>

        <div className="@container space-y-3">
          {/* Die Glasleiste: zwei Spalten auf dem Telefon (§23), ab Tablet so viele, wie Werte da
              sind — siehe `rasterAb` unten. */}
          {metrics.length > 0 && (
            <dl
              className={`grid grid-cols-2 gap-px overflow-hidden rounded-2xl border ${rasterAb(metrics.length)}`}
              style={{
                // Ein Pixel Abstand plus die Randfarbe als Grund ergibt die Trennlinien
                // ZWISCHEN den Feldern, ohne dass jedes Feld einen eigenen Rahmen braucht.
                backgroundColor: surface.glassBorder,
                borderColor: surface.glassBorder,
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
              }}
            >
              {metrics.map((m, i) => (
                <div
                  key={m.key}
                  // Eine UNGERADE Zahl von Werten laesst das letzte Feld beide Spalten fuellen.
                  // Ohne das endet die Leiste in einem Loch: das Raster traegt die Randfarbe als
                  // Grund (das ist der Trick, der die Trennlinien macht), und wo keine Kachel
                  // liegt, steht diese Farbe als leerer dunkler Block. Gesehen am 20.09.2026 in
                  // Marburg — der Anbieter lieferte keine Sichtweite, also drei Werte in vier
                  // Feldern. Dieselbe Regel hatte die fruehere Faktenkarte schon.
                  className={`px-3 py-2 sm:px-3.5 sm:py-3${metrics.length % 2 === 1 && i === metrics.length - 1 ? " @max-lg:col-span-2" : ""} ${spanAb(metrics.length, i)}`}
                  style={{ background: surface.glassBackground }}
                >
                  {/* SYMBOL IN DER WERTZEILE, nicht in der Beschriftungszeile.
                      Das ist kein Geschmack, sondern Platz: bei 320 px ist eine Kachel 123 px
                      breit, abzueglich Polsterung bleiben 95 fuer den Inhalt. Steht das Symbol
                      mit seinem Abstand in derselben Zeile wie die Beschriftung, bleiben davon
                      75 — und "Luftfeuchtigkeit" braucht mehr.

                      Auf die Silbentrennung ist dabei kein Verlass. Mit lang="de",
                      hyphens:auto UND break-words am Element brach das Wort am 20.09.2026
                      trotzdem zu "Luftfeuchtigk / eit": die Trennmuster sind nicht in jeder
                      Browser-Auslieferung vorhanden, und wo sie fehlen, bricht der Browser
                      stumm irgendwo. Volle Breite ist die Loesung, die nicht davon abhaengt. */}
                  <dt className="text-[11px] font-medium leading-tight hyphens-auto break-words" style={{ color: surface.secondaryText }}>
                    {m.label}
                  </dt>
                  <dd className="mt-1 flex items-center gap-1.5">
                    <span className="shrink-0" style={{ color: surface.accent }} aria-hidden>
                      {m.icon}
                    </span>
                    {/* §33: Metrikwert 18-22 px. 17 lag knapp darunter. */}
                    <span className="tnum text-[18px] font-semibold leading-tight sm:text-[20px] [overflow-wrap:anywhere]">
                      {m.value}
                    </span>
                  </dd>
                  {m.note && (
                    <dd className="mt-0.5 hidden text-[11px] leading-tight sm:block" style={{ color: surface.secondaryText }}>
                      {m.note}
                    </dd>
                  )}
                </div>
              ))}
            </dl>
          )}

          {children}

          {hero.attribution && creditLabel && (
            <LocationImageCredit
              attribution={hero.attribution}
              label={creditLabel}
              color={surface.secondaryText}
            />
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

/**
 * DIE SPALTENZAHL, abhaengig von der Anzahl der Werte — und von der Breite des HERO.
 *
 * Nicht von der Fensterbreite (`sm:`): derselbe Hero steht auf der Ortsseite ueber die ganze
 * Breite und auf der Uebersicht in einer Spalte neben der Anzeige. Bei 1024 px war er dort
 * rund 450 px breit, bekam als "Tablet" aber vier Spalten — und "Luftfeuchtigkeit" brach um
 * (gemessen am 21.09.2026). Die Container-Abfrage `@lg` (32rem, 512 px) fragt den Hero selbst.
 *
 * Fest vier Spalten reichten, solange es hoechstens vier Werte gab. Seit die Bewoelkung im
 * Hero steht (21.09.2026), sind es mit Sichtweite FUENF — und 4 + 1 laesst hinter der fuenften
 * Kachel zwei leere Felder stehen, in der Randfarbe, als dunklen Block. Das ist dasselbe Loch,
 * das die Regel fuer ungerade Zahlen auf dem Telefon schon einmal geschlossen hat.
 *
 * Fuenf in einer Reihe waeren bei 640 px je rund 115 px breit, zu schmal fuer
 * "Luftfeuchtigkeit". Deshalb 3 + 2 auf einem Sechserraster: jede Kachel mindestens ein Drittel.
 * Die Klassen stehen AUSGESCHRIEBEN da, damit Tailwind sie beim Bauen findet.
 */
function rasterAb(n: number): string {
  if (n >= 5) return "@lg:grid-cols-6";
  if (n === 4) return "@lg:grid-cols-4";
  if (n === 3) return "@lg:grid-cols-3";
  if (n === 2) return "@lg:grid-cols-2";
  return "@lg:grid-cols-1";
}

/** Die Spannweite einer Kachel ab Tablet — nur beim Sechserraster fuer fuenf Werte noetig. */
function spanAb(n: number, i: number): string {
  if (n < 5) return "";
  return i < 3 ? "@lg:col-span-2" : "@lg:col-span-3";
}
