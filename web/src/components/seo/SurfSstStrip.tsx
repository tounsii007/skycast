// Zwoelf Monate Wasseroberflaechentemperatur eines Surfspots.
//
// FORM: eine KURVE, keine Balken — und das ist kein Geschmack.
//
// Bis v1.36.20 stand hier eine Balkenreihe auf einer abgeschnittenen Achse (Grundlinie bei
// minM-1). Balken behaupten eine Groesse, die vom NULLPUNKT aus gelesen wird; schneidet man die
// Achse ab, luegt ihre Laenge. Gemessen am 03.10.2026 an Nazaré: 15 °C zeichnete 12 px, 19 °C
// zeichnete 53 px — eine Spanne von vier Grad erschien als das Viereinhalbfache. Ein Verlauf
// ueber die Zeit gehoert in eine Kurve, und erst die darf ihre Achse beschneiden, weil sie die
// VERAENDERUNG zeigt und nicht die Groesse.
//
// SERVER-BAUTEIL, bewusst ohne JavaScript: diese Seite wird fuer Crawler server-gerendert, und
// eine Kurve, die ihre Breite erst im Browser misst (wie die Sparkline des Boards), waere im
// ausgelieferten HTML nicht vorhanden. Das SVG traegt deshalb eine viewBox und skaliert sich
// selbst; `vectorEffect="non-scaling-stroke"` haelt die Strichstaerke dabei konstant.
//
// FARBE: die Kurve ist EINFARBIG — eine Reihe, eine Farbe. Die Kalt-warm-Auskunft, die ein
// Neopren-Leitfaden braucht, traegt der Farbpunkt unter jedem Monat; Text bleibt Text-Farbe
// (ein gesaettigter Akzent auf 10 px Schrift faellt unter den Kontrastwert).
import { fmtNum } from "@/lib/units";
import { dtf } from "@/lib/intl-cache";

/** Zeichenflaeche der Kurve. Die Breite ist willkuerlich — die viewBox skaliert auf die Karte. */
const VB_W = 120;
const VB_H = 40;

export function SurfSstStrip({ monthly, minM, maxM, bcp, ariaLabel }: { monthly: number[]; minM: number; maxM: number; bcp: string; ariaLabel: string }) {
  const narrow = (m: number) => dtf(bcp, { month: "narrow" }).format(new Date(2020, m, 1));
  // Fuer die gesprochene Fassung: der Monat ausgeschrieben. Ein narrow-Monatsname ist in den
  // meisten Sprachen EIN Buchstabe und als Zeilenkopf einer Tabelle wertlos ("J, F, M, A, M …").
  const monat = (m: number) => dtf(bcp, { month: "long" }).format(new Date(2020, m, 1));
  const n = monthly.length;
  if (n < 2) return null;

  // Ein Grad Luft oben und unten, damit die Kurve die Kanten nicht beruehrt.
  const lo = minM - 1;
  const hi = maxM + 1;
  const span = hi - lo || 1;
  const x = (i: number) => (i / (n - 1)) * VB_W;
  const y = (t: number) => VB_H - ((t - lo) / span) * VB_H;
  const punkte = monthly.map((t, i) => `${x(i).toFixed(2)},${y(t).toFixed(2)}`).join(" ");
  // Die Flaeche schliesst unten ab: Anfangspunkt -> Kurve -> Endpunkt -> Boden.
  const flaeche = `${x(0).toFixed(2)},${VB_H} ${punkte} ${x(n - 1).toFixed(2)},${VB_H}`;

  // Kalt-warm-Anteil eines Monats, 0 = kaeltester, 1 = waermster.
  const waerme = (t: number) => Math.max(0, Math.min(1, (t - minM) / (maxM - minM || 1)));

  return (
    <>
      {/* Gesprochene Fassung der Kurve, und zwar NEBEN dem Bild und nicht darin: `role="img"`
          macht den Inhalt des Bereichs praesentationell, also wuerde eine Tabelle INNERHALB des
          Bildes genauso verschluckt wie die zwoelf Zahlen unter der Kurve, die im Markup stehen
          und von keinem Screenreader gelesen werden — angesagt wird dort allein das aria-label,
          also die Ueberschrift. Dieselbe Abhilfe und dieselbe Stellung wie bei DayRangeChart und
          WarmingStripes: dieselben Werte als Tabelle, als Geschwister davor.
          Bewusst OHNE Spaltenkoepfe — ein "Month"/"Temperature" waere englischer Text an einer
          Seite, die in 31 Sprachen ausgeliefert wird; zwei Spalten mit Zeilenkopf lesen sich
          ohnehin als "Januar, 15 Grad". */}
      <table className="sr-only">
        <caption>{ariaLabel}</caption>
        <tbody>
          {monthly.map((t, i) => (
            <tr key={i}>
              <th scope="row">{monat(i)}</th>
              <td>{fmtNum(Math.round(t), bcp)}°</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div role="img" aria-label={ariaLabel}>
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none" className="block h-[72px] w-full" aria-hidden="true">
        <defs>
          <linearGradient id="sst-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-cold)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--color-cold)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <polygon points={flaeche} fill="url(#sst-area)" />
        <polyline
          points={punkte}
          fill="none"
          stroke="var(--color-cold)"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {/* Werte und Monate unter der Kurve — dieselbe Teilung wie die Stundenkacheln des
          Profi-Boards: die Kurve traegt die Form, die Zeile darunter die Zahlen. Auf einem
          Telefon gibt es keinen Zeiger, der eine Kurve abtasten koennte. */}
      <div className="mt-1.5 flex gap-1">
        {monthly.map((t, i) => (
          <div key={i} className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <span className="tnum text-[10px] font-semibold text-ink-soft">{fmtNum(Math.round(t), bcp)}°</span>
            <span
              className="h-[3px] w-full rounded-full"
              style={{ background: `color-mix(in srgb, var(--color-hot) ${Math.round(waerme(t) * 100)}%, var(--color-cold))` }}
              aria-hidden="true"
            />
            <span className="text-[10px] text-ink-dim">{narrow(i)}</span>
          </div>
        ))}
      </div>
      </div>
    </>
  );
}
