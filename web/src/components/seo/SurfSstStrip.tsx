// 12-month sea-surface-temperature strip for a surf break: one bar per month, height by temperature
// and colour on a cold→warm ramp, with the monthly value above and the localized month initial
// below. Pure presentational server component.
import { fmtNum } from "@/lib/units";
import { dtf } from "@/lib/intl-cache";

export function SurfSstStrip({ monthly, minM, maxM, bcp, ariaLabel }: { monthly: number[]; minM: number; maxM: number; bcp: string; ariaLabel: string }) {
  const lo = minM - 1;
  const hi = maxM + 1;
  const span = hi - lo || 1;
  const narrow = (m: number) => dtf(bcp, { month: "narrow" }).format(new Date(2020, m, 1));
  return (
    <div role="img" aria-label={ariaLabel}>
      <div className="flex items-end gap-1" style={{ height: 72 }}>
        {monthly.map((t, i) => {
          const warmth = Math.max(0, Math.min(1, (t - minM) / (maxM - minM || 1)));
          const h = Math.max(8, ((t - lo) / span) * 100);
          return (
            <div key={i} className="flex flex-1 flex-col items-center justify-end" style={{ minWidth: 0 }}>
              <span className="tnum mb-1 text-[10px] font-semibold text-ink-soft">{fmtNum(Math.round(t), bcp)}°</span>
              <div
                className="w-full rounded-t"
                style={{ height: `${h}%`, background: `color-mix(in srgb, var(--color-hot) ${Math.round(warmth * 100)}%, var(--color-cold))` }}
                aria-hidden
              />
            </div>
          );
        })}
      </div>
      <div className="mt-1 flex gap-1">
        {monthly.map((_, i) => (
          <div key={i} className="flex-1 text-center text-[10px] text-ink-dim" style={{ minWidth: 0 }}>{narrow(i)}</div>
        ))}
      </div>
    </div>
  );
}
