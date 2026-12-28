/**
 * DIE HEUTE-KARTE (§27) — Sonnenaufgang, Sonnenuntergang, UV, Regenwahrscheinlichkeit.
 *
 * Vier Werte, vier Spalten auf dem Desktop, 2x2 auf dem Telefon. Praesentational wie der Hero
 * und die Stundenleiste: fertige Beschriftungen, fertige Werte, damit Server- und Client-Baum
 * dasselbe Bauteil benutzen koennen.
 *
 * EINE ABWEICHUNG VOM BESTAND, die offen ausgesprochen gehoert. Die Uebersicht zeigte den
 * UV-Wert bisher NUR ab Index 3, mit einer ausdruecklichen Begruendung im Quelltext: "Eine
 * ganze Kachelzeile, um zu sagen, dass nichts zu tun ist." Das ist ein gutes Argument, und
 * §27 sagt trotzdem, die vier Werte gehoeren in die Karte — die Vorlagen zeigen "UV 2 ·
 * Niedrig" ausdruecklich auch dann, wenn nichts zu tun ist.
 *
 * Der Kompromiss steht im BAND, nicht in der Sichtbarkeit: der Wert steht immer, aber mit
 * seinem Wort daneben ("Niedrig", "Faible"). Wer hinsieht, liest in einem Blick, dass nichts
 * zu tun ist — statt es aus einer Zahl zu erschliessen oder aus einer Luecke zu raten. Ein
 * fehlendes Feld ist keine Entwarnung, es ist eine offene Frage.
 */
import type { ReactNode } from "react";

export interface TodayItem {
  key: string;
  /** Already displayed in the desktop sidebar. */
  hideOnDesktop?: boolean;
  /** "Sonnenaufgang", "UV-Index" — fertig lokalisiert. */
  label: string;
  /** "06:55", "2", "10 %" — fertig formatiert. */
  value: string;
  /** Das Band dazu ("Niedrig", "Gering") — optional, aber der Grund fuer §27, siehe Docblock. */
  note?: string;
  /** Die Farbe des Bandes. Ohne sie steht die Notiz in der gedaempften Schrift. */
  noteColor?: string;
  icon: ReactNode;
  /** Die Farbe des Symbols. */
  accent: string;
}

interface Props {
  /** "Heute" / "Aujourd'hui". */
  label: string;
  items: TodayItem[];
  /** "Details" — Ziel und Beschriftung. */
  moreHref?: string;
  moreLabel?: string;
}

/** Ausgeschriebene Klassen je Kachelzahl - Tailwind erzeugt keine zusammengesetzten Namen. */
const SM_COLS: Record<number, string> = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  // Fuenf: die Ortsseite fuehrt seit v1.35.68 die Tageslaenge mit. Ohne diesen Eintrag fiele
  // sie auf die vier Spalten unten zurueck, und die fuenfte Kachel staende allein in einer
  // zweiten Reihe mit drei leeren Feldern daneben — genau die Luecke, die die Regel fuer
  // ungerade Zahlen sonst schliesst. Gegengeprueft: ohne diese Zeile faellt der Test.
  5: "sm:grid-cols-5",
};

export function TodayConditions({ label, items, moreHref, moreLabel }: Props) {
  if (items.length === 0) return null;

  return (
    <section className="min-w-0 rounded-3xl glass p-5" aria-label={label}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-ink">{label}</h2>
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

      {/* 2x2 auf dem Telefon, vier Spalten ab `sm` (§27). Bei einer UNGERADEN Zahl fuellt das
          letzte Feld beide Spalten — dieselbe Regel wie in der Glasleiste des Hero, und aus
          demselben Grund: ein Raster, das in einem Loch endet, sieht nach Fehler aus.
          Dieselbe Regel gilt ab `sm` auch nach RECHTS, und dort fehlte sie: die vier Spalten
          standen fest, egal wie viele Kacheln kamen. Die Uebersicht reicht nur zwei herein
          (Sonnenauf- und -untergang haben dort ihre eigene Karte), also stand die Karte auf
          /de mit 842 px Breite da und 440 px davon - 52 % - waren leer (gemessen 26.09.2026).
          Die Spaltenzahl folgt jetzt der Kachelzahl. */}
      <dl className={`mt-3 grid grid-cols-2 gap-2.5 ${SM_COLS[items.length] ?? "sm:grid-cols-4"} ${items.some(it => it.hideOnDesktop) ? "lg:grid-cols-2" : ""}`}>
        {items.map((it, i) => (
          <div
            key={it.key}
            className={`metric-tile px-3.5 py-3${it.hideOnDesktop ? " lg:hidden" : ""}${items.length % 2 === 1 && i === items.length - 1 ? " col-span-2 sm:col-span-1" : ""}`}
          >
            {/* NICHT versalisiert, und das ist eine Messung, keine Vorliebe. In Versalien mit
                `tracking-wide` brauchte "Sonnenuntergang" bei 320 px mehr als die 105 px der
                Kachel und brach auf zwei Zeilen — mitten im Wort, denn es IST ein Wort. Die
                Glasleiste des Hero traegt dieselbe Art Beschriftung seit ihrer Korrektur
                gemischtschriftlich und bringt dort sogar "Luftfeuchtigkeit" (sechzehn Zeichen)
                in 95 px unter. Dass die beiden Karten damit dieselbe Typografie haben, ist der
                zweite Gewinn — §43 will sie ohnehin gleich. */}
            <dt className="relative text-sm font-medium leading-tight text-ink-soft hyphens-auto break-words">
              {it.label}
            </dt>
            <dd className="relative mt-2 flex items-center gap-2">
              <span className="shrink-0" style={{ color: it.accent }} aria-hidden="true">
                {it.icon}
              </span>
              <span className="tnum min-w-0 text-base font-semibold leading-tight text-ink [overflow-wrap:anywhere]">
                {it.value}
              </span>
            </dd>
            {it.note && (
              <dd
                className="relative mt-1.5 text-sm font-medium leading-tight"
                style={{ color: it.noteColor ?? "var(--color-ink-dim)" }}
              >
                {it.note}
              </dd>
            )}
          </div>
        ))}
      </dl>
    </section>
  );
}
