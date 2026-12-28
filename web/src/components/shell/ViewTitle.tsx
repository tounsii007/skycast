import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { NavIcon } from "./NavIcon";
import { viewIconFor } from "./nav-items";
import { WeatherExample, type ExamplePlace } from "@/components/weather/WeatherExample";

/**
 * DER KOPF EINER ANSICHT — dieselbe Form wie auf der Wetterseite (22.09.2026).
 *
 * Die Ortsseite beginnt mit einer schlichten <h1> ueber dem Hero, ohne Rahmen. Die sekundaeren
 * Ansichten trugen dagegen ZWEI eigene Koepfe: `ViewHero` (Glaskarte mit Farbverlauf, farbiger
 * Haarlinie oben und einer Versalien-Pille, die den Brotkrumen-Begriff ein zweites Mal nannte)
 * und `PageHeading` (dieselbe Karte ab `sm`, auf dem Telefon ohne). Zusammen drei Formen fuer
 * dieselbe Aufgabe — und keine davon die der Wetterseite. Gemessen am 22.09.2026 auf 22
 * Ansichten, 390 px, beide Themen.
 *
 * Jetzt ein Kopf fuer alle: dieselbe Titelgroesse und -schrift wie auf der Ortsseite, die
 * Beschreibung darunter, und davor das SYMBOL DER ANSICHT — exakt die Kachel, die im Menue vor
 * ihrem Eintrag steht (Glyphe und Ton ihrer Gruppe, siehe `viewIconFor`). Der Farbverlauf je
 * Ansicht faellt weg; die Zuordnung "das ist die Pollen-Seite" leistet jetzt dasselbe Zeichen wie
 * im Menue, und das ist die Einheitlichkeit, um die es geht.
 *
 * PRAESENTATIONAL und ohne Hooks, damit Server- (`ViewHero`) und Client-Baum (`PageHeading`)
 * dasselbe Bauteil benutzen — Texte kommen fertig herein.
 */
export function ViewTitle({
  view,
  title,
  summary,
  className,
  children,
  examplePlace,
  speakable = false,
}: {
  /** `view`-Schluessel ("heatstress") oder Pfad ("/de/hourly-weather") — waehlt das Symbol. */
  view?: string;
  title: ReactNode;
  summary?: ReactNode;
  className?: string;
  /** Weitere Absaetze unter der Beschreibung (eigene <p>), in derselben Spalte wie der Titel. */
  children?: ReactNode;
  examplePlace?: ExamplePlace;
  /** `data-speakable` auf h1 und Beschreibung (schema.org SpeakableSpecification). */
  speakable?: boolean;
}) {
  const vi = view ? viewIconFor(view) : null;
  return (
    <header className={cn("flex items-start gap-3 sm:gap-3.5", className)}>
      {/* DIE <h1> STEHT IM DOM VOR DER KACHEL, `order-*` setzt die Kachel optisch nach links.
          Die Kachel wird zu einem <svg> mit aria-hidden — und genau diese Form ("<svg> direkt
          vor der <h1>") meldete Ahrefs am 31.08.2026 auf allen fuenf Seiten, die sie hatten, als
          "H1 fehlt" (lib/seo/heading-icon-order.guard.test.ts). Auf dem Bildschirm aendert sich
          nichts. */}
      <div className="order-2 min-w-0 flex-1">
        {/* Dieselben Klassen wie die <h1> der Ortsseite (CityWeather) — `text-balance`,
            `hyphens-auto` und `break-words` aus denselben Gruenden: gleichmaessige Zeilen,
            deutsche Komposita, Sprachen ohne Trennmuster.

            Dazu `hyphenate-limit-chars: 12 6 6`: getrennt wird nur ein Wort ab 12 Zeichen, und
            jede Haelfte behaelt mindestens 6. Neben der Symbolkachel ist die Zeile am Telefon
            ~48 px schmaler, und `text-balance` griff dann zur Trennung, um zwei gleich lange
            Zeilen zu bauen: "Wetterwarnun-/gen Deutschland" (gemessen 22.09.2026, 390 px). Mit
            der Grenze bricht der Titel am Wortende; "Niederschlags-/wahrscheinlichkeit" darf
            weiterhin getrennt werden. */}
        <h1 data-speakable={speakable || undefined} className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words [hyphenate-limit-chars:12_6_6] sm:text-3xl">
          {title}
        </h1>
        {/* KEIN 75-Zeichen-Deckel wie beim Fliesstext weiter unten: das hier ist die
            Unterzeile der Ueberschrift, ein bis zwei Zeilen lang. Gedeckelt endete sie auf
            einem 1700-px-Schirm bei 696 px mitten in der Karte, waehrend Titel und alle
            Kacheln darunter bis zum Rand laufen — das liest sich als Fehler, nicht als
            Typografie (gemessen 23.09.2026). Lange Absaetze bleiben gedeckelt; die Regel
            gilt fuer Fliesstext, nicht fuer eine Bildunterschrift. */}
        {summary && <p data-speakable={speakable || undefined} className="mt-1.5 text-sm leading-relaxed text-ink-soft text-pretty">{summary}</p>}
        {examplePlace && <div className="mt-3"><WeatherExample place={examplePlace} refreshRoute /></div>}
        {children}
      </div>
      {/* Die Kachel steht auf der Hoehe der ERSTEN Titelzeile (32 px Zeilenhoehe am Telefon,
          36 px ab sm) — mittig zu ihr, nicht zum ganzen Block, damit ein zweizeiliger Titel
          das Symbol nicht nach unten zieht. */}
      {vi && <NavIcon icon={vi.icon} tone={vi.tone} size="lg" className="order-1 max-sm:-mt-0.5" />}
    </header>
  );
}
