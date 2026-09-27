"use client";

import { useId, useMemo, useRef, useState } from "react";
import { m as motion, useReducedMotion } from "framer-motion";
import { smoothPath } from "@/lib/smooth";
import { fmtTemp, fmtZoned, tempColor, tempInk } from "@/lib/units";
import { localizedCondition } from "@/lib/weather-codes";
import { ChartTip, type TipContent } from "@/components/ui/chart-tooltip";
/**
 * WAS DIE KURVE WIRKLICH LIEST — vier Felder, nicht fuenfzehn.
 *
 * Der Prop war `HourPoint[]`. Auf der Ortsseite steht diese Karte im SERVER-Baum, also reist
 * jedes Feld jedes Stundeneintrags durch das HTML UND ein zweites Mal durch die RSC-Nutzlast.
 * Gemessen am 27.09.2026 an /de/weather/italy/milan trug die Seite dadurch einen zusaetzlichen
 * Stundenblock. Elf der fuenfzehn Felder (Wind, Boe, Feuchte, Druck, Sicht, UV, Bewoelkung,
 * Niederschlag, Regenwahrscheinlichkeit, gefuehlte Temperatur, Windrichtung) liest hier
 * niemand.
 *
 * `readonly` und strukturell: ein `HourPoint` passt weiterhin ohne Umweg hinein, die
 * Uebersicht reicht ihre Stunden also unveraendert durch (dort ist es ein Client-Baum, es
 * kostet nichts). Die Ortsseite schneidet vorher zu.
 */
export interface KurvenStunde {
  /** Zeitstempel der Stunde, Ortszeit ohne Versatz ("2026-09-27T19:00"). */
  time: string;
  temperature: number;
  /** Traegt die Nachtbaender. Fehlt sie, gilt die Stunde als Tag. */
  isDay?: boolean;
  /** Nur fuer die Bedingung im Kurzhinweis beim Zeigen. */
  weatherCode: number;
}

/**
 * DIE KURVE DER NAECHSTEN 48 STUNDEN — und warum sie wieder da ist.
 *
 * An dieser Stelle stand einmal ein Band aus 48 eingefaerbten Zellen. Es wurde im September
 * entfernt, mit einem richtigen Befund: "abgelesen werden konnte daraus nichts als 'es wird
 * waermer'". Zurueck blieben drei Kaesten (Vormittag/Nachmittag/Abend) unter einer Karte, die
 * "Temperatur der naechsten 48 Stunden" heisst — also eine Karte, die ihren eigenen Titel
 * nicht mehr einloeste.
 *
 * Die Antwort auf "unlesbar" ist nicht "gar nichts", sondern "lesbar". Drei Dinge machen den
 * Unterschied zum alten Farbband:
 *
 *  1. NACHTBAENDER. Die Stunden mit `isDay === false` liegen als dunkle Flaechen hinter der
 *     Kurve. Erst dadurch liest man die Form: warm am Nachmittag, kalt vor Sonnenaufgang,
 *     morgen wieder warm. Eine Kurve ohne diesen Hintergrund ist eine Zickzacklinie.
 *     `isDay` kommt aus der Stundenreihe selbst — kein Sonnenstand, keine Trigonometrie,
 *     also auch keine Bitdrift zwischen Node und Chromium.
 *  2. DIE ZAHLEN STEHEN DRAN. Hoechst- und Tiefstwert und "jetzt" tragen ihren Wert als
 *     Text. Wer nichts anfasst, liest trotzdem drei konkrete Grade ab — genau das, was die
 *     drei Kaesten konnten, nur an der Stelle, an der es passiert.
 *  3. DIE LINIE TRAEGT IHRE FARBE. Der Verlauf faerbt sich je Stunde nach `tempInk`,
 *     derselben Rampe, die die Kacheln und Balken der App benutzen. Die Farbe ist damit
 *     keine Dekoration, sondern dieselbe Aussage wie die Zahl.
 *
 * Bewegung: die Linie zeichnet sich EINMAL beim Auftritt (Hausregel: ein inszenierter
 * Moment je Band). Danach antwortet sie nur noch auf Handlung — Zeigen/Wischen nennt die
 * einzelne Stunde. `prefers-reduced-motion` schaltet beides auf sofort.
 */

const W = 480;
const H = 132;
const PAD_X = 14;
const PAD_TOP = 24;
const PLOT_BOTTOM = 104;
const EASE = [0.2, 0.8, 0.2, 1] as const;

export interface CurveLabels {
  /** "Tief" / "Low" — steht am Tiefstwert. */
  low: string;
  /** "Hoch" / "High" — steht am Hoechstwert. */
  high: string;
  /** "Jetzt" / "Now" — steht an der ersten Stunde. */
  now: string;
}

export function NextHoursCurve({
  hours,
  timezone,
  tag,
  code,
  units,
  labels,
  ariaLabel,
}: {
  hours: readonly KurvenStunde[];
  timezone: string;
  tag: string;
  code: string;
  units: "metric" | "imperial";
  labels: CurveLabels;
  ariaLabel: string;
}) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState<number | null>(null);
  const [anchor, setAnchor] = useState<{ x: number; top: number; bottom: number } | null>(null);

  const geom = useMemo(() => {
    const temps = hours.map((h) => h.temperature);
    const lo = Math.min(...temps);
    const hi = Math.max(...temps);
    // Eine Mindestspanne, damit ein gleichmaessiger Tag (18–19 °C) nicht als Gebirge
    // erscheint: unter 4 Grad Spanne wird die Achse auf 4 Grad aufgezogen und die Kurve
    // bleibt flach — was sie dann ja auch ist.
    const spanne = Math.max(hi - lo, 4);
    const mitte = (hi + lo) / 2;
    const yLo = mitte - spanne / 2;
    const innerH = PLOT_BOTTOM - PAD_TOP;
    const innerW = W - PAD_X * 2;
    const x = (i: number) => PAD_X + (hours.length <= 1 ? innerW / 2 : (i / (hours.length - 1)) * innerW);
    const y = (v: number) => PLOT_BOTTOM - ((v - yLo) / spanne) * innerH;

    const pts = temps.map((v, i) => [x(i), y(v)] as const);
    const line = smoothPath(pts);
    const area = `${line} L${x(hours.length - 1).toFixed(2)},${PLOT_BOTTOM} L${x(0).toFixed(2)},${PLOT_BOTTOM} Z`;

    // Zusammenhaengende Nachtstrecken als Rechtecke. Die Kante liegt auf der MITTE zwischen
    // zwei Stunden, sonst sitzt das Band eine halbe Stunde versetzt zur Kurve.
    const naechte: { x0: number; x1: number }[] = [];
    let start: number | null = null;
    for (let i = 0; i < hours.length; i++) {
      const nacht = hours[i].isDay === false;
      if (nacht && start === null) start = i;
      if ((!nacht || i === hours.length - 1) && start !== null) {
        const bis = nacht ? i : i - 1;
        naechte.push({
          x0: start === 0 ? 0 : (x(start - 1) + x(start)) / 2,
          x1: bis >= hours.length - 1 ? W : (x(bis) + x(bis + 1)) / 2,
        });
        start = null;
      }
    }

    // Mitternachts-Marken: der Tageswechsel ist die einzige Orientierung, die eine
    // 48-Stunden-Achse wirklich braucht.
    const tage: { i: number; x: number; label: string }[] = [];
    for (let i = 1; i < hours.length; i++) {
      const vor = fmtZoned(hours[i - 1].time, "en-US", { day: "2-digit" }, timezone);
      const jetzt = fmtZoned(hours[i].time, "en-US", { day: "2-digit" }, timezone);
      if (vor !== jetzt) tage.push({ i, x: x(i), label: fmtZoned(hours[i].time, tag, { weekday: "short" }, timezone) });
    }

    const iHi = temps.indexOf(hi);
    const iLo = temps.indexOf(lo);
    return { temps, lo, hi, iLo, iHi, x, y, line, area, naechte, tage, pts };
  }, [hours, timezone, tag]);

  const { temps, lo, hi, iLo, iHi, x, y, line, area, naechte, tage } = geom;

  const stunde = (i: number) => fmtZoned(hours[i].time, tag, { hour: "2-digit", minute: "2-digit" }, timezone);

  const zeigen = (i: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setHot(i);
    setAnchor({ x: r.left + (x(i) / W) * r.width, top: r.top, bottom: r.bottom });
  };
  const loesen = () => {
    setHot(null);
    setAnchor(null);
  };
  /** Aus einem Zeigerereignis die naechstliegende Stunde bestimmen. */
  const ausZeiger = (clientX: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const anteil = Math.min(Math.max((clientX - r.left) / r.width, 0), 1);
    const vb = anteil * W;
    let best = 0;
    for (let i = 1; i < hours.length; i++) if (Math.abs(x(i) - vb) < Math.abs(x(best) - vb)) best = i;
    zeigen(best);
  };

  /**
   * DER AUFTRITT IST EINE WISCHUNG, KEINE GEZEICHNETE LINIE.
   *
   * Erst stand hier framer-motions `pathLength: 0 -> 1`. Das laeuft ueber
   * `stroke-dasharray`, und die Linie traegt `vectorEffect="non-scaling-stroke"` in einem
   * ungleich gestreckten viewBox (preserveAspectRatio="none"). Beides zusammen zerlegt das
   * Strichmuster: nach dem Lauf blieb `stroke-dasharray: 1px, 1px` stehen und die Kurve war
   * auf der 1.168 px breiten Ortsseite in zwei Stuecke zerschnitten — ein Stueck bis zum
   * Hoch, dann nichts, dann ein Rest am rechten Rand (gemessen 27.09.2026).
   *
   * Eine wandernde Schnittmaske umgeht das Strichmuster ganz. Sie passt hier ohnehin
   * besser: die Achse IST die Zeit, also laeuft die Aufdeckung von links nach rechts mit
   * ihr mit, und Flaeche und Linie kommen gemeinsam statt nacheinander.
   */
  const wischDauer = reduce ? 0 : 1;

  /** Punkt des SVG-Systems als Position in der HTML-Schicht darueber. */
  const at = (px: number, py: number) => ({ left: `${(px / W) * 100}%`, top: `${(py / H) * 100}%` });

  /**
   * Waagerechte Ausrichtung einer Beschriftung nach ihrer Lage.
   *
   * Zentriert (`-50%`) steht eine Zahl am rechten Rand zur Haelfte ausserhalb der Karte —
   * gemessen am 27.09.2026 auf der Uebersicht, wo der Hoechstwert auf die letzte Stunde fiel
   * und "24°" halb abgeschnitten war. In den aeusseren 10 % wird deshalb an die Kante
   * gebunden statt zentriert.
   */
  const ausrichten = (px: number) => {
    const anteil = px / W;
    if (anteil < 0.1) return "0 0";
    if (anteil > 0.9) return "-100% 0";
    return "-50% 0";
  };
  /** Dasselbe fuer eine Beschriftung, die ueber ihrem Punkt haengt. */
  const ausrichtenOben = (px: number) => ausrichten(px).replace(" 0", " -100%");

  const tip: TipContent | null =
    hot === null
      ? null
      : {
          label: stunde(hot),
          value: fmtTemp(temps[hot], units, true, tag),
          sub: localizedCondition(hours[hot].weatherCode, code),
          accent: tempInk(temps[hot]),
        };

  return (
    <div
      ref={wrapRef}
      // `cursor-crosshair` wie bei der Stundenkurve der Ortsseite: die Flaeche liest beim
      // Darueberfahren eine einzelne Stunde, und ohne Zeigerwechsel sieht man ihr das nicht an.
      // Der Hinweis kam vom Heuristik-Lauf am 27.09.2026 — er stand da, solange die Kurve noch
      // 48 einzelne Knoepfe mit `cursor-col-resize` trug, und ging mit ihnen verloren.
      className="@container relative mt-3 h-[132px] cursor-crosshair touch-pan-y sm:h-[150px] lg:h-[168px]"
      // EIN Zeigerhandler fuer alle Arten, keine 48 unsichtbaren Knoepfe.
      //
      // Hier stand eine Reihe aus einem <button> je Stunde, damit auch ein Finger die Kurve
      // abtasten kann. Der UX-Audit vom 27.09.2026 hat sie zu Recht gemeldet: 48 Elemente von
      // 7 x 132 px, gezaehlt als Bedienelemente unter der Mindestgroesse (WCAG 2.5.8). Sie
      // waren aber nie welche — `tabIndex={-1}`, `aria-hidden`, ohne eigene Handlung. Ein
      // <button>, der nicht fokussierbar und fuer Vorleseprogramme unsichtbar ist, ist kein
      // Knopf, sondern eine Zeigerflaeche mit falschem Etikett.
      //
      // `touch-pan-y` auf diesem Rahmen gibt die senkrechte Geste an die Seite ab und behaelt
      // die waagerechte — also darf der Finger hier mitlesen, ohne das Scrollen zu blockieren.
      // Wer tastet statt zeigt, liest die Reihe in der sr-only-Tabelle unter der Karte.
      onPointerDown={(e) => ausZeiger(e.clientX)}
      onPointerMove={(e) => ausZeiger(e.clientX)}
      onPointerLeave={loesen}
      onPointerCancel={loesen}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" preserveAspectRatio="none" role="img" aria-label={ariaLabel}>
        <defs>
          {/* Die Linie traegt die Temperaturrampe der App — je Stunde ein Stopp. */}
          {/* tempInk, nicht tempColor: die rohe Rampe ist bei milden Graden ein helles Gruen,
              und ein 2,5 px breiter Strich in hellem Gruen auf der fast weissen Karte war im
              hellen Modus kaum zu sehen (gemessen 27.09.2026 auf der Ortsseite, 1.168 px
              breit). inkSafe dunkelt genau diese Faelle nach und liefert `light-dark(...)`,
              also je Modus den passenden Wert ohne JavaScript — und damit ohne
              Hydrationsunterschied. */}
          <linearGradient id={`ln${uid}`} x1="0" y1="0" x2="1" y2="0">
            {temps.map((v, i) => (
              <stop key={i} offset={`${((i / Math.max(temps.length - 1, 1)) * 100).toFixed(2)}%`} stopColor={tempInk(v)} />
            ))}
          </linearGradient>
          <linearGradient id={`ar${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={tempColor(hi)} stopOpacity="0.28" />
            <stop offset="100%" stopColor={tempColor(lo)} stopOpacity="0.02" />
          </linearGradient>
          <clipPath id={`cl${uid}`}>
            <motion.rect
              x="0"
              y="0"
              height={H}
              initial={{ width: reduce ? W : 0 }}
              animate={{ width: W }}
              transition={{ duration: wischDauer, ease: EASE }}
            />
          </clipPath>
        </defs>

        {/* Nacht zuerst, damit alles andere darauf liegt. */}
        {/* Bis zur Grundlinie, nicht bis zum Kartenboden: die Wochentage stehen DARUNTER, und
            auf dem Band sahen sie aus, als gehoerten sie hinein. */}
        {naechte.map((n, i) => (
          <rect key={i} x={n.x0} y={0} width={Math.max(n.x1 - n.x0, 0)} height={PLOT_BOTTOM} fill="var(--color-veil)" />
        ))}

        {tage.map((d) => (
          <line key={d.i} x1={d.x} x2={d.x} y1={0} y2={PLOT_BOTTOM} stroke="var(--color-border)" strokeWidth="1" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
        ))}

        <g clipPath={`url(#cl${uid})`}>
          <path d={area} fill={`url(#ar${uid})`} />
          <path
            d={line}
            fill="none"
            stroke={`url(#ln${uid})`}
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </g>

        {/* KEINE Kreise im SVG. Das Bild wird mit preserveAspectRatio="none" gestreckt (hier
            0,87 in der Breite, 1,74 in der Hoehe), und ein <circle> wird darin zur Ellipse —
            am 27.09.2026 auf der Uebersicht als stehende Ovale zu sehen. Die Punkte stehen
            deshalb in der HTML-Schicht unter diesem SVG, wo sie rund bleiben. Senkrechte
            Linien duerfen bleiben: sie werden nur in der Breite skaliert, und die haelt
            vectorEffect fest. */}
        {hot !== null && (
          <line x1={x(hot)} x2={x(hot)} y1={PAD_TOP - 8} y2={PLOT_BOTTOM} stroke="var(--color-border-strong)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        )}
      </svg>

      {/* Alle Texte als HTML ueber dem SVG: das SVG streckt sich (preserveAspectRatio="none"),
          Text darf das nie — sonst steht er auf dem Telefon verzerrt. */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        initial={{ opacity: reduce ? 1 : 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduce ? 0 : 0.35, delay: reduce ? 0 : wischDauer * 0.7 }}
      >
        {/* Jetzt, Hoch, Tief — die drei Punkte, die ohne Anfassen etwas sagen. Runde Kreise,
            weil sie hier nicht mitskaliert werden. */}
        {[0, iHi, iLo].map((i, n) => (
          <span
            key={`p${i}-${n}`}
            className="absolute block rounded-full border-[2.5px] bg-bg"
            style={{
              ...at(x(i), y(temps[i])),
              translate: "-50% -50%",
              width: n === 0 ? 9 : 8,
              height: n === 0 ? 9 : 8,
              borderColor: tempInk(temps[i]),
            }}
          />
        ))}
        {hot !== null && (
          <span
            className="absolute block rounded-full border-2 border-bg"
            style={{ ...at(x(hot), y(temps[hot])), translate: "-50% -50%", width: 11, height: 11, background: tempInk(temps[hot]) }}
          />
        )}
        <span
          className="absolute whitespace-nowrap text-[11px] font-semibold leading-none tabular-nums"
          style={{ ...at(x(iHi), y(hi) - 8), translate: ausrichtenOben(x(iHi)), color: tempInk(hi) }}
        >
          {fmtTemp(hi, units, true, tag)}
        </span>
        <span
          className="absolute whitespace-nowrap text-[11px] font-semibold leading-none tabular-nums"
          style={{ ...at(x(iLo), y(lo) + 8), translate: ausrichten(x(iLo)), color: tempInk(lo) }}
        >
          {fmtTemp(lo, units, true, tag)}
        </span>
        <span
          className="absolute whitespace-nowrap text-[10px] font-medium leading-none text-ink-dim"
          style={{ ...at(PAD_X, PLOT_BOTTOM + 8), translate: "0 0" }}
        >
          {labels.now}
        </span>
        {tage.map((d) => (
          <span
            key={d.i}
            /* EIN TAGESNAME DICHT AM LINKEN RAND WEICHT DEM WORT "JETZT".
 
               Beginnt das Fenster abends, liegt Mitternacht nur wenige Stunden spaeter — auf
               einer 358 px breiten Karte stand am 27.09.2026 "JetztMo" ineinander. Die Grenze
               haengt an der GERENDERTEN Breite, nicht an der Fensterbreite: dieselbe Karte ist
               auf der Ortsseite 1.168 px breit und auf dem Telefon 358. Eine Medienabfrage
               traefe die falsche Groesse, eine Messung im Browser braeuchte JavaScript und
               waere im Server-Render nicht da.
 
               Also eine Container-Abfrage, wie sie TenDay und Metrics hier schon benutzen:
               unter 520 px Kartenbreite faellt der Name weg, die gestrichelte Linie bleibt —
               der Tageswechsel ist weiter zu sehen, nur nicht mehr benannt. 74 Einheiten sind
               die Stelle, an der der Name bei 358 px gerade noch an "Jetzt" stossen wuerde
               (55 px Bedarf x 480 / 358). */
            className={`absolute whitespace-nowrap text-[10px] font-medium leading-none text-ink-dim${
              d.x < 74 ? " hidden @[520px]:block" : ""
            }`}
            style={{ ...at(d.x, PLOT_BOTTOM + 8), translate: ausrichten(d.x) }}
          >
            {d.label}
          </span>
        ))}
      </motion.div>


      {tip && <ChartTip anchor={anchor} content={tip} reduced={!!reduce} />}
    </div>
  );
}
