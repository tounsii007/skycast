"use client";

// Sunrise & sunset for the coming days (v1.26.7). It was fourteen identical rows at once — a date
// column squeezed to 56 px, so every date was cut ("Fr., 11. Sep…"), a bar, and a time pair.
// Now: three days open, the rest behind the app's one disclosure button; each day a small card
// with the full date, sunrise and sunset beside their own icons, and the daylight bar underneath
// on a 24-hour track with a noon tick, so the days shortening still reads down the list.
//
// Every row stays in the server HTML while collapsed (`hidden`, not omitted): the times are the
// page's content, and a crawler reads them whether the reader opened the list or not.
import { useState } from "react";
import { Sunrise, Sunset } from "lucide-react";
import { DisclosureButton } from "@/components/ui/DisclosureButton";
import { fmtNum } from "@/lib/units";
import { cn } from "@/lib/cn";

export interface DaylightRow {
  label: string;
  /** Minutes after local midnight, or null when unknown. */
  sr: number | null;
  ss: number | null;
  srStr: string;
  ssStr: string;
}

const VISIBLE = 3;

export function DaylightList({
  rows,
  sunriseLabel,
  sunsetLabel,
  labelMore,
  labelLess,
  tag,
}: {
  rows: DaylightRow[];
  sunriseLabel: string;
  sunsetLabel: string;
  labelMore: string;
  labelLess: string;
  tag: string;
}) {
  const [open, setOpen] = useState(false);
  const hiddenCount = Math.max(0, rows.length - VISIBLE);
  return (
    <>
      <ul className="mt-3 space-y-2">
        {rows.map((r, i) => (
          <li
            key={r.label}
            hidden={!open && i >= VISIBLE}
            className={cn("inset-surface rounded-2xl px-3.5 py-2.5", i === 0 && "ring-1 ring-warn/25")}
          >
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span className="whitespace-nowrap text-xs font-semibold text-ink-soft">{r.label}</span>
              <span className="tnum flex items-center gap-3 text-xs font-semibold text-ink" dir="ltr">
                <span className="inline-flex items-center gap-1" title={sunriseLabel}>
                  <Sunrise className="size-3.5 text-warn" strokeWidth={2} aria-label={sunriseLabel} />
                  {r.srStr}
                </span>
                <span className="inline-flex items-center gap-1" title={sunsetLabel}>
                  <Sunset className="size-3.5 text-hot" strokeWidth={2} aria-label={sunsetLabel} />
                  {r.ssStr}
                </span>
              </span>
            </div>
            <span className="relative mt-2 block h-1.5 rounded-full bg-veil-strong" aria-hidden="true" dir="ltr">
              {/* Noon tick, so "the day ends earlier" reads against a fixed mark. */}
              <span className="absolute inset-y-[-2px] left-1/2 w-px bg-ink-dim/40" />
              {r.sr != null && r.ss != null && r.ss > r.sr && (
                <span
                  className="absolute inset-y-0 rounded-full"
                  style={{
                    left: `${(r.sr / 1440) * 100}%`,
                    width: `${((r.ss - r.sr) / 1440) * 100}%`,
                    // Decorative, not text: the bright sun hues in both themes (the light-theme
                    // tokens are darkened for small text and turned the bar brown).
                    background: "linear-gradient(90deg, #ffb24c, #ffd24c 50%, #ff9f43)",
                  }}
                />
              )}
            </span>
          </li>
        ))}
      </ul>
      {hiddenCount > 0 && (
        <DisclosureButton
          open={open}
          onToggle={() => setOpen((o) => !o)}
          labelMore={labelMore}
          labelLess={labelLess}
          count={open ? undefined : fmtNum(hiddenCount, tag)}
          className="mt-3"
        />
      )}
    </>
  );
}
