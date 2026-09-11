"use client";

import { Sparkline } from "@/components/ui/Sparkline";
import { useLocale } from "@/lib/i18n";
import { ACCENTS, BRAND } from "@/lib/colors";
import { fmtZoned } from "@/lib/units";

interface Props {
  /** ISO hour strings — naive-local (Open-Meteo) or UTC-Z (met.no fallback). */
  times: string[];
  temps: number[];
  /** City IANA / Etc-GMT timezone, so hours render in the CITY's local time
   *  instead of UTC (the met.no fallback ships UTC-Z strings). */
  timezone: string;
  /** Pre-localized accessible chart label (server, page language). */
  ariaLabel: string;
  /** Pre-localized "peak rain chance…" line, or null when there's no notable rain. */
  peakRain: string | null;
}

/** Interactive next-24h temperature curve embedded in the (server-rendered) city
 *  page — hydrated from the server's forecast so the static SEO page also gives
 *  visitors a real, scrubbable chart. Hours render in the city's local time. */
export function CityHourly({ times, temps, timezone, ariaLabel, peakRain }: Props) {
  const { t, tag } = useLocale();
  // Each hour in the CITY's local time. A raw slice would show UTC on the met.no
  // fallback (its strings end in "Z"); fmtZoned converts using the city zone, so
  // both the axis ticks and the scrub tooltip read e.g. "20:00", never "…18:00Z".
  const local = times.map(
    (t) => fmtZoned(t, tag, { hour: "2-digit", minute: "2-digit", hour12: false }, timezone) || t.slice(11, 16),
  );
  const ticks = [0, 4, 8, 12, 16, 20, 23].filter((i) => i < local.length);
  return (
    <div>
      <Sparkline
        values={temps}
        interactive
        zeroBaseline={false}
        // The curve's own height; the extremes' label bands are added above and below it
        // (Sparkline, v1.26.5), so the box stays the 124 px it was.
        height={88}
        // The hour of each extreme is written next to its value ("Max. 22 °C · 15:00").
        times={local}
        strokeWidth={2.5}
        ariaLabel={ariaLabel}
        formatValue={(n) => `${Math.round(n)} °C`}
        tip={(i) => ({ label: local[i], value: `${Math.round(temps[i])} °C` })}
        // Tiefst- und Hoechstwert stehen immer im Diagramm, nicht erst beim Darueberfahren — auf
        // dem Telefon gibt es kein Darueberfahren, und die Spanne ist das, was man hier sucht.
        // Die Kurzwoerter sind dieselben, die die Wetterstatistik schon fuehrt (Max./Min.,
        // 最高/最低 …), also in allen Sprachen bereits uebersetzt.
        extremes={{
          format: (n) => `${Math.round(n)} °C`,
          highLabel: t("chart.high"),
          lowLabel: t("chart.low"),
          highColor: ACCENTS.warn,
          lowColor: BRAND,
        }}
        className="w-full"
      />
      {/* dir="ltr": the curve above is an SVG and always runs left-to-right in time. Without
          this, an ar/fa page mirrored the flex row, so 06:00 sat on the right under the curve's
          last hour — and the Max. marker read as "22:00" when the peak was at 11:00. */}
      <div dir="ltr" className="mt-1.5 flex justify-between text-[10px] tabular-nums text-ink-dim">
        {ticks.map((i) => (
          <span key={i}>{local[i]}</span>
        ))}
      </div>
      {peakRain && <p className="mt-1 text-[11px] text-ink-dim">{peakRain}</p>}
    </div>
  );
}
