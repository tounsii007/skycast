"use client";

/**
 * Shared scrub-tooltip presentation for the chart primitives (Sparkline,
 * HeatStrip, BarSeries) so every hover readout across the app looks identical:
 * a coloured accent swatch + a quiet header (time/date/metric), the value in the
 * datum's own colour, and an optional qualitative sub-line ("Heavy rain", "VFR",
 * "Above normal", …). Purely presentational and aria-hidden — the chart itself
 * carries the accessible label.
 */

/** One personalized tooltip's content. `value` is required; the rest enrich it. */
export interface TipContent {
  /** Quiet header line — usually the wall-clock time or date. */
  label?: string;
  /** The headline value, already formatted with units (e.g. "12 kt", "60 %"). */
  value: string;
  /** A qualitative descriptor / context line (category, intensity, vs-normal). */
  sub?: string;
  /** Accent colour for the swatch + value (defaults to the series colour). */
  accent?: string;
}

/** Positioned-box classes shared by every chart tooltip (translate added per-use). */
export const TOOLTIP_BOX =
  "pointer-events-none absolute z-20 min-w-[58px] whitespace-nowrap rounded-xl border border-white/12 bg-[#0b1220]/92 px-2.5 py-1.5 text-left shadow-xl shadow-black/40 backdrop-blur-md";

export function TooltipCard({ content }: { content: TipContent }) {
  const accent = content.accent;
  return (
    <div aria-hidden="true">
      {content.label != null && content.label !== "" && (
        <div className="flex items-center gap-1.5">
          {accent && (
            <span
              className="size-1.5 shrink-0 rounded-full"
              style={{ background: accent, boxShadow: `0 0 6px ${accent}` }}
            />
          )}
          <span className="text-[10px] font-medium tabular-nums leading-none text-ink-dim">{content.label}</span>
        </div>
      )}
      <div
        className="tnum mt-0.5 text-[13px] font-semibold leading-tight"
        style={accent ? { color: accent } : undefined}
      >
        {content.value}
      </div>
      {content.sub && <div className="mt-0.5 text-[10px] font-medium leading-tight text-ink-soft">{content.sub}</div>}
    </div>
  );
}
