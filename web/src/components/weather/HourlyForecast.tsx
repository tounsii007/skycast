/**
 * DIE STUENDLICHE VORHERSAGE (§26) — dieselbe Leiste auf beiden Flaechen.
 *
 * Bis hierher gab es sie zweimal und verschieden: die Uebersicht hatte einen Streifen aus
 * anklickbaren Stundenkacheln mit einer Detailtafel darunter, die Ortsseite eine gescrubbte
 * Temperaturkurve. Zwei Bauteile, zwei Formensprachen, dieselbe Frage. §43 nennt das "zwei
 * verschiedene Apps"; dieses Bauteil ist die gemeinsame Leiste.
 *
 * PRAESENTATIONAL wie der Hero, und aus demselben Grund: die Ortsseite ist ein Server-Baum mit
 * `seoDict(lang)`, die Uebersicht ein Client-Baum mit `useLocale()`. Ein Bauteil, das sich
 * selbst uebersetzt, muesste eine der beiden Welten waehlen — und die andere bekaeme
 * englischen SSR-Text. Es bekommt fertige Zeichenketten und fertige Werte.
 *
 * WAS DIE UEBERSICHT BEHAELT: ihre Detailtafel. Sie haengt an einer Auswahl, also an einem
 * Zustand, den nur ein Client-Bauteil haben kann — sie steht weiterhin UNTER dieser Leiste,
 * als `children`. Die Leiste selbst ist auf beiden Flaechen dieselbe.
 */
import type { ReactNode, KeyboardEvent } from "react";

/** Eine Stunde in der Leiste. Alles fertig formatiert (siehe Docblock). */
export interface HourCell {
  key: string;
  /** "Jetzt", "23 Uhr", "01h" — fertig lokalisiert. */
  label: string;
  /** "16°" — fertig formatiert, mit oder ohne Einheit. */
  temp: string;
  /** Das Wettersymbol. Als Knoten, damit die Ortsseite ein serverseitiges und die
   *  Uebersicht ihr animiertes einsetzen kann. */
  icon: ReactNode;
  /** Niederschlagswahrscheinlichkeit, fertig ("10 %"). Faellt weg, wenn sie unter der
   *  Schwelle liegt — eine Spalte mit "0 %" in jeder Stunde ist Rauschen. */
  pop?: string;
  /** Ist diese Stunde die ausgewaehlte? Nur die Uebersicht kennt eine Auswahl. */
  active?: boolean;
  /**
   * Ist das die LAUFENDE Stunde?
   *
   * Nicht dasselbe wie `active`: `active` ist eine Auswahl des Lesers (nur die Uebersicht
   * hat eine), `now` ist eine Tatsache der Uhr. Auf der Ortsseite gab es fuer sie bisher
   * gar keine Darstellung — die erste Zelle trug das Wort "Jetzt" und sah aus wie "18 Uhr"
   * daneben. Der Anker der ganzen Leiste war damit nur als Text markiert.
   */
  now?: boolean;
  /** Vollstaendige Beschreibung fuer den Screenreader ("23 Uhr, 15 Grad, bewölkt"). */
  ariaLabel: string;
  /** Klick — nur die Uebersicht reicht einen herein. Ohne ihn wird die Zelle ein `div`. */
  onSelect?: () => void;
}

interface Props {
  /** Die Ueberschrift der Karte ("Stündliche Vorhersage"). */
  label: string;
  hours: HourCell[];
  /** "Voir plus" — Ziel und Beschriftung, beide optional. */
  moreHref?: string;
  moreLabel?: string;
  /** Rechts in der Kopfzeile, z. B. die Tagesspanne der Uebersicht. */
  headerExtra?: ReactNode;
  /** Unter der Leiste — die Detailtafel der Uebersicht. */
  children?: ReactNode;
}

export function HourlyForecast({ label, hours, moreHref, moreLabel, headerExtra, children }: Props) {
  if (hours.length === 0) return null;
  const active = hours.findIndex(h => h.onSelect && h.active);
  const tabStop = active >= 0 ? active : hours.findIndex(h => h.onSelect);
  const selectByKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const choices = [...event.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>("button[data-hour-choice]")];
    const position = choices.indexOf(event.currentTarget);
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const delta = (event.key === "ArrowRight" ? 1 : -1) * (rtl ? -1 : 1);
    const target = event.key === "Home" ? choices[0] : event.key === "End" ? choices.at(-1)!
      : choices[(position + delta + choices.length) % choices.length];
    target.click();
    target.focus({ preventScroll: true });
    target.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  };

  /**
   * Die Rolle des Behaelters haengt daran, ob die Stunden BEDIENBAR sind.
   *
   * Auf der Uebersicht sind sie Knoepfe (jeder schaltet die Detailtafel darunter um) — das ist
   * eine `group`, wie sie die Tagesauswahl und der Ausblicksstreifen auch tragen. Auf der
   * Ortsseite sind sie reine Angaben, also eine `list` mit `listitem`-Kindern.
   *
   * Nicht beliebig: ein `listitem` UNTER einer `group` ist ungueltiges ARIA — ein Listeneintrag
   * braucht eine Liste als Elternrolle, sonst faellt er aus der Vorlesereihenfolge. Die erste
   * Fassung dieser Datei setzte fest `group` und gab den nicht bedienbaren Zellen trotzdem
   * `listitem`.
   */
  const bedienbar = hours.some((h) => h.onSelect);

  return (
    /* `overflow-hidden` ist hier KEINE Kosmetik, sondern das, was die Leiste in ihrem Raster
        haelt. Die automatische Mindestbreite eines Rasterelements ist seine min-content-Breite
        — ausser sein `overflow` ist nicht `visible`, dann ist sie null. Die Leiste enthaelt
        vierundzwanzig nicht schrumpfende Zellen, ihre min-content-Breite ist also rund 1.600 px:
        ohne diese Zeile zieht sie auf der Uebersicht die ganze Rasterspur auf 1.670 px und die
        Startseite rollt auf dem Telefon waagerecht. Gemessen am 21.09.2026 gegen die
        Live-Seite, die diese Karte noch mit eigenem `overflow-hidden` baute. */
    <section className="@container relative min-w-0 overflow-hidden rounded-3xl glass p-5" aria-label={label}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-ink">{label}</h2>
        {headerExtra}
        {/* §25: "Minimum Touch Target: ca. 44px." Als blosse Textzeile war dieser Link
            39 x 16 px — mit dem Daumen auf einem Telefon nicht sicher zu treffen. Die
            Trefferflaeche waechst ueber Polsterung (min-h-11), der negative Rand haelt die
            Kopfzeile dabei auf ihrer Hoehe, und sichtbar aendert sich nichts. */}
        {moreHref && moreLabel && (
          <a href={moreHref} className="-mx-2 -my-3 inline-flex min-h-11 shrink-0 items-center px-2 text-xs font-medium text-brand transition hover:underline">
            {moreLabel}
          </a>
        )}
      </div>

      {/*
        SCROLL-SNAP (§26). Ohne ihn bleibt die Leiste nach einer Wischbewegung mitten in einer
        Stunde stehen und zeigt eine halbe Kachel — auf dem Telefon der Normalfall, weil
        niemand auf eine Kachelbreite genau wischt. `x mandatory` plus `snap-start` je Zelle
        laesst sie immer auf einer Stundengrenze einrasten.

        `py-1`, nicht nur `pb-1`: `overflow-x-auto` macht auch `overflow-y` zu `auto`, und der
        Ring der aktiven Kachel braucht an BEIDEN Kanten Luft, sonst wird seine obere Haarlinie
        am Rand abgeschnitten. (Derselbe Grund wie in der frueheren HourlyStrip — dort steht er
        seit einer Durchsicht so.)

        `no-scrollbar`: die Leiste traegt ihre eigene Rollanzeige nicht, sie ist sichtbar
        abgeschnitten und damit als rollbar erkennbar (§26: "Scrollbar visuell dezent/versteckt").
      */}
      <div
        role={bedienbar ? "group" : "list"}
        tabIndex={bedienbar ? undefined : 0}
        aria-label={label}
        className="no-scrollbar -mx-2 mt-3 rounded-lg focus-visible:outline-2 focus-visible:outline-brand flex snap-x snap-mandatory gap-1 overflow-x-auto px-2 py-1"
      >
        {hours.map((h, index) => {
          const inhalt = (
            <>
              <span className="flex items-center gap-1 text-sm font-medium text-ink-soft">
                {/* Der Live-Punkt pulst, WEIL die Zahl daneben live ist — er ist keine
                    Verzierung, sondern die Begruendung fuer das Wort "Jetzt". Dasselbe
                    Primitiv wie der Live-Zeitpunkt der Wetterkarte (`sc-live-dot`), und
                    derselbe Ruhezustand: der globale prefers-reduced-motion-Block haelt die
                    Bewegung an, der Punkt bleibt sichtbar. */}
                {h.now && <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-brand sc-live-dot" />}
                {h.label}
              </span>
              {h.icon}
              <span className="tnum text-sm font-semibold text-ink"><bdi dir="ltr">{h.temp}</bdi></span>
              {/* Die Regenzeile steht nur, wenn es etwas zu sagen gibt. Eine Spalte, die in
                  jeder Stunde "0 %" zeigt, ist keine Information, sondern Rauschen — und auf
                  einer 64 px schmalen Kachel kostet sie eine ganze Zeile. */}
              {h.pop && (
                <span className="tnum flex items-center gap-0.5 text-sm text-brand">
                  <RainDrop />
                  <bdi dir="ltr">{h.pop}</bdi>
                </span>
              )}
            </>
          );
          // 64 px Mindestbreite — aber NICHT auf dem schmalsten Geraet.
          //
          // Hier stand, bei 320 px blieben der Leiste "rund 290" Pixel. Es sind 248: die Karte
          // hat `p-5`, das sind vierzig, und der negative Rand der Leiste (`-mx-2 px-2`) gibt
          // nichts zurueck. Vier Kacheln zu 64 mit drei Luecken brauchen 268 — also waren bei
          // 320 px DREI Stunden sichtbar, und §26 verlangt vier bis sechs. Gemessen am
          // 21.09.2026 ueber zehn Breiten, hell und dunkel: 320 -> 3, ab 360 -> 4.
          //
          // 58 px unter 360: vier Kacheln zu 58 mit drei Luecken sind 244 und passen in 248.
          // Die Beschriftung traegt das — "10 Uhr" braucht bei 12 px Schrift rund 42.
          const klasse =
            "flex min-w-[58px] shrink-0 snap-start flex-col items-center gap-1.5 rounded-2xl px-2 py-2.5 transition max-[359px]:px-1.5 min-[360px]:min-w-[64px]";
          // Auswahl schlaegt Jetzt: waehlt der Leser auf der Uebersicht eine andere Stunde,
          // soll SEINE Wahl die betonte sein. Die laufende Stunde behaelt dann den Punkt, aber
          // nicht die Flaeche — sonst leuchten zwei Zellen um die Wette.
          const aktiv = h.active
            ? " bg-brand/15 ring-1 ring-brand/40"
            : h.now
              ? " bg-veil ring-1 ring-transparent"
              : " ring-1 ring-transparent";

          return h.onSelect ? (
            <button
              key={h.key}
              data-hour-choice
              type="button"
              tabIndex={index === tabStop ? 0 : -1}
              onKeyDown={selectByKey}
              onClick={h.onSelect}
              aria-pressed={h.active}
              aria-label={h.ariaLabel}
              className={`${klasse}${aktiv} outline-none hover:bg-veil hover:ring-white/10 focus-visible:ring-2 focus-visible:ring-brand/70`}
            >
              {inhalt}
            </button>
          ) : (
            <div key={h.key} className={`${klasse}${aktiv}`} aria-label={h.ariaLabel} role="listitem">
              {inhalt}
            </div>
          );
        })}
      </div>

      {children}
    </section>
  );
}

/** Ein Tropfen, inline statt als lucide-Import: er steht in jeder Stundenkachel, also bis zu
 *  24-mal je Seite, und ist reine Dekoration neben einer Zahl, die alles sagt. */
function RainDrop() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden className="size-2.5 shrink-0" fill="currentColor">
      <path d="M6 1c1.8 2.2 3.2 4 3.2 5.5A3.2 3.2 0 0 1 6 9.7 3.2 3.2 0 0 1 2.8 6.5C2.8 5 4.2 3.2 6 1Z" />
    </svg>
  );
}
