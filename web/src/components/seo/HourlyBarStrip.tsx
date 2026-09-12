"use client";

// A compact 24-hour bar strip (AQI trend / hourly pollen load) with a proper hover tooltip —
// on pointer/keyboard focus a styled chip floats above the bar showing its time + value, and
// the other bars dim, so the reader can read any hour's number instead of guessing from height.
// Client component (hover state); the page computes the bars + their localized labels server-side
// and passes them in, so the SSR HTML still carries the chart and the labels stay in the route
// language.
import { useState } from "react";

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

export function HourlyBarStrip({ heading, bars }: { heading: string; bars: HourBar[] }) {
  const [hover, setHover] = useState<number | null>(null);
  if (bars.length < 2) return null;

  return (
    <div className="mt-5">
      <div className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{heading}</div>
      <div className="relative" dir="ltr">
        {/* Floating tooltip above the hovered bar. */}
        {hover != null && (
          <div
            className="pointer-events-none absolute -top-1 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-border-strong bg-menu px-2 py-1 text-[10px] font-semibold tnum shadow-xl shadow-black/40 backdrop-blur-md"
            style={{ left: `${((hover + 0.5) / bars.length) * 100}%`, color: bars[hover].color }}
          >
            {bars[hover].label}
          </div>
        )}
        <div className="flex h-16 items-end gap-[3px]">
          {bars.map((b, i) => (
            <button
              key={b.t}
              type="button"
              aria-label={b.label}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover((h) => (h === i ? null : h))}
              onFocus={() => setHover(i)}
              onBlur={() => setHover((h) => (h === i ? null : h))}
              className="flex h-full flex-1 cursor-default items-end outline-none"
            >
              <span
                className="w-full rounded-t-sm transition-opacity duration-150"
                style={{ height: `${b.pct}%`, background: b.color, opacity: hover == null || hover === i ? 1 : 0.5 }}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="mt-1 flex justify-between text-[10px] tnum text-ink-dim" dir="ltr">
        <span>{bars[0].t.slice(11, 16)}</span>
        <span>{bars[Math.floor(bars.length / 2)].t.slice(11, 16)}</span>
        <span>{bars[bars.length - 1].t.slice(11, 16)}</span>
      </div>
    </div>
  );
}
