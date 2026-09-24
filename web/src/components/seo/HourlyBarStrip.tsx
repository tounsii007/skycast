"use client";

// A compact 24-hour bar strip (AQI trend / hourly pollen load) with a proper tooltip — the active
// bar shows a styled chip with its time + value and the other bars dim, so the reader can read any
// hour's number instead of guessing from height.
// Client component (hover state); the page computes the bars + their localized labels server-side
// and passes them in, so the SSR HTML still carries the chart and the labels stay in the route
// language.
//
// Interaction (v1.26.63):
// * Pointer: the whole strip is ONE scrub surface — the bar under the mouse or finger is active.
//   Before, each bar listened for mouseenter, which touch never fires, and a bar is ~12 px wide on
//   a phone: on mobile no hour could be read at all. `touch-action: pan-y` keeps vertical page
//   scrolling; a tap or a sideways drag selects.
// * Tooltip: centred on its bar, but pinned to the edge for the outer bars, which used to hang
//   half off the card.
// * Keyboard: one tab stop (roving tabindex) and ←/→/Home/End through the hours instead of 24 tab
//   stops, with a visible focus ring (it was outline-none).
import { useRef, useState } from "react";

export interface HourBar {
  /** ISO hour key (also used for React key + the "HH:MM" axis ticks). */
  t: string;
  /** Bar height as a 0–100 percentage of the strip. */
  pct: number;
  /** Band/rank colour. */
  color: string;
  /** Fully-formed, localized tooltip text, e.g. "14:00 · US AQI 41". */
  label: string;
}

/** Where the chip sits for the active bar: centred, or pinned to the strip's edge near the ends. */
export function tooltipAnchor(index: number, count: number): { side: "left" | "right" | "center"; pct: number } {
  const centre = ((index + 0.5) / count) * 100;
  if (centre < 15) return { side: "left", pct: (index / count) * 100 };
  if (centre > 85) return { side: "right", pct: (1 - (index + 1) / count) * 100 };
  return { side: "center", pct: centre };
}

/** Eine waagerechte Schwellenlinie im Balkenfeld — die Hoehe, ab der ein Wert ein anderes Band
 *  betritt. Ohne sie ist eine Balkenwand nur eine Silhouette: hoch und niedrig relativ
 *  zueinander, aber ohne Bezug zu der Grenze, um die es geht. */
export interface StripRef {
  /** Hoehe im Feld, 0–100, in derselben Skala wie `HourBar.pct`. */
  pct: number;
  /** Kurze Beschriftung am Rand, z. B. "100". */
  label: string;
  color: string;
}

/** Ein Zeitfenster unter der Reihe — die Stunden, die ein Satz darueber schon nennt
 *  ("Hoechste Belastung: 09:00–13:00"), als Band auf der Achse. Es liegt UNTER den Balken und
 *  nicht dahinter: hinter ihnen waere es unsichtbar (die Balken lassen 3 px Luft), und ueber
 *  ihnen verdeckte es die Werte. So bindet es den Satz an die Stelle, die er meint. */
export interface StripSpan {
  /** Balkenindex, beide einschliesslich. */
  from: number;
  to: number;
  color: string;
  /** Vorgelesen statt gezeichnet — das Band selbst ist Dekoration. */
  label: string;
}

/** Ein einzelner Zeitpunkt auf derselben Achse (z. B. die Stunde, ab der Regen auswaescht). */
export interface StripMark {
  index: number;
  color: string;
  label: string;
}

/** `bare`: the strip is the whole card and the card already shows `heading` as its h2 — no
 *  top margin and no second, smaller copy of the same words (the label stays the aria-label).
 *  `refs`: Schwellenlinien (siehe StripRef). `markFirst`: der erste Balken ist die AKTUELLE
 *  Stunde — ein feiner Ring hebt ihn heraus, ohne ein weiteres Wort zu brauchen. */
export function HourlyBarStrip({ heading, bars, bare = false, refs = [], markFirst = false, spans = [], marks = [] }: { heading: string; bars: HourBar[]; bare?: boolean; refs?: StripRef[]; markFirst?: boolean; spans?: StripSpan[]; marks?: StripMark[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const barRefs = useRef<Array<HTMLButtonElement | null>>([]);
  if (bars.length < 2) return null;
  const n = bars.length;

  const indexAt = (clientX: number) => {
    const r = stripRef.current?.getBoundingClientRect();
    if (!r || r.width <= 0) return null;
    return Math.max(0, Math.min(n - 1, Math.floor(((clientX - r.left) / r.width) * n)));
  };
  const focusBar = (i: number) => barRefs.current[Math.max(0, Math.min(n - 1, i))]?.focus();
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (next == null) return;
    e.preventDefault();
    focusBar(next);
  };
  const tip = hover == null ? null : tooltipAnchor(hover, n);
  const roving = hover ?? 0;

  return (
    <div className={bare ? "mt-4" : "mt-5"}>
      {/* h3, nicht div: die Reihe steht in jeder Ansicht unter einer h2, und die Gliederung
          soll ihren Titel auch fuehren — vorher war er nur fett gefaerbter Text. */}
      {!bare && <h3 className="mb-2 text-[11px] font-medium text-ink-dim">{heading}</h3>}
      <div className="relative" dir="ltr">
        {hover != null && tip && (
          <div
            data-tooltip-side={tip.side}
            className={`pointer-events-none absolute -top-1 z-20 -translate-y-full whitespace-nowrap rounded-lg border border-border-strong bg-menu px-2 py-1 text-[10px] font-semibold tnum shadow-xl shadow-black/40 backdrop-blur-md ${tip.side === "center" ? "-translate-x-1/2" : ""}`}
            style={{ [tip.side === "right" ? "right" : "left"]: `${tip.pct}%`, color: bars[hover].color }}
          >
            {bars[hover].label}
          </div>
        )}
        <div
          ref={stripRef}
          role="group"
          aria-label={heading}
          // gap-px unter 640 px: auf einem 320-px-Schirm bleiben der Karte rund 240 px, und
          // 23 Luecken zu 3 px fressen davon 69 — die Balken waren dann 7 px schmal (gemessen
          // 24.09.2026). Mit 1 px Luecke sind es 9. Ab sm bleibt es beim alten Abstand.
          className="relative flex h-16 touch-pan-y items-end gap-px sm:gap-[3px]"
          onPointerDown={(e) => setHover(indexAt(e.clientX))}
          onPointerMove={(e) => {
            // A touch drag moves the selection; a mouse selects by hovering.
            if (e.pointerType === "mouse" || e.buttons > 0) setHover(indexAt(e.clientX));
          }}
          onPointerLeave={(e) => {
            // Keep a tapped hour on screen — there is no hover to lose on touch.
            if (e.pointerType === "mouse") setHover(null);
          }}
        >
          {bars.map((b, i) => (
            <button
              key={b.t}
              ref={(el) => { barRefs.current[i] = el; }}
              type="button"
              aria-label={b.label}
              tabIndex={i === roving ? 0 : -1}
              onFocus={() => setHover(i)}
              onBlur={() => setHover((h) => (h === i ? null : h))}
              onKeyDown={(e) => onKey(e, i)}
              className="flex h-full flex-1 cursor-default items-end rounded-t-sm outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
            >
              <span
                className={`w-full rounded-t-sm transition-opacity duration-150 ${markFirst && i === 0 ? "ring-1 ring-ink/30 ring-offset-0" : ""}`}
                style={{ height: `${b.pct}%`, background: b.color, opacity: hover == null || hover === i ? 1 : 0.5 }}
              />
            </button>
          ))}
        </div>
        {/* Schwellenlinien liegen UEBER den Balken, gestrichelt und halbdurchsichtig: hinter
            ihnen waren sie unsichtbar, weil die Balken fast das ganze Feld fuellen und nur 3 px
            Luft zwischen sich lassen. Nur Schwellen, die im Feld auch liegen — ein Strich am
            Boden oder ueber der Decke ist keine Auskunft. */}
        {refs.filter((r) => r.pct >= 8 && r.pct <= 96).map((r) => (
          <div key={r.label} className="pointer-events-none absolute inset-x-0 z-10" style={{ bottom: `${(r.pct / 100) * 4}rem` }}>
            {/* Die Linie selbst ist NEUTRAL, nicht bandfarben: ueber einer roten Balkenwand war
                eine orange Linie nicht zu sehen. Die Bedeutung traegt die Zahl am Rand. */}
            <div
              className="h-px w-full"
              style={{ background: "repeating-linear-gradient(to right, var(--color-ink) 0 4px, transparent 4px 9px)", opacity: 0.45 }}
            />
            <span
              className="absolute -top-3 right-0 rounded-sm bg-menu px-1 text-[9px] font-bold tnum"
              style={{ color: r.color }}
            >
              {r.label}
            </span>
          </div>
        ))}
      </div>
      {(spans.length > 0 || marks.length > 0) && (
        <div className="relative mt-1.5 h-1.5" dir="ltr">
          {spans.filter((sp) => sp.to >= sp.from).map((sp) => (
            <span
              key={`${sp.from}-${sp.to}`}
              className="absolute inset-y-0 rounded-full"
              style={{ left: `${(sp.from / n) * 100}%`, width: `${((sp.to - sp.from + 1) / n) * 100}%`, background: sp.color }}
              title={sp.label}
            />
          ))}
          {marks.map((m) => (
            <span
              key={m.index}
              className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-menu"
              style={{ left: `${((m.index + 0.5) / n) * 100}%`, background: m.color }}
              title={m.label}
            />
          ))}
        </div>
      )}
      {/* Was das Achsenband zeigt, steht auch als Text da — es ist Dekoration einer Aussage,
          die die Seite ohnehin ausspricht, und darf fuer sich genommen stumm bleiben. */}
      {(spans.length > 0 || marks.length > 0) && (
        <p className="sr-only">{[...spans, ...marks].map((x) => x.label).join(". ")}</p>
      )}
      <div className="mt-1 flex justify-between text-[10px] tnum text-ink-dim" dir="ltr">
        <span>{bars[0].t.slice(11, 16)}</span>
        <span>{bars[Math.floor(n / 2)].t.slice(11, 16)}</span>
        <span>{bars[n - 1].t.slice(11, 16)}</span>
      </div>
    </div>
  );
}
