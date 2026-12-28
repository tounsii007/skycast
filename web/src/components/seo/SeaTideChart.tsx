"use client";

import { useId, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { dtf } from "@/lib/intl-cache";
import { fmtNum, lengthUnit } from "@/lib/units";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { ACCENTS, tint } from "@/lib/colors";
import { rangeDash } from "@/lib/i18n-punctuation";
import { SEA_COMFORT_ORDER, SEA_COMFORT_RAMP, seaComfortOf } from "@/lib/seo/sea-comfort";

export interface SeaTideHour {
  label: string; // "14:00"
  hour: number; // 0-23 (for tick logic)
  seaTemp: number | null; // °C
  tide: number | null; // m vs MSL
  /** Das Datum dieser Stunde als "YYYY-MM-DD" — nur fuer die Tagesunterscheidung unten.
   *  Das Fenster laeuft 24 Stunden AB JETZT und ueberschreitet damit fast immer Mitternacht;
   *  „Hoch 04:00" meinte dann morgen, und nichts sagte das. */
  day?: string;
}

/** Catmull-Rom → cubic-bézier smooth path through the points. */
function smooth(pts: Array<{ x: number; y: number }>): string {
  if (pts.length < 2) return pts.length ? `M ${pts[0].x},${pts[0].y}` : "";
  let d = `M ${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x},${c1y} ${c2x},${c2y} ${p2.x},${p2.y}`;
  }
  return d;
}

const W = 720;
const H = 92;
const PAD = 12;
const clampPct = (p: number) => Math.max(9, Math.min(91, p));

/**
 * Die Spanne, unter der eine Reihe FLACH aussehen soll — je Groesse eine eigene.
 *
 * Gemessen am 03.10.2026 ueber 16 Kuesten: die Wassertemperatur bewegt sich an 13 davon ueber
 * 24 Stunden um weniger als ein ganzes Grad, die Gezeiten zwischen 0,2 m (Mittelmeer) und
 * 2,1 m (Nordsee) mit einem Median von 1,1 m. Eine Skala, die sich immer vollstaendig an ihre
 * eigene Reihe anpasst, zeichnet deshalb beim Wasser Rauschen als Klippe und laesst einen
 * Mikro-Tidenhub aussehen wie einen Springtidenhub.
 */
export const SEA_MIN_SPAN_K = 3;

/**
 * Die Spanne ueber dem Wassertemperatur-Diagramm.
 *
 * Zwei Dinge auf einmal, und beide sind schon einmal falsch gewesen:
 *
 * EINE SPANNE BRAUCHT ZWEI VERSCHIEDENE ZAHLEN. Beide Enden werden einzeln auf ganze Grad
 * gerundet; in den Tropen bewegt sich das Wasser ueber 24 Stunden oft um weniger als ein halbes
 * Grad, und dann stand dort „30°–30 °C" — eine Spanne, die keine ist. Fallen beide auf dieselbe
 * Zahl, nennt das Etikett sie einmal. (Das ist der haeufige Fall: auf Tulum und Scheveningen
 * gemessen trifft er beide Male zu.)
 *
 * UND DER STRICH GEHOERT DER SPRACHE. Das Japanische zieht einen Zahlenbereich mit der
 * Wellenlinie 〜, nicht mit dem Halbgeviertstrich — der eigene Bestand schreibt es an derselben
 * Seite so („海面水温：24〜28 °C前後なら…"), nur dieses in JSX zusammengesetzte Etikett nicht.
 * Genau die Luecke, fuer die es `rangeDash` gibt und die 27 andere Bausteine schon schliessen.
 */
export function seaSpanLabel(tMin: number, tMax: number, lang: string): string {
  const lo = Math.round(tMin);
  const hi = Math.round(tMax);
  return lo === hi ? `${hi} °C` : `${lo}°${rangeDash(lang)}${hi} °C`;
}
export const TIDE_MIN_SPAN_M = 0.6;

/**
 * Eine y-Abbildung, deren Fenster MINDESTENS `minSpan` breit und um die Reihenmitte
 * ZENTRIERT ist.
 *
 * Die Zentrierung ist der zweite Teil: ein Fenster, das bei `lo` beginnt, legt eine vollkommen
 * flache Reihe auf die untere Kante — und das liest sich wie „Minimum", nicht wie
 * „unveraendert". Zentriert liegt sie in der Mitte, wo sie hingehoert.
 */
/**
 * Das gemeinsame Zeitraster beider Kurven.
 *
 * Die Stundenbeschriftung stand nur unter der UNTEREN Kurve — die Wassertemperatur darueber
 * hatte damit ueberhaupt keinen Zeitbezug, und ihre Delle „irgendwo rechts" liess sich keiner
 * Uhrzeit zuordnen. Dieselben Sechs-Stunden-Linien in beiden Plots binden sie zusammen und
 * geben der oberen ihre Achse, ohne eine zweite Beschriftung zu brauchen.
 *
 * Bewusst sehr leise: ein Raster, das mit der Kurve um Aufmerksamkeit ringt, ist Dekoration.
 */
/**
 * Die Markierungspunkte als HTML-Overlay statt als `<circle>` im SVG.
 *
 * Die Plots laufen mit `preserveAspectRatio="none"`, strecken x und y also VERSCHIEDEN — und
 * ein `<circle>` wird dabei zur Ellipse. Gemessen am 03.10.2026 an denselben Punkten:
 *
 *     390 px   3,1 x 4,9 px   (hoeher als breit)
 *    1440 px  10,9 x 4,9 px   (2,2-mal breiter als hoch)
 *    1920 px  12,9 x 4,9 px   (2,6-mal)
 *
 * Sie waren also nie rund, und ihre Form haengt an der Fensterbreite. `HoverLayer` loest genau
 * das seit jeher ueber ein Overlay — der Kommentar dort nennt den Grund beim Namen; fuer die
 * festen Punkte war es nur nie angewandt worden.
 */
function Dots({ points, n }: { points: Array<{ i: number; topPct: number; color: string }>; n: number }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {points.map((p, k) => (
        <span
          key={k}
          className="absolute size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            left: `${(p.i / Math.max(1, n - 1)) * 100}%`,
            top: `${p.topPct}%`,
            background: p.color,
            boxShadow: "0 0 0 1.5px var(--color-bg-soft)",
          }}
        />
      ))}
    </div>
  );
}

function TimeGrid({ ticks, x }: { ticks: Array<{ i: number }>; x: (i: number) => number }) {
  return (
    <g aria-hidden="true">
      {ticks.map(({ i }) => (
        <line key={i} x1={x(i)} y1={PAD} x2={x(i)} y2={H - PAD} stroke="var(--color-ink)" strokeOpacity="0.07" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      ))}
    </g>
  );
}

/**
 * Laeuft das Wasser gerade auf oder ab?
 *
 * Das ist die Frage, fuer die man eine Gezeitenkurve ansieht — und die Karte beantwortete sie
 * nur als Form. Der Jetzt-Punkt sagt WO man ist, die Richtung sagt WOHIN.
 *
 * Gelesen wird der naechste Wert, der sich ueberhaupt UNTERSCHEIDET: auf einer auf 0,1 m
 * gerundeten Reihe steht neben dem Scheitel oft ein Plateau, und „gleich" ist keine Richtung.
 * Steht die Jetzt-Marke am Ende der Reihe, wird rueckwaerts gelesen.
 */
export function tideTrendAt(values: Array<number | null | undefined>, nowIndex: number): "rising" | "falling" | null {
  const at = values[nowIndex];
  if (nowIndex < 0 || at == null || !Number.isFinite(at)) return null;
  for (let k = nowIndex + 1; k < values.length; k++) {
    const v = values[k];
    if (v == null || !Number.isFinite(v) || v === at) continue;
    return v > at ? "rising" : "falling";
  }
  for (let k = nowIndex - 1; k >= 0; k--) {
    const v = values[k];
    if (v == null || !Number.isFinite(v) || v === at) continue;
    return at > v ? "rising" : "falling";
  }
  return null;
}

/** Ein Hoch- oder Niedrigwasser: der Index in der Stundenreihe, die Art und der Pegel. */
export interface TideExtremum { i: number; type: "high" | "low"; v: number }

/**
 * Hoch- und Niedrigwasser aus einer stuendlichen Pegelreihe.
 *
 * Die alte Fassung pruefte nur drei benachbarte Punkte mit `b >= a && b > c`. Auf einer auf
 * 0,1 m gerundeten Reihe erzeugt jedes Plateau damit einen Treffer — und auf
 * /de/beach-weather/scheveningen stand am 03.10.2026 wortwoertlich:
 *
 *     Niedrig 02:00 · −0,7 m      Hoch 03:00 · −0,7 m
 *
 * Ein „Hochwasser" eine Stunde nach dem Niedrigwasser, auf demselben Pegel. Die Karte zeichnete
 * sieben Punkte, die Liste darunter zeigte vier (`slice(0, 4)`) — die Deckelung versteckte, wie
 * viele es wirklich waren. Ein halbtaegiger Tidenhub hat in 24 Stunden VIER Extrema.
 *
 * Zwei Regeln beheben es:
 *  1. **Richtungsumkehr statt Punktvergleich.** Ein Plateau ist EIN Ereignis; der Extremwert
 *     liegt in seiner Mitte, nicht an beiden Enden.
 *  2. **Mindesthub.** Zwei aufeinanderfolgende Extrema muessen sich um mindestens 20 % der
 *     Tagesspanne unterscheiden, mindestens aber um 0,1 m — die Aufloesung, in der die Zahl
 *     ueberhaupt angezeigt wird. Was darunter liegt, ist Rauschen und kein Gezeitenwechsel.
 */
export function tideExtrema(values: Array<number | null | undefined>): TideExtremum[] {
  const pts: Array<{ i: number; v: number }> = [];
  values.forEach((v, i) => { if (v != null && Number.isFinite(v)) pts.push({ i, v }); });
  if (pts.length < 3) return [];

  // 1) Richtungsumkehren finden, Plateaus als EIN Ereignis.
  const raw: TideExtremum[] = [];
  let dir = 0;
  let runStart = 0;
  for (let k = 1; k < pts.length; k++) {
    const d = Math.sign(pts[k].v - pts[k - 1].v);
    if (d === 0) continue; // gleicher Pegel: das Plateau laeuft weiter
    if (dir !== 0 && d !== dir) {
      const mid = Math.round((runStart + (k - 1)) / 2);
      raw.push({ i: pts[mid].i, type: dir > 0 ? "high" : "low", v: pts[mid].v });
    }
    dir = d;
    runStart = k;
  }
  if (!raw.length) return [];

  // 2) Mindesthub. Die Spanne stammt aus der ganzen Reihe, nicht aus den Extrema allein.
  const all = pts.map((p) => p.v);
  const minSwing = Math.max(0.1, (Math.max(...all) - Math.min(...all)) * 0.2);
  const kept: TideExtremum[] = [];
  for (const e of raw) {
    const last = kept[kept.length - 1];
    if (!last) { kept.push(e); continue; }
    if (last.type === e.type) {
      // Zwei gleiche hintereinander (weil dazwischen eines verworfen wurde): das extremere gilt.
      if ((e.type === "high" && e.v > last.v) || (e.type === "low" && e.v < last.v)) kept[kept.length - 1] = e;
      continue;
    }
    if (Math.abs(e.v - last.v) < minSwing) { kept.pop(); continue; }
    kept.push(e);
  }
  return kept;
}

export function bandScale(lo: number, hi: number, minSpan: number): (v: number) => number {
  const span = Math.max(minSpan, hi - lo);
  const mid = (lo + hi) / 2;
  const from = mid - span / 2;
  return (v: number) => PAD + (1 - (v - from) / span) * (H - 2 * PAD);
}

/**
 * Hover layer for a single curve. Sits over the SVG as an HTML overlay so the guide,
 * point marker and tooltip stay crisp (the SVG uses preserveAspectRatio="none", which
 * would distort anything drawn inside it). Shares the hovered index with the sibling
 * curve so both light up the same hour. Pointer events cover mouse + touch.
 */
function HoverLayer({
  rows,
  n,
  color,
  fmt,
  hi,
  setHi,
}: {
  rows: Array<{ label: string; v: number | null; topPct: number }>;
  n: number;
  color: string;
  fmt: (v: number) => string;
  hi: number | null;
  setHi: (i: number | null) => void;
}) {
  const leftPct = (i: number) => (i / (n - 1)) * 100;
  const active = hi != null && rows[hi]?.v != null ? hi : null;
  return (
    <div
      // `touch-pan-y` statt `touch-none` — die senkrechte Geste gehoert der SEITE.
      //
      // `touch-none` stand in der ganzen App genau EINMAL, naemlich hier; jedes
      // Geschwister-Diagramm nimmt `touch-pan-y`, und NextHoursCurve begruendet es im
      // Kommentar ("gibt die senkrechte Geste an die Seite ab und behaelt die waagerechte").
      // Gemessen bei 390 px: zwei Baender von 316 x 64 px quer ueber eine lange Strandseite,
      // auf denen ein Wischen zum Scrollen NICHTS tat. Rund drei Viertel des Verkehrs sind
      // Telefone.
      className="absolute inset-0 cursor-crosshair touch-pan-y"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        if (r.width === 0) return;
        const frac = (e.clientX - r.left) / r.width;
        setHi(Math.max(0, Math.min(n - 1, Math.round(frac * (n - 1)))));
      }}
      onPointerLeave={() => setHi(null)}
    >
      {active != null && (
        <>
          {/* vertical guide */}
          <div className="pointer-events-none absolute inset-y-0 w-px" style={{ left: `${leftPct(active)}%`, background: `${tint(color, 35)}` }} />
          {/* point marker */}
          <div
            className="pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white/85 shadow"
            style={{ left: `${leftPct(active)}%`, top: `${rows[active].topPct}%`, background: color }}
          />
          {/* tooltip, anchored just above the chart */}
          <div
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg px-2 py-1 text-[11px] font-semibold shadow-lg ring-1 ring-black/10 tnum"
            style={{ left: `${clampPct(leftPct(active))}%`, marginTop: -6, background: "var(--color-bg-soft)", color: "var(--color-ink)" }}
          >
            <span className="font-medium text-ink-dim">{rows[active].label}</span>
            <span className="mx-1 opacity-40">·</span>
            <span style={{ color }}>{fmt(rows[active].v as number)}</span>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Two stacked 24-hour curves for the /beach page: sea-surface temperature (top) and
 * the tide (bottom, with high/low-water markers). Pure SVG; the lines draw in on mount
 * via a CSS dash animation (respects prefers-reduced-motion). `nowIndex` marks the
 * current hour. Hovering either curve reveals a shared tooltip with the exact value and
 * time. If every tide value is null (no tidal model at that coast) the tide panel is
 * omitted by the caller.
 */
export interface SeaTideLabels { seaTemp: string; tide: string; range: string; high: string; low: string; rising?: string; falling?: string }
const EN_LABELS: SeaTideLabels = { seaTemp: "Sea temperature", tide: "Tide", range: "range {x} m", high: "High", low: "Low", rising: "Rising", falling: "Falling" };

export function SeaTideChart({ hours, nowIndex, showTide, labels = EN_LABELS, lang = "en" }: { hours: SeaTideHour[]; nowIndex: number; showTide: boolean; labels?: SeaTideLabels; lang?: string }) {
  const uid = useId().replace(/[:]/g, "");
  const [hi, setHi] = useState<number | null>(null);
  const n = hours.length;
  if (n < 2) return null;
  const x = (i: number) => PAD + (i / (n - 1)) * (W - 2 * PAD);

  const temps = hours.map((h) => h.seaTemp).filter((v): v is number => v != null);
  const tMin = temps.length ? Math.min(...temps) : 0;
  const tMax = temps.length ? Math.max(...temps) : 1;
  // EIN FLACHER TAG MUSS FLACH AUSSEHEN.
  //
  // Die Untergrenze lag bei 0,5 K — und an 13 von 16 gemessenen Straenden (03.10.2026) bewegt
  // sich das Meer ueber 24 Stunden um WENIGER als ein ganzes Grad. Die Kurve zeichnete dieses
  // Rauschen auf der vollen Plothoehe: in Tulum sah ein Viertelgrad aus wie eine Klippe.
  // 3 K ist die Spanne, unter der ein Tag flach aussehen SOLL; die zwei gemessenen Staende mit
  // 1-2 K echter Schwankung fuellen danach immer noch zwei Drittel der Hoehe.
  //
  // Und das Fenster liegt ZENTRIERT um die Tagesmitte. Vorher begann es bei tMin, also klebte
  // eine vollkommen flache Reihe auf der unteren Kante — und das liest sich wie „Minimum",
  // nicht wie „unveraendert".
  const tY = bandScale(tMin, tMax, SEA_MIN_SPAN_K);
  // DIE KURVE TRAEGT IHR BAND. Sie war durchweg `--color-cold` — dieselbe Farbe fuer 4 °C
  // Island und 30 °C Karibik. Die Kachel darueber stuft das Wasser laengst ein (kalt / frisch /
  // angenehm / warm); die Kurve sagte darueber nichts. Jetzt faerbt sie sich nach derselben
  // Leiter, mit HARTEN Uebergaengen an den Schwellen: wo die Reihe 20 °C kreuzt, wechselt die
  // Farbe sichtbar, statt zu verlaufen — eine Schwelle ist eine Kante, kein Verlauf.
  const seaColorAt = (v: number | null) => {
    const k = seaComfortOf(v);
    return k ? SEA_COMFORT_RAMP[SEA_COMFORT_ORDER.indexOf(k)] : "var(--color-cold)";
  };
  const seaStops: Array<{ at: number; color: string }> = [];
  for (let i = 0; i < hours.length; i++) {
    const v = hours[i].seaTemp;
    if (v == null) continue;
    const c = seaColorAt(v);
    const at = (i / Math.max(1, hours.length - 1)) * 100;
    const prev = seaStops[seaStops.length - 1];
    if (!prev) { seaStops.push({ at: 0, color: c }); continue; }
    if (prev.color !== c) {
      // Zwei Haltepunkte an derselben Stelle = eine Kante statt eines Verlaufs.
      seaStops.push({ at, color: prev.color }, { at, color: c });
    }
  }
  if (seaStops.length) seaStops.push({ at: 100, color: seaStops[seaStops.length - 1].color });
  const seaMainColor = seaStops.length ? seaStops[0].color : "var(--color-cold)";
  const tempPts = hours.map((h, i) => (h.seaTemp != null ? { x: x(i), y: tY(h.seaTemp) } : null)).filter((p): p is { x: number; y: number } => p != null);
  const tempLine = smooth(tempPts);
  const tempArea = tempPts.length ? `${tempLine} L ${tempPts[tempPts.length - 1].x},${H} L ${tempPts[0].x},${H} Z` : "";
  const tempRows = hours.map((h) => ({ label: h.label, v: h.seaTemp, topPct: h.seaTemp != null ? (tY(h.seaTemp) / H) * 100 : 0 }));

  const tides = hours.map((h) => h.tide).filter((v): v is number => v != null);
  const dMin = tides.length ? Math.min(...tides) : 0;
  const dMax = tides.length ? Math.max(...tides) : 1;
  // Dieselbe Rechnung fuer die Gezeiten, mit einer anderen Untergrenze. Gemessen ueber 16
  // Kuesten: 0,2 m am Mittelmeer bis 2,1 m in der Nordsee, Median 1,1 m. Die alte Grenze von
  // 0,05 m lag UNTER jedem gemessenen Wert — die Kurve passte sich also immer vollstaendig an
  // sich selbst an, und ein 0,2-m-Tidenhub sah genauso dramatisch aus wie ein 2,1-m-Hub.
  // Bei 0,6 m fuellt der Median weiter die Hoehe, und der Mittelmeer-Hub nimmt ein Drittel —
  // sein Rhythmus bleibt lesbar, seine Groesse wird ehrlich.
  const dY = bandScale(dMin, dMax, TIDE_MIN_SPAN_M);
  const tidePts = hours.map((h, i) => (h.tide != null ? { x: x(i), y: dY(h.tide) } : null)).filter((p): p is { x: number; y: number } => p != null);
  const tideLine = smooth(tidePts);
  const tideArea = tidePts.length ? `${tideLine} L ${tidePts[tidePts.length - 1].x},${H} L ${tidePts[0].x},${H} Z` : "";
  const tideRows = hours.map((h) => ({ label: h.label, v: h.tide, topPct: h.tide != null ? (dY(h.tide) / H) * 100 : 0 }));

  const extrema = tideExtrema(hours.map((h) => h.tide));

  // LAEUFT DAS WASSER GERADE AUF ODER AB? Das ist die Frage, fuer die man eine Gezeitenkurve
  // ansieht — und die Karte beantwortete sie nur als Form. Der Jetzt-Punkt sagt WO man ist, die
  // Richtung sagt WOHIN. Gelesen wird der naechste Wert, der sich ueberhaupt unterscheidet: auf
  // einer auf 0,1 m gerundeten Reihe steht neben dem Scheitel oft ein Plateau, und „gleich" ist
  // keine Richtung. Am Ende der Reihe wird rueckwaerts gelesen.
  const tideTrend = tideTrendAt(hours.map((h) => h.tide), nowIndex);
  const trendLabel = tideTrend === "rising" ? labels.rising : tideTrend === "falling" ? labels.falling : null;

  const ticks = hours.map((h, i) => ({ i, h })).filter(({ h }) => h.hour % 6 === 0);
  // DAS DEZIMALTRENNZEICHEN GEHOERT DER SPRACHE. `toFixed` schreibt immer einen Punkt — auf
  // /de stand deshalb "Spanne 0.2 m", "+0.2 m" und "30.1 °C" in einer Karte, deren uebriger
  // Text laengst das Komma benutzt. Gemessen am 03.10.2026: 14 solche Zahlen je Strandseite in
  // 28 Sprachen mit Dezimalkomma. `fmtNum` nimmt den Tag und loest es auf.
  const tag = BCP47[(lang as PageLang)] ?? "en";
  const one = (v: number) => fmtNum(v, tag, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const tempFmt = (v: number) => `${one(v)} °C`;
  // `|| 0` collapses a rounded -0.0 back to 0 so the tooltip never shows "-0.0 m".
  // `labels.range` traegt seine Einheit schon lokalisiert ("размах {x} м"); der Tooltip
  // darunter stand fest auf "m" — in derselben Karte, zwei Zeilen auseinander.
  const UM = lengthUnit(lang);
  const signedMeters = (v: number) => { const n = parseFloat(v.toFixed(1)) || 0; return `${n > 0 ? "+" : ""}${one(n)} ${UM}`; };
  const tideFmt = signedMeters;
  // WELCHER TAG IST 04:00? Das Fenster laeuft 24 Stunden AB JETZT und ueberschreitet damit fast
  // immer Mitternacht. „Hoch 04:00" stand damit ohne Datum da und meinte morgen. Der Wochentag
  // kommt aus Intl (dtf) — keine neue Zeichenkette, und er erscheint NUR, wo der Tag wechselt;
  // an einem Fenster, das vor Mitternacht endet, bleibt die Legende, wie sie war.
  const firstDay = hours.find((h) => h.day)?.day;
  const dayPrefix = (i: number) => {
    const d = hours[i]?.day;
    if (!d || !firstDay || d === firstDay) return "";
    return `${dtf(lang, { weekday: "short", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`))} `;
  };

  return (
    <div className="w-full">
      <style>{`
        @keyframes stcdraw { to { stroke-dashoffset: 0; } }
        @keyframes stcfade { to { opacity: 1; } }
        .stc-line-${uid} { stroke-dasharray: 1400; stroke-dashoffset: 1400; animation: stcdraw 1.6s ease-out forwards; }
        .stc-area-${uid} { opacity: 0; animation: stcfade 1.1s ease-out .3s forwards; }
        @media (prefers-reduced-motion: reduce) { .stc-line-${uid} { animation: none; stroke-dashoffset: 0; } .stc-area-${uid} { animation: none; opacity: 1; } }
      `}</style>

      {/* Sea temperature */}
      <div className="mb-1 flex items-center justify-between text-[11px] text-ink-dim tnum">
        <span className="font-medium text-ink-soft">{labels.seaTemp}</span>
        <span dir="ltr">{seaSpanLabel(tMin, tMax, lang)}</span>
      </div>
      <div className="relative">
        {/* `aria-hidden`: ein `role="img"` mit dem blossen Wort „Wassertemperatur" wiederholt
              nur die sichtbare Beschriftung zwei Zeilen darueber und traegt keine einzige Zahl.
              Die Werte stehen als Vorlesetext unter der Karte (BeachView) — dort, wo sie etwas
              nuetzen. */}
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-16 w-full" aria-hidden="true">
          <defs>
            {/* Waagerechter Verlauf fuer die LINIE: er traegt die Baender ueber die Zeit. */}
            <linearGradient id={`stcL${uid}`} x1="0" y1="0" x2="1" y2="0">
              {seaStops.map((st, i) => (
                <stop key={i} offset={`${st.at}%`} stopColor={st.color} />
              ))}
            </linearGradient>
            {/* Senkrechter Verlauf fuer die FLAECHE, in der Farbe des ersten Bandes. */}
            <linearGradient id={`stcT${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={seaMainColor} stopOpacity="0.35" />
              <stop offset="1" stopColor={seaMainColor} stopOpacity="0" />
            </linearGradient>
          </defs>
          <TimeGrid ticks={ticks} x={x} />
          <path className={`stc-area-${uid}`} d={tempArea} fill={`url(#stcT${uid})`} />
          <path className={`stc-line-${uid}`} d={tempLine} fill="none" stroke={seaStops.length ? `url(#stcL${uid})` : seaMainColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <Dots n={n} points={nowIndex >= 0 && hours[nowIndex]?.seaTemp != null ? [{ i: nowIndex, topPct: (tY(hours[nowIndex].seaTemp as number) / H) * 100, color: seaColorAt(hours[nowIndex].seaTemp) }] : []} />
        <HoverLayer rows={tempRows} n={n} color={seaMainColor} fmt={tempFmt} hi={hi} setHi={setHi} />
      </div>

      {showTide && (
        <>
          <div className="mb-1 mt-3 flex items-center justify-between text-[11px] text-ink-dim tnum">
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="font-medium text-ink-soft">{labels.tide}</span>
              {trendLabel && (
                <span className="inline-flex shrink-0 items-center gap-0.5 font-medium" style={{ color: ACCENTS.info }}>
                  {tideTrend === "rising" ? <ArrowUp className="size-3" aria-hidden="true" /> : <ArrowDown className="size-3" aria-hidden="true" />}
                  {trendLabel}
                </span>
              )}
            </span>
            <span dir="ltr" className="shrink-0">{labels.range.replace("{x}", one(dMax - dMin))}</span>
          </div>
          <div className="relative">
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-16 w-full" aria-hidden="true">
              <defs>
                <linearGradient id={`stcD${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={ACCENTS.info} stopOpacity="0.4" />
                  <stop offset="1" stopColor={ACCENTS.info} stopOpacity="0" />
                </linearGradient>
              </defs>
              <TimeGrid ticks={ticks} x={x} />
              <path className={`stc-area-${uid}`} d={tideArea} fill={`url(#stcD${uid})`} />
              <path className={`stc-line-${uid}`} d={tideLine} fill="none" stroke={ACCENTS.info} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
            {/* WO IST JETZT? Die Wasserkurve trug diesen Punkt, die Gezeitenkurve nicht — und
                „laeuft das Wasser gerade auf oder ab?" ist die Frage, fuer die man eine
                Gezeitenkurve ueberhaupt ansieht. Dazu die Hoch- und Niedrigwasser. */}
            <Dots
              n={n}
              points={[
                ...(nowIndex >= 0 && hours[nowIndex]?.tide != null ? [{ i: nowIndex, topPct: (dY(hours[nowIndex].tide as number) / H) * 100, color: ACCENTS.info }] : []),
                ...extrema.map((e) => ({ i: e.i, topPct: (dY(e.v) / H) * 100, color: e.type === "high" ? ACCENTS.good : ACCENTS.mod })),
              ]}
            />
            <HoverLayer rows={tideRows} n={n} color={ACCENTS.info} fmt={tideFmt} hi={hi} setHi={setHi} />
          </div>
        </>
      )}

      {/* shared hour axis */}
      <div className="relative mt-1 h-4">
        {ticks.map(({ i, h }) => (
          <span key={i} className="absolute -translate-x-1/2 text-[10px] text-ink-dim tnum" style={{ left: `${(i / (n - 1)) * 100}%` }}>{h.label}</span>
        ))}
      </div>

      {showTide && extrema.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-dim tnum">
          {extrema.map((e, k) => (
            <span key={k} className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full" style={{ background: e.type === "high" ? ACCENTS.good : ACCENTS.mod }} />
              {e.type === "high" ? labels.high : labels.low} {dayPrefix(e.i)}{hours[e.i].label} · {signedMeters(e.v)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
